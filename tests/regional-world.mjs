import assert from 'node:assert/strict';
import { ITEMS, MAPS, MONSTERS, PATHS, REALMS, RECIPES } from '../campaign-data.mjs';
import { newProgress } from '../campaign.mjs';
import { inEncounterZone } from '../encounters.mjs';
import { createWorld } from '../world.mjs';

const span = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const potion = realm => Object.entries(ITEMS).filter(([, item]) => item.kind === 'consumable' && item.realm <= realm)
  .sort(([, a], [, b]) => b.heal - a.heal)[0][0];

function kit(realm, path) {
  const slots = { weapon: PATHS[path].weapon };
  const atTier = Object.keys(RECIPES).filter(id => ITEMS[id].kind === 'gear' && ITEMS[id].realm <= realm);
  for (const id of atTier) {
    const item = ITEMS[id];
    const current = ITEMS[slots[item.slot]];
    const score = gear => (gear?.power || 0) * 4 + (gear?.defense || 0) * 3 + (gear?.health || 0);
    if (score(item) > score(current)) slots[item.slot] = id;
  }
  const inventory = Object.fromEntries(Object.values(slots).map(id => [id, 1]));
  inventory[potion(realm)] = 10;
  return { inventory, equipment: slots };
}

function run(map, district) {
  const kind = district.bossId;
  const spec = MONSTERS[kind];
  const realm = spec.recommendedRealm;
  const world = createWorld({ random: () => .9999 });
  const party = ['kiem_tu', 'phap_tu'].map((path, index) => {
    const name = index ? 'Vọng Pháp' : 'Đoạn Triều';
    const progress = {
      ...newProgress(name), ...kit(realm, path), mapId: map.id, realm, xp: REALMS[realm].cap, path,
      visited: [map.id],
    };
    const member = world.addPlayer(name, { progress });
    world.connect(member);
    return member;
  });
  const boss = () => world.snapshot(party[0]).monsters.find(monster => monster.kind === kind);
  const initial = boss();
  assert.ok(initial?.phase === 1 && initial.phaseCount === 2, kind);
  const stance = Math.atan2(district.approach.y - initial.y, district.approach.x - initial.x);
  for (const [index, member] of party.entries()) {
    const d = [70, 118][index];
    Object.assign(member, { x: initial.x + Math.cos(stance + index * .4) * d,
      y: initial.y + Math.sin(stance + index * .4) * d });
  }
  let now = Date.now();
  const seq = [0, 0];
  const phases = new Set();
  const attemptedDodge = new Map();
  const attack = (index, command) => world.input(party[index], { seq: ++seq[index], ...command });
  function advance(ms) {
    const end = now + ms;
    while (now < end) {
      const dt = Math.min(55, end - now);
      now += dt;
      world.step(now, dt / 1000);
    }
  }

  for (let time = 0; time < 850 && boss(); time++) {
    const scene = world.snapshot(party[0]);
    const current = boss();
    phases.add(current.phase);
    for (const [index, member] of party.entries()) {
      const self = scene.players.find(player => player.id === member.id);
      assert.ok(!self.reviveIn, spec.name + ' downed a prepared party member');
      if (self.hp < self.maxHp * .72) attack(index, { skill: 'heal' });
      if (self.hp < self.maxHp * .56 && time % 4 === 0) attack(index, { action: 'use', target: potion(realm) });
      const zones = current.intent?.zones ?? [];
      if (zones.length && (attemptedDodge.get(member.id) ?? 0) <= now && zones.some(zone => inEncounterZone(zone, self))) {
        const reachable = Math.max(20, (current.intent.remainingMs - 90) * .232);
        const candidates = [65, 98, 130, 165, 200, 232].flatMap(length => Array.from({ length: 24 }, (_, step) => {
          const angle = Math.PI * step / 12;
          return { x: self.x + Math.cos(angle) * length, y: self.y + Math.sin(angle) * length };
        }));
        const safety = candidates.filter(p => p.x > 135 && p.x < map.width - 135 && p.y > 135 && p.y < map.height - 135 &&
          span(p, initial) <= 255 && span(p, self) <= reachable && zones.every(zone => !inEncounterZone(zone, p)))
          .sort((a, b) => span(a, current) - span(b, current))[0];
        if (safety) {
          attack(index, { destination: safety });
          attemptedDodge.set(member.id, now + current.intent.remainingMs);
        }
      } else if (!zones.length && span(self, current) > (index ? 158 : 86)) {
        const ratio = (index ? 130 : 72) / span(self, current);
        attack(index, { destination: { x: current.x + (self.x - current.x) * ratio, y: current.y + (self.y - current.y) * ratio } });
      }
      if (!current.armored) attack(index, { skill: 'pulse', target: current.id });
      attack(index, { skill: 'strike', target: current.id });
      attack(index, { skill: 'basic', target: current.id });
    }
    // Both casts can land between AI turns, so read the phase event as well as the current state.
    for (const event of world.snapshot(party[0]).effects) {
      if (event.kind === 'phase' && event.actorId === initial.id) phases.add(event.phase);
    }
    advance(155);
  }

  assert.deepEqual([...phases], [1, 2], spec.name);
  assert.ok(!boss(), spec.name + ' should be beatable at recommended realm');
  const trophy = spec.drops.find(drop => drop.chance === 1).itemId;
  for (const member of party) {
    const token = world.snapshot(member).campaign.markers.find(marker => marker.kind === 'loot' && marker.name.includes(ITEMS[trophy].name));
    assert.ok(token, spec.name + ' rewards each contributor');
    Object.assign(member, { x: token.x, y: token.y });
    attack(party.indexOf(member), { action: 'pickup', target: token.id });
    assert.ok(world.snapshot(member).campaign.inventory.some(item => item.id === trophy));
  }
}

const maps = Object.values(MAPS).filter(map => !map.settlement);
for (const map of maps) {
  const district = map.districts.find(area => area.style === 'boss');
  assert.ok(district?.bossId && district.approach, map.name);
  run(map, district);
}
console.log('Two prepared characters at the suggested realm win both phases and collect unique trophies in all ' + maps.length + ' regions.');
