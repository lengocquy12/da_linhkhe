import assert from 'node:assert/strict';
import { MONSTERS } from '../campaign-data.mjs';
import {
  REGIONAL_BOSS_SPRITES, regionalBossAnimation, regionalBossFrame,
} from '../public/regional-boss-art.mjs';

const regionalKinds = Object.entries(MONSTERS)
  .filter(([, monster]) => monster.rank === 'regional-boss')
  .map(([species]) => species);
assert.equal(regionalKinds.length, 11);
assert.deepEqual(Object.keys(REGIONAL_BOSS_SPRITES).sort(), regionalKinds.sort());

const gaits = new Set();
for (const species of regionalKinds) {
  const art = REGIONAL_BOSS_SPRITES[species];
  assert.equal(art.url, '/art/region-bosses/' + species + '.png');
  assert.ok(art.scale >= 1.12);
  const idle = regionalBossAnimation(art, {}, 165);
  assert.equal(idle.index, 0);
  assert.equal(regionalBossAnimation(art, { phase: 2 }, 165).index, 4);
  assert.deepEqual(regionalBossFrame(4), { x: 0, y: 132, width: 160, height: 132, anchorX: 80, anchorY: 117 });
  const windup = regionalBossAnimation(art, { phase: 2, remainingMs: 380, windupMs: 900 }, 110);
  assert.equal(windup.index, 5);
  assert.equal(windup.state, 'windup');
  const awaiting = regionalBossAnimation(art, { phase: 2, remainingMs: 0, windupMs: 900 }, 130);
  assert.equal(awaiting.index, 5, 'wait for authoritative impact before selecting the release frame');
  assert.equal(awaiting.progress, 1);
  const cast = regionalBossAnimation(art, { phase: 2, castAge: 0 }, 125);
  assert.equal(cast.index, 6);
  assert.equal(cast.state, 'release');
  const recovery = regionalBossAnimation(art, { phase: 2, castAge: 255 }, 130);
  assert.equal(recovery.index, 7);
  const transformation = regionalBossAnimation(art, { phase: 2, phaseAge: 45 }, 130);
  assert.equal(transformation.index, 5);
  assert.equal(transformation.state, 'phase');
  assert.equal(regionalBossAnimation(art, { phase: 2, phaseAge: 885 }, 130).state, 'idle');
  assert.equal(regionalBossAnimation(art, { phase: 2, phaseAge: 100, castAge: 32 }, 130).state, 'release');
  assert.equal(regionalBossAnimation(art, { phase: 2, phaseAge: 100, remainingMs: 160, windupMs: 600 }, 130).state, 'windup');
  const turningDuringCast = regionalBossAnimation(art, { phase: 2, phaseAge: 100, castAge: 32 }, 130);
  const turningDuringWindup = regionalBossAnimation(art, { phase: 2, phaseAge: 100, remainingMs: 160, windupMs: 600 }, 130);
  assert.ok(turningDuringCast.y < 0 && turningDuringWindup.y < 0, 'phase change stays visible during an active attack');

  const firstStep = regionalBossAnimation(art, { moving: true, moveAge: 0 }, 0);
  const nextStep = regionalBossAnimation(art, { moving: true, moveAge: 165 }, 165);
  assert.notDeepEqual(firstStep, nextStep);
  gaits.add(JSON.stringify(nextStep));
  const still = regionalBossAnimation(art, { phase: 2, remainingMs: 0, windupMs: 900, lowMotion: true }, 110);
  assert.equal(still.index, 5);
  assert.equal(still.x, 0);
  assert.equal(still.y, 0);
  assert.equal(still.angle, 0);
}
assert.equal(gaits.size, 11, 'each boss has its own movement signature');
assert.equal(REGIONAL_BOSS_SPRITES['bach-cot-huyen-giao'], undefined);
console.log('11 original boss atlases, fixed origin, authoritative attack timing, phase changes and reduced-motion poses passed.');
