import assert from 'node:assert/strict';
import { ITEMS, MAPS, MONSTERS, REALMS } from '../campaign-data.mjs';
import { encounterPhase, encounterPhaseName, encounterRange, inEncounterZone, planEncounter } from '../encounters.mjs';

const recommended = [0, 1, 2, 2, 2, 3, 4, 5, 6, 7, 8];
const signatures = new Set();
const namedAttacks = new Set();
const additional = new Set();
const maps = Object.values(MAPS).filter(map => !map.settlement);
assert.equal(maps.length, recommended.length);
for (const [index, map] of maps.entries()) {
  const bossSites = map.sites.filter(site => MONSTERS[site.kind]?.rank === 'regional-boss');
  assert.equal(bossSites.length, 1, map.name + ' cần đúng một boss săn mới');
  const [site] = bossSites;
  const spec = MONSTERS[site.kind];
  const district = map.districts.find(area => area.bossId === site.kind);
  assert.equal(district?.style, 'boss', map.name);
  assert.equal(district.x, site.x);
  assert.equal(district.y, site.y);
  assert.ok(site.x >= 320 && site.x <= map.width - 320 && site.y >= 330 && site.y <= map.height - 330);
  assert.equal(spec.recommendedRealm, recommended[index], map.name);
  assert.equal(spec.phaseCount, 2);
  assert.equal(spec.artFamily.length > 0, true);
  assert.ok(spec.bossHint && spec.bossMechanic);
  const detectionRange = encounterRange(site.kind, spec);
  const approach = district.approach;
  assert.deepEqual([map.points.find(p => p.id === district.id + '-bia')?.x, map.points.find(p => p.id === district.id + '-bia')?.y], [approach.x, approach.y]);
  assert.ok(Math.hypot(approach.x - site.x, approach.y - site.y) > detectionRange + 25);
  assert.ok(map.sites.filter(other => other !== site).every(other =>
    Math.hypot(other.x - site.x, other.y - site.y) >= 300 &&
    Math.hypot(other.x - approach.x, other.y - approach.y) >= 180), map.name + ' đấu trường và đường vào phải tách khỏi bãi săn');

  for (const drop of spec.drops) {
    assert.ok(ITEMS[drop.itemId], drop.itemId);
    assert.equal(ITEMS[drop.itemId].realm, recommended[index], map.name + ' phần thưởng đúng cảnh giới');
  }
  const always = spec.drops.find(drop => drop.chance === 1);
  const bonus = spec.drops.find(drop => drop.chance > 0 && drop.chance < 1);
  assert.ok(always && bonus);
  assert.ok(!signatures.has(always.itemId) && !additional.has(bonus.itemId));
  signatures.add(always.itemId);
  additional.add(bonus.itemId);

  assert.equal(encounterPhase({ ...site, hp: spec.hp, maxHp: spec.hp, phaseReached: 2 }), 2,
    map.name + ' chữa lành không đặt lại pha đã vào');
  let firstPhaseName;
  for (const [phaseIndex, fraction] of [1, .32].entries()) {
    const at = { ...site, hp: Math.ceil(spec.hp * fraction), maxHp: spec.hp };
    assert.equal(encounterPhase(at), phaseIndex + 1);
    const phaseName = encounterPhaseName(at);
    assert.ok(phaseName);
    if (phaseIndex === 0) firstPhaseName = phaseName;
    else assert.notEqual(phaseName, firstPhaseName);
    for (const patternIndex of [0, 1]) {
      const target = { x: site.x + 74, y: site.y };
      const plan = planEncounter({ ...at, patternIndex }, target, spec);
      assert.equal(plan.phase, phaseIndex + 1);
      assert.equal(plan.phaseName, phaseName);
      assert.ok(plan.windup >= 1000 && plan.staggerMs >= 800 && plan.zones.length > 0);
      assert.ok(!namedAttacks.has(plan.name), plan.name);
      namedAttacks.add(plan.name);
      const center = plan.dash ?? site;
      const safe = [48, 78, 118, 164, 211].flatMap(radius => Array.from({ length: 24 }, (_, i) => ({
        x: center.x + Math.cos(i * Math.PI / 12) * radius,
        y: center.y + Math.sin(i * Math.PI / 12) * radius,
      }))).filter(p =>
        p.x >= 135 && p.x <= map.width - 135 && p.y >= 135 && p.y <= map.height - 135 &&
        Math.hypot(p.x - target.x, p.y - target.y) < .234 * (plan.windup - 100) &&
        plan.zones.every(zone => !inEncounterZone(zone, p)));
      assert.ok(safe.some(p => Math.hypot(p.x - center.x, p.y - center.y) <= 118), plan.name + ' cần đường né trong tầm phản kích');
      assert.ok(safe.length >= 4, plan.name + ' cần vùng né đủ rộng');
    }
  }
  assert.ok(REALMS[spec.recommendedRealm]);
}
assert.equal(signatures.size, 11);
assert.equal(namedAttacks.size, 44);
assert.equal(encounterPhase({ kind: 'bach-cot-huyen-giao', hp: 100, maxHp: 2000 }), 3);
console.log('Verified 11 separated regional boss arenas, 44 attack plans, reachable melee openings, phases and unique loot.');
