import assert from 'node:assert/strict';
import { MAPS, PATHS } from '../campaign-data.mjs';
import { newProgress } from '../campaign.mjs';
import { inEncounterZone } from '../encounters.mjs';
import { createWorld } from '../world.mjs';

const world = createWorld({ random: () => .9999 });
const kind = 'bach-cot-huyen-giao';
let now = Date.now();
const steps = new Map();

function disciple(name, path) {
  const weapon = PATHS[path].weapon;
  const progress = { ...newProgress(name), xp: 1240, quest: 6, path, inventory: { [weapon]: 1 }, equipment: { weapon } };
  const player = world.addPlayer(name, { progress });
  world.connect(player);
  steps.set(player.id, 0);
  return player;
}
const warrior = disciple('Đoạn Triều', 'kiem_tu');
const mage = disciple('Tầm Châu', 'phap_tu');
const observer = disciple('Vọng Linh', 'tran_tu');
const party = [warrior, mage];
const snapshot = () => world.snapshot(warrior);
const original = snapshot().monsters.find(actor => actor.kind === kind);
assert.ok(original && original.rank === 'world-boss');
const arena = MAPS['coc-lam-vu'].districts.find(d => d.style === 'arena');
assert.equal(original.x, arena.x);
assert.equal(original.y, arena.y);

function act(player, command) {
  const seq = steps.get(player.id) + 1;
  steps.set(player.id, seq);
  world.input(player, { ...command, seq });
}
function advance(millis) {
  const stop = now + millis;
  while (now < stop) {
    const dt = Math.min(55, stop - now);
    now += dt;
    world.step(now, dt / 1000);
  }
}
const span = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const dodging = new Map();
const phases = new Set();
let sawArmor = false;
let sawReopening = false;
Object.assign(warrior, { x: original.x - 72, y: original.y });
Object.assign(mage, { x: original.x - 115, y: original.y - 47 });

for (let attempt = 0; attempt < 1120; attempt++) {
  const scene = snapshot();
  const boss = scene.monsters.find(actor => actor.id === original.id);
  if (!boss) break;
  phases.add(boss.phase);
  sawArmor ||= boss.armored;
  sawReopening ||= boss.phase >= 2 && boss.exposedFor > 0;
  for (const player of party) {
    const self = scene.players.find(p => p.id === player.id);
    if (self.reviveIn) throw new Error('Dodge fixture lost a participant in phase ' + boss.phase);
    if ((self.hp / self.maxHp) < .75) act(player, { skill: 'heal' });
    const zones = boss.intent?.zones ?? [];
    if (zones.length) {
      if ((dodging.get(player.id) ?? 0) < now && zones.some(zone => inEncounterZone(zone, self))) {
        const candidates = [75, 105, 145, 180, 210].flatMap(length => Array.from({ length: 24 }, (_, index) => {
          const angle = Math.PI * index / 12;
          return { x: self.x + Math.cos(angle) * length, y: self.y + Math.sin(angle) * length };
        }));
        const safe = candidates.filter(point =>
          point.x >= 135 && point.x <= scene.map.width - 135 &&
          point.y >= 135 && point.y <= scene.map.height - 135 &&
          span(point, arena) <= 250 &&
          span(self, point) < Math.max(20, (boss.intent.remainingMs - 90) * .234) &&
          zones.every(zone => !inEncounterZone(zone, point)))
          .sort((a, b) => span(a, boss) - span(b, boss))[0];
        if (safe) {
          act(player, { destination: safe });
          dodging.set(player.id, now + boss.intent.remainingMs);
        }
      }
    } else if (span(self, boss) > (player === warrior ? 80 : 160)) {
      const gap = (player === warrior ? 76 : 135) / span(self, boss);
      act(player, { destination: { x: boss.x + (self.x - boss.x) * gap, y: boss.y + (self.y - boss.y) * gap } });
    }
    if (boss.exposedFor > 0 || (!boss.armored && !zones.length)) act(player, { skill: 'pulse', target: boss.id });
    if (span(self, boss) < (player === warrior ? 134 : 252)) {
      act(player, { skill: 'strike', target: boss.id });
      act(player, { skill: 'basic', target: boss.id });
    }
  }
  advance(125);
}
assert.deepEqual([...phases], [1, 2, 3]);
assert.ok(sawArmor && sawReopening, 'The later phases use both armor and counter windows.');
assert.ok(!snapshot().monsters.some(monster => monster.id === original.id), 'Two late Luyện Khí characters can defeat the boss.');
for (const player of party) {
  const drops = world.snapshot(player).campaign.markers.filter(marker => marker.kind === 'loot');
  const trophy = drops.find(marker => marker.name.includes('Bạch Cốt Giao Bội'));
  assert.ok(trophy && trophy.rarity === 'rare', 'Each contributor gets the guaranteed visible boss reward.');
  Object.assign(player, { x: trophy.x, y: trophy.y, destination: null });
  act(player, { action: 'pickup', target: trophy.id });
  assert.equal(world.snapshot(player).effects.find(fx => fx.kind === 'loot')?.rarity, 'rare');
  assert.equal(world.snapshot(player).campaign.inventory.find(item => item.id === 'bach-cot-giao-boi')?.count, 1);
}
assert.equal(world.snapshot(observer).campaign.markers.filter(marker => marker.kind === 'loot').length, 0);
assert.ok(!world.snapshot(observer).effects.some(fx => fx.kind === 'loot'));
advance(120_500);
const revived = snapshot().monsters.find(monster => monster.kind === kind);
assert.ok(revived && revived.id !== original.id && revived.hp === revived.maxHp && revived.phase === 1);
console.log('Two late Luyện Khí characters can dodge all three world-boss phases, collect private trophies and see a fresh respawn.');
