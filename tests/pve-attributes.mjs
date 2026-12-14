import assert from 'node:assert/strict';
import { createWorld } from '../world.mjs';
import { newProgress } from '../campaign.mjs';
import { MONSTERS, PATHS } from '../campaign-data.mjs';
import { COUNTERS, incomingImpact, MONSTER_ELEMENT, pveAttributes, rollImpact } from '../pve-attributes.mjs';
import { basicAttackReadings, equipmentChanges } from '../public/profile-panels.mjs';
import { expandFrame, MONSTER_FIELDS, packActor, PACKED_ACTORS } from '../public/network-frame.mjs';

assert.deepEqual(Object.keys(MONSTER_ELEMENT).sort(), Object.keys(MONSTERS).sort());
assert.ok(Object.values(MONSTER_ELEMENT).every(name => Object.hasOwn(COUNTERS, name)));
const seen = new Set();
for (const path of Object.keys(PATHS)) {
  const stats = pveAttributes({ realm: 1, path });
  seen.add(stats.root);
  for (const element of Object.keys(COUNTERS)) {
    const result = rollImpact(stats, element, false, () => .5);
    assert.equal(result.advantage, COUNTERS[stats.root] === element ? 15 : 0);
    assert.equal(incomingImpact(stats, element, 100, false, () => 0).damage, stats.root === element ? 95 : 100);
  }
}
assert.equal(seen.size, 5);
const stats = pveAttributes(newProgress('Căn cơ'));
assert.equal(rollImpact(stats, 'Hỏa', true, () => .95).miss, true);
assert.equal(rollImpact(stats, 'Mộc', true, () => .05).factor, 1);
assert.equal(rollImpact(stats, 'Hỏa', false, () => .049).factor, 1.5 * 1.15);
assert.equal(incomingImpact(stats, 'Kim', 10, true, () => .029).evaded, true);
assert.equal(incomingImpact(stats, 'Kim', 10, true, () => .03).damage, 10);
assert.equal(incomingImpact(stats, 'Kim', -20, false, () => 0).damage, 1);
assert.deepEqual(basicAttackReadings({ cooldown: 0 }), []);

function room(path, roll, species = 'dinh-nham-thu') {
  const world = createWorld({ combatRandom: () => roll, random: () => .99 });
  const add = name => {
    const progress = { ...newProgress(name, 'tram-tinh-mon'), realm: 1, path, quest: 1 };
    const hero = world.addPlayer(name, { progress });
    world.connect(hero);
    return hero;
  };
  const player = add('Chủ chiêu');
  const peer = add('Chứng kiến');
  let now = Date.now() + 1;
  const step = ms => world.step(now += ms, ms / 1000);
  step(0);
  const snapshot = (actor = player) => world.snapshot(actor);
  const target = snapshot().monsters.find(m => m.kind === species);
  Object.assign(player, { x: target.x - 30, y: target.y });
  const input = command => world.input(player, { seq: player.lastSequence + 1, ...command });
  const shared = kind => {
    const event = snapshot().effects.find(fx => fx.kind === kind && [target.id, player.id].includes(fx.actorId));
    assert.ok(event, kind);
    assert.deepEqual(snapshot(peer).effects.find(fx => fx.id === event.id), event);
    return event;
  };
  return { snapshot, player, target, input, shared, step };
}

{
  const { snapshot, target, input, shared, step } = room('kiem_tu', .99);
  const packed = packActor(target, MONSTER_FIELDS);
  assert.equal(expandFrame({ actorEncoding: PACKED_ACTORS, players: [], monsters: [packed] }).monsters[0].element, 'Thổ');
  assert.equal(basicAttackReadings(snapshot().campaign.skills.basic)[0][3], '1,69 lần/s');
  input({ skill: 'basic', target: target.id, accuracy: 100, critical: 100, damage: 9999 });
  step(150);
  assert.equal(shared('miss').actorId, target.id);
  assert.equal(snapshot().monsters.find(m => m.id === target.id).hp, target.hp);
  assert.ok(snapshot().cooldowns.basic > 0);
}
{
  const { snapshot, target, input, shared, step, player } = room('ngu_thu', 0);
  const amount = Math.round(snapshot().campaign.skills.strike.hitDamage * 1.15 * 1.5);
  input({ skill: 'strike', target: target.id });
  const hit = shared('damage');
  assert.equal(hit.advantage, 15);
  assert.equal(hit.critical, true);
  assert.equal(hit.amount, amount);
  assert.equal(snapshot().monsters.find(m => m.id === target.id).hp, target.hp - amount);
  step(750);
  assert.equal(shared('evade').actorId, player.id);
  assert.equal(player.hp, player.maxHp);
}
{
  const { snapshot, target, input, shared, step } = room('phu_tu', 0);
  const base = snapshot().campaign.skills.strike.hitDamage;
  input({ skill: 'strike', target: target.id });
  const deferred = Math.round(base * .15);
  const direct = shared('damage');
  assert.equal(direct.amount, Math.round((base - deferred) * 1.5));
  for (let i = 0; i < 3; i++) {
    step(1000);
    const tick = snapshot().effects.find(e => e.statusId === 'burn' && e.kind === 'damage');
    assert.ok(tick && !tick.critical && !tick.advantage);
  }
  assert.equal(snapshot().monsters.find(m => m.id === target.id).hp, target.hp - direct.amount - deferred);
}
{
  const { snapshot, player, input } = room('kiem_tu', .5);
  const id = 'phan-luu-doan-kiem';
  player.progress.inventory[id] = 1;
  player.progress.refinements[id] = 2;
  const campaign = snapshot().campaign;
  const sword = campaign.inventory.find(item => item.id === id);
  assert.equal(equipmentChanges(campaign, sword).find(row => row.key === 'critical').after, 7);
  input({ action: 'equip', target: id });
  assert.equal(snapshot().campaign.attributes.pve.critical, 7);
  assert.equal(player.pve.critical, 7);
  input({ action: 'unequip', target: 'weapon' });
  assert.equal(player.pve.critical, 5);
}
console.log('PvE rates, gear, elemental matchups, misses, evasion, burn and synchronized critical hits passed.');
