import assert from 'node:assert/strict';
import { npcQuestCues } from '../quest-cues.mjs';
import { createWorld } from '../world.mjs';
import { newProgress } from '../campaign.mjs';

const valleyTown = 'lam-vu-thon';
const starTown = 'thanh-vong-tinh';
const star = 'tram-tinh-mon';
const objective = (target, stepNumber, stepTotal, overrides = {}) =>
  ({ target, stepNumber, stepTotal, type: 'interact', mapId: valleyTown, ...overrides });

assert.deepEqual([...npcQuestCues([
  objective('moc-tam', 1, 3, { status: 'available' }),
  objective('tho-nem', 2, 4, { mapId: 'coc-lam-vu' }),
  objective('ba-lien', 3, 3),
  objective('lam-do', 1, 3, { mapId: starTown, status: 'available' }),
  objective('vang-bac', 1, 2, { type: 'kill' }),
], valleyTown)], [['moc-tam', 'available'], ['ba-lien', 'turnIn']]);

const sharedNpc = [
  objective('moc-tam', 1, 3, { status: 'available' }),
  objective('moc-tam', 3, 3),
];
for (const quests of [sharedNpc, [...sharedNpc].reverse()]) {
  assert.equal(npcQuestCues(quests, valleyTown).get('moc-tam'), 'turnIn');
}
assert.equal(npcQuestCues([
  objective('moc-tam', 3, 3, { escortRecovery: { id: 'coc-trang' } }),
], valleyTown).size, 0, 'A waiting escort cannot advertise turn-in at the final NPC.');
assert.equal(npcQuestCues([objective('ba-lien', 1, 1)], valleyTown).get('ba-lien'), 'available');
assert.equal(npcQuestCues([], valleyTown).size, 0, 'A completed quest is outside the current objective list.');

const progress = { ...newProgress('Thị trấn QA'), mapId: starTown, realm: 1, coins: 100, visited: [valleyTown, star, starTown] };
const world = createWorld();
const player = world.addPlayer(progress.name, { progress });
world.connect(player);
let seq = 0;
const view = () => world.snapshot(player);
const marker = id => view().campaign.markers.find(point => point.id === id);
const action = (verb, target) => world.input(player, { action: verb, target, seq: ++seq });
const go = (id, offset = 0) => {
  const point = marker(id);
  assert.ok(point, 'Expected a real map point: ' + id);
  Object.assign(player, { x: point.x + offset, y: point.y });
};

assert.equal(view().map.city?.name, 'Thành Vọng Tinh');
const vendor = 'tinh-thuong-vong-tinh';
assert.equal(marker(vendor)?.merchant, true);
go(vendor, -50);
assert.equal(view().campaign.canRefine, false, 'The shop works beyond the forge radius.');
assert.equal(view().campaign.canTrade, true);
action('buy', 'ho-mach-dan');
assert.equal(progress.inventory['ho-mach-dan'], 1);
assert.equal(progress.coins, 92);

const giver = 'te-an-vong-tinh';
const side = 'ttm_side_tinh_sa_ky';
assert.equal(marker(giver)?.questCue, 'available');
go(giver);
action('interact', giver);
assert.equal(marker(giver)?.questCue, undefined);
go('cong-ra-tram');
action('interact', 'cong-ra-tram');
assert.equal(view().map.id, star);
assert.equal(marker(giver), undefined, 'The town NPC is not duplicated in the hunting map.');
go('da-vong-tinh');
action('interact', 'da-vong-tinh');
assert.equal(view().campaign.quests.find(quest => quest.id === side)?.mapId, starTown);
go('cong-ve-vong-tinh');
action('interact', 'cong-ve-vong-tinh');
assert.equal(view().map.id, starTown);
assert.equal(marker(giver)?.questCue, 'turnIn');
go(giver);
action('interact', giver);
assert.ok(view().campaign.completedQuests.some(quest => quest.id === side));
assert.equal(marker(giver)?.questCue, undefined);

const chase = createWorld();
const hunter = chase.addPlayer('Ngoài thành');
chase.connect(hunter);
Object.assign(hunter, { x: 790, y: 635 });
const wolf = chase.snapshot(hunter).monsters.find(enemy => enemy.x === 872 && enemy.y === 495);
assert.ok(wolf, 'The wolf near the village gate is present.');
const start = Date.now();
for (let tick = 1; tick <= 9; tick++) chase.step(start + 65 * tick, 0.065);
assert.notEqual(chase.snapshot(hunter).monsters.find(enemy => enemy.id === wolf.id).y, wolf.y);
const gate = chase.snapshot(hunter).campaign.markers.find(marker => marker.id === 'cong-ve-lam-vu');
Object.assign(hunter, { x: gate.x, y: gate.y });
for (let tick = 10; tick <= 52; tick++) chase.step(start + 65 * tick, 0.065);
chase.input(hunter, { action: 'interact', target: gate.id, seq: 1 });
for (let tick = 53; tick <= 70; tick++) chase.step(start + 65 * tick, 0.065);
const resting = chase.snapshot(hunter);
assert.equal(resting.map.id, valleyTown);
assert.deepEqual(resting.monsters, [], 'Outdoor monsters cannot pursue across the village gate.');

console.log('Town quest cues, vendor, side quest and safe boundary passed.');
