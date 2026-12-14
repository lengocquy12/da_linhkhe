import assert from 'node:assert/strict';
import { request } from 'node:http';
import { createServer } from '../server.mjs';

const server = createServer();
await new Promise((resolve, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', resolve);
});
const base = 'http://127.0.0.1:' + server.address().port;
const streams = [];

function open(route, options = {}, body) {
  return new Promise((resolve, reject) => {
    const connection = request(base + route, { agent: false, ...options }, resolve);
    connection.once('error', reject);
    connection.setTimeout(7000, () => connection.destroy(new Error('Test request timed out')));
    connection.end(body);
  });
}

async function readJson(response) {
  response.setEncoding('utf8');
  let body = '';
  for await (const chunk of response) body += chunk;
  return JSON.parse(body);
}

function post(route, data, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  return open(route, { method: 'POST', headers }, JSON.stringify(data));
}

async function stream(token) {
  const response = await open('/api/events?token=' + encodeURIComponent(token));
  streams.push(response);
  assert.equal(response.statusCode, 200);
  response.setEncoding('utf8');
  const reader = response[Symbol.asyncIterator]();
  let buffer = '';
  return async function until(predicate) {
    const deadline = Date.now() + 5500;
    while (Date.now() < deadline) {
      while (buffer.includes('\n\n')) {
        const end = buffer.indexOf('\n\n');
        const event = buffer.slice(0, end);
        buffer = buffer.slice(end + 2);
        if (!event.startsWith('data: ')) continue;
        const scene = JSON.parse(event.slice(6));
        if (predicate(scene)) return scene;
      }
      const next = await reader.next();
      if (next.done) break;
      buffer += next.value;
    }
    throw new Error('Timed out waiting for a matching world snapshot');
  };
}

try {
  const index = await open('/');
  assert.equal(index.statusCode, 200);
  index.resume();
  const heroArt = await open('/hero-van-trieu.png');
  heroArt.resume();
  assert.equal(heroArt.statusCode, 200, 'Vãn Triều art must load in each client');
  assert.equal(heroArt.headers['content-type'], 'image/png');
  const an = await readJson(await post('/api/join', { name: 'An' }));
  const mai = await readJson(await post('/api/join', { name: 'Mai' }));
  assert.notEqual(an.id, mai.id);
  const watchAn = await stream(an.token);
  const watchMai = await stream(mai.token);
  const viewAn = await watchAn(s => s.players.length === 2);
  const viewMai = await watchMai(s => s.players.length === 2);
  assert.deepEqual(viewAn.players.map(p => p.name).sort(), ['An', 'Mai']);
  assert.deepEqual(viewMai.players.map(p => p.id).sort(), [an.id, mai.id].sort());
  assert.equal(viewAn.map.id, 'lam-vu-thon');
  assert.equal(viewAn.monsters.length, 0);
  for (const member of [an, mai]) {
    const response = await post('/api/input', { seq: 1, action: 'travel', target: 'coc-lam-vu' }, member.token);
    assert.equal(response.statusCode, 204);
    response.resume();
  }
  const hunt = await watchAn(s => s.map.id === 'coc-lam-vu' && s.players.length === 2);
  await watchMai(s => s.map.id === 'coc-lam-vu' && s.players.length === 2);

  const atStart = hunt.players.find(p => p.id === an.id);
  const target = hunt.monsters.reduce((nearest, m) =>
    !nearest || Math.hypot(m.x - atStart.x, m.y - atStart.y) <
        Math.hypot(nearest.x - atStart.x, nearest.y - atStart.y) ? m : nearest, null);
  const moved = await post('/api/input', { seq: 2, destination: { x: target.x, y: target.y } }, an.token);
  assert.equal(moved.statusCode, 204);
  moved.resume();
  await watchMai(s => s.players.some(p => p.id === an.id && Math.hypot(p.x - atStart.x, p.y - atStart.y) > 8));
  await watchAn(s => {
    const player = s.players.find(p => p.id === an.id);
    const monster = s.monsters.find(m => m.id === target.id);
    const safe = s.map.sanctuary;
    return monster && Math.hypot(player.x - monster.x, player.y - monster.y) <= 80 &&
      Math.hypot(player.x - safe.x, player.y - safe.y) > safe.radius + 2;
  });
  const cast = await post('/api/input', { seq: 3, skill: 'strike', target: target.id }, an.token);
  assert.equal(cast.statusCode, 204);
  cast.resume();
  const hit = await watchMai(s => s.monsters.some(m => m.id === target.id && m.hp < target.hp));
  assert.ok(hit.tick > viewMai.tick);
  const vfx = hit.effects.find(effect => effect.kind === 'strike' && effect.actorId === an.id);
  assert.ok(vfx);
  assert.equal(vfx.targetId, target.id);
  const localHit = await watchAn(s => s.effects.some(effect => effect.id === vfx.id));
  assert.equal(localHit.effects.find(effect => effect.id === vfx.id).kind, 'strike');
  const rejected = await post('/api/input', { seq: 1, skill: 'strike' }, 'missing');
  assert.equal(rejected.statusCode, 401);
  rejected.resume();
  console.log('Two players shared one map, saw movement and saw the same server-side damage.');
} finally {
  for (const response of streams) response.destroy();
  await new Promise(resolve => server.close(resolve));
}
