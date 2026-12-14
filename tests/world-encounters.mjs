import assert from 'node:assert/strict';
import { encounterPhase, encounterRange, inEncounterZone, planEncounter } from '../encounters.mjs';

const kind = 'bach-cot-huyen-giao';
const boss = { kind, x: 1960, y: 1120, maxHp: 2000 };
const target = { x: 1880, y: 1120 };
const hpLevels = [2000, 1400, 700];
const phaseNames = ['Thức Giấc', 'Thủy Triều', 'Vỡ Cốt'];
const allNames = [];
assert.ok(encounterRange(kind) >= 220);

for (const [index, hp] of hpLevels.entries()) {
  const phaseBoss = { ...boss, hp };
  assert.equal(encounterPhase(phaseBoss), index + 1);
  for (const patternIndex of [0, 1]) {
    const plan = planEncounter({ ...phaseBoss, patternIndex }, target);
    assert.equal(plan.phase, index + 1);
    assert.equal(plan.phaseName, phaseNames[index]);
    assert.ok(plan.windup >= 1000);
    assert.ok(plan.staggerMs >= 1850);
    assert.ok(plan.zones.length > 0 && plan.zones.length <= 5);
    assert.ok(plan.zones.every(zone => zone.x >= 1600 && zone.y >= 800));
    const center = plan.dash ?? phaseBoss;
    const near = [];
    for (const angle of Array.from({ length: 16 }, (_, n) => n * Math.PI / 8)) {
      const point = { x: center.x + Math.cos(angle) * 65, y: center.y + Math.sin(angle) * 65 };
      if (Math.hypot(point.x - target.x, point.y - target.y) <= 215 &&
          plan.zones.every(zone => !inEncounterZone(zone, point))) near.push(point);
    }
    assert.ok(near.length >= 2, 'Cần có khe né dẫn tới tầm phản công cận chiến cho ' + plan.name);
    allNames.push(plan.name);
  }
}
assert.equal(new Set(allNames).size, 6);
assert.equal(encounterPhase({ kind: 'wolf', hp: 106, maxHp: 106 }), null);

for (const [behavior, shape] of [['ranged', 'circle'], ['charged', 'lane'], ['guard', 'ring']]) {
  const entry = { rank: 'elite', behavior };
  const sample = { ...boss, kind: 'thu-' + behavior, hp: 1000, patternIndex: 0 };
  const elite = planEncounter(sample, target, entry);
  const common = planEncounter(sample, target, { ...entry, rank: 'normal' });
  assert.ok(encounterRange(sample.kind, entry) >= 115);
  assert.ok(encounterRange(sample.kind, entry) >= encounterRange(sample.kind, { ...entry, rank: 'normal' }));
  assert.equal(elite.zones[0].shape, shape);
  assert.ok(elite.damageScale > common.damageScale);
  assert.notEqual(planEncounter({ ...sample, patternIndex: 1 }, target, entry).name, elite.name);
}
assert.equal(planEncounter({ ...boss, kind: 'wolf' }, target, { rank: 'normal' }), null);
assert.ok(planEncounter({ ...boss, kind: 'unknown' }, target, { rank: 'elite' }));
assert.equal(planEncounter({ ...boss, kind: 'ban-can-moc-anh' }, target, { rank: 'elite', behavior: 'ranged' }).zones[0].shape, 'ring');
console.log('World boss phases, close-range escapes, and elite behavior patterns passed.');
