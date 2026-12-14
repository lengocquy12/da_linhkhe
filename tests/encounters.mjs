import assert from 'node:assert/strict';
import { encounterRange, inEncounterZone, planEncounter } from '../encounters.mjs';
import { MONSTERS } from '../campaign-data.mjs';

const monster = (kind, patternIndex = 0, hp = 90) => ({ kind, x: 100, y: 100, patternIndex, hp, maxHp: 100 });
const front = { x: 185, y: 100 };
assert.equal(planEncounter(monster('wolf'), front), null);
assert.equal(encounterRange('wolf'), 0);

const wolf = planEncounter(monster('ham-toa-suong-lang'), front);
assert.equal(wolf.zones[0].shape, 'lane');
assert.ok(wolf.dash.x > 180 && wolf.staggerMs >= 900);
assert.ok(inEncounterZone(wolf.zones[0], front));
assert.ok(!inEncounterZone(wolf.zones[0], { x: 185, y: 158 }));
assert.ok(!inEncounterZone(wolf.zones[0], { x: 94, y: 102 }));

const tideA = planEncounter(monster('giam-trieu'), front);
const tideB = planEncounter(monster('giam-trieu', 1), front);
assert.equal(tideA.zones[0].shape, 'lane');
assert.equal(tideB.zones[0].shape, 'cone');
assert.ok(inEncounterZone(tideB.zones[0], front));
assert.ok(!inEncounterZone(tideB.zones[0], { x: 100, y: 25 }));

const roots = planEncounter(monster('ban-can-moc-anh'), front);
assert.equal(roots.zones[0].shape, 'ring');
assert.ok(!inEncounterZone(roots.zones[0], { x: 110, y: 100 }));
assert.ok(inEncounterZone(roots.zones[0], { x: 175, y: 100 }));

const storm = planEncounter(monster('phong-dinh-loi-ve', 0, 36), front);
assert.ok(storm.zones.length > planEncounter(monster('phong-dinh-loi-ve'), front).zones.length);

for (const [kind, spec] of Object.entries(MONSTERS).filter(([, spec]) => spec.rank === 'boss')) {
  assert.ok(encounterRange(kind) > 43, spec.name);
  for (const hp of [70, 38]) {
    const patterns = Array.from({ length: 4 }, (_, index) => planEncounter(monster(kind, index, hp), front));
    assert.ok(new Set(patterns.map(pattern => pattern.name)).size > 1, spec.name);
    assert.ok(patterns.every(pattern => pattern.windup >= 750 && pattern.zones.length), spec.name);
  }
}
console.log('Boss geometry, phase changes and safe spaces passed.');
