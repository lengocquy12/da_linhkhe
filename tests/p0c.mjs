import assert from 'node:assert/strict';
import { newProgress } from '../campaign.mjs';
import { MAPS, REALMS } from '../campaign-data.mjs';
import { createWorld } from '../world.mjs';
import { observer } from '../playtest.mjs';

const playtest = { practice: true, p0b1: true, p0c: true };
const first = REALMS[0].trial;
const point = trial => MAPS[trial.mapId].points.find(p => p.id === trial.pointId);
const makeProgress = () => ({
  ...newProgress('Hồ sơ cũ'), quest: 6, xp: 1240,
  inventory: { 'an-thu-mach': 1, 'ho-mach-dan': 1, 'phan-luu-doan-kiem': 1 },
  equipment: { weapon: 'phan-luu-doan-kiem' },
});

function fixture(progress = makeProgress(), config = playtest, logging = true) {
  const events = [];
  const world = createWorld({ playtest: config, onEvent: logging ? observer(row => events.push(row)) : undefined });
  const player = world.addPlayer(progress.name, { progress });
  world.connect(player);
  let seq = 0, now = Date.now();
  world.step(now, 0);
  const send = message => world.input(player, { seq: ++seq, ...message });
  const start = (target = first.pointId) => send({ action: 'startTrial', target, p0c: true, hits: 0 });
  const view = () => world.snapshot(player).campaign;
  function at(trial = first, offset = 0) {
    const { x, y } = point(trial);
    Object.assign(player, { x: x + offset, y });
  }
  function step(ms) {
    while (ms > 0) {
      const dt = Math.min(60, ms);
      world.step(now += dt, dt / 1000);
      ms -= dt;
    }
  }
  return { world, player, events, start, view, at, step, send };
}

for (const config of [null, { practice: true }, { practice: true, p0b1: true }]) {
  const f = fixture(makeProgress(), config);
  f.at();
  f.start();
  assert.equal(f.view().trial.status, 'active');
  assert.ok(!('p0c' in f.view()) && !('firstCraft' in f.view()));
  assert.ok(!('hits' in f.view().trial) && !('attemptId' in f.view().trial));
  f.step(3250);
  assert.ok(!('trialResult' in f.view()));
  assert.ok(!('hits' in f.events.find(e => e.type === 'trial_result')));
}

const gate = fixture();
assert.equal(gate.view().p0c, true);
assert.equal(gate.view().practice.selected, 'nhap-mon');
assert.ok(gate.view().practice.choices.some(c => c.id === 'tan-van' && c.echoMs === 390));
gate.at(first, 81);
assert.equal(gate.view().trial.status, 'ready');
assert.equal(gate.view().breakthrough.status, 'travel');
gate.start();
gate.at(first, 80);
assert.equal(gate.view().breakthrough.status, 'ready');
gate.start('bia-thu-phai');
assert.deepEqual(gate.events.filter(e => e.type === 'trial_denied').map(e => e.reason), ['travel', 'target']);
assert.deepEqual(gate.player.progress, makeProgress());
for (const [fields, status] of [[{ quest: 5 }, 'quest'], [{ xp: 1230 }, 'xp'], [{ mapId: 'lam-vu-thon' }, 'travel']]) {
  const f = fixture({ ...makeProgress(), ...fields });
  f.at();
  assert.equal(f.view().breakthrough.status, status);
  if (status === 'xp') assert.equal(f.view().breakthrough.xpMissing, 10);
  if (status === 'quest') assert.equal(f.view().breakthrough.questsLeft, 1);
  f.start();
  assert.equal(f.events.at(-1).reason, status);
  assert.ok(!f.player.trial && !f.view().trialResult);
  assert.deepEqual(f.player.progress, { ...makeProgress(), ...fields });
}

gate.start();
const attemptId = gate.view().trial.attemptId;
assert.ok(attemptId);
assert.equal(gate.events.at(-1).attemptId, attemptId);
gate.start();
assert.equal(gate.view().trial.attemptId, attemptId);
assert.equal(gate.events.filter(e => e.type === 'trial_attempt').length, 1);
assert.equal(gate.view().trial.hits, 0);
assert.equal(gate.view().trial.remainingMs, 1320);
assert.deepEqual(gate.view().trial.hazards.map(h => h.radius), [80]);
gate.step(1320);
assert.equal(gate.view().trial.hits, 1);
assert.deepEqual(gate.view().trial.hazards, []);
assert.equal(gate.view().trial.remainingMs, 600);
gate.send({ action: 'use', target: 'ho-mach-dan' }); // Bag actions are blocked during a trial.
assert.ok(gate.player.hp < gate.player.maxHp);
gate.send({ skill: 'heal' });
assert.equal(gate.player.hp, gate.player.maxHp);
assert.equal(gate.view().trial.hits, 1);
gate.step(600);
assert.deepEqual(gate.view().trial.hazards.map(h => h.radius), [80, 69]);
gate.step(1320);
const failed = { attemptId, result: 'failed', hits: 2, round: 2 };
assert.deepEqual(gate.view().trialResult, failed);
assert.equal(gate.view().breakthrough.status, 'travel');
assert.deepEqual(gate.player.progress, makeProgress());
const failure = gate.events.at(-1);
assert.equal(failure.config, 'p0c');
assert.equal(failure.type, 'trial_result');
for (const [field, expected] of Object.entries(failed)) assert.equal(failure[field], expected);
assert.match(gate.world.snapshot(gate.player).feed.at(-1).text, /Trúng 2 đợt nước/);
gate.at();
assert.deepEqual(gate.view().trialResult, failed);
gate.start();
assert.equal(gate.view().trialResult, undefined);
const retry = gate.view().trial.attemptId;
assert.notEqual(retry, attemptId);
gate.send({ action: 'leaveTrial' });
assert.deepEqual(gate.view().trialResult, { attemptId: retry, result: 'left', hits: 0, round: 1 });
assert.deepEqual(gate.player.progress, makeProgress());

const offline = fixture(makeProgress(), playtest, false);
offline.at();
offline.start();
const interrupted = offline.view().trial.attemptId;
assert.ok(interrupted, 'Live snapshots also identify attempts when logging is disabled');
offline.world.disconnect(offline.player);
offline.world.connect(offline.player);
assert.deepEqual(offline.view().trialResult, { attemptId: interrupted, result: 'disconnect', hits: 0, round: 1 });
assert.deepEqual(offline.player.progress, makeProgress());

const bystander = offline.world.addPlayer('Khách');
offline.world.connect(bystander);
assert.equal(offline.world.snapshot(bystander).campaign.trialResult, undefined);

for (const hits of [0, 1]) {
  const f = fixture();
  f.at();
  f.start();
  const id = f.view().trial.attemptId;
  for (let round = 1; round <= 3; round++) {
    const { trial } = f.view();
    assert.equal(trial.round, round);
    assert.equal(trial.hazards.length, round === 1 ? 1 : 2);
    if (round > hits) f.send({ destination: { x: f.player.x, y: f.player.y + (round === 2 ? -140 : 140) } });
    f.step(trial.remainingMs);
    if (round < 3) f.step(600);
  }
  const won = { attemptId: id, result: 'won', hits, round: 3 };
  assert.deepEqual(f.view().trialResult, won);
  assert.equal(f.view().breakthrough.status, 'path');
  assert.equal(f.events.filter(e => e.type === 'trial_result').length, 1);
  assert.deepEqual(f.player.progress.inventory, makeProgress().inventory);
  f.start();
  assert.equal(f.events.at(-1).reason, 'path');
  f.send({ action: 'choosePath', target: 'kiem_tu' });
  assert.equal(f.view().trialResult, undefined);
  assert.deepEqual(f.player.progress.equipment, makeProgress().equipment);
}

for (const [realm, { trial, quests, cap }] of REALMS.entries()) {
  if (!realm) continue;
  const f = fixture({ ...newProgress('Ải sau', trial.mapId), realm, xp: cap, quest: quests.length, path: 'kiem_tu' });
  f.at(trial);
  f.start(trial.pointId);
  assert.equal(f.view().trial.status, 'active');
  assert.ok(!('hits' in f.view().trial) && !('attemptId' in f.view().trial));
  f.send({ action: 'leaveTrial' });
  assert.ok(!('trialResult' in f.view()) && !('hits' in f.events.at(-1)));
}
console.log('P0c: eligibility, healing between hits, retry, exit, interruption, 0/1 hit wins and unchanged later trials passed.');
