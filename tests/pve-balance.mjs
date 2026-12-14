// Run separately from the regression suite with node tests/pve-balance.mjs.
import assert from 'node:assert/strict';
import { createWorld } from '../world.mjs';
import { newProgress } from '../campaign.mjs';
import { PATHS } from '../campaign-data.mjs';

const targets = process.argv.includes('--boss') ? [['tram-tinh-mon', 'vong-tinh-kinh-khoi']] : [
  ['tram-tinh-mon', 'tinh-sa-linh-mieu'], ['thon-pham-dang', 'ruong-linh-thu'],
  ['tram-tinh-mon', 'dinh-nham-thu'], ['tram-tinh-mon', 'thuy-luc-khoi'],
  ['thon-pham-dang', 'dang-tam-anh'],
];
const runs = 20;
const tick = 65;
const percentile = (values, q) => [...values].sort((a, b) => a - b)[Math.ceil(values.length * q) - 1];
const mean = values => Math.round(values.reduce((sum, n) => sum + n, 0) / values.length);

function duel(path, mapId, kind, seed) {
  const combatRandom = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32);
  const world = createWorld({ random: () => .99, combatRandom });
  const progress = { ...newProgress(path, mapId), realm: 1, path, quest: 1 };
  const hero = world.addPlayer(path, { progress });
  world.connect(hero);
  let now = Date.now() + 1, seq = 0;
  world.step(now, 0);
  const view = () => world.snapshot(hero, { includeCampaign: false });
  const foe = view().monsters.find(m => m.kind === kind);
  assert.ok(foe, kind);
  Object.assign(hero, { x: foe.x - 48, y: foe.y });
  const startHp = hero.hp;
  for (let ms = tick; ms <= 35000; ms += tick) {
    for (const skill of ['pulse', 'strike', 'basic']) {
      if (hero.cooldown[skill] <= now) world.input(hero, { seq: ++seq, skill, target: foe.id });
    }
    world.step(now += tick, tick / 1000);
    const current = view().monsters.find(m => m.id === foe.id);
    assert.ok(!hero.deadUntil, path + ' fell against ' + kind);
    if (!current) {
      assert.ok(hero.progress.kills > 0);
      return { ms, hp: Math.max(0, startHp - hero.hp) };
    }
  }
  throw Error(path + ' timed out against ' + kind);
}

const report = [];
for (const path of Object.keys(PATHS)) {
  const trials = targets.flatMap(([mapId, kind], i) => Array.from({ length: runs }, (_, j) =>
    duel(path, mapId, kind, Math.imul(i * runs + j + 17, 2654435761))));
  const times = trials.map(result => result.ms);
  report.push({ path, wins: times.length, meanMs: mean(times), p50Ms: percentile(times, .5),
    p90Ms: percentile(times, .9), meanHpLost: mean(trials.map(result => result.hp)) });
}
console.table(report);
