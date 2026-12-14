import assert from 'node:assert/strict';
import {
  encounterPhase, encounterPhaseCount, encounterPhaseName, encounterRange, inEncounterZone, planEncounter,
} from '../encounters.mjs';
import {
  DUOC_THUYEN_MONSTERS, duocThuyenDamageFloor,
} from '../duoc-thuyen-combat.mjs';

const bossKind = 'duoc-thuyen-ap-luu-thu';
const guardKind = 'duoc-thuyen-moc-anh';
const bossSpec = DUOC_THUYEN_MONSTERS[bossKind];
const guardSpec = DUOC_THUYEN_MONSTERS[guardKind];
const origin = { x: 1480, y: 1215 };
const threshold = Math.ceil(bossSpec.hp * .55);
const boss = { ...origin, kind: bossKind, story: 'duoc-thuyen-boss', hp: bossSpec.hp, maxHp: bossSpec.hp };
const targetAt = (angle, distance = 130) => ({
  x: origin.x + Math.cos(angle) * distance,
  y: origin.y + Math.sin(angle) * distance,
});
const warningHits = (warning, target) => warning.zones.some(zone => inEncounterZone(zone, target));

assert.equal(bossSpec.xp + guardSpec.xp, 0, 'Rewards belong to the quest');
assert.equal(bossSpec.loot, null);
assert.equal(guardSpec.loot, null);
assert.equal(encounterPhaseCount(boss), 2);
assert.equal(encounterPhaseName(boss), 'Dẫn Lưu');
assert.equal(encounterPhaseName({ ...boss, hp: threshold }), 'Nghịch Lưu');
assert.equal(encounterPhase({ ...boss, hp: boss.maxHp, phaseReached: 2 }), 2);
assert.ok(encounterRange(bossKind, bossSpec) >= 150);

for (const [phase, hp] of [[1, bossSpec.hp], [2, threshold]]) {
  const patterns = new Set();
  for (let turn = 0; turn < 2; turn++) {
    for (const aim of [0, Math.PI / 2, Math.PI, -Math.PI / 2, Math.PI / 4]) {
      const player = targetAt(aim);
      const warning = planEncounter({ ...boss, hp, patternIndex: turn }, player, bossSpec);
      assert.equal(warning.phase, phase);
      assert.ok(warning.windup >= 1050 && warning.staggerMs >= 1150, 'Room to react and counter with basic attacks');
      assert.ok(warningHits(warning, player), 'The planned attack must threaten the aimed player');
      const escapePoints = Array.from({ length: 16 }, (_, i) => ({
        x: player.x + Math.cos(i * Math.PI / 8) * 90,
        y: player.y + Math.sin(i * Math.PI / 8) * 90,
      }));
      assert.ok(escapePoints.some(point => Math.hypot(point.x - origin.x, point.y - origin.y) < 230 &&
        !warningHits(warning, point)), 'A solo player needs a local dodge within the arena');
      patterns.add(warning.name);
      if (phase === 2) {
        const reverse = warning.zones.find(zone => zone.shape === 'lane');
        assert.ok(reverse && Math.cos(reverse.angle - aim) < -.99, 'Phase 2 must actually reverse the water direction');
      }
    }
  }
  assert.equal(patterns.size, 2);
}

const phaseOneTurn = planEncounter(boss, targetAt(0), bossSpec);
const phaseTwoTurn = planEncounter({ ...boss, hp: threshold }, targetAt(0), bossSpec);
assert.equal(duocThuyenDamageFloor(boss), threshold + 1, 'No first-phase skip on a high damage build');
assert.equal(duocThuyenDamageFloor({ ...boss, lastPattern: phaseOneTurn.name }), threshold, 'Phase transition remains possible');
assert.equal(duocThuyenDamageFloor({ ...boss, hp: threshold, lastPattern: phaseOneTurn.name }), 1, 'No kill before reverse current resolves');
assert.equal(duocThuyenDamageFloor({ ...boss, hp: 1, lastPattern: phaseTwoTurn.name }), 0);
assert.equal(duocThuyenDamageFloor({ ...boss, kind: 'wolf' }), 0);

const guard = { ...origin, kind: guardKind, hp: guardSpec.hp, maxHp: guardSpec.hp };
const guardWarning = planEncounter(guard, targetAt(0, 80), guardSpec);
assert.equal(encounterPhase(guard), null);
assert.ok(warningHits(guardWarning, targetAt(0, 80)));
assert.equal(warningHits(guardWarning, targetAt(0, 32)), false);
console.log('Hộ Tống Dược Thuyền: hai pha, luồng nước đổi chiều, vùng né solo và giới hạn bỏ pha đã kiểm.');
