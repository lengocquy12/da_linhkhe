import assert from 'node:assert/strict';
import { createWorld } from '../world.mjs';

const world = createWorld({ random: () => 0.9999 });
const first = world.addPlayer('Tầm Bảo');
const observer = world.addPlayer('Khách Qua Đường');
const saveKey = '019b8769-354f-8eba-a6b0-093d38036b29';
let second = world.addPlayer('Hộ Mạch', { saveKey });
for (const player of [first, second, observer]) world.connect(player);
let now = Date.now();
function advance(ms) {
  const end = now + ms;
  while (now < end) {
    const dt = Math.min(50, end - now);
    now += dt;
    world.step(now, dt / 1000);
  }
}
const view = player => world.snapshot(player);
const loot = player => view(player).campaign.markers.filter(marker => marker.kind === 'loot');
const pickups = (player, crowded = false) => world.snapshot(player, { crowded }).effects
  .filter(fx => fx.kind === 'loot' || fx.kind === 'pickup');
const hasFang = player => view(player).campaign.inventory.find(item => item.id === 'lang-nha')?.count || 0;
const target = view(first).monsters[0];

for (const player of [first, second]) {
  world.input(player, { seq: 1, destination: { x: target.x, y: target.y } });
}
advance(850);
world.input(first, { seq: 2, skill: 'strike', target: target.id });
world.input(second, { seq: 2, skill: 'pulse', target: target.id });
const saved = second.progress;
const at = { x: second.x, y: second.y };
world.disconnect(second);
world.remove(second);
second = world.addPlayer('Hộ Mạch', { saveKey, progress: saved });
world.connect(second);
Object.assign(second, at);
advance(700);
world.input(first, { seq: 3, skill: 'strike', target: target.id });
assert.ok(!view(first).monsters.some(monster => monster.id === target.id));
assert.equal(hasFang(first), 0, 'The material should fall before being added to inventory.');
assert.equal(loot(first).length, 1, 'A contributor sees their own drop.');
assert.equal(loot(second).length, 1);
assert.equal(loot(observer).length, 0);
const [bag] = loot(first);
assert.notEqual(bag.id, loot(second)[0].id);

world.input(second, { seq: 3, action: 'pickup', target: bag.id });
assert.equal(loot(first).length, 1, 'Another player cannot pick up the drop.');
assert.equal(hasFang(second), 0);
const origin = view(first).map.sanctuary;
Object.assign(first, { x: origin.x, y: origin.y, destination: null });
world.input(first, { seq: 4, action: 'pickup', target: bag.id });
assert.equal(loot(first).length, 1, 'Pickup requires proximity.');
assert.deepEqual(pickups(first), []);
assert.deepEqual(pickups(second), []);
Object.assign(first, { x: bag.x, y: bag.y, destination: null });
world.input(first, { seq: 5, action: 'pickup', target: bag.id });
assert.equal(loot(first).length, 0);
assert.equal(hasFang(first), 1);
world.input(first, { seq: 6, action: 'pickup', target: bag.id });
assert.equal(hasFang(first), 1, 'A completed pickup grants the same item only once.');
const [flash] = pickups(first);
assert.deepEqual([flash.kind, flash.x, flash.y, flash.rarity], ['loot', bag.x, bag.y, bag.rarity]);
assert.equal(pickups(first).length, 1, 'A duplicate request does not replay the pickup');
assert.deepEqual(pickups(first, true), [flash]);
assert.deepEqual(pickups(second), []);
assert.deepEqual(pickups(observer, true), []);
assert.equal(loot(second).length, 1);
const node = view(first).campaign.markers.find(marker => marker.id === 'via-da');
Object.assign(first, { x: node.x, y: node.y });
for (const seq of [7, 8]) world.input(first, { seq, action: 'interact', target: node.id });
assert.deepEqual(pickups(first).map(fx => fx.kind), ['loot', 'pickup'], 'Gathering during cooldown has no flash');
assert.deepEqual(pickups(second, true), []);
advance(96000);
assert.equal(loot(second).length, 0, 'Unclaimed drops expire.');
assert.equal(hasFang(second), 0);
console.log('Private loot appears on the map, checks owner and proximity, grants once and expires.');
