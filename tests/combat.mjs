import { createWorld } from '../world.mjs';
import assert from 'node:assert/strict';

const world = createWorld();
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
world.input(first, { seq: 2, skill: 'strike', target: original.id });
world.input(second, { seq: 2, skill: 'pulse', target: original.id });
advance(700);
world.input(first, { seq: 3, skill: 'strike', target: original.id });
const aftermath = world.snapshot(first);
assert.equal(aftermath.monsters.some(monster => monster.id === original.id), false);
assert.deepEqual(aftermath.players.map(player => [player.kills, player.xp]), [[1, 24], [1, 24]]);
advance(10700);
const replacement = world.snapshot(first).monsters.find(monster => monster.x === original.x && monster.y === original.y);
assert.ok(replacement);
assert.notEqual(replacement.id, original.id);
assert.equal(replacement.hp, replacement.maxHp);
console.log('Both contributors were rewarded; the monster respawned with a new identity and full HP.');
