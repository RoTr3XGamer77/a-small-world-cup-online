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
    header[0] = 0x81; // FIN + text frame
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

// --- Rooms state (with 30-minute auto-expiration) ---
const ROOM_TTL_MS = 30 * 60 * 1000;
const rooms = new Map(); // code -> { code, host, guest, hostName, isPublic, cfgLabel, createdAt, expiresAt }
const allClients = new Set();

function getPublicRoomsList() {
  const now = Date.now();
  const list = [];
  for (const [code, r] of rooms.entries()) {
    if (now >= r.expiresAt || !r.host || r.host.destroyed || !r.host.writable) {
      rooms.delete(code);
      continue;
    }
    if (r.guest && (r.guest.destroyed || !r.guest.writable)) {
      r.guest = null;
    }
    if (r.isPublic && !r.inMatch) {
      list.push({
        code,
        hostName: r.hostName || 'Host',
        cfgLabel: r.cfgLabel || '1v1',
        players: r.guest ? 2 : 1,
        minsLeft: Math.max(1, Math.ceil((r.expiresAt - now) / 60000))
      });
    }
  }
  return list;
}

function broadcastRoomsList() {
  const list = getPublicRoomsList();
  for (const s of allClients) {
    if (!s.destroyed && s.writable && !s._inMatch) {
      sendWs(s, { type: 'rooms_list', rooms: list });
    }
  }
}

setInterval(() => {
  const now = Date.now();
  let changed = false;
  for (const [code, room] of rooms.entries()) {
    if (now >= room.expiresAt) {
      if (room.host) { sendWs(room.host, { type: 'room_expired', code }); room.host._roomCode = null; room.host._role = null; }
      if (room.guest) { sendWs(room.guest, { type: 'room_expired', code }); room.guest._roomCode = null; room.guest._role = null; }
      rooms.delete(code);
      changed = true;
    }
  }
  if (changed) broadcastRoomsList();
}, 30000);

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
  if (!room) return;

  if (room.host === socket) {
    if (room.guest && !room.guest.destroyed && room.guest.writable && !room.inMatch) {
      // Promote remaining player to Host so room stays alive until last player leaves
      const newHost = room.guest;
      room.host = newHost;
      room.guest = null;
      newHost._role = 'host';
      room.hostName = newHost._playerName || 'Host';
      sendWs(newHost, { type: 'promoted_host', code, hostName: room.hostName });
      broadcastRoomsList();
    } else {
      if (room.guest) {
        sendWs(room.guest, { type: 'peer_left', role: 'host' });
        room.guest._roomCode = null;
        room.guest._role = null;
      }
      rooms.delete(code);
      broadcastRoomsList();
    }
  } else if (room.guest === socket) {
    room.guest = null;
    if (room.host && !room.host.destroyed) {
      sendWs(room.host, { type: 'peer_left', role: 'guest' });
    } else {
      rooms.delete(code);
    }
    broadcastRoomsList();
  }
  socket._roomCode = null;
  socket._role = null;
}

function handleMessage(socket, rawText) {
  // Fast-path relay for high-frequency state & impulse frames (zero JSON parse/stringify)
  if (rawText.charCodeAt(0) === 123 && socket._roomCode) {
    if (rawText.startsWith('{"type":"state"')) {
      const room = rooms.get(socket._roomCode);
      if (room && room.host === socket && room.guest && !room.guest.destroyed && room.guest.writable) {
        try { room.guest.write(encodeWsFrame(rawText)); } catch (_) {}
      }
      return;
    }
    if (rawText.startsWith('{"type":"impulse"')) {
      const room = rooms.get(socket._roomCode);
      if (room && room.guest === socket && room.host && !room.host.destroyed && room.host.writable) {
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
      rooms.set(code, {
        code,
        host: socket,
        guest: null,
        hostName: String(msg.hostName || 'Host').slice(0, 12),
        isPublic: msg.isPublic !== false,
        cfgLabel: String(msg.cfgLabel || '1v1').slice(0, 20),
        createdAt: now,
        expiresAt: now + ROOM_TTL_MS
      });
      socket._roomCode = code;
      socket._role = 'host';
      sendWs(socket, { type: 'room_created', code, role: 'host', lanUrl: `http://${getLocalIP()}:${PORT}` });
      broadcastRoomsList();
      break;
    }

    case 'list_rooms': {
      sendWs(socket, { type: 'rooms_list', rooms: getPublicRoomsList() });
      break;
    }

    case 'delete_room': {
      const code = String(msg.code || socket._roomCode || '').trim().toUpperCase();
      const room = rooms.get(code);
      if (room && room.host === socket) {
        if (room.guest && !room.guest.destroyed && room.guest.writable && !room.inMatch) {
          const newHost = room.guest;
          room.host = newHost;
          room.guest = null;
          newHost._role = 'host';
          room.hostName = newHost._playerName || 'Host';
          sendWs(newHost, { type: 'promoted_host', code, hostName: room.hostName });
        } else {
          if (room.guest) {
            sendWs(room.guest, { type: 'peer_left', role: 'host' });
            room.guest._roomCode = null;
            room.guest._role = null;
          }
          rooms.delete(code);
        }
        socket._roomCode = null;
        socket._role = null;
        sendWs(socket, { type: 'left_room' });
        broadcastRoomsList();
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
      if (room.guest && room.guest !== socket) {
        sendWs(socket, { type: 'error', message: `La sala "${code}" ya está llena (2/2).` });
        return;
      }
      cleanupClient(socket);
      room.guest = socket;
      socket._roomCode = code;
      socket._role = 'guest';
      socket._playerName = String(msg.playerName || 'Jugador').slice(0, 12);
      sendWs(socket, { type: 'room_joined', code, role: 'guest' });
      sendWs(room.host, { type: 'peer_joined', code });
      broadcastRoomsList();
      break;
    }

    case 'start_match': {
      const room = rooms.get(socket._roomCode);
      if (room && room.host === socket) {
        room.inMatch = true;
        if (room.guest && !room.guest.destroyed && room.guest.writable) {
          sendWs(room.guest, { type: 'start_match', cfg: msg.cfg || null });
        }
        broadcastRoomsList();
      }
      break;
    }

    case 'end_match': {
      const code = socket._roomCode;
      const room = code && rooms.get(code);
      if (room) {
        if (room.host) { room.host._roomCode = null; room.host._role = null; }
        if (room.guest) { room.guest._roomCode = null; room.guest._role = null; }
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
      if (room && room.host === socket && room.guest) {
        sendWs(room.guest, msg);
      }
      break;
    }

    case 'impulse': {
      const room = rooms.get(socket._roomCode);
      if (room && room.guest === socket && room.host) {
        sendWs(room.host, msg);
      }
      break;
    }

    case 'look':
    case 'round_toast':
    case 'match_over': {
      const room = rooms.get(socket._roomCode);
      if (!room) break;
      const target = room.host === socket ? room.guest : room.host;
      if (target) sendWs(target, msg);
      break;
    }

    case 'sync_rules': {
      const room = rooms.get(socket._roomCode);
      if (room && room.host === socket && msg.cfg) {
        const pitchWord = msg.cfg.pi === 2 ? 'epica' : msg.cfg.pi === 1 ? 'larga' : 'normal';
        room.cfgLabel = `${msg.cfg.p1 || 1}v${msg.cfg.p2 || 1} ${pitchWord}`;
        if (room.guest && !room.guest.destroyed && room.guest.writable) {
          sendWs(room.guest, { type: 'sync_rules', cfg: msg.cfg });
        }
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
  console.log('  A Small World Cup - Multiplayer Server');
  console.log(`  Local: http://localhost:${PORT}`);
  console.log(`  LAN:   http://${getLocalIP()}:${PORT}`);
  console.log('====================================================');
});
