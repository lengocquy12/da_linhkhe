import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { addXp, breakthroughView, campaignKill, levelOf, newProgress } from '../campaign.mjs';
import { MAPS, MONSTERS, REALMS } from '../campaign-data.mjs';
import { breakthroughGuide } from '../public/quest-guide.mjs';
import { createSaves } from '../saves.mjs';
import { createServer } from '../server.mjs';
import { joinGame } from './http-player.mjs';
import { self, walkTo } from './first-item-route.mjs';

const caps = [1240, 920, 1160, 1210, 1280, 1380, 1480, 1560, 1660];
for (const [realm, cap] of caps.entries()) {
  assert.equal(REALMS[realm].cap, cap);
  for (const [i, base] of [0,90,190,320,470,640,820,1020,1240].entries()) {
    const xp = Math.round(base * cap / 1240);
    assert.equal(levelOf({ progress: { realm, xp } }), i + 1);
    if (xp) assert.equal(levelOf({ progress: { realm, xp: xp - 1 } }), i);
  }
  const progress = { ...newProgress('Đo', REALMS[realm].mapId), realm, quest: REALMS[realm].quests.length,
    path: realm ? 'phap_tu' : null, xp: cap - 60 };
  const gate = breakthroughView({ progress });
  assert.equal(gate.status, 'xp');
  assert.equal(gate.source.count, Math.ceil(60 / gate.source.xp));
  assert.equal(breakthroughGuide({ breakthrough: gate }).status, 'Còn 60 tu vi');
}
for (const value of [-1, NaN, 1.5, '5', Infinity, Number.MAX_SAFE_INTEGER + 1]) {
  const progress = newProgress('Đo');
  assert.throws(() => addXp({ progress }, value), RangeError);
  assert.equal(progress.xp, 0);
  progress.xp = value;
  assert.throws(() => addXp({ progress }, 1), RangeError);
  assert.equal(progress.xp, value);
}
const notes = [], grants = [];
const ctx = { commit() {}, note: n => notes.push(n), record: (type, data) => grants.push({type, ...data}) };
const p = { progress: { ...newProgress('Đo'), quest: 6, xp: 1228 } };
for (let i = 0; i < 3; i++) campaignKill(p, 'coc-lam-vu', 'wolf', MONSTERS.wolf, ctx);
assert.equal(p.progress.xp, 1240);
assert.equal(p.progress.coins, 24);
assert.deepEqual(grants.map(g => [g.requested, g.credited, g.overflow]), [[24,12,12],[24,0,24],[24,0,24]]);
assert.deepEqual(notes.filter(n => /tu vi|viên mãn/.test(n)), ['Hạ Lang Sương · +12 tu vi · Đã viên mãn']);
const pending = { progress: { ...newProgress('Đo', 'thanh-vong-tinh'), realm: 1, xp: 900, quest: 2 } };
const guide = () => breakthroughGuide({ breakthrough: breakthroughView(pending) });
assert.equal(guide().target, 'paths');
assert.match(guide().details, /Chọn đường tu.*Còn 1 nhiệm vụ.*Còn 20 tu vi/);
pending.progress.path = 'kiem_tu';
assert.equal(guide().status, 'Thiếu 20 tu vi · Còn 1 nhiệm vụ');
pending.progress.xp = 920;
assert.equal(guide().status, 'Đã viên mãn · Còn 1 nhiệm vụ');
pending.progress.quest++;
const { pointId, mapId } = REALMS[1].trial;
const point = MAPS[mapId].points.find(m => m.id === pointId);
Object.assign(pending, { x: point.x, y: point.y });
assert.equal(breakthroughView(pending).status, 'travel');
pending.progress.mapId = mapId;
pending.x += 81;
assert.equal(breakthroughView(pending).status, 'travel');
pending.x--;
assert.equal(breakthroughView(pending).status, 'ready');
pending.trial = { round: 2, rounds: 3 };
assert.equal(guide().target, 'field');
pending.progress.finished = true;
assert.equal(guide().label, 'Xem kết truyện');

const saveDirectory = await mkdtemp(join(tmpdir(), 'gd01-'));
const saveKey = randomUUID();
const file = join(saveDirectory, saveKey + '.json');
const events = [], streams = new Set();
const server = createServer({ saveDirectory, onEvent: e => events.push(e) });
try {
  const saves = createSaves(saveDirectory);
  const character = { ...newProgress('Giữ ấn', 'coc-lam-vu'), xp: 1241, quest: 6,
    inventory: { 'an-thu-mach': 1, 'phan-luu-doan-kiem': 1 }, equipment: { weapon: 'phan-luu-doan-kiem' } };
  const invalid = JSON.stringify({ version: 1, character });
  await writeFile(file, invalid);
  assert.throws(() => saves.open(saveKey), RangeError);
  assert.equal(await readFile(file, 'utf8'), invalid);
  character.xp = 1240;
  await writeFile(file, JSON.stringify({ version: 1, character }));
  assert.deepEqual(saves.open(saveKey), character);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const login = async () => {
    const client = await joinGame('http://127.0.0.1:' + server.address().port, streams, { saveKey });
    await client.until(s => s.campaign, 'Open saved hero');
    return client;
  };
  const target = REALMS[0].trial.pointId;
  const enter = async client => {
    await walkTo(client, target);
    await client.input({ action: 'startTrial', target });
    await client.until(s => s.campaign.breakthrough.status === 'active', 'Enter');
  };
  const first = await login();
  await enter(first);
  const next = await login(); // Existing session must be disconnected, with no rewards.
  assert.equal(next.latest().campaign.realm, 0);
  assert.equal(next.latest().campaign.xp, 1240);
  await enter(next);
  await next.input({ action: 'leaveTrial' });
  await next.until(s => s.campaign.breakthrough.status !== 'active', 'Leave');
  await enter(next);
  for (let round = 1; round <= 3; round++) {
    const s = await next.until(s => s.campaign.trial?.round === round && s.campaign.trial.hazards.length, 'Round ' + round);
    const { x, y } = self(s);
    await next.input({ destination: { x: x + (x > s.map.width / 2 ? -165 : 165), y } });
  }
  await next.until(s => s.campaign.realm === 1, 'Win');
  next.stream.destroy();
  const resumed = await login();
  await resumed.input({ action: 'startTrial', target });
  await resumed.input({ action: 'choosePath', target: 'kiem_tu' });
  await resumed.input({ action: 'choosePath', target: 'kiem_tu' });
  await resumed.until(s => s.campaign.path === 'kiem_tu', 'Choose path');
  const saved = createSaves(saveDirectory).open(saveKey);
  assert.deepEqual([saved.realm, saved.xp, saved.quest, saved.path], [1,0,0,'kiem_tu']);
  assert.deepEqual(saved.inventory, { ...character.inventory, 'kiem-khai-mach': 1 });
  assert.deepEqual(saved.equipment, character.equipment);
  assert.deepEqual(events.filter(e => e.type === 'trial_result').map(e => e.result), ['disconnect','left','won']);
  assert.equal(new Set(events.map(e => e.profileId)).size, 1);
  assert.ok(!JSON.stringify(events).includes(saveKey));
  for (const e of events.filter(e => e.type === 'trial_result')) {
    assert.ok(events.some(a => a.type === 'trial_attempt' && a.attemptId === e.attemptId));
  }
} finally {
  for (const stream of streams) stream.destroy();
  await new Promise(resolve => server.close(resolve));
  await rm(saveDirectory, { recursive: true, force: true });
}
console.log('GD-01A: 81 thresholds, credited XP, gate routing, trial interruption, session replacement and recovery passed.');
