import assert from 'node:assert/strict';
import { once } from 'node:events';
import { request } from 'node:http';
import { createServer } from '../server.mjs';
import { expandFrame, PACKED_ACTORS } from '../public/network-frame.mjs';

const server = createServer();
const streams = [];
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const port = server.address().port;

function send(path, body, token) {
  const payload = body && JSON.stringify(body);
  return new Promise((resolve, reject) => {
    const req = request({
      host: '127.0.0.1', port, path, method: payload ? 'POST' : 'GET',
      headers: {
        ...(payload && { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) }),
        ...(token && { authorization: 'Bearer ' + token }),
      },
    }, resolve);
    req.on('error', reject);
    req.end(payload);
  });
}

async function json(path, body) {
  const response = await send(path, body);
  let text = '';
  for await (const chunk of response) text += chunk;
  return { status: response.statusCode, body: JSON.parse(text) };
}

async function listen(joined) {
  const response = await send('/api/events?token=' + joined.token + '&actors=' + PACKED_ACTORS);
  assert.equal(response.statusCode, 200);
  streams.push(response);
  const frames = [];
  let pending = '';
  response.setEncoding('utf8');
  response.on('data', chunk => {
    pending += chunk;
    let split;
    while ((split = pending.indexOf('\n\n')) !== -1) {
      frames.push(expandFrame(JSON.parse(pending.slice(6, split))));
      pending = pending.slice(split + 2);
    }
  });
  return frames;
}

async function frameWhere(frames, predicate) {
  const deadline = Date.now() + 4000;
  do {
    const found = frames.find(predicate);
    if (found) return found;
    await new Promise(resolve => setTimeout(resolve, 20));
  } while (Date.now() < deadline);
  assert.fail('Expected crowd frame was not received.');
}

try {
  const roster = [];
  for (let index = 1; index <= 40; index++) {
    const joined = await json('/api/join', { name: 'QA Crowd ' + index });
    assert.equal(joined.status, 201, 'No legacy 24-player limit.');
    roster.push(joined.body);
  }
  const watcher = roster.at(-1);
  const frames = await listen(watcher);
  const full = await frameWhere(frames, frame => frame.campaign);
  assert.equal(full.actorEncoding, PACKED_ACTORS);
  assert.ok(full.players.some(player => player.id === watcher.id));
  const live = await frameWhere(frames, frame => frame.tick > full.tick && !frame.campaign);
  assert.ok(live.players.some(player => player.id === watcher.id));
  assert.equal(live.map.id, 'lam-vu-thon');
  assert.equal(live.monsters.length, 0);
  const giver = full.campaign.markers.find(marker => marker.id === 'moc-tam');
  const walk = await send('/api/input', { seq: 1, destination: { x: giver.x, y: giver.y } }, watcher.token);
  walk.resume();
  const near = await frameWhere(frames, frame => frame.tick > live.tick && frame.players.some(player =>
    player.id === watcher.id && Math.hypot(player.x - giver.x, player.y - giver.y) <= 55));
  const input = await send('/api/input', { seq: 2, action: 'interact', target: 'moc-tam' }, watcher.token);
  assert.equal(input.statusCode, 204);
  input.resume();
  const update = await frameWhere(frames, frame => frame.tick > near.tick && frame.campaign?.dialogue);
  assert.equal(update.campaign.dialogue.speaker, 'Mộc Tầm');
  const travel = await send('/api/input', { seq: 3, action: 'travel', target: 'coc-lam-vu' }, watcher.token);
  travel.resume();
  const hunting = await frameWhere(frames, frame => frame.map.id === 'coc-lam-vu' && frame.monsters.length);
  assert.equal(typeof hunting.monsters[0].kind, 'string');
  assert.equal(typeof hunting.monsters[0].hp, 'number');
  console.log('Crowd streams: admission above 24, live frames and interactive campaign update passed.');
} finally {
  for (const stream of streams) stream.destroy();
  await new Promise(resolve => server.close(resolve));
}
