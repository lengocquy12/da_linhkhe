import { createServer as createHttpServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createWorld } from './world.mjs';

const PUBLIC = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
  ['/game.js', ['game.js', 'text/javascript; charset=utf-8']],
  ['/motion.mjs', ['motion.mjs', 'text/javascript; charset=utf-8']],
  ['/render.mjs', ['render.mjs', 'text/javascript; charset=utf-8']],
  ['/valley-pixel.png', ['valley-pixel.png', 'image/png']],
  ['/actors-pixel.png', ['actors-pixel.png', 'image/png']],
  ['/hero-van-trieu.png', ['hero-van-trieu.png', 'image/png']],
]);
const SESSION_GRACE = 30_000;

function json(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body));
}

async function readJson(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 4096) throw new Error('Request too large');
    chunks.push(chunk);
  }
  const value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Expected an object');
  return value;
}

export function createServer() {
  let previous = Date.now();
  const world = createWorld();
  const sessions = new Map();

  function sendSnapshot(session) {
    if (!session.stream || session.stream.destroyed || session.stream.writableEnded) return;
    if (session.stream.writableLength >= 192_000) {
      session.stream.destroy();
      return;
    }
    session.stream.write('data: ' + JSON.stringify(world.snapshot(session.player)) + '\n\n');
  }

  async function route(request, response) {
    const url = new URL(request.url, 'http://localhost');
    if (request.method === 'GET' && url.pathname === '/health') {
      json(response, 200, { ok: true, players: [...sessions.values()].filter(session => session.stream).length });
      return;
    }
    if (request.method === 'GET' && PUBLIC.has(url.pathname)) {
      const [name, contentType] = PUBLIC.get(url.pathname);
      const asset = await readFile(new URL('./public/' + name, import.meta.url));
      response.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'no-cache' });
      response.end(asset);
      return;
    }
    if (request.method === 'POST' && url.pathname === '/api/join') {
      if (sessions.size >= 24) { json(response, 503, { error: 'Cốc đang đầy, hãy thử lại sau.' }); return; }
      const body = await readJson(request);
      const name = typeof body.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : '';
      if (name.length < 2 || name.length > 20) {
        json(response, 400, { error: 'Tên cần có từ 2 đến 20 ký tự.' });
        return;
      }
      const player = world.addPlayer(name);
      const token = randomUUID();
      sessions.set(token, { player, stream: null, expiresAt: Date.now() + SESSION_GRACE });
      json(response, 201, { token, id: player.id });
      return;
    }
    if (request.method === 'GET' && url.pathname === '/api/events') {
      const session = sessions.get(url.searchParams.get('token'));
      if (!session) { json(response, 401, { error: 'Phiên chơi đã hết hạn.' }); return; }
      const old = session.stream;
      session.stream = response;
      old?.end();
      response.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'X-Accel-Buffering': 'no',
      });
      response.on('close', () => {
        if (session.stream !== response) return;
        session.stream = null;
        session.expiresAt = Date.now() + SESSION_GRACE;
        world.disconnect(session.player);
      });
      world.connect(session.player);
      sendSnapshot(session);
      return;
    }
    if (request.method === 'POST' && url.pathname === '/api/input') {
      const token = request.headers.authorization?.match(/^Bearer ([a-f0-9-]+)$/i)?.[1];
      const session = sessions.get(token);
      if (!session?.stream) { json(response, 401, { error: 'Phiên chơi đã hết hạn.' }); return; }
      world.input(session.player, await readJson(request));
      response.writeHead(204).end();
      return;
    }
    json(response, 404, { error: 'Không tìm thấy.' });
  }

  const server = createHttpServer((request, response) => {
    route(request, response).catch(error => {
      if (response.headersSent) { response.end(); return; }
      if (error.code === 'ENOENT') { json(response, 404, { error: 'Không tìm thấy tệp.' }); return; }
      json(response, 400, { error: 'Yêu cầu không hợp lệ.' });
    });
  });
  const loop = setInterval(() => {
    const now = Date.now();
    world.step(now, Math.min(0.1, (now - previous) / 1000));
    previous = now;
    for (const [token, session] of sessions) {
      if (!session.stream && session.expiresAt <= now) {
        world.remove(session.player);
        sessions.delete(token);
      } else {
        sendSnapshot(session);
      }
    }
  }, 65);
  loop.unref();
  server.on('close', () => clearInterval(loop));
  return server;
}

if (typeof process !== 'undefined' && process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const host = process.env.LINH_KHE_HOST || '127.0.0.1';
  const port = Number(process.env.LINH_KHE_PORT || 4173);
  const server = createServer();
  server.listen(port, host, () => {
    const actualPort = server.address().port;
    console.log('Linh Khê: http://localhost:' + actualPort);
    if (host === '0.0.0.0') {
      const addresses = Object.values(networkInterfaces()).flat().filter(entry =>
        entry && !entry.internal && (entry.family === 'IPv4' || entry.family === 4));
      for (const entry of addresses) console.log('LAN: http://' + entry.address + ':' + actualPort);
    }
  });
}
