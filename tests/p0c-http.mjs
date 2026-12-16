import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { newProgress } from '../campaign.mjs';
import { createPlaytest, observer } from '../playtest.mjs';
import { createSaves } from '../saves.mjs';
import { joinGame } from './http-player.mjs';
import { self, walkTo } from './first-item-route.mjs';

// Only bounded numeric round/hit counts on first-realm P0c outcomes are allowed.
const rows = [];
const collect = observer(row => rows.push(row));
for (const fields of [{ hits: '1', round: '2' }, { hits: -1, round: 4 }, { hits: 1.5, round: NaN },
  { hits: 1, round: 2, config: 'p0b1' }, { hits: 1, round: 2, realm: 1 }]) {
  collect({ type: 'trial_result', profileId: 'subject', eventId: randomUUID(), config: 'p0c', realm: 0, time: 0,
    name: 'private', token: 'private', saveKey: 'private', chat: 'private', x: 7, y: 8, ...fields });
}
assert.equal(rows.length, 5);
assert.doesNotMatch(JSON.stringify(rows), /private|"(hits|round|x|y)":/);

const directory = await mkdtemp(join(tmpdir(), 'linh-khe-p0c-'));
const streams = new Set();
const saveKey = randomUUID();
const character = { ...newProgress('Hồ sơ trước P0c'), quest: 6, xp: 1240,
  inventory: { 'phan-luu-doan-kiem': 1, 'an-thu-mach': 1, 'the-dong': 1 },
  equipment: { weapon: 'phan-luu-doan-kiem' } };
const target = 'bia-da';
let run;
async function start(flags) {
  run = createPlaytest({ directory, ...flags });
  run.server.listen(0, '127.0.0.1');
  await once(run.server, 'listening');
}
async function stop() {
  const closed = once(run.stream, 'close');
  for (const stream of streams) stream.destroy();
  await new Promise(resolve => run.server.close(resolve));
  await closed;
}
async function login() {
  const client = await joinGame('http://127.0.0.1:' + run.server.address().port, streams, { saveKey });
  await client.until(s => s.campaign?.p0c, 'Restore profile');
  return client;
}
async function enter(client) {
  await walkTo(client, target);
  await client.input({ action: 'startTrial', target });
  const { campaign } = await client.until(s => s.campaign.trial?.status === 'active', 'Start Thử Mạch');
  assert.equal(campaign.trialResult, undefined);
  assert.ok(campaign.trial.attemptId);
  return campaign.trial.attemptId;
}
async function drop(client) {
  const closed = once(client.stream, 'close');
  client.stream.destroy();
  await closed;
}
async function events() {
  const raw = await readFile(run.file, 'utf8');
  assert.ok(!raw.includes(saveKey) && !raw.includes(character.name));
  assert.doesNotMatch(raw, /"(x|y|name|token|chat|saveKey|destination|coordinates)":/);
  const parsed = raw.trim().split('\n').map(line => JSON.parse(line));
  assert.ok(parsed.every(e => e.config === 'p0c'));
  assert.equal(new Set(parsed.map(e => e.eventId)).size, parsed.length);
  assert.equal(new Set(parsed.map(e => e.profileId)).size, 1);
  return parsed;
}

try {
  assert.throws(() => createPlaytest({ directory, p0c: true, swordHint: true }), /--hint/);
  await start({ p0b1: true });
  const control = run;
  await stop();
  await start({ p0c: true });
  assert.equal(run.saveDirectory, join(directory, 'p0c', 'saves'));
  assert.ok(run.file.startsWith(join(directory, 'p0c', 'events')));
  const file = join(run.saveDirectory, saveKey + '.json');
  await writeFile(file, JSON.stringify({ version: 1, character }));
  assert.equal(createSaves(control.saveDirectory).open(saveKey), null);
  const saved = async expected => assert.deepEqual(JSON.parse(await readFile(file, 'utf8')), { version: 1, character: expected });
  const first = await login();
  assert.equal(first.latest().campaign.practice.selected, 'nhap-mon');
  assert.ok(first.latest().campaign.practice.choices.some(c => c.echoMs === 390));
  await first.input({ action: 'startTrial', target }); // Correct map, outside the interaction range.
  const takeover = await enter(first);
  const next = await login();
  assert.deepEqual(next.latest().campaign.trialResult, { attemptId: takeover, result: 'disconnect', hits: 0, round: 1 });
  await saved(character);

  const left = await enter(next);
  await next.input({ action: 'leaveTrial' });
  await next.until(s => s.campaign.trialResult?.attemptId === left, 'Leave voluntarily');
  assert.equal(next.latest().campaign.trialResult.result, 'left');
  await saved(character);
  const failed = await enter(next);
  await next.until(s => s.campaign.trialResult?.attemptId === failed, 'Fail after two hits');
  assert.equal(next.latest().campaign.trialResult.result, 'failed');
  await saved(character);

  const interrupted = await enter(next);
  await next.until(s => s.campaign.trial?.hits === 1, 'First hit before stream loss');
  await drop(next);
  const retry = await login();
  assert.deepEqual(retry.latest().campaign.trialResult, { attemptId: interrupted, result: 'disconnect', hits: 1, round: 2 });
  await saved(character);
  const won = await enter(retry);
  for (let round = 1; round <= 3; round++) {
    const scene = await retry.until(s => s.campaign.trial?.round === round && s.campaign.trial.hazards.length, 'Wave ' + round);
    const { x, y } = self(scene);
    await retry.input({ destination: { x, y: y + (round === 2 ? -150 : 150) } });
  }
  const after = await retry.until(s => s.campaign.realm === 1, 'Promotion persisted before publication');
  assert.deepEqual(after.campaign.trialResult, { attemptId: won, result: 'won', hits: 0, round: 3 });
  await drop(retry);
  const promoted = { ...character, realm: 1, xp: 0, quest: 0, count: 0, mapId: 'thanh-vong-tinh',
    visited: [...character.visited, 'thanh-vong-tinh'] };
  await saved(promoted);
  const resumed = await login();
  assert.equal(resumed.latest().campaign.trialResult, undefined);
  assert.equal(resumed.latest().campaign.breakthrough.status, 'path');
  await resumed.input({ action: 'startTrial', target });
  await saved(promoted);
  await stop();

  const log = await events();
  const attempts = log.filter(e => e.type === 'trial_attempt');
  assert.deepEqual(attempts.map(e => e.attemptId), [takeover, left, failed, interrupted, won]);
  assert.equal(new Set(attempts.map(e => e.attemptId)).size, 5);
  assert.deepEqual(log.filter(e => e.type === 'trial_denied').map(e => e.reason), ['travel', 'path']);
  assert.deepEqual(log.filter(e => e.type === 'trial_result').map(e => [e.attemptId, e.result, e.hits, e.round]), [
    [takeover, 'disconnect', 0, 1], [left, 'left', 0, 1], [failed, 'failed', 2, 2],
    [interrupted, 'disconnect', 1, 2], [won, 'won', 0, 3],
  ]);

  await start({ p0c: true });
  const restored = await login();
  assert.equal(restored.latest().campaign.trialResult, undefined);
  assert.equal(restored.latest().campaign.breakthrough.status, 'path');
  for (const path of ['kiem_tu', 'kiem_tu', 'phap_tu']) await restored.input({ action: 'choosePath', target: path });
  await restored.until(s => s.campaign.path === 'kiem_tu', 'Confirm only the first path');
  const final = { ...promoted, path: 'kiem_tu', inventory: { ...character.inventory, 'kiem-khai-mach': 1 } };
  await saved(final);
  await stop();
  const secondLog = await events();
  assert.notEqual(secondLog[0].profileId, log[0].profileId);
  assert.notEqual(secondLog[0].runId, log[0].runId);
  assert.equal(secondLog.filter(e => e.type === 'item_created' && e.source === 'path').length, 1);
  assert.ok(!secondLog.some(e => e.type.startsWith('trial_')));
} finally {
  if (run?.server.listening) await stop();
  await rm(directory, { recursive: true, force: true });
}
console.log('P0c HTTP: v1 profile, isolated storage, takeover, exit, fail, drops during/after, restart, single reward and private telemetry passed.');
