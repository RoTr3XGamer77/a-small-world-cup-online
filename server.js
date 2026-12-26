const http = require('http');
const https = require('https');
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
  const tn = typeof c.tn === 'string' ? c.tn : 'off';
  const rawRd = Number(c.rd) || 1;
  return {
    p1: Math.max(1, Math.min(5, Number(c.p1) || 1)),
    p2: Math.max(1, Math.min(5, Number(c.p2) || 1)),
    pi: Number(c.pi) || 0,
    rd: tn !== 'off' ? Math.max(1, Math.min(2, rawRd)) : rawRd,
    tc: c.tc || 'closest',
    ep: Boolean(c.ep),
    ab: true,
    me: typeof c.me === 'string' ? c.me : 't90',
    tn,
    rg: typeof c.rg === 'string' ? c.rg : 'global',
    privMode: c.privMode === 'approval' ? 'approval' : 'auto'
  };
}

function getPendingJoinsList(room) {
  if (!room || !room.pendingJoins) return [];
  const out = [];
  for (const req of room.pendingJoins.values()) {
    out.push({ id: req.id, name: req.name, look: req.look || null });
  }
  return out;
}

function broadcastSpectatorCount(room) {
  if (!room || !room.spectators) return;
  const payload = { type: 'spectator_count', count: room.spectators.size };
  broadcastToRoom(room, payload, null, true);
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

function broadcastToRoom(room, obj, excludeSocket, includeSpectators = true) {
  const frame = encodeWsFrame(JSON.stringify(obj));
  if (room.host && room.host !== excludeSocket && !room.host.destroyed && room.host.writable) {
    try { room.host.write(frame); } catch (_) {}
  }
  for (const g of room.guests.values()) {
    if (g && g !== excludeSocket && !g.destroyed && g.writable) {
      try { g.write(frame); } catch (_) {}
    }
  }
  if (includeSpectators && room.spectators && room.spectators.size > 0) {
    for (const sp of room.spectators) {
      if (sp && sp !== excludeSocket && !sp.destroyed && sp.writable) {
        try { sp.write(frame); } catch (_) {}
      }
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
    if (r.isPublic) {
      list.push({
        code,
        hostName: r.hostName || 'Host',
        cfgLabel: formatCfgLabel(r.cfg),
        cfg: r.cfg,
        inMatch: !!r.inMatch,
        players: r.players.size,
        maxPlayers: getMaxPlayers(r),
        spectatorCount: r.spectators ? r.spectators.size : 0,
        minsLeft: Math.max(1, Math.ceil((r.expiresAt - now) / 60000))
      });
    }
  }
  return list;
}

function broadcastRoomsList() {
  const list = getPublicRoomsList();
  const autoList = typeof getAutoTournamentsList === 'function' ? getAutoTournamentsList() : [];
  const lanIp = getLocalIP();
  const frame = encodeWsFrame(JSON.stringify({ type: 'rooms_list', rooms: list, autoTournaments: autoList, lanHost: `${lanIp}:${PORT}` }));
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

function cleanupSpectator(socket) {
  const scCode = socket._spectatingCode;
  if (!scCode) return;
  socket._spectatingCode = null;
  const sRoom = rooms.get(scCode);
  if (sRoom && sRoom.spectators && sRoom.spectators.has(socket)) {
    sRoom.spectators.delete(socket);
    broadcastSpectatorCount(sRoom);
  }
}

function cleanupPendingRequest(socket) {
  const pCode = socket._pendingRoomCode;
  if (!pCode) return;
  socket._pendingRoomCode = null;
  const pRoom = rooms.get(pCode);
  if (pRoom && pRoom.pendingJoins && socket._pendingPeerId) {
    pRoom.pendingJoins.delete(socket._pendingPeerId);
    if (pRoom.host && !pRoom.host.destroyed && pRoom.host.writable) {
      sendWs(pRoom.host, { type: 'join_pending_list', pending: getPendingJoinsList(pRoom) });
    }
  }
  socket._pendingPeerId = null;
}

function cleanupClient(socket) {
  cleanupSpectator(socket);
  cleanupPendingRequest(socket);
  const code = socket._roomCode;
  if (!code) return;
  const room = rooms.get(code);
  if (!room) {
    socket._roomCode = null;
    socket._role = null;
    socket._peerId = null;
    return;
  }

  // Tournament match sub-rooms resolve through leaveAutoTournamentOnDisconnect (forfeit win -> return to TORNEO), never normal room kick
  if (room.autoTid && autoTournaments.has(room.autoTid)) {
    if (room.host === socket) room.host = null;
    else if (socket._peerId) room.guests.delete(socket._peerId);
    socket._roomCode = null;
    socket._role = null;
    socket._peerId = null;
    socket._inMatch = false;
    return;
  }

  if (room.host === socket) {
    const oldHostKey = socket._peerId || 'host';
    const oldHostInfo = room.players.get(oldHostKey) || room.players.get('host');
    const oldHostName = (oldHostInfo && oldHostInfo.name) || room.hostName || socket._playerName || 'Anfitrión';
    const remainingGuests = Array.from(room.guests.entries()).filter(([, g]) => g && !g.destroyed && g.writable);
    const maxCap = getMaxPlayers(room);
    if (remainingGuests.length > 0 && (!room.inMatch || (remainingGuests.length === 1 && maxCap <= 2))) {
      // Waiting room OR 1v1 mid-match: keep the SAME room alive, promote surviving guest to Host on Team 0 Slot 0!
      const wasInMatch = !!room.inMatch;
      const [newHostId, newHostSock] = remainingGuests[0];
      room.guests.delete(newHostId);
      room.players.delete(oldHostKey);
      room.players.delete('host');
      const promotedInfo = room.players.get(newHostId);
      room.players.delete(newHostId);
      const newHostName = (promotedInfo && promotedInfo.name) || newHostSock._playerName || 'Host';
      room.host = newHostSock;
      room.hostName = newHostName;
      room.inMatch = false;
      room.expiresAt = Date.now() + ROOM_TTL_MS;
      room.lastVars = null;
      room.lastSnapshotO = null;
      newHostSock._role = 'host';
      newHostSock._peerId = 'host';
      newHostSock._inMatch = false;
      room.players.set('host', {
        id: 'host',
        name: newHostName,
        team: 0,
        slot: 0,
        look: (promotedInfo && promotedInfo.look) || null,
        isHost: true
      });
      for (const [, g] of remainingGuests) {
        if (g !== newHostSock) g._inMatch = false;
      }
      const roster = getPlayersRoster(room);
      sendWs(newHostSock, {
        type: 'promoted_host',
        code,
        leftName: oldHostName,
        hostName: newHostName,
        inMatch: false,
        returnedFrom1v1: wasInMatch,
        myTeam: 0,
        mySlot: 0,
        peerId: 'host',
        cfg: room.cfg,
        players: roster
      });
      broadcastToRoom(room, { type: 'host_migrated', code, leftName: oldHostName, hostName: newHostName, inMatch: false, cfg: room.cfg, players: roster }, newHostSock);
      broadcastToRoom(room, { type: 'room_players', players: roster, cfg: room.cfg }, newHostSock);
      if (wasInMatch && room.spectators) {
        for (const sp of room.spectators) {
          if (sp && !sp.destroyed && sp.writable) {
            sp._spectatingCode = null;
            sendWs(sp, { type: 'spectate_ended', reason: `${oldHostName} se desconectó (1v1).` });
          }
        }
        room.spectators.clear();
      }
      broadcastRoomsList();
    } else if (remainingGuests.length > 0 && room.inMatch) {
      // Multi-player mid-match: keep match LIVE! CPU replaces departed Host's old slot, first remaining guest becomes Host keeping their own (team, slot) & live snapshot!
      const [newHostId, newHostSock] = remainingGuests[0];
      room.guests.delete(newHostId);
      room.players.delete(oldHostKey);
      if (oldHostKey !== 'host') room.players.delete('host');
      const promotedInfo = room.players.get(newHostId);
      const newHostName = (promotedInfo && promotedInfo.name) || newHostSock._playerName || 'Host';
      const keepTeam = promotedInfo ? promotedInfo.team : 1;
      const keepSlot = promotedInfo ? promotedInfo.slot : 0;
      if (promotedInfo) {
        promotedInfo.isHost = true;
      } else {
        room.players.set(newHostId, { id: newHostId, name: newHostName, team: keepTeam, slot: keepSlot, look: null, isHost: true });
      }
      room.host = newHostSock;
      room.hostName = newHostName;
      room.expiresAt = Date.now() + ROOM_TTL_MS;
      newHostSock._role = 'host';
      newHostSock._peerId = newHostId;
      const roster = getPlayersRoster(room);
      const liveSnap = (room.lastSnapshotO || room.lastVars)
        ? { l: 'partita', c: room.lastCfg || null, v: room.lastVars || null, o: room.lastSnapshotO || null }
        : null;
      sendWs(newHostSock, {
        type: 'promoted_host',
        code,
        leftName: oldHostName,
        hostName: newHostName,
        inMatch: true,
        myTeam: keepTeam,
        mySlot: keepSlot,
        peerId: newHostId,
        cfg: room.cfg,
        players: roster,
        snapshot: liveSnap
      });
      broadcastToRoom(room, {
        type: 'host_migrated',
        code,
        leftName: oldHostName,
        hostName: newHostName,
        inMatch: true,
        cfg: room.cfg,
        players: roster
      }, newHostSock);
      broadcastToRoom(room, { type: 'room_players', players: roster, cfg: room.cfg }, newHostSock);
      broadcastRoomsList();
    } else {
      for (const [, g] of remainingGuests) {
        sendWs(g, { type: 'peer_left', role: 'host', name: oldHostName, inMatch: !!room.inMatch });
        g._roomCode = null;
        g._role = null;
        g._peerId = null;
        g._inMatch = false;
      }
      rooms.delete(code);
      if (room.spectators) {
        for (const sp of room.spectators) {
          if (sp && !sp.destroyed && sp.writable) {
            sp._spectatingCode = null;
            sendWs(sp, { type: 'spectate_ended', reason: 'El anfitrión cerró la sala.' });
          }
        }
      }
      if (room.pendingJoins) {
        for (const req of room.pendingJoins.values()) {
          if (req && req.socket) {
            req.socket._pendingRoomCode = null;
            req.socket._pendingPeerId = null;
            sendWs(req.socket, { type: 'join_rejected', code, message: 'Sala cerrada.' });
          }
        }
      }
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
  // Fast-path relay for high-frequency state (host -> all guests & passive spectators) & impulse (guest -> host)
  if (rawText.charCodeAt(0) === 123 && socket._roomCode) {
    if (rawText.startsWith('{"type":"state"')) {
      const room = rooms.get(socket._roomCode);
      if (room && room.host === socket) {
        try {
          const parsed = JSON.parse(rawText);
          if (parsed.c) room.lastCfg = parsed.c;
          if (parsed.v) room.lastVars = Object.assign(room.lastVars || {}, parsed.v);
          if (parsed.o) room.lastSnapshotO = parsed.o;
        } catch (_) {}
        if (room.guests.size > 0 || (room.spectators && room.spectators.size > 0)) {
          const frame = encodeWsFrame(rawText);
          for (const g of room.guests.values()) {
            if (g && !g.destroyed && g.writable) {
              try { g.write(frame); } catch (_) {}
            }
          }
          if (room.spectators && room.spectators.size > 0) {
            for (const sp of room.spectators) {
              if (sp && !sp.destroyed && sp.writable) {
                try { sp.write(frame); } catch (_) {}
              }
            }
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

      const privMode = msg.privMode === 'approval' ? 'approval' : (cfg.privMode || 'auto');
      cfg.privMode = privMode;

      const room = {
        code,
        host: socket,
        guests: new Map(),
        players: new Map(),
        pendingJoins: new Map(),
        spectators: new Set(),
        hostName,
        isPublic: msg.isPublic !== false,
        privMode,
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
        isPublic: room.isPublic,
        privMode: room.privMode,
        cfg,
        players: getPlayersRoster(room),
        lanUrl: `http://${getLocalIP()}:${PORT}`
      });
      broadcastRoomsList();
      break;
    }

    case 'list_rooms': {
      socket._inMatch = false;
      sendWs(socket, {
        type: 'rooms_list',
        rooms: getPublicRoomsList(),
        autoTournaments: getAutoTournamentsList(socket)
      });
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
        sendWs(socket, { type: 'error', message: `La partida de "${code}" ya comenzó. Puedes espectearla.` });
        return;
      }
      const maxP = getMaxPlayers(room);
      const assigned = assignNextSlot(room);
      if (!assigned || room.players.size >= maxP) {
        sendWs(socket, { type: 'error', message: `La sala "${code}" ya está llena (${room.players.size}/${maxP}).` });
        return;
      }
      const rawLookName = msg.look && msg.look.name ? String(msg.look.name).trim() : '';
      const playerName = (rawLookName || String(msg.playerName || 'Jugador')).slice(0, 12);

      // Private Room with Host Approval Mode
      if (!room.isPublic && room.privMode === 'approval') {
        cleanupClient(socket);
        const peerId = 'g_' + crypto.randomBytes(4).toString('hex');
        room.pendingJoins.set(peerId, { id: peerId, name: playerName, look: msg.look || null, socket });
        socket._pendingRoomCode = code;
        socket._pendingPeerId = peerId;
        socket._playerName = playerName;
        sendWs(socket, { type: 'join_pending', code, peerId, hostName: room.hostName || 'Anfitrión' });
        if (room.host && !room.host.destroyed && room.host.writable) {
          sendWs(room.host, {
            type: 'join_request',
            code,
            peerId,
            name: playerName,
            look: msg.look || null,
            pending: getPendingJoinsList(room)
          });
        }
        return;
      }

      cleanupClient(socket);
      const peerId = 'g_' + crypto.randomBytes(4).toString('hex');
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
        players: roster,
        spectatorCount: room.spectators ? room.spectators.size : 0
      });
      broadcastToRoom(room, { type: 'peer_joined', code, peerId, player: playerInfo, players: roster, cfg: room.cfg }, socket);
      broadcastToRoom(room, { type: 'room_players', players: roster, cfg: room.cfg });
      broadcastRoomsList();
      break;
    }

    case 'join_decision': {
      const code = socket._roomCode;
      const room = code && rooms.get(code);
      if (!room || room.host !== socket || !room.pendingJoins) break;
      const peerId = String(msg.peerId || '');
      const req = room.pendingJoins.get(peerId);
      if (!req) {
        sendWs(socket, { type: 'join_pending_list', pending: getPendingJoinsList(room) });
        break;
      }
      room.pendingJoins.delete(peerId);
      const reqSock = req.socket;
      if (reqSock) {
        reqSock._pendingRoomCode = null;
        reqSock._pendingPeerId = null;
      }
      if (!msg.accept || !reqSock || reqSock.destroyed || !reqSock.writable) {
        if (reqSock && !reqSock.destroyed && reqSock.writable) {
          sendWs(reqSock, { type: 'join_rejected', code, message: 'El anfitrión rechazó la solicitud.' });
        }
        sendWs(socket, { type: 'join_pending_list', pending: getPendingJoinsList(room) });
        break;
      }
      if (room.inMatch) {
        sendWs(reqSock, { type: 'join_rejected', code, message: 'La partida ya comenzó.' });
        sendWs(socket, { type: 'join_pending_list', pending: getPendingJoinsList(room) });
        break;
      }
      const maxP = getMaxPlayers(room);
      const assigned = assignNextSlot(room);
      if (!assigned || room.players.size >= maxP) {
        sendWs(reqSock, { type: 'join_rejected', code, message: 'La sala ya se llenó.' });
        sendWs(socket, { type: 'join_pending_list', pending: getPendingJoinsList(room) });
        break;
      }
      const playerInfo = {
        id: peerId,
        name: req.name,
        team: assigned.team,
        slot: assigned.slot,
        look: req.look || null,
        isHost: false
      };
      room.guests.set(peerId, reqSock);
      room.players.set(peerId, playerInfo);
      reqSock._roomCode = code;
      reqSock._role = 'guest';
      reqSock._peerId = peerId;
      reqSock._inMatch = false;
      const roster = getPlayersRoster(room);
      sendWs(reqSock, {
        type: 'room_joined',
        code,
        role: 'guest',
        peerId,
        myTeam: assigned.team,
        mySlot: assigned.slot,
        cfg: room.cfg,
        players: roster,
        spectatorCount: room.spectators ? room.spectators.size : 0
      });
      broadcastToRoom(room, { type: 'peer_joined', code, peerId, player: playerInfo, players: roster, cfg: room.cfg }, reqSock);
      broadcastToRoom(room, { type: 'room_players', players: roster, cfg: room.cfg });
      sendWs(socket, { type: 'join_pending_list', pending: getPendingJoinsList(room) });
      broadcastRoomsList();
      break;
    }

    case 'spectate_room': {
      const code = String(msg.code || '').trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) {
        sendWs(socket, { type: 'error', message: `Partido "${code}" no encontrado o ya terminó.` });
        break;
      }
      cleanupClient(socket);
      if (!room.spectators) room.spectators = new Set();
      room.spectators.add(socket);
      socket._spectatingCode = code;
      socket._inMatch = !!room.inMatch;
      sendWs(socket, {
        type: 'spectate_joined',
        code,
        hostName: room.hostName || 'Anfitrión',
        cfg: room.cfg,
        players: getPlayersRoster(room),
        inMatch: !!room.inMatch,
        spectatorCount: room.spectators.size,
        autoTid: msg.autoTid || null,
        autoMatchId: msg.autoMatchId || null
      });
      broadcastSpectatorCount(room);
      break;
    }

    case 'leave_spectate': {
      cleanupSpectator(socket);
      socket._inMatch = false;
      sendWs(socket, { type: 'left_spectate' });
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

    case 'return_to_lobby': {
      const code = socket._roomCode;
      const room = code && rooms.get(code);
      if (room && room.host === socket) {
        room.inMatch = false;
        room.expiresAt = Date.now() + ROOM_TTL_MS;
        socket._inMatch = false;
        for (const g of room.guests.values()) g._inMatch = false;
        const roster = getPlayersRoster(room);
        broadcastToRoom(room, { type: 'return_to_lobby', code, cfg: room.cfg, players: roster });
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
        if (room.spectators) {
          for (const sp of room.spectators) {
            sendWs(sp, { type: 'spectate_ended', reason: 'El partido finalizó.' });
            sp._spectatingCode = null;
            sp._inMatch = false;
          }
          room.spectators.clear();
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
        if (typeof msg.isPublic === 'boolean') room.isPublic = msg.isPublic;
        if (msg.privMode === 'approval' || msg.privMode === 'auto') {
          room.privMode = msg.privMode;
          room.cfg.privMode = msg.privMode;
        }
        reconcileSlotsForCfg(room);
        room.cfgLabel = formatCfgLabel(room.cfg);
        const roster = getPlayersRoster(room);
        broadcastToRoom(room, { type: 'sync_rules', cfg: room.cfg, players: roster }, socket);
        broadcastToRoom(room, { type: 'room_players', players: roster, cfg: room.cfg });
        broadcastRoomsList();
      }
      break;
    }

    case 'list_auto_tournaments': {
      sendWs(socket, { type: 'auto_tournaments_list', autoTournaments: getAutoTournamentsList(socket) });
      break;
    }

    case 'create_auto_tournament': {
      const validTn = ['grp_4', 'grp_8', 'ko_4', 'ko_6', 'ko_8', 'ko_16', 'ko_32'];
      const tn = validTn.includes(msg.tn) ? msg.tn : null;
      const sizeOpts = [4, 6, 8, 16, 32];
      let targetSize = sizeOpts.includes(Number(msg.size)) ? Number(msg.size) : 8;
      if (tn === 'grp_8' || tn === 'ko_32') targetSize = 32;
      else if (tn === 'grp_4' || tn === 'ko_16') targetSize = 16;
      else if (tn === 'ko_8') targetSize = 8;
      else if (tn === 'ko_6') targetSize = 6;
      else if (tn === 'ko_4') targetSize = 4;
      const rounds = Math.max(1, Math.min(2, Number(msg.rounds) || 1));
      const p1 = Math.max(1, Math.min(5, Number(msg.p1) || 1));
      const p2 = p1;
      const tid = 'FC' + generateRoomCode();
      const playerName = String((msg.look && msg.look.name) || msg.playerName || 'Anfitrión').slice(0, 12);
      const cup = createAutoTournamentRecord({
        tid,
        code: tid.slice(2),
        title: String(msg.title || `COPA ${playerName.slice(0, 8)}`).toUpperCase(),
        isGameHosted: false,
        isPublic: msg.isPublic !== false,
        targetSize,
        tn: tn || `ko_${targetSize}`,
        rounds,
        rg: typeof msg.rg === 'string' ? msg.rg : 'global',
        me: typeof msg.me === 'string' ? msg.me : 't90',
        p1,
        p2,
        ownerName: playerName
      });
      autoTournaments.set(tid, cup);
      addPlayerToAutoTournament(cup, socket, playerName, msg.look || null, true, Boolean(msg.isBot));
      broadcastAutoTournamentsList();
      break;
    }

    case 'convert_room_to_cup': {
      const code = socket._roomCode;
      const room = code && rooms.get(code);
      if (!room || room.host !== socket) break;
      const cfg = normalizeCfg(msg.cfg || room.cfg);
      const tn = (cfg.tn && cfg.tn !== 'off') ? cfg.tn : 'ko_8';
      const targetSize = tn === 'grp_8' || tn === 'ko_32' ? 32 : (tn === 'grp_4' || tn === 'ko_16' ? 16 : (tn === 'ko_4' ? 4 : (tn === 'ko_6' ? 6 : 8)));
      const tid = 'FC' + code;
      const members = [];
      for (const [pid, pInfo] of room.players.entries()) {
        const sk = pid === 'host' ? room.host : room.guests.get(pid);
        if (sk && !sk.destroyed && sk.writable) {
          members.push({ sock: sk, name: pInfo.name || 'Jugador', look: pInfo.look || null, isHost: pid === 'host' });
        }
      }
      rooms.delete(code);
      for (const m of members) {
        m.sock._roomCode = null; m.sock._role = null; m.sock._peerId = null; m.sock._inMatch = false;
      }
      const cup = createAutoTournamentRecord({
        tid, code,
        title: `COPA ${String(room.hostName || 'SALA').slice(0, 8)}`.toUpperCase(),
        isGameHosted: false,
        isPublic: room.isPublic,
        targetSize,
        tn,
        rounds: Math.max(1, Math.min(2, cfg.rd || 1)),
        rg: cfg.rg || 'global',
        me: cfg.me || 't90',
        p1: cfg.p1 || 1,
        p2: cfg.p2 || 1,
        ownerName: room.hostName || 'Anfitrión'
      });
      autoTournaments.set(tid, cup);
      for (const m of members) {
        addPlayerToAutoTournament(cup, m.sock, m.name, m.look, m.isHost, false);
      }
      launchAutoTournamentFromVoting(cup);
      broadcastRoomsList();
      broadcastAutoTournamentsList();
      break;
    }

    case 'join_auto_tournament': {
      const rawKey = String(msg.tid || msg.code || '').trim().toUpperCase();
      let cup = autoTournaments.get(rawKey) || autoTournaments.get('FC' + rawKey);
      if (!cup) {
        for (const c of autoTournaments.values()) {
          if (c.code === rawKey || c.tid === rawKey) { cup = c; break; }
        }
      }
      if (!cup) {
        sendWs(socket, { type: 'error', message: `Torneo "${rawKey}" no encontrado.` });
        break;
      }
      if (cup.status !== 'lobby') {
        sendWs(socket, { type: 'error', message: 'El torneo ya inició.' });
        break;
      }
      const playerName = String((msg.look && msg.look.name) || msg.playerName || 'Jugador').slice(0, 12);
      addPlayerToAutoTournament(cup, socket, playerName, msg.look || null, cup.players.size === 0, Boolean(msg.isBot));
      broadcastAutoTournamentsList();
      break;
    }

    case 'leave_auto_tournament': {
      leaveAutoTournamentOnDisconnect(socket, true);
      broadcastAutoTournamentsList();
      break;
    }

    case 'start_auto_vote': {
      const tid = String(msg.tid || socket._autoTid || '');
      const cup = autoTournaments.get(tid);
      if (cup && cup.status === 'lobby' && cup.players.size >= 1) {
        startAutoTournamentVoting(cup);
        broadcastAutoTournamentsList();
      }
      break;
    }

    case 'vote_auto_tournament': {
      const tid = String(msg.tid || socket._autoTid || '');
      const cup = autoTournaments.get(tid);
      if (!cup || cup.status !== 'voting') break;
      const validMe = ['t90', 't25', 't120', 'gg', 'g3', 'g5'];
      const pick = validMe.includes(msg.me) ? msg.me : 't90';
      const pid = socket._autoPid;
      if (pid && cup.players.has(pid)) {
        cup.votes.set(pid, pick);
        broadcastAutoTournamentState(cup);
      }
      break;
    }

    case 'auto_match_done': {
      const tid = String(msg.tid || socket._autoTid || '');
      const cup = autoTournaments.get(tid);
      if (!cup || cup.status !== 'playing') break;
      const matchId = String(msg.matchId || '');
      const s0 = Math.max(0, Number(msg.s0) || 0);
      const s1 = Math.max(0, Number(msg.s1) || 0);
      const rs = Array.isArray(msg.rs) ? msg.rs : [];
      resolveAutoTournamentMatch(cup, matchId, s0, s1, rs, socket);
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
  if (urlPath === '/api/info' || urlPath === '/api/lan') {
    const lanIp = getLocalIP();
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-store'
    });
    return res.end(JSON.stringify({
      lanIp,
      port: PORT,
      lanHost: `${lanIp}:${PORT}`,
      lanUrl: `http://${lanIp}:${PORT}`
    }));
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
  try { socket.setKeepAlive(true, 10000); } catch (_) {}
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
        leaveAutoTournamentOnDisconnect(socket, true);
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

  const onTcpDrop = () => {
    allClients.delete(socket);
    leaveAutoTournamentOnDisconnect(socket, true);
    cleanupClient(socket);
  };
  socket.on('end', () => { onTcpDrop(); try { socket.destroy(); } catch (_) {} });
  socket.on('close', onTcpDrop);
  socket.on('error', onTcpDrop);
});

// =========================================================================
// SERVER-HOSTED DYNAMIC GAME TOURNAMENTS + FRIEND CUPS + 6S VOTING + SPECTATE
// =========================================================================
const AUTO_CUP_NATIONS = [
  'ARGENTINA', 'BRASIL', 'FRANCIA', 'ESPANA', 'ALEMANIA', 'INGLATERRA',
  'PORTUGAL', 'HOLANDA', 'URUGUAY', 'ITALIA', 'BELGICA', 'CROACIA',
  'COLOMBIA', 'MEXICO', 'JAPON', 'MARRUECOS', 'USA', 'COREA SUR',
  'NIGERIA', 'SUIZA', 'SENEGAL', 'DINAMARCA', 'CHILE', 'ECUADOR',
  'SUECIA', 'POLONIA', 'AUSTRALIA', 'CANADA', 'EGIPTO', 'PERU',
  'ESCOCIA', 'AUSTRIA'
];
const autoTournaments = new Map();

function createAutoTournamentRecord(opts) {
  return {
    tid: opts.tid,
    code: opts.code || opts.tid,
    title: opts.title || 'COPA MUNDIAL EN VIVO',
    isGameHosted: !!opts.isGameHosted,
    isPublic: opts.isPublic !== false,
    ownerName: opts.ownerName || 'JUEGO',
    targetSize: opts.targetSize || 0, // 0 = dynamic based on online players!
    tn: opts.tn || 'ko_8',
    rounds: Math.max(1, Math.min(2, Number(opts.rounds) || 1)),
    rg: opts.rg || 'global',
    me: opts.me || 't90',
    p1: opts.p1 || 1,
    p2: opts.p2 || 1,
    status: 'lobby', // 'lobby' | 'voting' | 'playing' | 'between' | 'champion'
    lobbyStartsAt: 0,
    voteEndsAt: 0,
    betweenEndsAt: 0,
    championAt: 0,
    players: new Map(), // pid -> { pid, name, look, socket, club, alive, isOwner }
    votes: new Map(), // pid -> meId
    phase: 'lobby', // 'groups' | 'qf' | 'sf' | 'final' | 'r16' | 'r32' | 'playin'
    phaseTitle: 'SALA DE TORNEO',
    groups: [],
    matchday: 0,
    bracket: [], // [{ id, a, b, sa, sb, rs, winner, status, roomCode, isCpuOnly, grpIdx }]
    byes: [],
    eliminated: [],
    champion: ''
  };
}

function seedStandingGameCups() {
  if (!autoTournaments.has('GCUP1')) {
    autoTournaments.set('GCUP1', createAutoTournamentRecord({
      tid: 'GCUP1',
      code: 'GCUP1',
      title: 'COPA MUNDIAL DEL JUEGO (1R)',
      isGameHosted: true,
      isPublic: true,
      rounds: 1,
      rg: 'global',
      me: 't90'
    }));
  }
  if (!autoTournaments.has('GCUP2')) {
    autoTournaments.set('GCUP2', createAutoTournamentRecord({
      tid: 'GCUP2',
      code: 'GCUP2',
      title: 'COPA PRO DEL JUEGO (2R)',
      isGameHosted: true,
      isPublic: true,
      rounds: 2,
      rg: 'global',
      me: 'g3'
    }));
  }
}
seedStandingGameCups();

function resetStandingGameCup(cup) {
  const fresh = createAutoTournamentRecord({
    tid: cup.tid,
    code: cup.code,
    title: cup.title,
    isGameHosted: true,
    isPublic: true,
    rounds: cup.rounds,
    rg: cup.rg,
    me: cup.me
  });
  autoTournaments.set(cup.tid, fresh);
}

function computeDynamicPhaseLabel(humanCount, targetSize, tn) {
  if (tn === 'grp_8') return { size: 32, phase: 'groups', title: 'GRUPOS (32 EQ · A-H)' };
  if (tn === 'grp_4') return { size: 16, phase: 'groups', title: 'GRUPOS (16 EQ · A-D)' };
  const sz = targetSize > 0
    ? targetSize
    : (humanCount <= 4 ? 4 : (humanCount <= 8 ? 8 : (humanCount <= 16 ? 16 : 32)));
  if (sz === 32) return { size: 32, phase: 'r32', title: '16AVOS DE FINAL' };
  if (sz === 16) return { size: 16, phase: 'r16', title: 'OCTAVOS DE FINAL' };
  if (sz === 8) return { size: 8, phase: 'qf', title: 'CUARTOS DE FINAL' };
  if (sz === 6) return { size: 6, phase: 'playin', title: 'FASE 6 EQUIPOS' };
  return { size: 4, phase: 'sf', title: 'SEMIFINALES' };
}

function getAutoTournamentsList(forSocket) {
  const now = Date.now();
  const list = [];
  for (const cup of autoTournaments.values()) {
    const isMember = forSocket && forSocket._autoTid === cup.tid;
    if (!cup.isPublic && !isMember) continue;
    const dyn = computeDynamicPhaseLabel(cup.players.size, cup.targetSize, cup.tn);
    list.push({
      tid: cup.tid,
      code: cup.code,
      title: cup.title,
      isGameHosted: cup.isGameHosted,
      isPublic: cup.isPublic,
      ownerName: cup.ownerName,
      status: cup.status,
      playersCount: cup.players.size,
      targetSize: cup.targetSize || dyn.size,
      phasePreview: dyn.title,
      rounds: cup.rounds,
      me: cup.me,
      secsLeft: cup.status === 'voting'
        ? Math.max(0, Math.ceil((cup.voteEndsAt - now) / 1000))
        : (cup.lobbyStartsAt > now ? Math.max(0, Math.ceil((cup.lobbyStartsAt - now) / 1000)) : 0)
    });
  }
  return list;
}

function serializeAutoTournamentState(cup) {
  const now = Date.now();
  const dyn = computeDynamicPhaseLabel(cup.players.size, cup.targetSize, cup.tn);
  const voteCounts = {};
  for (const v of cup.votes.values()) voteCounts[v] = (voteCounts[v] || 0) + 1;
  return {
    tid: cup.tid,
    code: cup.code,
    title: cup.title,
    isGameHosted: cup.isGameHosted,
    isPublic: cup.isPublic,
    ownerName: cup.ownerName,
    status: cup.status,
    phase: cup.status === 'lobby' || cup.status === 'voting' ? dyn.phase : cup.phase,
    phaseTitle: cup.status === 'lobby' || cup.status === 'voting' ? dyn.title : cup.phaseTitle,
    targetSize: cup.targetSize || dyn.size,
    tn: cup.tn || 'ko_8',
    matchday: cup.matchday || 0,
    groups: (cup.groups || []).map((g) => ({
      letter: g.letter,
      rows: g.rows.map((r) => ({ name: r.name, pid: r.pid || null, pj: r.pj, pg: r.pg, pe: r.pe, pp: r.pp, gf: r.gf, gc: r.gc, pts: r.pts }))
    })),
    rounds: cup.rounds,
    me: cup.me,
    p1: cup.p1,
    p2: cup.p2,
    voteEndsAt: cup.voteEndsAt,
    voteSecsLeft: cup.status === 'voting' ? Math.max(0, Math.ceil((cup.voteEndsAt - now) / 1000)) : 0,
    lobbySecsLeft: cup.lobbyStartsAt > now ? Math.max(0, Math.ceil((cup.lobbyStartsAt - now) / 1000)) : 0,
    voteCounts,
    players: Array.from(cup.players.values()).map((p) => ({
      pid: p.pid,
      name: p.name,
      flag: p.club || 'ARGENTINA',
      alive: p.alive !== false,
      isOwner: !!p.isOwner,
      vote: cup.votes.get(p.pid) || null
    })),
    bracket: cup.bracket.map((m) => ({
      id: m.id,
      aName: m.a.name,
      aFlag: m.a.club,
      aPid: m.a.pid || null,
      bName: m.b.name,
      bFlag: m.b.club,
      bPid: m.b.pid || null,
      sa: m.sa,
      sb: m.sb,
      rs: m.rs || [],
      winner: m.winner ? m.winner.name : null,
      status: m.status,
      roomCode: m.roomCode || null,
      isCpuOnly: !!m.isCpuOnly
    })),
    eliminated: cup.eliminated.slice(-16),
    champion: cup.champion || '',
    lastNotice: cup.lastNotice || null
  };
}

function broadcastAutoTournamentState(cup) {
  const payload = serializeAutoTournamentState(cup);
  const frame = encodeWsFrame(JSON.stringify({ type: 'auto_tour_state', cup: payload }));
  for (const p of cup.players.values()) {
    if (p.socket && !p.socket.destroyed && p.socket.writable) {
      try { p.socket.write(frame); } catch (_) {}
    }
  }
}

function broadcastAutoTournamentsList() {
  for (const s of allClients) {
    if (!s.destroyed && s.writable && !s._inMatch) {
      sendWs(s, { type: 'auto_tournaments_list', autoTournaments: getAutoTournamentsList(s) });
    }
  }
}

function addPlayerToAutoTournament(cup, socket, name, look, isOwner, isBot) {
  if (socket._autoTid && socket._autoTid !== cup.tid) {
    leaveAutoTournamentOnDisconnect(socket, false);
  }
  const pid = socket._autoPid || ('at_' + crypto.randomBytes(4).toString('hex'));
  const club = AUTO_CUP_NATIONS[cup.players.size % AUTO_CUP_NATIONS.length];
  cup.players.set(pid, {
    pid,
    name: name || 'Jugador',
    look: look || null,
    socket,
    club,
    alive: true,
    isOwner: !!isOwner,
    isBot: !!isBot
  });
  socket._autoTid = cup.tid;
  socket._autoPid = pid;
  if (cup.isGameHosted && cup.status === 'lobby' && !cup.lobbyStartsAt) {
    cup.lobbyStartsAt = Date.now() + 12000;
  }
  if (!cup.isGameHosted && cup.status === 'lobby' && cup.targetSize > 0 && cup.players.size >= cup.targetSize) {
    startAutoTournamentVoting(cup);
  } else {
    broadcastAutoTournamentState(cup);
  }
}

function leaveAutoTournamentOnDisconnect(socket, shouldBroadcast) {
  const tid = socket._autoTid;
  const pid = socket._autoPid;
  socket._autoTid = null;
  if (!tid || !pid) return;
  const cup = autoTournaments.get(tid);
  if (!cup) return;
  const leaver = cup.players.get(pid);
  const leftName = (leaver && leaver.name) || socket._playerName || 'Jugador';
  const wasOwner = Boolean(leaver && leaver.isOwner);
  cup.players.delete(pid);
  cup.votes.delete(pid);
  if (wasOwner && cup.players.size > 0) {
    const nextOwner = Array.from(cup.players.values()).find((p) => !p.isBot) || Array.from(cup.players.values())[0];
    if (nextOwner) {
      nextOwner.isOwner = true;
      cup.ownerName = nextOwner.name;
      cup.lastNotice = { text: `⚠️ ${leftName} salió · ${nextOwner.name} es nuevo anfitrión`, at: Date.now() };
    }
  } else if (cup.players.size > 0) {
    cup.lastNotice = { text: `⚠️ ${leftName} salió del torneo`, at: Date.now() };
  }
  if (cup.status === 'playing') {
    for (const m of cup.bracket) {
      if (m.status === 'playing' && (m.a.pid === pid || m.b.pid === pid)) {
        const s0 = m.a.pid === pid ? 0 : 1;
        const s1 = m.b.pid === pid ? 0 : 1;
        resolveAutoTournamentMatch(cup, m.id, s0, s1, [{ r: 1, s0, s1 }], null, leftName);
      }
    }
  }
  if (cup.players.size === 0) {
    if (cup.isGameHosted) resetStandingGameCup(cup);
    else autoTournaments.delete(tid);
  } else if (shouldBroadcast) {
    broadcastAutoTournamentState(cup);
  }
}

function startAutoTournamentVoting(cup) {
  cup.status = 'voting';
  cup.lobbyStartsAt = 0;
  cup.voteEndsAt = Date.now() + 6000; // Mandatory 6-second rule voting
  broadcastAutoTournamentState(cup);
}

function simulateCpuScore() {
  const s0 = Math.floor(Math.random() * 4);
  let s1 = Math.floor(Math.random() * 4);
  if (s0 === s1) s1 = s0 + 1;
  return { s0, s1, rs: [{ r: 1, s0, s1 }] };
}

function spawnAutoMatchSubRoom(cup, m) {
  const code = 'AT' + generateRoomCode().slice(0, 3);
  const now = Date.now();
  const aHuman = m.a.isHuman && m.a.pid && cup.players.get(m.a.pid);
  const bHuman = m.b.isHuman && m.b.pid && cup.players.get(m.b.pid);
  // Prefer a real interactive browser over lightweight bot agents as match physics host
  const hostPlayer = (aHuman && !aHuman.isBot)
    ? aHuman
    : ((bHuman && !bHuman.isBot) ? bHuman : (aHuman || bHuman));
  if (!hostPlayer || !hostPlayer.socket || hostPlayer.socket.destroyed) return null;

  const guestPlayer = (hostPlayer === aHuman && bHuman && bHuman.socket && !bHuman.socket.destroyed)
    ? bHuman
    : ((hostPlayer === bHuman && aHuman && aHuman.socket && !aHuman.socket.destroyed) ? aHuman : null);
  const hostSock = hostPlayer.socket;
  cleanupClient(hostSock);

  const cfg = normalizeCfg({
    p1: cup.p1,
    p2: cup.p2,
    pi: 0,
    rd: cup.rounds,
    tc: 'closest',
    ep: false,
    me: cup.me,
    tn: 'off',
    rg: cup.rg
  });

  const room = {
    code,
    host: hostSock,
    guests: new Map(),
    players: new Map(),
    pendingJoins: new Map(),
    spectators: new Set(),
    hostName: hostPlayer.name,
    isPublic: false,
    privMode: 'auto',
    cfg,
    cfgLabel: `${formatCfgLabel(cfg)} TORNEO`,
    inMatch: true,
    autoTid: cup.tid,
    autoMatchId: m.id,
    createdAt: now,
    expiresAt: now + ROOM_TTL_MS
  };
  room.players.set('host', {
    id: 'host',
    name: hostPlayer.name,
    team: 0,
    slot: 0,
    look: hostPlayer.look || null,
    isHost: true
  });
  hostSock._roomCode = code;
  hostSock._role = 'host';
  hostSock._peerId = 'host';
  hostSock._playerName = hostPlayer.name;
  hostSock._inMatch = true;

  if (guestPlayer && guestPlayer.socket) {
    cleanupClient(guestPlayer.socket);
    const gid = 'g_' + crypto.randomBytes(4).toString('hex');
    room.guests.set(gid, guestPlayer.socket);
    room.players.set(gid, {
      id: gid,
      name: guestPlayer.name,
      team: 1,
      slot: 0,
      look: guestPlayer.look || null,
      isHost: false
    });
    guestPlayer.socket._roomCode = code;
    guestPlayer.socket._role = 'guest';
    guestPlayer.socket._peerId = gid;
    guestPlayer.socket._playerName = guestPlayer.name;
    guestPlayer.socket._inMatch = true;
  }

  rooms.set(code, room);
  m.roomCode = code;
  const roster = getPlayersRoster(room);

  sendWs(hostSock, {
    type: 'auto_match_start',
    tid: cup.tid,
    matchId: m.id,
    phaseTitle: cup.phaseTitle,
    code,
    role: 'host',
    myTeam: 0,
    mySlot: 0,
    cfg,
    players: roster,
    aFlag: hostPlayer.club,
    bFlag: (guestPlayer ? guestPlayer.club : m.b.club),
    oppName: guestPlayer ? guestPlayer.name : m.b.name
  });
  if (guestPlayer && guestPlayer.socket) {
    sendWs(guestPlayer.socket, {
      type: 'auto_match_start',
      tid: cup.tid,
      matchId: m.id,
      phaseTitle: cup.phaseTitle,
      code,
      role: 'guest',
      myTeam: 1,
      mySlot: 0,
      cfg,
      players: roster,
      aFlag: hostPlayer.club,
      bFlag: guestPlayer.club,
      oppName: hostPlayer.name
    });
  }
  return room;
}

function buildAutoRoundMatches(cup, contenders, phase, title) {
  cup.phase = phase;
  cup.phaseTitle = title;
  cup.bracket = [];
  cup.byes = [];

  let activePool = contenders.slice();
  if (activePool.length === 6 && phase === 'playin') {
    cup.byes = [activePool.shift(), activePool.shift()];
  }
  for (let i = 0; i + 1 < activePool.length; i += 2) {
    const a = activePool[i];
    const b = activePool[i + 1];
    const mId = `${phase}_${i / 2}`;
    const isCpuOnly = !a.isHuman && !b.isHuman;
    if (isCpuOnly) {
      const sim = simulateCpuScore();
      const win = sim.s0 >= sim.s1 ? a : b;
      const lose = win === a ? b : a;
      cup.eliminated.push({ name: lose.name, flag: lose.club, phase: title });
      cup.bracket.push({ id: mId, a, b, sa: sim.s0, sb: sim.s1, rs: sim.rs, winner: win, status: 'done', roomCode: null, isCpuOnly: true });
    } else {
      const m = { id: mId, a, b, sa: null, sb: null, rs: [], winner: null, status: 'playing', roomCode: null, isCpuOnly: false };
      cup.bracket.push(m);
      spawnAutoMatchSubRoom(cup, m);
    }
  }
  cup.status = 'playing';
  broadcastAutoTournamentState(cup);
  checkAutoTournamentPhaseComplete(cup);
}

function getLateClashBracketOrder(size) {
  if (size === 6) return [0, 1, 4, 2, 5, 3]; // Top 2 humans take opposite Semifinal byes; 3rd/4th play CPUs in opposite Play-ins
  if (size <= 2) return [0, 1];
  const pow2 = Math.pow(2, Math.ceil(Math.log2(size)));
  // Standard BFS binary-tree leaf spread: half0 vs half1 -> quadrants -> eighths -> etc.
  let order = [0, pow2 >> 1];
  let step = pow2 >> 2;
  while (step >= 1) {
    const next = [];
    for (let i = 0; i < order.length; i++) next.push(order[i]);
    for (let i = 0; i < order.length; i++) next.push(order[i] + step);
    order = next;
    step >>= 1;
  }
  return order.filter((idx) => idx < size);
}

function buildAutoGroupMatchday(cup) {
  cup.phase = 'groups';
  cup.phaseTitle = `FASE DE GRUPOS · JORNADA ${cup.matchday} DE 3`;
  cup.bracket = [];
  cup.byes = [];
  const schedules = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
  const sch = schedules[(cup.matchday - 1) % 3] || schedules[0];
  for (let gi = 0; gi < cup.groups.length; gi++) {
    const g = cup.groups[gi];
    for (let mi = 0; mi < sch.length; mi++) {
      const a = g.rows[sch[mi][0]];
      const b = g.rows[sch[mi][1]];
      if (!a || !b) continue;
      const mId = `g${gi}_j${cup.matchday}_${mi}`;
      const isCpuOnly = !a.isHuman && !b.isHuman;
      if (isCpuOnly) {
        const s0 = Math.floor(Math.random() * 4);
        const s1 = Math.floor(Math.random() * 4);
        applyServerGroupResult(g.rows, sch[mi][0], sch[mi][1], s0, s1);
        cup.bracket.push({ id: mId, grpIdx: gi, idxA: sch[mi][0], idxB: sch[mi][1], a, b, sa: s0, sb: s1, rs: [{ r: 1, s0, s1 }], winner: s0 >= s1 ? a : b, status: 'done', roomCode: null, isCpuOnly: true });
      } else {
        const m = { id: mId, grpIdx: gi, idxA: sch[mi][0], idxB: sch[mi][1], a, b, sa: null, sb: null, rs: [], winner: null, status: 'playing', roomCode: null, isCpuOnly: false };
        cup.bracket.push(m);
        spawnAutoMatchSubRoom(cup, m);
      }
    }
  }
  cup.status = 'playing';
  broadcastAutoTournamentState(cup);
  checkAutoTournamentPhaseComplete(cup);
}

function applyServerGroupResult(rows, idxA, idxB, sa, sb) {
  const a = rows[idxA], b = rows[idxB];
  if (!a || !b) return;
  a.pj++; b.pj++;
  a.gf += sa; a.gc += sb;
  b.gf += sb; b.gc += sa;
  if (sa > sb) { a.pg++; a.pts += 3; b.pp++; }
  else if (sb > sa) { b.pg++; b.pts += 3; a.pp++; }
  else { a.pe++; b.pe++; a.pts += 1; b.pts += 1; }
}

function launchAutoTournamentFromVoting(cup) {
  // Tally 6s votes for matchEnd rule
  if (cup.votes.size > 0) {
    const counts = {};
    let bestMe = cup.me;
    let bestCnt = -1;
    for (const v of cup.votes.values()) {
      counts[v] = (counts[v] || 0) + 1;
      if (counts[v] > bestCnt) { bestCnt = counts[v]; bestMe = v; }
    }
    cup.me = bestMe;
  }

  const humans = Array.from(cup.players.values()).map((p) => {
    p.alive = true;
    return { pid: p.pid, name: p.name, club: p.club || 'ARGENTINA', isHuman: true };
  });
  // Shuffle human order fairly so seeds aren't static, while keeping them maximally apart across bracket halves!
  for (let i = humans.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = humans[i]; humans[i] = humans[j]; humans[j] = t;
  }

  const dyn = computeDynamicPhaseLabel(humans.length, cup.targetSize, cup.tn);
  const usedNations = new Set(humans.map((h) => h.club));
  const cpuNations = AUTO_CUP_NATIONS.filter((n) => !usedNations.has(n));
  const cpus = [];
  let cpuIdx = 0;
  while (humans.length + cpus.length < dyn.size) {
    const nation = cpuNations[cpuIdx % cpuNations.length] || `CPU-${cpuIdx + 1}`;
    cpuIdx++;
    cpus.push({ pid: null, name: nation, club: nation, isHuman: false });
  }
  for (let i = cpus.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = cpus[i]; cpus[i] = cpus[j]; cpus[j] = t;
  }

  cup.eliminated = [];
  cup.champion = '';

  if (dyn.phase === 'groups') {
    const numG = dyn.size === 32 ? 8 : 4;
    cup.groups = [];
    for (let g = 0; g < numG; g++) {
      cup.groups.push({ letter: String.fromCharCode(65 + g), rows: [null, null, null, null] });
    }
    // Distribute humans across distinct groups on opposite bracket halves first (e.g. A vs B so A1 & B1 clash ONLY in Final!)
    let hi = 0;
    for (let r = 0; r < 4 && hi < humans.length; r++) {
      for (let g = 0; g < numG && hi < humans.length; g++) {
        cup.groups[g].rows[r] = Object.assign({ pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 }, humans[hi++]);
      }
    }
    let ci = 0;
    for (let g = 0; g < numG; g++) {
      for (let r = 0; r < 4; r++) {
        if (!cup.groups[g].rows[r]) {
          cup.groups[g].rows[r] = Object.assign({ pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 }, cpus[ci++]);
        }
      }
    }
    cup.matchday = 1;
    buildAutoGroupMatchday(cup);
    return;
  }

  cup.groups = [];
  cup.matchday = 0;
  const slots = new Array(dyn.size).fill(null);
  const spread = getLateClashBracketOrder(dyn.size);
  for (let i = 0; i < humans.length && i < spread.length; i++) {
    slots[spread[i]] = humans[i];
  }
  let ci = 0;
  for (let i = 0; i < dyn.size; i++) {
    if (!slots[i]) slots[i] = cpus[ci++];
  }
  buildAutoRoundMatches(cup, slots, dyn.phase, dyn.title);
}

function resolveAutoTournamentMatch(cup, matchId, s0, s1, rs, reporterSocket, forfeitByName) {
  const m = cup.bracket.find((x) => x.id === matchId);
  if (!m || m.status === 'done') return;
  const isGrp = cup.phase === 'groups' && typeof m.grpIdx === 'number' && cup.groups[m.grpIdx];
  const finalS0 = (!isGrp && s0 === s1) ? s0 + 1 : s0;
  const finalS1 = s1;
  m.sa = finalS0;
  m.sb = finalS1;
  m.rs = Array.isArray(rs) && rs.length ? rs : [{ r: 1, s0: finalS0, s1: finalS1 }];
  m.winner = finalS0 > finalS1 ? m.a : m.b;
  const loser = m.winner === m.a ? m.b : m.a;
  m.status = 'done';

  if (isGrp) {
    applyServerGroupResult(cup.groups[m.grpIdx].rows, m.idxA, m.idxB, finalS0, finalS1);
  } else {
    if (loser && loser.pid && cup.players.has(loser.pid)) {
      cup.players.get(loser.pid).alive = false;
    }
    cup.eliminated.push({ name: loser.name, flag: loser.club, phase: cup.phaseTitle });
  }

  // Clean up match sub-room cleanly and pull players back to tournament waiting hub!
  if (m.roomCode && rooms.has(m.roomCode)) {
    const r = rooms.get(m.roomCode);
    const participants = [r.host, ...Array.from(r.guests.values()), ...(r.spectators ? Array.from(r.spectators) : [])];
    const doneReason = forfeitByName ? `⚠️ ${forfeitByName} salió · Ganaste por abandono` : '';
    for (const sock of participants) {
      if (sock && !sock.destroyed && sock.writable) {
        sock._roomCode = null;
        sock._role = null;
        sock._peerId = null;
        sock._spectatingCode = null;
        sock._inMatch = false;
        sendWs(sock, { type: 'auto_match_finished', tid: cup.tid, matchId: m.id, winnerName: m.winner.name, reason: doneReason });
      }
    }
    rooms.delete(m.roomCode);
    m.roomCode = null;
  }

  broadcastAutoTournamentState(cup);
  checkAutoTournamentPhaseComplete(cup);
}

function checkAutoTournamentPhaseComplete(cup) {
  if (cup.status !== 'playing') return;
  if (cup.bracket.some((m) => m.status !== 'done')) return;

  if (cup.phase === 'groups') {
    cup.status = 'between';
    cup.betweenEndsAt = Date.now() + 4500;
    broadcastAutoTournamentState(cup);
    return;
  }

  const winners = [...(cup.byes || []), ...cup.bracket.map((m) => m.winner).filter(Boolean)];
  if (winners.length <= 1) {
    cup.status = 'champion';
    cup.champion = winners[0] ? winners[0].name : cup.ownerName;
    cup.championAt = Date.now();
    broadcastAutoTournamentState(cup);
    broadcastAutoTournamentsList();
    return;
  }
  cup.status = 'between';
  cup.betweenEndsAt = Date.now() + 5000;
  broadcastAutoTournamentState(cup);
}

setInterval(() => {
  const now = Date.now();
  for (const cup of autoTournaments.values()) {
    if (cup.status === 'lobby' && cup.lobbyStartsAt > 0 && now >= cup.lobbyStartsAt) {
      if (cup.players.size >= 1) startAutoTournamentVoting(cup);
      else cup.lobbyStartsAt = 0;
    } else if (cup.status === 'voting' && now >= cup.voteEndsAt) {
      launchAutoTournamentFromVoting(cup);
      broadcastAutoTournamentsList();
    } else if (cup.status === 'between' && now >= cup.betweenEndsAt) {
      if (cup.phase === 'groups') {
        if (cup.matchday < 3) {
          cup.matchday++;
          buildAutoGroupMatchday(cup);
        } else {
          // Cross-seed group qualifiers so Group A winner (Top Half) vs Group B winner (Bottom Half) NEVER clash before Final!
          const firsts = [], seconds = [];
          const qualIds = new Set();
          for (let g = 0; g < cup.groups.length; g++) {
            const sorted = cup.groups[g].rows.slice().sort((x, y) => (y.pts - x.pts) || ((y.gf - y.gc) - (x.gf - x.gc)) || (y.gf - x.gf));
            cup.groups[g].rows = sorted;
            firsts.push(sorted[0]);
            seconds.push(sorted[1]);
            qualIds.add(sorted[0].pid || sorted[0].name);
            qualIds.add(sorted[1].pid || sorted[1].name);
            for (let er = 2; er < sorted.length; er++) {
              const out = sorted[er];
              if (out.pid && cup.players.has(out.pid)) cup.players.get(out.pid).alive = false;
              cup.eliminated.push({ name: out.name, flag: out.club, phase: `GRP ${cup.groups[g].letter}` });
            }
          }
          const topHalf = [], botHalf = [];
          for (let g = 0; g < cup.groups.length; g += 2) {
            topHalf.push(firsts[g], seconds[g + 1] || seconds[g]);
            botHalf.push(firsts[g + 1] || firsts[g], seconds[g]);
          }
          const nextKo = topHalf.concat(botHalf);
          const nextPhase = nextKo.length > 8 ? 'r16' : 'qf';
          const nextTitle = nextKo.length > 8 ? 'OCTAVOS DE FINAL' : 'CUARTOS DE FINAL';
          buildAutoRoundMatches(cup, nextKo, nextPhase, nextTitle);
        }
        continue;
      }
      const byeList = cup.byes || [];
      const bWinners = cup.bracket.map((m) => m.winner).filter(Boolean);
      // For 6-team playin -> Semis: keep the 2 top seeds on opposite semifinal halves so humans only clash in the Final!
      const nextContenders = (byeList.length === 2 && bWinners.length === 2)
        ? [byeList[0], bWinners[1], byeList[1], bWinners[0]]
        : [...byeList, ...bWinners];
      let nextPhase = 'final';
      let nextTitle = 'GRAN FINAL';
      if (nextContenders.length > 8) { nextPhase = 'r16'; nextTitle = 'OCTAVOS DE FINAL'; }
      else if (nextContenders.length > 4) { nextPhase = 'qf'; nextTitle = 'CUARTOS DE FINAL'; }
      else if (nextContenders.length > 2) { nextPhase = 'sf'; nextTitle = 'SEMIFINALES'; }
      buildAutoRoundMatches(cup, nextContenders, nextPhase, nextTitle);
    } else if (cup.status === 'champion' && cup.isGameHosted && now - cup.championAt > 18000) {
      resetStandingGameCup(cup);
      broadcastAutoTournamentsList();
    }
  }
}, 500);

function getLocalIP() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) return net.address;
    }
  }
  return '127.0.0.1';
}

function publishLanHubBeacon() {
  try {
    const lanIp = getLocalIP();
    const body = JSON.stringify({ lanIp, port: Number(PORT), host: `${lanIp}:${PORT}`, updatedAt: Date.now() });
    const req = https.request('https://aswc-online-default-rtdb.firebaseio.com/lan_hub.json', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }
    });
    req.on('error', () => {});
    req.write(body);
    req.end();
  } catch (_) {}
}

server.listen(PORT, '0.0.0.0', () => {
  console.log('====================================================');
  console.log('  A Small World Cup - Multiplayer Server (Up to 5v5)');
  console.log(`  Local: http://localhost:${PORT}`);
  console.log(`  LAN:   http://${getLocalIP()}:${PORT}`);
  console.log('====================================================');
  publishLanHubBeacon();
  setInterval(publishLanHubBeacon, 25000);
});
