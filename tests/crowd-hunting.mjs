import assert from 'node:assert/strict';
import { MAPS } from '../campaign-data.mjs';
import { createWorld } from '../world.mjs';
import {
  bossMinimumContribution, createCrowdPacks, crowdBossMaxHealth,
  crowdHuntExtras, crowdHuntRespawn, CROWD_HUNT_RADIUS,
} from '../crowd-hunting.mjs';

const cove = MAPS['coc-lam-vu'];
const star = MAPS['tram-tinh-mon'];
const slots = Object.values(MAPS).flatMap(map => map.sites.map(site => ({ ...site, mapId: map.id })));
const packs = createCrowdPacks(cove, slots);
assert.deepEqual(createCrowdPacks(star, slots), []);
assert.equal(packs.length, 9);
assert.equal(packs.flatMap(pack => pack.extras).length, 36, 'Cốc có tối đa 45 vị trí quái tuần bến.');
assert.deepEqual(packs, createCrowdPacks(cove, slots), 'Vị trí bãi chung cố định giữa các lần khởi động.');

const occupied = slots.filter(site => site.mapId === cove.id);
for (const { home, extras } of packs) {
  assert.ok(slots.includes(home), 'Tái dùng điểm sinh đang có.');
  for (const site of extras) {
    assert.equal(site.mapId, cove.id);
    assert.equal(site.kind, home.kind);
    assert.ok(['wolf', 'spirit'].includes(site.kind));
    assert.ok(site.x >= 130 && site.x <= cove.width - 130 && site.y >= 130 && site.y <= cove.height - 130);
    assert.ok(Math.hypot(site.x - cove.sanctuary.x, site.y - cove.sanctuary.y) > cove.sanctuary.radius + 50);
    assert.ok(Math.hypot(site.x - home.x, site.y - home.y) <= CROWD_HUNT_RADIUS);
    assert.ok(occupied.every(point => Math.hypot(site.x - point.x, site.y - point.y) >= 75), 'Quái mở rộng có khoảng cách đủ đọc hình.');
    occupied.push(site);
  }
}

assert.deepEqual([0, 2, 12, 13, 24, 25, 36, 37, 48, 49, 1000].map(crowdHuntExtras), [0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4]);
assert.deepEqual([0, 12, 13, 25, 37, 49, 1000].map(count => crowdHuntRespawn(count)), [10500, 10500, 8250, 6000, 3750, 1500, 1500]);
assert.equal(crowdBossMaxHealth(540, 0), 540);
assert.equal(crowdBossMaxHealth(540, 1), 540);
assert.equal(crowdBossMaxHealth(540, 2), 540);
assert.equal(crowdBossMaxHealth(540, 8), 540);
assert.equal(crowdBossMaxHealth(540, 9), 675);
assert.equal(crowdBossMaxHealth(540, 1000), 134460);
assert.equal(crowdBossMaxHealth(1980, 1000), 493020);
assert.equal(crowdBossMaxHealth(1980, 1200), crowdBossMaxHealth(1980, 1000));
assert.equal(bossMinimumContribution(540, 4), 22);
assert.equal(bossMinimumContribution(1980, 4), 80);

const world = createWorld({ random: () => 0.9999 });
const people = Array.from({ length: 41 }, (_, index) => {
  const player = world.addPlayer('Góp đòn ' + index);
  world.connect(player);
  return player;
});
const bystander = people.at(-1);
const boss = () => world.snapshot(bystander).monsters.find(monster => monster.kind === 'lam-giac-trach-thu');
const initial = boss();
for (const player of people) Object.assign(player, { x: initial.x + 55, y: initial.y, power: 180 });
const start = Date.now();
world.step(start, 0);
const strike = player => world.input(player, { seq: player.lastSequence + 1, skill: 'strike', target: initial.id });
for (const player of people.slice(0, 3)) strike(player);
assert.equal(boss().hp, 1, 'The opening protection keeps the boss present through a heavy initial burst.');
for (const player of people.slice(3, -1)) strike(player);
assert.equal(boss().maxHp, crowdBossMaxHealth(540, 40), 'Valid attacks still grow the boss when earlier damage hit the 1 HP floor.');
world.step(start + 900, 0);
for (const player of people.slice(0, -1)) {
  if (!boss()) break;
  strike(player);
}
assert.equal(boss(), undefined);
const eligible = people.filter(player => player.progress.kills === 1);
assert.ok(eligible.length > 24, 'More real contributors qualify than at the 4% cap of an unscaled boss.');
assert.equal(bystander.progress.kills, 0);
for (const player of eligible) {
  const bags = world.snapshot(player).campaign.markers.filter(marker => marker.kind === 'loot');
  assert.equal(bags.length, 1);
  assert.ok(bags[0].name.includes('Lưu Bùn Ngoa'));
}
console.log('Crowd hunting: spacing, spawn budget, respawn floor and a real 1 HP boss burst passed.');
