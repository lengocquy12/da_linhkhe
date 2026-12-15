import { createServer as createHttpServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createWorld, SESSION_GRACE } from './world.mjs';
import { MONSTERS } from './campaign-data.mjs';
import { buildBestiary } from './bestiary.mjs';
import { createSaves, isSaveKey } from './saves.mjs';
import { MONSTER_FIELDS, PACKED_ACTORS, PLAYER_FIELDS, packActor } from './public/network-frame.mjs';

const PUBLIC = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
  ['/martial.css', ['martial.css', 'text/css; charset=utf-8']],
  ['/game.js', ['game.js', 'text/javascript; charset=utf-8']],
  ['/hud-chat.mjs', ['hud-chat.mjs', 'text/javascript; charset=utf-8']],
  ['/field-hud.mjs', ['field-hud.mjs', 'text/javascript; charset=utf-8']],
  ['/hud-art.mjs', ['hud-art.mjs', 'text/javascript; charset=utf-8']],
  ['/field-hud.css', ['field-hud.css', 'text/css; charset=utf-8']],
  ['/network-frame.mjs', ['network-frame.mjs', 'text/javascript; charset=utf-8']],
  ['/motion.mjs', ['motion.mjs', 'text/javascript; charset=utf-8']],
  ['/render.mjs', ['render.mjs', 'text/javascript; charset=utf-8']],
  ['/gfx-01.mjs', ['gfx-01.mjs', 'text/javascript; charset=utf-8']],
  ['/gfx-sluice.mjs', ['gfx-sluice.mjs', 'text/javascript; charset=utf-8']],
  ['/gfx-spells.mjs', ['gfx-spells.mjs', 'text/javascript; charset=utf-8']],
  ['/vendor/three-0.169.0.mjs', ['vendor/three-0.169.0.mjs', 'text/javascript; charset=utf-8']],
  ['/vendor/three-LICENSE.txt', ['vendor/three-LICENSE.txt', 'text/plain; charset=utf-8']],
  ['/act-one-scene.mjs', ['act-one-scene.mjs', 'text/javascript; charset=utf-8']],
  ['/duoc-thuyen-scene.mjs', ['duoc-thuyen-scene.mjs', 'text/javascript; charset=utf-8']],
  ['/act-two-scene.mjs', ['act-two-scene.mjs', 'text/javascript; charset=utf-8']],
  ['/act-three-scene.mjs', ['act-three-scene.mjs', 'text/javascript; charset=utf-8']],
  ['/act-four-scene.mjs', ['act-four-scene.mjs', 'text/javascript; charset=utf-8']],
  ['/final-realms-scene.mjs', ['final-realms-scene.mjs', 'text/javascript; charset=utf-8']],
  ['/quest-guide.mjs', ['quest-guide.mjs', 'text/javascript; charset=utf-8']],
  ['/quests.css', ['quests.css', 'text/css; charset=utf-8']],
  ['/character-panel.css', ['character-panel.css', 'text/css; charset=utf-8']],
  ['/terrain.mjs', ['terrain.mjs', 'text/javascript; charset=utf-8']],
  ['/actor-art.mjs', ['actor-art.mjs', 'text/javascript; charset=utf-8']],
  ['/regional-boss-art.mjs', ['regional-boss-art.mjs', 'text/javascript; charset=utf-8']],
  ['/regional-boss-effects.mjs', ['regional-boss-effects.mjs', 'text/javascript; charset=utf-8']],
  ['/pixel-effects.mjs', ['pixel-effects.mjs', 'text/javascript; charset=utf-8']],
  ['/pixelfx.mjs', ['pixelfx.mjs', 'text/javascript; charset=utf-8']],
  ['/pixelfx-atlases.mjs', ['pixelfx-atlases.mjs', 'text/javascript; charset=utf-8']],
  ['/combat-pixelfx.mjs', ['combat-pixelfx.mjs', 'text/javascript; charset=utf-8']],
  ['/skill-art.mjs', ['skill-art.mjs', 'text/javascript; charset=utf-8']],
  ['/profile-panels.mjs', ['profile-panels.mjs', 'text/javascript; charset=utf-8']],
  ['/linh-lo-panel.mjs', ['linh-lo-panel.mjs', 'text/javascript; charset=utf-8']],
  ['/linh-lo.css', ['linh-lo.css', 'text/css; charset=utf-8']],
  ['/bestiary.mjs', ['bestiary.mjs', 'text/javascript; charset=utf-8']],
  ['/bestiary.css', ['bestiary.css', 'text/css; charset=utf-8']],
  ['/valley-pixel.png', ['valley-pixel.png', 'image/png']],
  ['/actors-pixel.png', ['actors-pixel.png', 'image/png']],
  ['/hero-van-trieu.png', ['hero-van-trieu.png', 'image/png']],
  ['/art/npc-linh-khe.png', ['art/npc-linh-khe.png', 'image/png']],
  ['/art/pham-gioi-atlas.webp', ['art/pham-gioi-atlas.webp', 'image/webp']],
  ['/art/character-valley.webp', ['art/character-valley.webp', 'image/webp']],
  ['/art/skill-icons.png', ['art/skill-icons.png', 'image/png']],
  ['/art/pixelfx-atlas.png', ['art/pixelfx-atlas.png', 'image/png']],
  ['/art/pixelfx-terrain.png', ['art/pixelfx-terrain.png', 'image/png']],
  ['/art/pixelfx-energy.png', ['art/pixelfx-energy.png', 'image/png']],
  ['/art/pixelfx-hunt.png', ['art/pixelfx-hunt.png', 'image/png']],
  ['/art/pixelfx-LICENSE.txt', ['art/pixelfx-LICENSE.txt', 'text/plain; charset=utf-8']],
]);
for (const name of [
  'kiem_tu', 'phap_tu', 'the_tu', 'phu_tu', 'tran_tu', 'ngu_thu', 'lang-suong', 'moc-anh',
  'ban-can', 'ham-toa', 'stone', 'shoal', 'tide', 'mist', 'rift', 'storm', 'bach-cot-huyen-giao',
]) {
  PUBLIC.set('/art/' + name + '.png', ['art/' + name + '.png', 'image/png']);
}
for (const [id, monster] of Object.entries(MONSTERS)) {
  if (monster.rank !== 'regional-boss') continue;
  const asset = 'art/region-bosses/' + id + '.png';
  PUBLIC.set('/' + asset, [asset, 'image/png']);
}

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

export const MAX_SESSIONS = 1000;
const CROWD_SESSIONS = 32;
const SIMULATION_MS = 65;
const CAMPAIGN_REFRESH_MS = 4000;
const CAMPAIGN_CHANGE_MS = 350;
const BROADCAST_SLICE_MS = 11;
const STREAM_STALL_MS = 15_000;
const STREAM_BACKPRESSURE_BYTES = 192_000;
const CHAT_MAX_LENGTH = 160;
const CHAT_COOLDOWN_MS = 1_000;
const CHAT_MAP_LIMIT = 8;
const CHAT_MAP_WINDOW_MS = 1_000;

const streamIsOpen = stream => stream && !stream.destroyed && !stream.writableEnded;
const streamHasBackpressure = stream =>
  stream.writableNeedDrain || stream.writableLength >= STREAM_BACKPRESSURE_BYTES;

export function createServer({ saveDirectory = null, onEvent, playtest } = {}) {
  let previous = Date.now();
  const saves = createSaves(saveDirectory);
  const sessions = new Map();
  const byCharacter = new Map();
  const recentChatByMap = new Map();
  const pendingFrames = new Set();
  const encodedActors = new WeakMap();
  const packedActors = new WeakMap();
  const encodedMaps = new Map();
  let broadcastTask;
  let storageError = false;
  let saving;
  let broadcastTick = 0;
  const world = createWorld({ onEvent, playtest, onProgress: player => {
    saves.changed(player.saveKey);
    const session = sessions.get(byCharacter.get(player.saveKey));
    if (session) session.campaignDirty = true;
  } });
  const bestiary = buildBestiary();

  function reportStorageError(error) {
    if (!storageError) console.error('Không ghi được hồ sơ nhân vật:', error.message);
    storageError = true;
  }

  function flushSaves() {
    if (saving) return saving;
    saving = saves.flush().then(() => { storageError = false; }, reportStorageError)
      .finally(() => { saving = undefined; });
    return saving;
  }

  function encodedActor(actor) {
    let encoded = encodedActors.get(actor);
    if (!encoded) {
      encoded = JSON.stringify(actor);
      encodedActors.set(actor, encoded);
    }
    return encoded;
  }

  function encodedPacked(actor, fields) {
    let encoded = packedActors.get(actor);
    if (!encoded) {
      encoded = JSON.stringify(packActor(actor, fields));
      packedActors.set(actor, encoded);
    }
    return encoded;
  }

  function encodeCrowdedFrame({ players, monsters, effects, map, ...personal }, packed) {
    let encodedMap = encodedMaps.get(map.id);
    if (!encodedMap) {
      encodedMap = JSON.stringify(map);
      encodedMaps.set(map.id, encodedMap);
    }
    if (packed) personal.actorEncoding = PACKED_ACTORS;
    const encodePlayers = packed ? actor => encodedPacked(actor, PLAYER_FIELDS) : encodedActor;
    const encodeMonsters = packed ? actor => encodedPacked(actor, MONSTER_FIELDS) : encodedActor;
    return JSON.stringify(personal).slice(0, -1) +
      ',"map":' + encodedMap +
      ',"players":[' + players.map(encodePlayers).join(',') +
      '],"monsters":[' + monsters.map(encodeMonsters).join(',') +
      '],"effects":[' + effects.map(encodedActor).join(',') + ']}';
  }

  function sendSnapshot(session, now, crowded, forceCampaign = false) {
    if (!streamIsOpen(session.stream)) return;
    const pendingSave = saves.hasPending(session.player.saveKey);
    if (pendingSave && (!crowded || !session.committedProgress)) return;
    if (streamHasBackpressure(session.stream)) {
      session.backpressureAt ||= now;
      if (now - session.backpressureAt >= STREAM_STALL_MS) session.stream.destroy();
      return;
    }
    session.backpressureAt = 0;
    const timedCampaign = Boolean(session.player.trial || session.player.questHold ||
      session.player.duocActivity || session.player.actOneWater);
    const includeCampaign = !pendingSave && (!crowded || forceCampaign || session.campaignAction ||
      (session.campaignDirty && now - session.lastCampaignAt >= CAMPAIGN_CHANGE_MS) ||
      now >= session.nextCampaignAt || timedCampaign || session.hadTimedCampaign);
    const frame = world.snapshot(session.player, { crowded, includeCampaign });
    const ownIndex = frame.players.findIndex(player => player.id === frame.self);
    if (pendingSave) {
      frame.players[ownIndex] = { ...frame.players[ownIndex], ...session.committedProgress };
      delete frame.feed;
    } else {
      const { xp, kills, essence } = frame.players[ownIndex];
      session.committedProgress = { xp, kills, essence };
    }
    if (!includeCampaign && !pendingSave) frame.dialogue = session.player.dialogue ?? null;
    session.stream.write('data: ' + (crowded ? encodeCrowdedFrame(frame, session.packed) : JSON.stringify(frame)) + '\n\n');
    if (includeCampaign) {
      session.campaignDirty = false;
      session.campaignAction = false;
      session.lastCampaignAt = now;
      session.nextCampaignAt = now + CAMPAIGN_REFRESH_MS;
    }
    session.hadTimedCampaign = timedCampaign;
  }

  function drainFrames() {
    broadcastTask = undefined;
    const until = performance.now() + BROADCAST_SLICE_MS;
    for (const session of pendingFrames) {
      pendingFrames.delete(session);
      sendSnapshot(session, Date.now(), sessions.size > CROWD_SESSIONS);
      if (performance.now() >= until) break;
    }
    if (pendingFrames.size) broadcastTask = setImmediate(drainFrames);
  }

  async function route(request, response) {
    const url = new URL(request.url, 'http://localhost');
    if (request.method === 'GET' && url.pathname === '/health') {
      json(response, 200, { ok: true, players: [...sessions.values()].filter(session => session.stream).length });
      return;
    }
    if (request.method === 'GET' && url.pathname === '/api/bestiary') {
      json(response, 200, bestiary);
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
      const body = await readJson(request);
      const returning = Boolean(body.saveKey);
      if (returning && !isSaveKey(body.saveKey)) {
        json(response, 400, { error: 'Mã nhân vật không hợp lệ.' });
        return;
      }
      const saveKey = returning ? body.saveKey : randomUUID();
      const previousToken = byCharacter.get(saveKey);
      if (!previousToken && sessions.size >= MAX_SESSIONS) {
        json(response, 503, { error: 'Thế giới đang đầy, hãy thử lại sau.' });
        return;
      }
      const name = typeof body.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : '';
      if (!returning && (name.length < 2 || name.length > 20)) {
        json(response, 400, { error: 'Tên cần có từ 2 đến 20 ký tự.' });
        return;
      }
      const progress = returning ? saves.open(saveKey) : saves.create(saveKey, name);
      if (!progress) {
        json(response, 404, { error: 'Không tìm thấy hồ sơ nhân vật.' });
        return;
      }
      const old = sessions.get(previousToken);
      if (old) {
        world.disconnect(old.player, Date.now() + SESSION_GRACE);
        world.remove(old.player);
        sessions.delete(previousToken);
        pendingFrames.delete(old);
        old.stream?.end();
      }
      const player = world.addPlayer(progress.name, { progress, saveKey, previousPlayer: old?.player });
      const token = randomUUID();
      sessions.set(token, {
        player, stream: null, expiresAt: Date.now() + SESSION_GRACE,
        campaignDirty: true, lastCampaignAt: 0, nextCampaignAt: 0, backpressureAt: 0,
        nextChatAt: old?.nextChatAt ?? 0,
      });
      byCharacter.set(saveKey, token);
      json(response, 201, { token, id: player.id, saveKey });
      return;
    }
    if (request.method === 'GET' && url.pathname === '/api/events') {
      const session = sessions.get(url.searchParams.get('token'));
      if (!session) { json(response, 401, { error: 'Phiên chơi đã hết hạn.' }); return; }
      const old = session.stream;
      session.stream = response;
      session.packed = url.searchParams.get('actors') === PACKED_ACTORS;
      session.backpressureAt = 0;
      request.socket.setNoDelay(true);
      old?.end();
      response.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'X-Accel-Buffering': 'no',
      });
      response.on('close', () => {
        if (session.stream !== response) return;
        session.stream = null;
        pendingFrames.delete(session);
        session.expiresAt = Date.now() + SESSION_GRACE;
        world.disconnect(session.player, session.expiresAt);
      });
      world.connect(session.player);
      sendSnapshot(session, Date.now(), sessions.size > CROWD_SESSIONS, true);
      return;
    }
    if (request.method === 'POST' && url.pathname === '/api/chat') {
      const body = await readJson(request);
      const session = sessions.get(body.token);
      if (!streamIsOpen(session?.stream)) {
        json(response, 401, { error: 'Phiên chơi chưa kết nối hoặc đã hết hạn.' });
        return;
      }
      const { name: author, progress: { mapId } } = session.player;
      if (body.mapId !== mapId) {
        json(response, 409, { error: 'Bạn vừa chuyển vùng. Hãy kiểm tra vùng mới trước khi gửi.' });
        return;
      }
      const text = typeof body.text === 'string'
        ? body.text.normalize('NFC').replace(/[\s\x00-\x1f\x7f-\x9f]+/g, ' ').trim()
        : '';
      if (!text || [...text].length > CHAT_MAX_LENGTH) {
        json(response, 400, { error: 'Tin nhắn cần có từ 1 đến 160 ký tự.' });
        return;
      }
      const now = performance.now();
      if (now < session.nextChatAt) {
        json(response, 429, { error: 'Hãy đợi một chút trước khi gửi tin tiếp theo.' });
        return;
      }
      if (streamHasBackpressure(session.stream)) {
        json(response, 409, { error: 'Kết nối đang chậm. Hãy thử gửi lại.' });
        return;
      }
      const recent = recentChatByMap.get(mapId) ?? [];
      if (recent.length === CHAT_MAP_LIMIT) {
        if (now - recent[0] < CHAT_MAP_WINDOW_MS) {
          json(response, 429, { error: 'Kênh vùng đang đông. Thử lại sau.' });
          return;
        }
        recent.shift();
      }
      recent.push(now);
      recentChatByMap.set(mapId, recent);
      session.nextChatAt = now + CHAT_COOLDOWN_MS;
      const event = 'event: chat\ndata: ' + JSON.stringify({ id: randomUUID(), mapId, author, text }) + '\n\n';
      for (const { player, stream } of sessions.values()) {
        if (player.progress.mapId !== mapId || !streamIsOpen(stream) || streamHasBackpressure(stream)) continue;
        stream.write(event);
      }
      json(response, 200, { ok: true });
      return;
    }
    if (request.method === 'POST' && url.pathname === '/api/input') {
      const token = request.headers.authorization?.match(/^Bearer ([a-f0-9-]+)$/i)?.[1];
      const session = sessions.get(token);
      if (!session?.stream) { json(response, 401, { error: 'Phiên chơi đã hết hạn.' }); return; }
      const message = await readJson(request);
      if (!session.stream || sessions.get(token) !== session) {
        json(response, 401, { error: 'Phiên chơi đã hết hạn.' });
        return;
      }
      world.input(session.player, message);
      const transaction = message && typeof message.action === 'string';
      if (transaction) session.campaignAction = true;
      try {
        if (transaction && saves.hasPending(session.player.saveKey)) await saves.flushKey(session.player.saveKey);
      } catch (error) {
        reportStorageError(error);
        json(response, 503, { error: 'Tiến độ đang chờ được ghi xuống đĩa.' });
        return;
      }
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
    flushSaves();
    const crowded = sessions.size > CROWD_SESSIONS;
    const bands = sessions.size >= 700 ? 4 : sessions.size >= 400 ? 3 : sessions.size >= 100 ? 2 : 1;
    const band = broadcastTick++ % bands;
    for (const [token, session] of sessions) {
      if (!session.stream && session.expiresAt <= now && !saves.hasPending(session.player.saveKey)) {
        saves.release(session.player.saveKey);
        world.remove(session.player);
        sessions.delete(token);
        byCharacter.delete(session.player.saveKey);
      } else if (session.player.number % bands === band) {
        if (bands > 1 && session.stream) pendingFrames.add(session);
        else sendSnapshot(session, now, crowded);
      }
    }
    if (pendingFrames.size && !broadcastTask) broadcastTask = setImmediate(drainFrames);
  }, SIMULATION_MS);
  loop.unref();
  server.on('close', () => {
    clearInterval(loop);
    if (broadcastTask) clearImmediate(broadcastTask);
    pendingFrames.clear();
    flushSaves();
  });
  return server;
}

if (typeof process !== 'undefined' && process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const host = process.env.LINH_KHE_HOST || '127.0.0.1';
  const port = Number(process.env.LINH_KHE_PORT || 4173);
  const saveDirectory = process.env.LINH_KHE_SAVE_DIR || join(dirname(fileURLToPath(import.meta.url)), '.linh-khe');
  const server = createServer({ saveDirectory });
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
