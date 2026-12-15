import { createWorld } from '../world.mjs';
import { newProgress } from '../campaign.mjs';
import assert from 'node:assert/strict';

// This assertion checks the position of a landed bite. A random evade has no hurt event.
const world = createWorld({ combatRandom: () => .5 });
const first = world.addPlayer('Mộc An');
const second = world.addPlayer('Vân Chi');
world.connect(first);
world.connect(second);
let time = Date.now();
const original = world.snapshot(first).monsters[0];
for (const player of [first, second]) {
  world.input(player, { seq: 1, destination: { x: original.x, y: original.y } });
}
function advance(milliseconds) {
  for (const end = time + milliseconds; time < end; time += 50) {
    world.step(time + 50, .05);
  }
}
advance(850);
const bite = world.snapshot(first).effects.find(fx => fx.kind === 'hurt' && fx.species === original.kind);
assert.ok(Number.isFinite(bite?.fromX) && Number.isFinite(bite?.fromY));
assert.deepEqual(world.snapshot(second).effects.find(fx => fx.id === bite.id), bite);
world.input(first, { seq: 2, skill: 'strike', target: original.id });
world.input(second, { seq: 2, skill: 'pulse', target: original.id });
advance(700);
world.input(first, { seq: 3, skill: 'strike', target: original.id });
const aftermath = world.snapshot(first);
assert.equal(aftermath.monsters.some(monster => monster.id === original.id), false);
const vanish = aftermath.effects.find(fx => fx.kind === 'vanish' && fx.actorId === original.id);
assert.equal(vanish.rank, original.rank);
assert.deepEqual(world.snapshot(second).effects.find(fx => fx.id === vanish.id), vanish);
assert.deepEqual(aftermath.players.map(player => [player.kills, player.xp]), [[1, 24], [1, 24]]);
advance(10700);
const replacement = world.snapshot(first).monsters.find(monster => monster.x === original.x && monster.y === original.y);
assert.ok(replacement);
assert.notEqual(replacement.id, original.id);
assert.equal(replacement.hp, replacement.maxHp);
const respawn = world.snapshot(first).effects.find(fx => fx.kind === 'respawn' && fx.actorId === replacement.id);
assert.equal(respawn.species, original.kind);
assert.equal(respawn.rank, original.rank);
assert.deepEqual(world.snapshot(second).effects.find(fx => fx.id === respawn.id), respawn);
console.log('Both contributors were rewarded; the monster respawned with a new identity and full HP.');

const rangedWorld = createWorld();
const mage = rangedWorld.addPlayer('Thanh Dao', { progress: { ...newProgress('Thanh Dao'), realm: 1 } });
rangedWorld.connect(mage);
const rangedWolf = rangedWorld.snapshot(mage).monsters[0];
rangedWorld.input(mage, { seq: 1, action: 'choosePath', target: 'phap_tu' });
rangedWorld.input(mage, { seq: 2, destination: { x: rangedWolf.x - 200, y: rangedWolf.y + 145 } });
const started = Date.now();
for (let step = 1; step <= 18; step++) rangedWorld.step(started + 65 * step, .065);
rangedWorld.input(mage, { seq: 3, destination: { x: rangedWolf.x - 200, y: rangedWolf.y } });
for (let step = 19; step <= 40; step++) rangedWorld.step(started + 65 * step, .065);
const beforeShot = rangedWorld.snapshot(mage);
const caster = beforeShot.players[0];
const wolf = beforeShot.monsters.find(monster => monster.id === rangedWolf.id);
const gap = Math.hypot(caster.x - wolf.x, caster.y - wolf.y);
assert.ok(gap > 167 && gap < beforeShot.campaign.skills.strike.range, 'The caster must be outside passive monster awareness');
rangedWorld.input(mage, { seq: 4, skill: 'strike', target: wolf.id });
rangedWorld.step(started + 2665, .065);
const afterShot = rangedWorld.snapshot(mage).monsters.find(monster => monster.id === wolf.id);
assert.ok(afterShot.hp < wolf.hp, 'A valid ranged hit must not be healed the next tick.');
console.log('A long-range hit draws aggro before the monster resets.');
