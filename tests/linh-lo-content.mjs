import assert from 'node:assert/strict';
import { MAPS, MONSTERS, RECIPES } from '../campaign-data.mjs';
import { describeDrops } from '../ground-loot.mjs';
import {
  LINH_LO_STATIONS,
  LINH_LO_TUTORIAL,
  linhLoSources,
  linhLoSupply,
  linhLoTutorialAvailable,
} from '../linh-lo-content.mjs';

const cove = 'coc-lam-vu';
const star = 'tram-tinh-mon';

for (const [mapId, stationId] of Object.entries(LINH_LO_STATIONS)) {
  assert.equal(MAPS[mapId].points.find(point => point.id === stationId)?.kind, 'station');
}
assert.deepEqual(Object.keys(LINH_LO_STATIONS), ['lam-vu-thon', 'thanh-vong-tinh']);
assert.deepEqual(LINH_LO_TUTORIAL.choices.map(({ id, itemId }) => [id, itemId]), [
  ['offense', 'phan-luu-doan-kiem'],
  ['defense', 'lam-vu-y'],
]);
assert.equal(linhLoTutorialAvailable({ realm: 0, quest: 1 }), false);
assert.equal(linhLoTutorialAvailable({ realm: 0, quest: 2 }), true);
assert.equal(linhLoTutorialAvailable({ realm: 1, quest: 0 }), true);

const materials = new Set(Object.values(RECIPES).flatMap(recipe => Object.keys(recipe.materials)));
for (const materialId of materials) {
  const sources = linhLoSources(star, materialId);
  assert.ok(sources.length, materialId + ' needs an actual source.');
  assert.equal(new Set(sources.map(source => source.mapId + ':' + (source.markerId ?? source.monsterId))).size, sources.length);
  for (const source of sources) {
    const map = MAPS[source.mapId];
    assert.equal(source.mapName, map.name);
    if (source.type === 'gather') {
      const point = map.points.find(point => point.id === source.markerId);
      assert.equal(point.material, materialId);
      assert.deepEqual([point.x, point.y], [source.x, source.y]);
    } else {
      const site = map.sites.find(site => site.kind === source.monsterId && site.x === source.x && site.y === source.y);
      assert.ok(site, 'Hunt source points at a real spawn.');
      const drop = describeDrops(MONSTERS[source.monsterId]).find(drop => drop.id === materialId);
      assert.ok(drop);
      assert.equal(source.guaranteed, drop.chance === 1);
    }
  }
}
assert.equal(linhLoSources(star, 'vong-tinh-sa')[0].markerId, 'da-vong-tinh');
assert.equal(linhLoSources('thanh-vong-tinh', 'vong-tinh-sa')[0].mapId, star);
assert.equal(linhLoSources('lam-vu-thon', 'thanh-thiet')[0].mapId, cove);
assert.equal(linhLoSources(cove, 'thanh-thiet')[0].markerId, 'via-da');
assert.deepEqual(linhLoSources(cove, 'lang-nha')[0], {
  type: 'hunt', kind: 'hunt', mapId: cove, mapName: 'Cốc Lam Vụ',
  name: 'Lang Sương', label: 'Săn Lang Sương', monsterId: 'wolf',
  x: 824, y: 395, guaranteed: true,
});
assert.equal(linhLoSources(star, 'lam-diep-thao')[0].mapId, cove);
assert.equal(linhLoSources(cove, 'lam-diep-thao').some(source => source.type === 'quest'), false);
const patrol = linhLoSources(cove, 'lam-diep-thao', { duocThuyen: { stage: 'done' } })
  .find(source => source.type === 'quest');
assert.equal(patrol.questId, 'clv_duoc_thuyen_patrol');
assert.equal(patrol.markerId, 'duoc-thuyen-tram');
assert.equal(patrol.guaranteed, true);
assert.deepEqual(linhLoSources(cove, '__proto__'), []);

const novice = { realm: 0, quest: 2, coins: 9, inventory: { 'lam-diep-thao': 2, 'thanh-thiet': 1, 'lang-nha': 1 } };
assert.deepEqual(linhLoSupply(novice, 'offense'), { coins: 11, materials: { 'thanh-thiet': 1 } });
assert.deepEqual(linhLoSupply(novice, 'defense'), { coins: 7, materials: { 'lam-diep-thao': 1, 'thanh-thiet': 1 } });
assert.deepEqual(novice.inventory, { 'lam-diep-thao': 2, 'thanh-thiet': 1, 'lang-nha': 1 });
assert.deepEqual(linhLoSupply({ realm: 1, coins: 99, inventory: {
  'lam-diep-thao': 9, 'thanh-thiet': 7, 'lang-nha': 6,
} }, 'offense'), { coins: 0, materials: {} });
assert.equal(linhLoSupply(novice, '__proto__'), null);

console.log('Nguồn Linh Lô, Khế Thử Lò và phần vật tư bù thiếu đã qua kiểm tra.');
