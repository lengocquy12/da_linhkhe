import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { request } from 'node:http';
import { mkdtemp, readFile, readdir, rmdir, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from '../server.mjs';
import { newProgress } from '../campaign.mjs';

const directory = await mkdtemp(join(tmpdir(), 'linh-khe-test-'));
let server;
let base;
const streams = [];

async function start() {
  server = createServer({ saveDirectory: directory });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  base = 'http://127.0.0.1:' + server.address().port;
}

async function stop() {
  if (!server) return;
  for (const stream of streams.splice(0)) stream.destroy();
  await new Promise(resolve => server.close(resolve));
  server = null;
}

function open(path, body, token) {
  return new Promise((resolve, reject) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    const req = request(base + path, { agent: false, method: body === undefined ? 'GET' : 'POST', headers }, resolve);
    req.once('error', reject);
    req.setTimeout(3500, () => req.destroy(new Error('Timed out waiting for test server')));
    req.end(body === undefined ? undefined : JSON.stringify(body));
  });
}

async function joinCharacter(body, status = 201) {
  const response = await open('/api/join', body);
  assert.equal(response.statusCode, status);
  let result = '';
  for await (const chunk of response) result += chunk;
  return JSON.parse(result);
}

async function subscribe(token) {
  const response = await open('/api/events?token=' + token);
  assert.equal(response.statusCode, 200);
  streams.push(response);
  return response;
}

async function snapshot(response) {
  response.setEncoding('utf8');
  let events = '';
  for await (const chunk of response.iterator({ destroyOnReturn: false })) {
    events += chunk;
    const end = events.indexOf('\n\n');
    if (end >= 0) return JSON.parse(events.slice(6, end));
  }
  throw new Error('Expected a snapshot');
}

try {
  const advancedKey = randomUUID();
  const progress = { ...newProgress('Mộc Nhi'), realm: 1, mapId: 'tram-tinh-mon' };
  await writeFile(join(directory, advancedKey + '.json'), JSON.stringify({ version: 1, character: progress }));
  await start();
  const first = await joinCharacter({ saveKey: advancedKey });
  const stream = await subscribe(first.token);
  const view = await snapshot(stream);
  assert.equal(view.campaign.path, null);
  assert.equal(view.campaign.pathAvailable, true);
  const input = await open('/api/input', { seq: 1, action: 'choosePath', target: 'phap_tu' }, first.token);
  assert.equal(input.statusCode, 204);
  input.resume();
  const saved = JSON.parse(await readFile(join(directory, first.saveKey + '.json'), 'utf8'));
  assert.equal(saved.character.path, 'phap_tu');
  await stop();

  await start();
  await joinCharacter({ name: 'Mộc Nhi', saveKey: 'invalid' }, 400);
  const fresh = await joinCharacter({ name: 'Mộc Nhi' });
  assert.notEqual(fresh.saveKey, first.saveKey);
  const restored = await joinCharacter({ saveKey: first.saveKey });
  assert.notEqual(restored.token, first.token);
  const afterRestart = await snapshot(await subscribe(restored.token));
  assert.equal(afterRestart.players[0].name, 'Mộc Nhi');
  assert.equal(afterRestart.campaign.path, 'phap_tu');
  assert.ok(afterRestart.campaign.equipment.weapon);
  console.log('Server restart restores the chosen path and gear using the profile key.');
} finally {
  await stop();
  for (const file of await readdir(directory)) await unlink(join(directory, file));
  await rmdir(directory);
}
