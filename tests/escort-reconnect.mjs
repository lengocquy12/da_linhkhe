import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { campaignView, newProgress } from '../campaign.mjs';
import { MAPS } from '../campaign-data.mjs';
import { createServer } from '../server.mjs';

const mainQuest = scene => scene.campaign.quests.find(quest => !quest.side);
const oldProgress = (name, step) => ({ ...newProgress(name), xp: 100, coins: 33, quest: 1, step });
const valley = 'coc-lam-vu';
const town = 'lam-vu-thon';
const gateId = 'cong-ve-lam-vu';
const point = (mapId, id) => MAPS[mapId].points.find(entry => entry.id === id);
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// A freshly loaded player already needs a recovery route, even before an escort tick.
for (const [step, checkpoint, target] of [[1, 'tho-nem', 'coc-trang'], [2, 'coc-trang', gateId]]) {
  const campaign = campaignView({ progress: oldProgress('Hồ sơ cũ', step) }, {}, 0);
  const quest = mainQuest({ campaign });
  assert.equal(quest.stepNumber, step + 1);
  assert.equal(quest.target, target);
  assert.equal(quest.mapId, valley);
  const { name, x, y } = point(valley, checkpoint);
  assert.deepEqual(quest.escortRecovery, { id: checkpoint, name, x, y });
}

const saveDirectory = await mkdtemp(join(tmpdir(), 'linh-khe-escort-'));
const server = createServer({ saveDirectory });
const streams = new Set();
await new Promise((resolve, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', resolve);
});
const origin = 'http://127.0.0.1:' + server.address().port;

function open(path, body, token) {
  return new Promise((resolve, reject) => {
    const headers = { 'content-type': 'application/json' };
    if (token) headers.authorization = 'Bearer ' + token;
    const connection = request(origin + path, { method: body ? 'POST' : 'GET', headers, agent: false }, resolve);
    connection.once('error', reject);
    if (body) connection.setTimeout(6000, () => connection.destroy(new Error('Test request timed out')));
    connection.end(body ? JSON.stringify(body) : undefined);
  });
}

async function play(saveKey) {
  const joined = await open('/api/join', { saveKey });
  assert.equal(joined.statusCode, 201);
  let json = '';
  for await (const chunk of joined.setEncoding('utf8')) json += chunk;
  const { id, token } = JSON.parse(json);
  const stream = await open('/api/events?token=' + token);
  assert.equal(stream.statusCode, 200);
  streams.add(stream);
  stream.once('close', () => streams.delete(stream));
  let data = '';
  let scene;
  let seq = 0;
  stream.setEncoding('utf8').on('data', block => {
    data += block;
    let end;
    while ((end = data.indexOf('\n\n')) !== -1) {
      if (data.startsWith('data: ')) scene = JSON.parse(data.slice(6, end));
      data = data.slice(end + 2);
    }
  });
  async function until(predicate, message) {
    const deadline = Date.now() + 6500;
    while (Date.now() < deadline) {
      if (scene?.self === id && predicate(scene)) return scene;
      await delay(45);
    }
    throw new Error(message);
  }
  return {
    stream,
    until,
    latest: () => scene,
    input: async message => {
      const response = await open('/api/input', { seq: ++seq, ...message }, token);
      assert.equal(response.statusCode, 204);
      response.resume();
    },
  };
}

const self = scene => scene.players.find(player => player.id === scene.self);
const west = randomUUID();
const east = randomUUID();

try {
  for (const [key, name, step] of [[west, 'Đón ở Cọc trắng', 2], [east, 'Đón ở bờ lau', 1]]) {
    await writeFile(join(saveDirectory, key + '.json'),
      JSON.stringify({ version: 1, character: oldProgress(name, step) }));
  }
  const previous = await play(west);
  await previous.until(scene => mainQuest(scene)?.escortRecovery?.id === 'coc-trang', 'Missing initial checkpoint');
  previous.stream.destroy();
  const returning = await play(west);
  const other = await play(east);
  const start = await returning.until(scene => scene.players.length === 2, 'Two saved characters should share the valley');
  assert.equal(mainQuest(start).stepNumber, 3);
  assert.equal(mainQuest(start).target, gateId);
  const checkpoint = mainQuest(start).escortRecovery;
  assert.equal(checkpoint.id, 'coc-trang');
  await returning.input({ action: 'travel', target: town });
  const stillWaiting = await returning.until(scene => scene.tick > start.tick, 'Missing snapshot after attempting to skip the escort');
  assert.equal(stillWaiting.map.id, valley, 'Map travel cannot skip the waiting escort');
  assert.equal(mainQuest(stillWaiting).escortRecovery?.id, 'coc-trang');

  await returning.input({ destination: { x: checkpoint.x, y: checkpoint.y } });
  const following = await returning.until(scene => !mainQuest(scene)?.escortRecovery, 'Thợ Nêm should start following at the checkpoint');
  assert.equal(mainQuest(following).stepNumber, 3);
  assert.equal(mainQuest(following).target, gateId);
  const independent = await other.until(scene => !!mainQuest(scene)?.escortRecovery, 'Other character should keep their own escort');
  assert.equal(mainQuest(independent).escortRecovery.id, 'tho-nem');
  assert.equal(mainQuest(independent).stepNumber, 2);

  const gate = point(valley, gateId);
  await returning.input({ destination: { x: gate.x, y: gate.y } });
  const arrived = await returning.until(scene => scene.map.id === town,
    'Walking into the gate should take Thợ Nêm and his escort into the village together');
  assert.equal(mainQuest(arrived).target, 'moc-tam');
  assert.equal(mainQuest(arrived).escortRecovery, undefined);
  assert.equal(other.latest().map.id, valley);

  returning.stream.destroy();
  const inTown = await play(west);
  await inTown.until(scene => scene.map.id === town && mainQuest(scene)?.target === 'moc-tam', 'Reload must preserve the arrival and turn-in');
  const mocTam = point(town, 'moc-tam');
  await inTown.input({ destination: { x: mocTam.x, y: mocTam.y } });
  await inTown.until(scene => gap(self(scene), mocTam) < 60, 'Could not reach Mộc Tầm inside the village');
  await inTown.input({ action: 'interact', target: 'moc-tam' });
  const done = await inTown.until(scene => mainQuest(scene)?.id === 'clv_main_03', 'Rejoining escort should complete the saved final step');
  assert.equal(done.campaign.xp, 250);
  assert.equal(done.campaign.coins, 53);
  assert.equal(done.campaign.completedQuests.filter(quest => quest.id === 'clv_main_02').length, 1);
  await inTown.input({ action: 'interact', target: 'moc-tam' });
  const afterRepeat = inTown.latest().tick;
  const duplicate = await inTown.until(scene => scene.tick > afterRepeat, 'Need a snapshot after repeated interaction');
  assert.equal(duplicate.campaign.xp, done.campaign.xp);
  assert.equal(duplicate.campaign.coins, done.campaign.coins);
  console.log('Older escort saves recover at the correct checkpoint and award completion once per character.');
} finally {
  for (const stream of streams) stream.destroy();
  await new Promise(resolve => server.close(resolve));
  await rm(saveDirectory, { recursive: true, force: true });
}
