import assert from 'node:assert/strict';
import { ITEMS, MAPS, MONSTERS } from '../campaign-data.mjs';
import { campaignInput, campaignKill, newProgress } from '../campaign.mjs';
import { createWorld } from '../world.mjs';
import { expandFrame, MONSTER_FIELDS, packActor, PACKED_ACTORS, PLAYER_FIELDS } from '../public/network-frame.mjs';

const mapId = 'thon-pham-dang';
const table = 'ban-che-doc';
const manual = 'doc_linh_an';
const antidote = 'giai-doc-dan';
const enemy = 'kien-tam-duoc-trung';
const world = createWorld({ random: () => 1 });
const progress = { ...newProgress('Ngự thú thử dược', mapId), realm: 2, path: 'ngu_thu' };
const player = world.addPlayer(progress.name, { progress });
world.connect(player);
let seq = 0;
const send = (action, target) => world.input(player, { action, target, seq: ++seq });
const point = id => MAPS[mapId].points.find(marker => marker.id === id);
const moveTo = id => Object.assign(player, { x: point(id).x, y: point(id).y });
const now = Date.now();

assert.equal(ITEMS[antidote]?.poisonCleanse, true, 'The antidote is a dedicated solo consumable');
assert.ok(world.snapshot(player).campaign.merchant.some(offer => offer.id === antidote && offer.price === 6));
moveTo('lo-thon');
send('buy', antidote);
assert.equal(progress.inventory[antidote], 1);
assert.equal(player.hp, player.maxHp);
send('use', antidote);
assert.equal(progress.inventory[antidote], 1, 'A healthy, unpoisoned character keeps the antidote');
let poisoned = true;
campaignInput(player, 'use', antidote, {
  now, note() {}, commit() {},
  cleansePoison() {
    const active = poisoned;
    poisoned = false;
    return active;
  },
});
assert.equal(poisoned, false, 'A poisoned character can use the antidote even at full HP');
assert.ok(!progress.inventory[antidote]);
assert.equal(player.hp, player.maxHp);

moveTo(table);
send('interact', table);
assert.equal(world.snapshot(player).campaign.quests.find(quest => quest.id === 'pd_manual_venom').target, enemy);
send('interact', table);
assert.ok(!progress.martial?.owned?.includes(manual), 'Returning without the hunt cannot grant the manual');
campaignKill(player, mapId, enemy, MONSTERS[enemy], { now, note() {}, commit() {} });
send('interact', table);
assert.equal(progress.martial.owned.filter(id => id === manual).length, 1);
send('interact', table);
assert.equal(progress.martial.owned.filter(id => id === manual).length, 1);
moveTo('lo-thon');
send('learnManual', manual);
send('slotManual', manual);
assert.equal(world.snapshot(player).campaign.martial.manual, manual);

const actor = { id: 'p1', statuses: [{ id: 'poison', stacks: 2, remainingMs: 1920 }] };
const monster = { id: 'm2', slowRemaining: 200, statuses: [{ id: 'freeze', stacks: 1, remainingMs: 365 }] };
const compact = expandFrame({ actorEncoding: PACKED_ACTORS,
  players: [packActor(actor, PLAYER_FIELDS)], monsters: [packActor(monster, MONSTER_FIELDS)] });
assert.deepEqual(compact.players, [actor]);
assert.deepEqual(compact.monsters, [monster]);
console.log('Giải Độc Đan, Bí tịch độc qua nhiệm vụ solo và trạng thái trên khung nén đã qua.');
