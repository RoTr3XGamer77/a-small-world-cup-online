const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const os = require('os');

const PORT = process.env.PORT || 8080;
const ROOT = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

// --- Zero-dependency RFC 6455 WebSocket helpers ---
function encodeWsFrame(str) {
  const payload = Buffer.from(str, 'utf8');
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x81;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payload]);
}

function sendWs(socket, obj) {
  if (!socket || socket.destroyed || !socket.writable) return;
  try {
    socket.write(encodeWsFrame(JSON.stringify(obj)));
  } catch (_) {}
}

function sendPong(socket, data) {
  if (!socket || socket.destroyed || !socket.writable) return;
  const len = Math.min(data.length, 125);
  const frame = Buffer.alloc(2 + len);
  frame[0] = 0x8a;
  frame[1] = len;
  data.copy(frame, 2, 0, len);
  try {
    socket.write(frame);
  } catch (_) {}
}

// --- Multi-player Rooms state (1v1 up to 5v5, 30-minute auto-expiration) ---
const ROOM_TTL_MS = 30 * 60 * 1000;
const rooms = new Map(); // code -> { code, host, guests: Map<peerId, socket>, players: Map<peerId, info>, hostName, isPublic, cfg, cfgLabel, inMatch, createdAt, expiresAt }
const allClients = new Set();

function formatCfgLabel(cfg) {
  const p1 = (cfg && cfg.p1) || 1;
  const p2 = (cfg && cfg.p2) || 1;
  const pitchWord = cfg && cfg.pi === 2 ? 'epica' : (cfg && cfg.pi === 1 ? 'larga' : 'normal');
  const rd = (cfg && cfg.rd) || 1;
  const extras = [];
  if (cfg && cfg.tn && cfg.tn !== 'off') {
    const tnMap = {
      grp_8: 'torneo-g8',
      grp_4: 'torneo-g4',
      ko_32: '16avos',
      ko_16: '8vos',
      ko_8: '4tos'
    };
    const rgTag = (cfg.rg && cfg.rg !== 'global') ? `-${cfg.rg}` : '';
    extras.push((tnMap[cfg.tn] || 'torneo') + rgTag);
  }
  if (cfg && cfg.me && cfg.me !== 't90') {
    const meMap = { t25: '25s', t120: '120s', gg: '1gol', g3: '3g', g5: '5g', g7: '7g', g10: '10g' };
    extras.push(meMap[cfg.me] || String(cfg.me));
  }
  if (rd > 1) extras.push(`${rd}r`);
  if (cfg && cfg.ep) extras.push('prop');
  return `${p1}v${p2} ${pitchWord}${extras.length ? ' ' + extras.join(' ') : ''}`;
}

function normalizeCfg(raw) {
  const c = raw && typeof raw === 'object' ? raw : {};
  return {
    p1: Math.max(1, Math.min(5, Number(c.p1) || 1)),
    p2: Math.max(1, Math.min(5, Number(c.p2) || 1)),
    pi: Number(c.pi) || 0,
    rd: Number(c.rd) || 1,
    tc: c.tc || 'closest',
    ep: Boolean(c.ep),
    ab: true,
    me: typeof c.me === 'string' ? c.me : 't90',
    tn: typeof c.tn === 'string' ? c.tn : 'off',
    rg: typeof c.rg === 'string' ? c.rg : 'global'
  };
}

function getPlayersRoster(room) {
  const out = [];
  for (const p of room.players.values()) {
    out.push({
      id: p.id,
      name: p.name,
      team: p.team,
      slot: p.slot,
      look: p.look || null,
      isHost: !!p.isHost
    });
  }
  return out;
}

function getMaxPlayers(room) {
  const p1 = (room.cfg && room.cfg.p1) || 1;
  const p2 = (room.cfg && room.cfg.p2) || 1;
  return p1 + p2;
}

function assignNextSlot(room, preferredTeam) {
  const p1 = (room.cfg && room.cfg.p1) || 1;
  const p2 = (room.cfg && room.cfg.p2) || 1;
  const used = new Set();
  let t0Count = 0;
  let t1Count = 0;
  for (const p of room.players.values()) {
    used.add(`${p.team}_${p.slot}`);
    if (p.team === 0) t0Count++;
    else t1Count++;
  }
  const findOpenOn = (team, maxCount) => {
    for (let s = 0; s < maxCount; s++) {
      if (!used.has(`${team}_${s}`)) return { team, slot: s };
    }
    return null;
  };
  if (preferredTeam === 0 || preferredTeam === 1) {
    return findOpenOn(preferredTeam, preferredTeam === 0 ? p1 : p2);
  }
  // Balance teams automatically, giving Team 1 slot #0 to the first joining guest
  if (t1Count <= t0Count) {
    return findOpenOn(1, p2) || findOpenOn(0, p1);
  }
  return findOpenOn(0, p1) || findOpenOn(1, p2);
}

function reconcileSlotsForCfg(room) {
  const p1 = (room.cfg && room.cfg.p1) || 1;
  const p2 = (room.cfg && room.cfg.p2) || 1;
  for (const p of room.players.values()) {
    if (p.isHost) {
      p.team = 0;
      p.slot = 0;
      continue;
    }
    const maxForTeam = p.team === 0 ? p1 : p2;
    if (p.slot >= maxForTeam) {
      const prevKey = `${p.team}_${p.slot}`;
      p.slot = -1;
      const next = assignNextSlot(room);
      if (next) {
        p.team = next.team;
        p.slot = next.slot;
      } else {
        p.team = 1;
        p.slot = Math.max(0, p2 - 1);
      }
      if (prevKey !== `${p.team}_${p.slot}`) {
        const sock = room.guests.get(p.id);
        if (sock) sendWs(sock, { type: 'slot_assigned', myTeam: p.team, mySlot: p.slot });
      }
    }
  }
}

function broadcastToRoom(room, obj, excludeSocket) {
  const frame = encodeWsFrame(JSON.stringify(obj));
  if (room.host && room.host !== excludeSocket && !room.host.destroyed && room.host.writable) {
    try { room.host.write(frame); } catch (_) {}
  }
  for (const g of room.guests.values()) {
    if (g && g !== excludeSocket && !g.destroyed && g.writable) {
      try { g.write(frame); } catch (_) {}
    }
  }
}

function getPublicRoomsList() {
  const now = Date.now();
  const list = [];
  for (const [code, r] of rooms.entries()) {
    if (now >= r.expiresAt || !r.host || r.host.destroyed || !r.host.writable) {
      rooms.delete(code);
      continue;
    }
    for (const [gid, gs] of r.guests.entries()) {
      if (!gs || gs.destroyed || !gs.writable) {
        r.guests.delete(gid);
        r.players.delete(gid);
      }
    }
    if (r.isPublic && !r.inMatch) {
      list.push({
        code,
        hostName: r.hostName || 'Host',
        cfgLabel: formatCfgLabel(r.cfg),
        cfg: r.cfg,
        players: r.players.size,
        maxPlayers: getMaxPlayers(r),
        minsLeft: Math.max(1, Math.ceil((r.expiresAt - now) / 60000))
      });
    }
  }
  return list;
}

function broadcastRoomsList() {
  const list = getPublicRoomsList();
  const frame = encodeWsFrame(JSON.stringify({ type: 'rooms_list', rooms: list }));
  for (const s of allClients) {
    if (!s.destroyed && s.writable && !s._inMatch) {
      try { s.write(frame); } catch (_) {}
    }
  }
}

setInterval(() => {
  const now = Date.now();
  let changed = false;
  for (const [code, room] of rooms.entries()) {
    if (now >= room.expiresAt || !room.host || room.host.destroyed || !room.host.writable) {
      if (room.host && !room.host.destroyed && room.host.writable) {
        broadcastToRoom(room, { type: 'room_expired', code });
      }
      if (room.host) { room.host._roomCode = null; room.host._role = null; room.host._peerId = null; room.host._inMatch = false; }
      for (const g of room.guests.values()) {
        if (g && !g.destroyed && g.writable && now >= room.expiresAt) {
          sendWs(g, { type: 'room_expired', code });
        }
        if (g) { g._roomCode = null; g._role = null; g._peerId = null; g._inMatch = false; }
      }
      rooms.delete(code);
      changed = true;
      continue;
    }
    for (const [gid, gs] of room.guests.entries()) {
      if (!gs || gs.destroyed || !gs.writable) {
        room.guests.delete(gid);
        room.players.delete(gid);
        changed = true;
      }
    }
  }
  if (changed) broadcastRoomsList();
}, 15000);

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return rooms.has(code) ? generateRoomCode() : code;
}

function cleanupClient(socket) {
  const code = socket._roomCode;
  if (!code) return;
  const room = rooms.get(code);
  if (!room) {
    socket._roomCode = null;
    socket._role = null;
    socket._peerId = null;
    return;
  }

  if (room.host === socket) {
    const remainingGuests = Array.from(room.guests.entries()).filter(([, g]) => g && !g.destroyed && g.writable);
    if (remainingGuests.length > 0 && !room.inMatch) {
      // Promote first remaining guest to Host so lobby stays alive until last player leaves
      const [newHostId, newHostSock] = remainingGuests[0];
      room.guests.delete(newHostId);
      room.players.delete('host');
      const promotedInfo = room.players.get(newHostId);
      room.players.delete(newHostId);
      const newHostName = (promotedInfo && promotedInfo.name) || newHostSock._playerName || 'Host';
      room.host = newHostSock;
      room.hostName = newHostName;
      newHostSock._role = 'host';
      newHostSock._peerId = 'host';
      room.players.set('host', {
        id: 'host',
        name: newHostName,
        team: 0,
        slot: 0,
        look: (promotedInfo && promotedInfo.look) || null,
        isHost: true
      });
      sendWs(newHostSock, { type: 'promoted_host', code, hostName: newHostName, cfg: room.cfg, players: getPlayersRoster(room) });
      broadcastToRoom(room, { type: 'room_players', players: getPlayersRoster(room), cfg: room.cfg }, newHostSock);
      broadcastRoomsList();
    } else {
      for (const [, g] of remainingGuests) {
        sendWs(g, { type: 'peer_left', role: 'host', name: room.hostName || 'Anfitrión', inMatch: !!room.inMatch });
        g._roomCode = null;
        g._role = null;
        g._peerId = null;
        g._inMatch = false;
      }
      rooms.delete(code);
      broadcastRoomsList();
    }
  } else if (socket._peerId && room.guests.has(socket._peerId)) {
    const peerId = socket._peerId;
    const pInfo = room.players.get(peerId);
    room.guests.delete(peerId);
    room.players.delete(peerId);
    const roster = getPlayersRoster(room);
    broadcastToRoom(room, {
      type: 'peer_left',
      role: 'guest',
      peerId,
      team: pInfo ? pInfo.team : 1,
      slot: pInfo ? pInfo.slot : 0,
      name: (pInfo && pInfo.name) || socket._playerName || 'Jugador',
      inMatch: !!room.inMatch,
      players: roster
    });
    broadcastToRoom(room, { type: 'room_players', players: roster, cfg: room.cfg });
    if (!room.host || room.host.destroyed) {
      rooms.delete(code);
    }
    broadcastRoomsList();
  }
  socket._roomCode = null;
  socket._role = null;
  socket._peerId = null;
  socket._inMatch = false;
}

function handleMessage(socket, rawText) {
  // Fast-path relay for high-frequency state (host -> all guests) & impulse (guest -> host)
  if (rawText.charCodeAt(0) === 123 && socket._roomCode) {
    if (rawText.startsWith('{"type":"state"')) {
      const room = rooms.get(socket._roomCode);
      if (room && room.host === socket && room.guests.size > 0) {
        const frame = encodeWsFrame(rawText);
        for (const g of room.guests.values()) {
          if (g && !g.destroyed && g.writable) {
            try { g.write(frame); } catch (_) {}
          }
        }
      }
      return;
    }
    if (rawText.startsWith('{"type":"impulse"')) {
      const room = rooms.get(socket._roomCode);
      if (room && socket._role === 'guest' && room.host && !room.host.destroyed && room.host.writable) {
        try { room.host.write(encodeWsFrame(rawText)); } catch (_) {}
      }
      return;
    }
  }

  let msg;
  try {
    msg = JSON.parse(rawText);
  } catch {
    return;
  }

  switch (msg.type) {
    case 'create_room': {
      cleanupClient(socket);
      const code = generateRoomCode();
      const now = Date.now();
      const hostName = String(msg.hostName || 'Host').slice(0, 12);
      const cfg = normalizeCfg(msg.cfg);

      const room = {
        code,
        host: socket,
        guests: new Map(),
        players: new Map(),
        hostName,
        isPublic: msg.isPublic !== false,
        cfg,
        cfgLabel: formatCfgLabel(cfg),
        inMatch: false,
        createdAt: now,
        expiresAt: now + ROOM_TTL_MS
      };
      room.players.set('host', {
        id: 'host',
        name: hostName,
        team: 0,
        slot: 0,
        look: msg.look || null,
        isHost: true
      });
      rooms.set(code, room);
      socket._roomCode = code;
      socket._role = 'host';
      socket._peerId = 'host';
      socket._playerName = hostName;
      socket._inMatch = false;
      sendWs(socket, {
        type: 'room_created',
        code,
        role: 'host',
        peerId: 'host',
        myTeam: 0,
        mySlot: 0,
        cfg,
        players: getPlayersRoster(room),
        lanUrl: `http://${getLocalIP()}:${PORT}`
      });
      broadcastRoomsList();
      break;
    }

    case 'list_rooms': {
      socket._inMatch = false;
      sendWs(socket, { type: 'rooms_list', rooms: getPublicRoomsList() });
      break;
    }

    case 'delete_room': {
      const code = String(msg.code || socket._roomCode || '').trim().toUpperCase();
      const room = rooms.get(code);
      if (room && room.host === socket) {
        cleanupClient(socket);
        sendWs(socket, { type: 'left_room' });
      }
      break;
    }

    case 'join_room': {
      const code = String(msg.code || '').trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) {
        sendWs(socket, { type: 'error', message: `Sala "${code}" no encontrada.` });
        return;
      }
      if (room.inMatch) {
        sendWs(socket, { type: 'error', message: `La partida de "${code}" ya comenzó.` });
        return;
      }
      const maxP = getMaxPlayers(room);
      const assigned = assignNextSlot(room);
      if (!assigned || room.players.size >= maxP) {
        sendWs(socket, { type: 'error', message: `La sala "${code}" ya está llena (${room.players.size}/${maxP}).` });
        return;
      }
      cleanupClient(socket);
      const peerId = 'g_' + crypto.randomBytes(4).toString('hex');
      const rawLookName = msg.look && msg.look.name ? String(msg.look.name).trim() : '';
      const playerName = (rawLookName || String(msg.playerName || 'Jugador')).slice(0, 12);
      const playerInfo = {
        id: peerId,
        name: playerName,
        team: assigned.team,
        slot: assigned.slot,
        look: msg.look || null,
        isHost: false
      };
      room.guests.set(peerId, socket);
      room.players.set(peerId, playerInfo);
      socket._roomCode = code;
      socket._role = 'guest';
      socket._peerId = peerId;
      socket._playerName = playerName;
      socket._inMatch = false;

      const roster = getPlayersRoster(room);
      sendWs(socket, {
        type: 'room_joined',
        code,
        role: 'guest',
        peerId,
        myTeam: assigned.team,
        mySlot: assigned.slot,
        cfg: room.cfg,
        players: roster
      });
      broadcastToRoom(room, { type: 'peer_joined', code, peerId, player: playerInfo, players: roster, cfg: room.cfg }, socket);
      broadcastToRoom(room, { type: 'room_players', players: roster, cfg: room.cfg });
      broadcastRoomsList();
      break;
    }

    case 'swap_team': {
      const room = rooms.get(socket._roomCode);
      if (!room || room.inMatch || socket._role !== 'guest') break;
      const pInfo = room.players.get(socket._peerId);
      if (!pInfo) break;
      const desiredTeam = pInfo.team === 0 ? 1 : 0;
      const open = assignNextSlot(room, desiredTeam);
      if (!open) {
        sendWs(socket, { type: 'error', message: 'El otro equipo ya está completo.' });
        break;
      }
      pInfo.team = open.team;
      pInfo.slot = open.slot;
      sendWs(socket, { type: 'slot_assigned', myTeam: pInfo.team, mySlot: pInfo.slot });
      broadcastToRoom(room, { type: 'room_players', players: getPlayersRoster(room), cfg: room.cfg });
      break;
    }

    case 'start_match': {
      const room = rooms.get(socket._roomCode);
      if (room && room.host === socket) {
        room.inMatch = true;
        socket._inMatch = true;
        for (const g of room.guests.values()) g._inMatch = true;
        const roster = getPlayersRoster(room);
        broadcastToRoom(room, { type: 'start_match', cfg: msg.cfg || room.cfg, players: roster }, socket);
        broadcastRoomsList();
      }
      break;
    }

    case 'end_match': {
      const code = socket._roomCode;
      const room = code && rooms.get(code);
      if (room && room.host === socket) {
        if (room.host) { room.host._roomCode = null; room.host._role = null; room.host._peerId = null; room.host._inMatch = false; }
        for (const g of room.guests.values()) {
          sendWs(g, { type: 'peer_left', role: 'host', name: room.hostName || 'Anfitrión', inMatch: false });
          g._roomCode = null; g._role = null; g._peerId = null; g._inMatch = false;
        }
        rooms.delete(code);
        broadcastRoomsList();
      }
      break;
    }

    case 'leave_room': {
      cleanupClient(socket);
      sendWs(socket, { type: 'left_room' });
      break;
    }

    case 'state': {
      const room = rooms.get(socket._roomCode);
      if (room && room.host === socket) {
        broadcastToRoom(room, msg, socket);
      }
      break;
    }

    case 'impulse': {
      const room = rooms.get(socket._roomCode);
      if (room && socket._role === 'guest' && room.host) {
        sendWs(room.host, msg);
      }
      break;
    }

    case 'round_toast':
    case 'match_over':
    case 'tournament_state':
    case 'goal_clear': {
      const room = rooms.get(socket._roomCode);
      if (room && room.host === socket) {
        broadcastToRoom(room, msg, socket);
      }
      break;
    }

    case 'look': {
      const room = rooms.get(socket._roomCode);
      if (!room) break;
      const pInfo = room.players.get(socket._peerId);
      if (pInfo) {
        pInfo.look = msg.look;
        if (msg.look && msg.look.name) {
          pInfo.name = String(msg.look.name).slice(0, 12);
          if (pInfo.isHost) room.hostName = pInfo.name;
          socket._playerName = pInfo.name;
        }
      }
      broadcastToRoom(room, {
        type: 'look',
        peerId: socket._peerId,
        team: pInfo ? pInfo.team : 0,
        slot: pInfo ? pInfo.slot : 0,
        look: msg.look
      }, socket);
      broadcastToRoom(room, { type: 'room_players', players: getPlayersRoster(room), cfg: room.cfg });
      break;
    }

    case 'sync_rules': {
      const room = rooms.get(socket._roomCode);
      if (room && room.host === socket && msg.cfg) {
        room.cfg = normalizeCfg(msg.cfg);
        reconcileSlotsForCfg(room);
        room.cfgLabel = formatCfgLabel(room.cfg);
        const roster = getPlayersRoster(room);
        broadcastToRoom(room, { type: 'sync_rules', cfg: room.cfg, players: roster }, socket);
        broadcastToRoom(room, { type: 'room_players', players: roster, cfg: room.cfg });
        broadcastRoomsList();
      }
      break;
    }

    case 'ping': {
      sendWs(socket, { type: 'pong', t: msg.t });
      break;
    }
  }
}

// --- HTTP Static Server ---
const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  if (urlPath === '/api/info') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    return res.end(JSON.stringify({ lanUrl: `http://${getLocalIP()}:${PORT}`, port: PORT }));
  }
  let filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404);
      return res.end('Not Found');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      'Pragma': 'no-cache'
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

// --- WebSocket Upgrade Handler ---
server.on('upgrade', (req, socket) => {
  socket.setNoDelay(true);
  const key = req.headers['sec-websocket-key'];
  if (!key) {
    socket.destroy();
    return;
  }

  const accept = crypto
    .createHash('sha1')
    .update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11')
    .digest('base64');

  socket.write(
    'HTTP/1.1 101 Switching Protocols\r\n' +
    'Upgrade: websocket\r\n' +
    'Connection: Upgrade\r\n' +
    `Sec-WebSocket-Accept: ${accept}\r\n\r\n`
  );

  let buffer = Buffer.alloc(0);
  allClients.add(socket);

  socket.on('data', (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);
    while (buffer.length >= 2) {
      const b0 = buffer[0];
      const b1 = buffer[1];
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let payloadLen = b1 & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (buffer.length < 4) return;
        payloadLen = buffer.readUInt16BE(2);
        offset = 4;
      } else if (payloadLen === 127) {
        if (buffer.length < 10) return;
        payloadLen = Number(buffer.readBigUInt64BE(2));
        offset = 10;
      }

      const maskLen = masked ? 4 : 0;
      if (buffer.length < offset + maskLen + payloadLen) return;

      const mask = masked ? buffer.subarray(offset, offset + 4) : null;
      offset += maskLen;

      const payload = Buffer.allocUnsafe(payloadLen);
      for (let i = 0; i < payloadLen; i++) {
        payload[i] = masked ? buffer[offset + i] ^ mask[i % 4] : buffer[offset + i];
      }

      buffer = buffer.subarray(offset + payloadLen);

      if (opcode === 0x8) {
        cleanupClient(socket);
        socket.end();
        return;
      } else if (opcode === 0x9) {
        sendPong(socket, payload);
      } else if (opcode === 0x1) {
        handleMessage(socket, payload.toString('utf8'));
      }
    }
  });

  socket.on('close', () => { allClients.delete(socket); cleanupClient(socket); });
  socket.on('error', () => { allClients.delete(socket); cleanupClient(socket); });
});

function getLocalIP() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) return net.address;
    }
  }
  return '127.0.0.1';
}

server.listen(PORT, '0.0.0.0', () => {
  console.log('====================================================');
  console.log('  A Small World Cup - Multiplayer Server (Up to 5v5)');
  console.log(`  Local: http://localhost:${PORT}`);
  console.log(`  LAN:   http://${getLocalIP()}:${PORT}`);
  console.log('====================================================');
});
