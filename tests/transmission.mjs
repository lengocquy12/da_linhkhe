import assert from 'node:assert/strict';
import {
  awardInheritance, createDivineCombat, divineReadiness, divineSpec, interactTransmission,
  consumeDivineMark, recordDivine, transmissionEncounterFor,
} from '../transmission.mjs';

const testPlayer = (path, properties = {}) => ({
  id: 'solo', x: 500, y: 500, facing: 1, energy: 100, active: true, martialCooldown: {},
  progress: { path, realm: 3, mapId: 'thon-pham-dang' }, ...properties,
});
const now = 15000;
const shadow = { id: 'private', kind: 'anh-truyen-thua', story: 'transmission', owner: 'solo', x: 570, y: 500, hp: 550 };
const other = { id: 'public', kind: 'wolf', x: 568, y: 500, hp: 400 };
const peer = { ...testPlayer('kiem_tu'), id: 'peer' };
const hits = [];
const effects = [];
const notes = [];
let commits = 0;
const engine = createDivineCombat({
  monsters: new Map([[shadow.id, shadow], [other.id, other]]),
  visibleMonster: (player, monster) => !monster.owner || monster.owner === player.id,
  findTarget: (player, range, id) => {
    const target = [shadow, other].find(m => m.id === id) || (!id ? other : undefined);
    return target && Math.hypot(player.x - target.x, player.y - target.y) <= range ? target : undefined;
  },
  bounded: at => at, mapOf: () => ({ width: 1800, height: 1200 }),
  inSanctuary: () => false, allies: player => [player],
  hit: (player, target, id, skill, options) => { hits.push({ player: player.id, target: target.id, id, options }); return skill.damage; },
  note: text => notes.push(text), effect: (map, kind, data, audience) => effects.push({ map, kind, data, audience }),
  changed: () => commits++,
});

const sword = testPlayer('kiem_tu');
assert.equal(divineSpec(sword.progress).id, 'nhat_kiem_doan_khong');
assert.equal(divineReadiness(sword, now).available, false);
assert.equal(interactTransmission(sword, { id: 'bia-truyen-thua', x: 500, y: 500 }, { now, note: text => notes.push(text) }), true);
const encounter = transmissionEncounterFor(sword);
assert.equal(encounter.story, 'transmission');
assert.equal(divineReadiness(sword, now).available, true);
recordDivine(sword, { type: 'hit', target: other, skill: 'kiem_tu:strike', castKey: 'wrong', exposed: true }, now);
recordDivine(sword, { type: 'hit', target: shadow, skill: 'kiem_tu:strike', castKey: 'one', exposed: true }, now);
recordDivine(sword, { type: 'hit', target: shadow, skill: 'kiem_tu:pulse', castKey: 'one', exposed: true }, now + 80);
assert.equal(divineReadiness(sword, now + 80).ready, false, 'A multi-hit cast only counts once');
recordDivine(sword, { type: 'hit', target: shadow, skill: 'kiem_tu:pulse', castKey: 'two', exposed: true }, now + 600);
assert.equal(divineReadiness(sword, now + 600).ready, true);
assert.equal(divineReadiness(peer, now + 600).ready, false);
assert.equal(engine.cast(sword, other.id, undefined, now + 605), false, 'Cannot switch to a public monster in private practice');
assert.equal(engine.cast(sword, shadow.id, undefined, now + 610), true);
assert.equal(hits.length, 0, 'Damage waits for the authoritative windup');
assert.equal(effects.at(-1).audience, 'solo');
engine.step(sword, now + 1250);
assert.deepEqual(hits.map(hit => hit.target), ['private']);
assert.equal(commits, 1);
assert.equal(awardInheritance(sword.progress), false, 'Repeat lesson cannot award twice');
assert.equal(transmissionEncounterFor(sword), null);
assert.equal(divineReadiness({ ...sword, progress: JSON.parse(JSON.stringify(sword.progress)) }, now + 1300).unlocked, true);

const mage = testPlayer('phap_tu');
awardInheritance(mage.progress);
recordDivine(mage, { type: 'hit', target: other, skill: 'strike', castKey: 'one', center: { x: 630, y: 500 } }, now);
recordDivine(mage, { type: 'hit', target: other, skill: 'strike', castKey: 'two', center: { x: 665, y: 500 } }, now + 200);
assert.equal(divineReadiness(mage, now + 200).ready, false, 'Distinct spell types are required');
recordDivine(mage, { type: 'hit', target: other, skill: 'han_tinh_vu', castKey: 'three', center: { x: 580, y: 500 } }, now + 350);
assert.equal(divineReadiness(mage, now + 350).ready, true);
assert.equal(engine.cast(mage, other.id, undefined, now + 360), true);
engine.step(mage, now + 1000);
assert.equal(effects.at(-1).audience, null);
assert.equal(hits.filter(hit => hit.id === 'loi_vong_truy_tinh' && hit.target === 'public').length, 1);
assert.equal(divineReadiness(mage, now + 1300).ready, false);

const shield = testPlayer('the_tu');
awardInheritance(shield.progress);
recordDivine(shield, { type: 'guard', source: other, amount: 0 }, now);
assert.equal(divineReadiness(shield, now).ready, false, 'An unhit guard does not open the window');
recordDivine(shield, { type: 'guard', source: other, amount: 8 }, now);
assert.equal(divineReadiness(shield, now).ready, true);
assert.equal(engine.cast(shield, other.id, undefined, now + 20), true);
engine.step(shield, now + 620);
assert.equal(hits.at(-1).id, 'kim_cang_phan_chan');
assert.equal(effects.at(-1).data.shape, 'cone');

const talisman = testPlayer('phu_tu');
awardInheritance(talisman.progress);
recordDivine(talisman, { type: 'cleanse', receiver: talisman }, now);
assert.equal(divineReadiness(talisman, now).ready, true);
talisman.slowUntil = now + 5000;
assert.equal(engine.cast(talisman, other.id, undefined, now + 20), true);
engine.step(talisman, now + 650);
assert.equal(talisman.slowUntil, now + 650);
assert.equal(consumeDivineMark(talisman, other, false, now + 680), 1);
assert.equal(consumeDivineMark(talisman, other, true, now + 700), 1.16);
assert.equal(consumeDivineMark(talisman, other, true, now + 720), 1);

const formation = testPlayer('tran_tu');
awardInheritance(formation.progress);
const flags = [{ x: 520, y: 460 }, { x: 615, y: 500 }, { x: 520, y: 540 }];
recordDivine(formation, { type: 'flags', key: 'set-1', expires: now + 2000, points: [...flags.slice(0,2), flags[0]] }, now);
assert.equal(divineReadiness(formation, now).ready, false);
recordDivine(formation, { type: 'flags', key: 'set-2', expires: now + 2000, points: flags }, now);
assert.equal(divineReadiness(formation, now).ready, true);
assert.equal(divineReadiness(formation, now + 2001).ready, false, 'Expired flags cannot power a formation');
assert.equal(engine.cast(formation, undefined, undefined, now + 20), true);
engine.step(formation, now + 700);
engine.step(formation, now + 780);
assert.equal(hits.at(-1).id, 'tam_ky_dinh_nhac');
assert.deepEqual(effects.at(-1).data.vertices, flags);
assert.ok(other.slowUntil > now + 780);

const keeper = testPlayer('ngu_thu');
awardInheritance(keeper.progress);
recordDivine(keeper, { type: 'hit', target: other, skill: 'strike', castKey: 'one' }, now);
recordDivine(keeper, { type: 'hit', target: other, skill: 'strike', castKey: 'two' }, now + 150);
assert.equal(divineReadiness(keeper, now + 150).ready, false);
recordDivine(keeper, { type: 'hit', target: other, skill: 'phan_lo_lenh', castKey: 'three' }, now + 185);
assert.equal(divineReadiness(keeper, now + 185).ready, true, 'Two different finished commands on one prey qualify');
assert.equal(engine.cast(keeper, other.id, undefined, now + 200), true);
other.x += 69;
engine.step(keeper, now + 810);
assert.equal(hits.some(hit => hit.id === 'dieu_linh_truc_anh'), false, 'Moving away before impact can evade the locked command');
other.x -= 69;

assert.equal(awardInheritance(testPlayer('phap_tu', { progress: { realm: 2, path: 'phap_tu' } }).progress), false);
console.log('Six distinct Thần thông conditions, personal practice award, fixed geometry, and cast ownership passed.');
