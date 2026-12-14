import assert from 'node:assert/strict';
import { MAPS } from '../campaign-data.mjs';
import { newProgress } from '../campaign.mjs';
import { createWorld } from '../world.mjs';

const COVE = 'lam-vu-thon';
const STAR = 'tram-tinh-mon';
const STAR_TOWN = 'thanh-vong-tinh';
const SWORD = 'phan-luu-doan-kiem';
const POTION = 'ho-mach-dan';
const QUEST = 'clv_linh_lo_khe_thu';

function fixture(progress) {
  const world = createWorld();
  const player = world.addPlayer(progress.name, { progress });
  world.connect(player);
  let seq = 0;
  const campaign = () => world.snapshot(player).campaign;
  const workshop = () => campaign().linhLo;
  return {
    player,
    campaign,
    workshop,
    at(id) {
      const point = MAPS[progress.mapId].points.find(entry => entry.id === id);
      assert.ok(point, id);
      Object.assign(player, { x: point.x, y: point.y, destination: null });
    },
    send(action, target, operationId) {
      world.input(player, { seq: ++seq, action, target, operationId });
    },
    next(operation) { return workshop().nextOperation + ':' + operation; },
  };
}

const early = fixture(newProgress('Chưa thử lò', COVE));
const starterWeapon = 'kiem-khai-mach';
const student = fixture({ ...newProgress('Thử kiếm', COVE), realm: 1, path: 'kiem_tu', coins: 100,
  inventory: { [starterWeapon]: 1, [SWORD]: 1 }, equipment: { weapon: starterWeapon } });
student.at('ban-ren');
const initialPower = student.campaign().attributes.power;
const raiseStarter = student.workshop().upgrades.find(row => row.id === starterWeapon);
assert.equal(raiseStarter.available, true);
assert.deepEqual(raiseStarter.characterPreview, [{ key: 'critical', before: 5, after: 6 }]);
const token = student.next('starter-refine');
student.send('loRefine', starterWeapon, token);
student.send('loRefine', starterWeapon, token);
assert.equal(student.campaign().attributes.pve.critical, 6);
assert.equal(student.campaign().attributes.power, initialPower);
assert.equal(student.campaign().coins, 85);
student.send('equip', SWORD);
assert.equal(student.campaign().attributes.power, initialPower + 9);
assert.equal(student.campaign().attributes.pve.critical, 5);
assert.equal(student.player.progress.inventory[starterWeapon], 1);
early.at('ban-ren');
assert.equal(early.workshop().starter.status, 'locked');
assert.equal(early.workshop().canWork, true, 'Basic recipes still work at the starting station.');
early.send('loSupply', 'offense', early.next('early-supply'));
assert.equal(early.workshop().receipt.ok, false);
assert.deepEqual(early.player.progress.inventory, {});

const local = newProgress('Thử Lò');
Object.assign(local, { mapId: COVE, quest: 2, step: 4, coins: 100 });
local.inventory['lam-diep-thao'] = 2;
local.inventory['thanh-thiet'] = 2;
local.inventory['lang-nha'] = 1;
const f = fixture(local);
f.at('cong-ra-coc');
assert.equal(f.workshop().canWork, false);
assert.equal(f.workshop().stationId, 'ban-ren');
assert.equal(f.workshop().starter.status, 'available');
assert.ok(f.campaign().quests.some(quest => quest.id === QUEST));
const outside = f.next('outside-try');
f.send('loCraft', POTION, outside);
assert.equal(f.workshop().receipt.ok, false);
assert.equal(local.coins, 100);

f.at('ban-ren');
f.send('interact', 'ban-ren');
assert.equal(f.workshop().starter.status, 'active');
assert.equal(f.workshop().canWork, true);
const potion = f.workshop().recipes.find(recipe => recipe.id === POTION);
assert.deepEqual(potion.preview, [{ key: 'heal', before: 0, after: 56 }]);
assert.ok(f.workshop().sources[potion.materials[0].id].some(source => source.kind === 'point' && source.id === 'luong-thao'));
const brew = f.next('first-brew');
f.send('loCraft', POTION, brew);
assert.equal(f.workshop().receipt.ok, true);
assert.equal(f.workshop().receipt.cost, 8);
assert.equal(local.inventory[POTION], 1);
assert.equal(local.coins, 107, 'Existing Dược mầm rewards still apply once.');
assert.equal(local.quest, 3);
f.send('loCraft', POTION, brew);
assert.equal(f.workshop().receipt.id, brew);
assert.equal(f.workshop().receipt.ok, true);
assert.equal(local.coins, 107);
f.send('loCraft', SWORD, brew);
assert.equal(f.workshop().receipt.ok, false, 'A receipt id cannot change operations.');
assert.ok(!local.inventory[SWORD]);

const sword = f.workshop().recipes.find(recipe => recipe.id === SWORD);
assert.ok(sword.preview.some(stat => stat.key === 'power' && stat.before === 0 && stat.after === 9));
assert.ok(sword.materials.some(material => material.id === 'lang-nha'));
assert.ok(f.workshop().sources['lang-nha']
  .some(source => source.kind === 'monster' && source.id === 'wolf'));
const forge = f.next('forge-first');
f.send('loCraft', SWORD, forge);
assert.equal(f.workshop().receipt.ok, true);
f.send('equip', SWORD);
assert.equal(f.workshop().starter.status, 'complete');
assert.ok(f.campaign().completedQuests.some(quest => quest.id === QUEST));
const upgrade = f.workshop().upgrades.find(item => item.id === SWORD);
assert.equal(upgrade.coins, 15);
assert.equal(upgrade.nextLevel, 1);
assert.ok(upgrade.preview.some(stat => stat.key === 'power' && stat.before === 9 && stat.after === 12));
assert.ok(upgrade.characterPreview.some(stat => stat.key === 'power' && stat.after - stat.before === 3));
const raise = f.next('raise-first');
f.send('loRefine', SWORD, raise);
assert.equal(f.workshop().receipt.level, 1);
assert.equal(local.coins, 80);
assert.equal(local.refinements[SWORD], 1);
assert.equal(f.workshop().upgrades.find(item => item.id === SWORD).level, 1);

const reloaded = fixture(JSON.parse(JSON.stringify(local)));
reloaded.at('ban-ren');
reloaded.send('loRefine', SWORD, raise);
assert.equal(reloaded.workshop().receipt.ok, true);
assert.equal(reloaded.player.progress.refinements[SWORD], 1);
assert.equal(reloaded.player.progress.coins, 80);

const supplyProgress = newProgress('Thiếu vật liệu', COVE);
Object.assign(supplyProgress, { quest: 2, coins: 0 });
const supplies = fixture(supplyProgress);
supplies.at('ban-ren');
supplies.send('interact', 'ban-ren');
const request = supplies.next('supply-defense');
supplies.send('loSupply', 'defense', request);
assert.equal(supplies.workshop().receipt.ok, true);
assert.equal(supplies.workshop().starter.supplied, true);
const supplied = JSON.stringify({ coins: supplyProgress.coins, inventory: supplyProgress.inventory });
supplies.send('loSupply', 'defense', request);
supplies.send('loSupply', 'offense', supplies.next('supply-second'));
assert.equal(supplies.workshop().receipt.ok, false);
assert.equal(JSON.stringify({ coins: supplyProgress.coins, inventory: supplyProgress.inventory }), supplied);

const legacy = newProgress('Khách lò Vọng Tinh');
Object.assign(legacy, { mapId: STAR, realm: 1, quest: 0, coins: 100 });
legacy.inventory['vong-tinh-sa'] = 5;
legacy.inventory[SWORD] = 1;
legacy.equipment.weapon = SWORD;
legacy.refinements[SWORD] = 2;
const star = fixture(legacy);
assert.equal(star.workshop(), undefined, 'A hunting-map save must return to the city to use the forge.');
star.send('travel', STAR_TOWN);
star.at('lo-ren-vong-tinh');
assert.equal(star.workshop().stationId, 'lo-ren-vong-tinh');
assert.equal(star.workshop().canWork, true);
assert.equal(star.workshop().upgrades.find(item => item.id === SWORD).level, 2);
const starSword = star.workshop().recipes.find(recipe => recipe.id === 'vong-tinh-binh');
assert.ok(star.workshop().sources[starSword.materials[0].id].some(source => source.mapId === STAR && source.id === 'da-vong-tinh'));
star.send('loCraft', 'vong-tinh-dan', star.next('star-potion'));
star.send('loCraft', 'vong-tinh-binh', star.next('star-forge'));
assert.equal(legacy.inventory['vong-tinh-dan'], 1);
assert.equal(legacy.inventory['vong-tinh-binh'], 1);
assert.equal(legacy.inventory['vong-tinh-sa'], undefined);
assert.equal(legacy.refinements[SWORD], 2);

const buyer = fixture(Object.assign(newProgress('Khách mua đan', COVE), { quest: 3, coins: 100 }));
Object.assign(buyer.player.progress.inventory, { 'thanh-thiet': 2, 'lang-nha': 1, 'lam-diep-thao': 2 });
buyer.at('ban-ren');
buyer.send('interact', 'ban-ren');
buyer.send('loCraft', SWORD, buyer.next('buyer-sword'));
buyer.at('tan-thuong-coc');
buyer.send('buy', POTION);
assert.equal(buyer.player.progress.inventory[POTION], 1);
assert.equal(buyer.workshop().starter.brew, false, 'Purchasing a potion does not count as brewing it.');
assert.equal(buyer.workshop().starter.status, 'active');
buyer.at('ban-ren');
buyer.send('loCraft', POTION, buyer.next('buyer-brew'));
assert.equal(buyer.workshop().starter.status, 'complete');
buyer.send('use', POTION);
assert.equal(buyer.workshop().starter.status, 'complete');

const returning = fixture(Object.assign(newProgress('Độ Kiếp về trạm', STAR_TOWN), { realm: 8 }));
const allRecipes = returning.workshop();
const usedMaterials = new Set();
for (const recipe of allRecipes.recipes) {
  for (const material of recipe.materials) {
    usedMaterials.add(material.id);
    assert.equal(material.sources, undefined, 'Recipes reference the shared source index.');
    assert.ok(allRecipes.sources[material.id].length);
  }
}
assert.deepEqual(new Set(Object.keys(allRecipes.sources)), usedMaterials);

console.log('Linh Lô: station rules, source hints, previews, starter support, old saves and durable operation replays passed.');
