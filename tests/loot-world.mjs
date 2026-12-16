import assert from 'node:assert/strict';
import { createWorld } from '../world.mjs';

const world = createWorld({ combatRandom: () => 0.5, random: () => 0.9999 });

// Replay the same attack and reconnect sequence with independent combat and drop rolls.
function fight(world) {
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
  const monsters = view(first).monsters;
  const target = monsters[0];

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
  return { first, second, observer, view, loot, pickups, hasFang, advance, target, monsters };
}

const { first, second, observer, view, loot, pickups, hasFang, advance, target } = fight(world);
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


// Critical damage can kill the first wolf before the last strike. Both wolves
// were hit by both contributors. Each death creates a separate private bag.
function checkCriticalDrops() {
  const critical = createWorld({ combatRandom: () => 0, random: () => 0.9999 });
  const { first, second, observer, view, loot, hasFang, pickups, monsters } = fight(critical);
  const effects = view(first).effects;
  const deaths = effects.filter(e => e.kind === 'vanish').map(e => e.actorId);
  assert.equal(deaths.length, 2);
  assert.equal(new Set(deaths).size, 2);
  for (const id of deaths) {
    assert.ok(monsters.some(m => m.id === id && m.kind === 'wolf'));
    assert.ok(!view(first).monsters.some(m => m.id === id));
    assert.ok(effects.some(e => e.kind === 'damage' && e.actorId === id && e.critical));
  }
  assert.deepEqual([first, second, observer].map(p => p.progress.kills), [2, 2, 0]);
  const bags = [loot(first), loot(second)];
  assert.deepEqual(bags.map(list => list.length), [2, 2]);
  const ids = bags.flat().map(b => b.id);
  assert.equal(new Set(ids).size, 4);
  assert.deepEqual(loot(observer), []);
  let seq = 10;
  function take(player, bag) {
    Object.assign(player, { x: bag.x, y: bag.y, destination: null });
    critical.input(player, { seq: ++seq, action: 'pickup', target: bag.id });
  }
  for (const bag of bags.flat()) {
    assert.deepEqual([bag.name, bag.count], ['Lang Nha', 1]);
    take(observer, bag);
  }
  assert.equal(hasFang(observer), 0);
  assert.deepEqual(pickups(observer), []);
  for (const [index, player] of [first, second].entries()) {
    const [one, two] = bags[index];
    assert.deepEqual(loot(player), [one, two]);
    assert.equal(hasFang(player), 0);
    take(player, one);
    take(player, one);
    assert.deepEqual(loot(player), [two]);
    assert.equal(hasFang(player), 1);
    take(player, two);
    take(player, two);
    assert.deepEqual(loot(player), []);
    assert.equal(hasFang(player), 2);
  }
  assert.deepEqual(loot(observer), []);
  console.log('Critical loot:', JSON.stringify({ deaths, ids, fangs: [first, second, observer].map(hasFang) }));
}
checkCriticalDrops();
