import assert from 'node:assert/strict';
import { MAPS, SIDE_QUESTS } from '../campaign-data.mjs';

const safeAt = (map, point) => Math.hypot(point.x - map.sanctuary.x, point.y - map.sanctuary.y) < map.sanctuary.radius;
for (const [townId, fieldId, merchantId, forgeId, townGateId, fieldGateId] of [
  ['lam-vu-thon', 'coc-lam-vu', 'tan-thuong-coc', 'ban-ren', 'cong-ra-coc', 'cong-ve-lam-vu'],
  ['thanh-vong-tinh', 'tram-tinh-mon', 'tinh-thuong-vong-tinh', 'lo-ren-vong-tinh', 'cong-ra-tram', 'cong-ve-vong-tinh'],
]) {
  const town = MAPS[townId];
  const field = MAPS[fieldId];
  assert.equal(town.settlement, true);
  assert.equal(town.huntMapId, fieldId);
  assert.equal(field.townMapId, townId);
  assert.equal(field.city, undefined);
  assert.deepEqual(town.sites, [], 'No monsters spawn in a town.');
  assert.ok(field.sites.length > 0, 'The paired hunting map still spawns monsters.');
  assert.equal(town.city.marketId, merchantId);
  assert.equal(town.city.forgeId, forgeId);
  const merchant = town.points.find(point => point.id === merchantId);
  const forge = town.points.find(point => point.id === forgeId);
  assert.equal(merchant.kind, 'npc');
  assert.equal(merchant.merchant, true);
  assert.equal(merchant.interactionVerb, 'Giao dịch');
  assert.equal(forge.kind, 'station');
  for (const point of [merchant, forge]) {
    assert.ok(safeAt(town, point));
    assert.ok(!field.points.some(entry => entry.id === point.id));
  }
  assert.ok(town.points.every(point => point.id === merchantId || point.x !== merchant.x || point.y !== merchant.y));
  for (const [from, gateId, to] of [[town, townGateId, field], [field, fieldGateId, town]]) {
    const gate = from.points.find(point => point.id === gateId);
    assert.equal(gate.kind, 'gate');
    assert.equal(gate.travelTo, to.id);
    assert.ok(gate.walkRadius > 0, 'Walking range is explicit on a real gate.');
    assert.ok(safeAt(to, gate.arrival), 'Each gate leads to a safe arrival.');
  }
}

for (const map of Object.values(MAPS)) {
  const arrays = map.points.filter(point => point.kind === 'teleport');
  const expected = map.settlement ? 0 : map.townMapId ? 2 : 1;
  assert.equal(arrays.length, expected, map.name);
  for (const array of arrays) {
    assert.equal(array.travelTo, undefined, 'Each array opens a destination map.');
    assert.equal(array.returnArray, true);
    assert.equal(array.walkRadius, undefined, 'Walking past a return array never activates it.');
    assert.ok(map.districts.every(district => Math.hypot(array.x - district.x, array.y - district.y) > district.radius));
    assert.ok(map.sites.every(site => Math.hypot(array.x - site.x, array.y - site.y) >= 200));
  }
}

const quest = SIDE_QUESTS.find(entry => entry.id === 'ttm_side_tinh_sa_ky');
assert.equal(quest.startMapId, 'thanh-vong-tinh');
assert.equal(quest.requiredRealm, 1);
assert.deepEqual(quest.steps.map(step => [step.mapId, step.type, step.target]), [
  ['thanh-vong-tinh', 'interact', 'te-an-vong-tinh'],
  ['tram-tinh-mon', 'interact', 'da-vong-tinh'],
  ['thanh-vong-tinh', 'interact', 'te-an-vong-tinh'],
]);
assert.equal(MAPS[quest.startMapId].points.find(point => point.id === 'te-an-vong-tinh').kind, 'npc');
assert.equal(MAPS['tram-tinh-mon'].points.find(point => point.id === 'da-vong-tinh').material, 'vong-tinh-sa');
assert.deepEqual(quest.reward.items, { 'vong-tinh-sa': 1 });
assert.equal(quest.reward.coins, 12);
console.log('Khu dân cư, cổng hai chiều, thương nhân và các bước Tinh Sa Ký trỏ tới mốc thật.');
