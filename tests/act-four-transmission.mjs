import assert from 'node:assert/strict';
import { MAPS } from '../campaign-data.mjs';
import * as transmission from '../transmission.mjs';

const now = 12000;
const trainingMap = MAPS['an-vu-linh-khe'];
const player = (path, realm = 4) => ({
  id: path, ...trainingMap.sanctuary, facing: 1, energy: 100, active: true, martialCooldown: {},
  progress: { realm, path, mapId: trainingMap.id },
});
const ctx = { now, commit() {}, note() {} };
const sword = player('kiem_tu');
const mage = player('phap_tu', 3);
assert.equal(typeof transmission.awardDivineVariant, 'function', 'Hóa Thần supports owned, exchangeable Thần thông variants');
assert.equal(transmission.awardDivineVariant(mage.progress, 'phan_anh_kiem'), false);
assert.equal(transmission.awardDivineVariant(mage.progress, 'lac_loi_phan_gioi'), true, 'Pháp can earn at Nguyên Anh');
assert.equal(transmission.awardDivineVariant(mage.progress, 'lac_loi_phan_gioi'), false);
assert.equal(transmission.chooseDivineVariant(mage, 'lac_loi_phan_gioi', ctx), false);
mage.progress.realm = 4;
assert.equal(transmission.chooseDivineVariant(mage, 'lac_loi_phan_gioi', ctx), false, 'First transmission precedes variant equip');
assert.equal(transmission.awardInheritance(mage.progress), true);
assert.equal(transmission.chooseDivineVariant(mage, 'lac_loi_phan_gioi', ctx), true);
assert.equal(transmission.divineSpec(mage.progress).id, 'lac_loi_phan_gioi');
assert.equal(transmission.transmissionView(mage, now).variants[0].active, true);
assert.equal(transmission.divineSpec(JSON.parse(JSON.stringify(mage.progress))).id, 'lac_loi_phan_gioi');

assert.equal(transmission.awardInheritance(sword.progress), true);
assert.equal(transmission.awardDivineVariant(sword.progress, 'phan_anh_kiem'), true);
assert.equal(transmission.chooseDivineVariant(sword, 'phan_anh_kiem', ctx), true);
const boss = { id: 'song-dien', kind: 'an-vu-song-dien', hp: 900, x: sword.x + 92, y: sword.y };
const shadow = { id: 'anh', kind: boss.kind, mirage: true, x: boss.x - 42, y: boss.y };
const effects = [];
const hits = [];
const engine = transmission.createDivineCombat({
  monsters: new Map([[boss.id,boss],[shadow.id,shadow]]), visibleMonster: () => true,
  findTarget: (_user, _distance, picked) => [boss,shadow].find(m => m.id === picked),
  mapOf: () => trainingMap, bounded: at => at, inSanctuary: () => false,
  note() {}, effect: (_map, _kind, data) => { effects.push(data); return effects.length; },
  hit: (_actor, target, id, _skill, options) => { hits.push({ target: target.id,id, factor: options.factor }); return 1; },
});
transmission.recordDivine(sword, { type: 'hit', target: boss, skill: 'strike', castKey: 1, exposed: true }, now);
transmission.recordDivine(sword, { type: 'hit', target: boss, skill: 'pulse', castKey: 2, exposed: true }, now + 100);
assert.equal(transmission.divineReadiness(sword, now + 100).ready, false, 'A variant uses its own precondition');
transmission.recordDivine(sword, { type: 'evadeMirage', source: boss, at: { x: shadow.x, y: shadow.y } }, now + 150);
assert.equal(transmission.divineReadiness(sword, now + 150).ready, true);
assert.equal(engine.cast(sword, shadow.id, undefined, now + 160), false, 'False image cannot take the real seal');
assert.equal(engine.cast(sword, boss.id, undefined, now + 160), true);
engine.step(sword, now + 1000);
assert.ok(hits.some(hit => hit.id === 'phan_anh_kiem' && hit.target === boss.id));
assert.ok(effects.some(event => event.skillId === 'phan_anh_kiem' && event.stage === 'zone'));
assert.ok(boss.revealBy.get(sword.id) > now + 1000);
assert.equal(boss.revealBy.size, 1, 'The sword mark grants recognition to its owner');
assert.equal(transmission.chooseDivineVariant(sword, 'base', { ...ctx, now: now + 2500 }), true);
assert.ok(transmission.divineReadiness(sword, now + 2500).cooldown > 0, 'Swapping back cannot skip the shared cooldown');

function spell(at, center, castKey) {
  transmission.recordDivine(mage, { type: 'hit', target: boss, skill: 'strike', castKey, center }, at);
}
const first = { x: boss.x - 34, y: boss.y };
const second = { x: boss.x + 34, y: boss.y };
spell(now, first, 'a');
spell(now + 325, second, 'b');
assert.equal(transmission.divineReadiness(mage, now + 325).ready, false, 'An equivalent multi-beat cast must wait between centers');
spell(now + 1200, first, 'a');
assert.equal(transmission.divineReadiness(mage, now + 1200).ready, false, 'A delayed hit from an older cast is not a new invocation');
spell(now + 1400, first, 'c');
assert.equal(transmission.divineReadiness(mage, now + 1400).ready, true);
assert.equal(engine.cast(mage, undefined, undefined, now + 1460), true);
assert.equal(effects.filter(event => event.skillId === 'lac_loi_phan_gioi' && event.stage === 'windup').length, 2);
engine.step(mage, now + 1980);
assert.equal(hits.filter(hit => hit.id === 'lac_loi_phan_gioi').length, 1);
engine.step(mage, now + 2580);
assert.deepEqual(hits.filter(hit => hit.id === 'lac_loi_phan_gioi').map(hit => [hit.target, hit.factor]),
  [[boss.id,1],[boss.id,.45]]);
assert.equal(transmission.transmissionView(mage, now + 2600).variants[0].sourcePoint.mapId, 'hai-tram');
console.log('Hóa Thần variant ownership, equipped slot, real-target seal, and two timed lôi waves passed.');
