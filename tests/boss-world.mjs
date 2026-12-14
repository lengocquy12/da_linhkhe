import assert from 'node:assert/strict';
import { createWorld } from '../world.mjs';

const world = createWorld();
const bait = world.addPlayer('Bạch Phong');
const dodge = world.addPlayer('Yến Vũ');
world.connect(bait);
world.connect(dodge);
const initial = world.snapshot(bait).monsters.find(monster => monster.kind === 'ham-toa-suong-lang');
assert.ok(initial);

// Both players start in reach on the same side of the boss.
Object.assign(bait, { x: initial.x - 82, y: initial.y });
Object.assign(dodge, { x: initial.x - 106, y: initial.y + 10 });
let now = Date.now();
const snapshot = player => world.snapshot(player);
const mob = player => snapshot(player).monsters.find(monster => monster.id === initial.id);

function advance(ms) {
  const until = now + ms;
  while (now < until) {
    const chunk = Math.min(until - now, 40);
    now += chunk;
    world.step(now, chunk / 1000);
  }
}

for (let i = 0; i < 25 && !mob(bait).intent; i++) advance(40);
assert.match(mob(bait).intent?.name || '', /Đột Lưu/);
assert.deepEqual(mob(bait).intent.zones, mob(dodge).intent.zones);
assert.equal(mob(bait).intent.zones[0].shape, 'lane');
const baitHp = snapshot(bait).players.find(player => player.id === bait.id).hp;
const dodgeHp = snapshot(dodge).players.find(player => player.id === dodge.id).hp;
assert.equal(baitHp, 128);
const remaining = mob(bait).intent.remainingMs;
world.input(dodge, { seq: 1, destination: { x: dodge.x, y: dodge.y + 89 } });
advance(remaining + 20);
assert.ok(snapshot(bait).players.find(player => player.id === bait.id).hp < baitHp);
assert.equal(snapshot(dodge).players.find(player => player.id === dodge.id).hp, dodgeHp);
assert.ok(mob(dodge).exposedFor > 500, 'Dodging opens the boss to counterattacks.');

const safe = snapshot(bait).map.sanctuary;
for (const player of [bait, dodge]) Object.assign(player, { x: safe.x, y: safe.y, destination: null });
advance(5900);
assert.ok(Math.hypot(mob(bait).x - initial.x, mob(bait).y - initial.y) < 5, 'The boss returned to its lair.');
Object.assign(bait, { x: initial.x - 82, y: initial.y });
for (let i = 0; i < 28 && !mob(bait).intent; i++) advance(40);
assert.match(mob(bait).intent?.name || '', /Đột Lưu/, 'Disengaging resets the opening even if the boss was never hit.');
console.log('Shared boss warnings, sidestep, counter window and encounter restart passed.');
