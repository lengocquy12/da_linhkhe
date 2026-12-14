import assert from 'node:assert/strict';
import { MAPS, MONSTERS, REALMS } from '../campaign-data.mjs';
import { newProgress } from '../campaign.mjs';
import { incomingImpact, pveAttributes, rollImpact } from '../pve-attributes.mjs';
import { createWorld } from '../world.mjs';
import { variants } from './gd02-config.mjs';

const stats = pveAttributes(newProgress('Test'));
for (const [value, critical, miss, evaded] of [
  [0,true,false,true], [.03 - Number.EPSILON,true,false,true], [.03,true,false,false],
  [.05 - Number.EPSILON,true,false,false], [.05,false,false,false],
  [.95 - Number.EPSILON,false,false,false], [.95,false,true,false],
]) {
  const hit = rollImpact(stats, 'Hỏa', true, () => value);
  assert.equal(Boolean(hit.critical), critical);
  assert.equal(Boolean(hit.miss), miss);
  assert.equal(Boolean(incomingImpact(stats, 'Thủy', 24, true, () => value).evaded), evaded);
}
const sample = { 'tinh-sa-linh-mieu': 307, 'ruong-linh-thu': 360, 'dinh-nham-thu': 276,
  'thuy-luc-khoi': 380, 'dang-tam-anh': 468, 'vong-tinh-kinh-khoi': 1256 };
const original = JSON.stringify(MONSTERS);
for (const [id, monster] of Object.entries(MONSTERS)) {
  assert.equal(variants[2].monsterHp(id, monster.hp), sample[id] ?? monster.hp);
}

function fixture(simulation, mapId, extra = {}, roll = .5) {
  const world = createWorld({ simulation, random: () => .99, combatRandom: () => roll });
  const add = () => {
    const hero = world.addPlayer('Đo', { progress: { ...newProgress('Đo', mapId), ...extra } });
    world.connect(hero);
    return hero;
  };
  const hero = add();
  let now = Date.now() + 1;
  const step = ms => world.step(now += ms, ms / 1000);
  step(0);
  return { world, hero, add, step, view: (player = hero) => world.snapshot(player),
    send: message => world.input(hero, { seq: hero.lastSequence + 1, ...message }) };
}

for (const variant of variants) {
  const base = variant.id === 'base';
  for (const [realm, r] of REALMS.entries()) {
    const { hero, view, send, step } = fixture(variant, r.trial.mapId, {
      realm, path: realm ? 'kiem_tu' : null, quest: r.quests.length, xp: r.cap,
      inventory: { 'lam-vu-y': 1 },
    });
    const before = [240 + realm * 38, 48 + realm * 17];
    assert.deepEqual([hero.maxHp, hero.power], before);
    const marker = MAPS[r.trial.mapId].points.find(m => m.id === r.trial.pointId);
    Object.assign(hero, { x: marker.x, y: marker.y });
    send({ action: 'startTrial', target: marker.id });
    assert.ok(hero.trial);
    for (let tick = 0; hero.trial && tick < 300; tick++) {
      const hazards = hero.trial.hazards.filter(h => !h.illusion);
      if (hazards.some(h => Math.hypot(hero.x - h.x, hero.y - h.y) < h.radius + 10)) {
        const safe = Array.from({ length: 12 }, (_, i) => ({
          x: hero.x + Math.cos(i * Math.PI / 6) * 155, y: hero.y + Math.sin(i * Math.PI / 6) * 155,
        })).find(p => p.x >= 135 && p.y >= 135 && p.x <= MAPS[r.trial.mapId].width - 135 &&
          p.y <= MAPS[r.trial.mapId].height - 135 && hazards.every(h => Math.hypot(p.x - h.x, p.y - h.y) >= h.radius + 15));
        if (safe && !hero.destination) send({ destination: safe });
      }
      step(65);
    }
    if (realm === 8) {
      assert.equal(view().campaign.breakthrough.status, 'finished');
      continue;
    }
    assert.equal(hero.progress.realm, realm + 1);
    assert.deepEqual([hero.maxHp - before[0], hero.power - before[1]], base ? [-74,-31] : [6,1]);
    assert.equal(hero.hp, hero.maxHp);
    assert.equal(view().campaign.attributes.power, hero.power);
    const hp = hero.hp;
    send({ action: 'equip', target: 'lam-vu-y' });
    assert.equal(hero.maxHp, hp + 12);
    assert.equal(hero.hp, hp);
    send({ action: 'unequip', target: 'armor' });
    assert.equal(hero.hp, hp);
  }
  const { add, send, view } = fixture(variant, 'tram-tinh-mon', { realm: 1, path: 'kiem_tu', quest: 1 });
  const observer = add();
  send({ simulation: variants[2], config: 'B' });
  for (const m of view().monsters) {
    const expected = variant.id === 'B' && sample[m.kind] || MONSTERS[m.kind].hp;
    assert.equal(m.maxHp, expected);
    assert.equal(view(observer).monsters.find(n => n.id === m.id).maxHp, expected);
  }
}
assert.equal(JSON.stringify(MONSTERS), original);
assert.equal(fixture(undefined, 'tram-tinh-mon', {realm:1, path:'phap_tu'}).hero.maxHp, 166);

// 34 damage reaches 4% of 810, but not 4% of 1256. The disconnected
// participant keeps only the contribution actually earned in that world.
for (const simulation of variants) {
  const { world, hero, send, view, step } = fixture(simulation, 'tram-tinh-mon');
  const finisher = world.addPlayer('Đồng đội', { progress: {
    ...newProgress('Đồng đội', 'tram-tinh-mon'), realm: 8, path: 'kiem_tu', xp: 1660,
  } });
  world.connect(finisher);
  const boss = () => view(finisher).monsters.find(m => m.kind === 'vong-tinh-kinh-khoi');
  const target = boss();
  for (const who of [hero, finisher]) Object.assign(who, { x: target.x - 35, y: target.y });
  send({ skill: 'strike', target: target.id });
  assert.equal(target.hp - boss().hp, 34);
  world.disconnect(hero);
  for (let i = 0; i < 100 && boss(); i++) {
    for (const skill of ['pulse','strike','basic']) {
      world.input(finisher, { seq: finisher.lastSequence + 1, skill, target: target.id });
    }
    step(65);
  }
  assert.equal(boss(), undefined);
  assert.equal(finisher.progress.kills, 1);
  world.connect(hero);
  const eligible = simulation.id === 'B' ? 0 : 1;
  assert.equal(hero.progress.kills, eligible);
  assert.equal(view().campaign.markers.filter(m => m.kind === 'loot').length, eligible);
}

// Independent combat controls. Only the first monster's HP and site are fixtures.
const single = kind => map => map.id === 'coc-lam-vu' ? [{ kind, x: 824, y: 395 }] : [];
{
  const rows = [];
  const { hero, view, add, send } = fixture({ sites: single('dang-tam-anh'), monsterHp: () => 40,
    measure: row => rows.push(row) }, 'coc-lam-vu', { xp: 470, inventory: { 'phan-luu-doan-kiem': 1 },
    equipment: { weapon: 'phan-luu-doan-kiem' } }, 0);
  const peer = add();
  const monster = view().monsters[0];
  Object.assign(hero, { x: monster.x, y: monster.y });
  send({ skill: 'strike', target: monster.id });
  const hit = rows.find(r => r.direct);
  assert.deepEqual([hit.direct, hit.overkill, hit.blocked], [40,76,0]);
  const event = view().effects.find(e => e.kind === 'damage');
  assert.equal(event.amount, 40);
  assert.ok(event.critical && event.advantage);
  assert.deepEqual(view(peer).effects.find(e => e.id === event.id), event);
}
for (const [shield, left, loss] of [[10,0,13], [30,7,0]]) {
  const { hero, view, step } = fixture({ sites: single('hop-luu-thu') }, 'coc-lam-vu',
    { realm: 1, path: 'phu_tu', quest: 1 });
  assert.equal(hero.pve.elements.find(e => e.name === 'Hỏa').resistance, 5);
  const enemy = view().monsters[0];
  Object.assign(hero, { x: enemy.x, y: enemy.y, defense: 4, shield, shieldUntil: Infinity });
  const hp = hero.hp;
  for (let i = 0; i < 12; i++) step(65);
  assert.deepEqual([hero.shield, hp - hero.hp], [left,loss]);
}
console.log('GD-02A: three isolated worlds, 8 transitions per config, 9th trial, rates, HP, clipping and wards passed.');
