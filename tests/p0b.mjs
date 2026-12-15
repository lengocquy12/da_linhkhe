import assert from 'node:assert/strict';
import { createWorld } from '../world.mjs';
import { newProgress } from '../campaign.mjs';
import { MAPS, REALMS } from '../campaign-data.mjs';
import { practiceTargets } from '../early-practice.mjs';

const mapId = 'coc-lam-vu';
const playtest = { practice: true };
function fixture(positions, options = {}) {
  const events = [];
  const world = createWorld({ playtest, combatRandom: () => .5, random: () => 1,
    simulation: { sites: map => map.id === mapId ? positions.map(dy => ({ kind: 'wolf', x: 824, y: 395 + dy })) : [] },
    onEvent: e => events.push(e), ...options });
  let now = Date.now() + 1;
  const advance = ms => {
    while (ms > 0) {
      const dt = Math.min(40, ms);
      world.step(now += dt, dt / 1000);
      ms -= dt;
    }
  };
  const add = (extra = {}) => {
    const hero = world.addPlayer('Người thử', { progress: { ...newProgress('Thử', mapId), quest: 3, xp: 470, ...extra } });
    world.connect(hero);
    const view = () => world.snapshot(hero);
    const send = data => world.input(hero, { seq: hero.lastSequence + 1, ...data });
    const choose = target => send({ action: 'choosePractice', target });
    const at = pos => Object.assign(hero, { x: pos.x, y: pos.y, destination: null });
    return { hero, view, send, choose, at };
  };
  return { add, events, advance, world };
}

for (const options of [{ playtest: undefined }, { playtest: { practice: false } }]) {
  const { choose, hero, view } = fixture([0], options).add({ earlyPractice: 'tu-phong' });
  choose('tan-van');
  assert.equal(view().campaign.practice, undefined);
  assert.equal(hero.progress.earlyPractice, 'tu-phong');
  assert.equal(view().campaign.skills.strike.hitDamage, 58);
}
{
  const { add, events } = fixture([0]);
  const { choose, hero, view, at, send } = add({ quest: 2 });
  choose('tu-phong');
  assert.equal(hero.progress.earlyPractice, undefined);
  assert.ok(view().campaign.practice.reason);
  hero.progress.quest = 3;
  assert.equal(view().campaign.practice.selected, 'nhap-mon');
  const { hp, energy } = hero;
  const coins = hero.progress.coins;
  const cd = { ...hero.cooldown };
  for (let i=0; i<10; i++) {
    choose('tu-phong'); choose('tu-phong'); choose('tan-van'); choose('nhap-mon');
  }
  choose('__proto__');
  assert.equal(events.filter(e => e.type === 'practice_selected').length,30);
  assert.deepEqual([hero.hp,hero.energy,hero.progress.coins,hero.cooldown],[hp,energy,coins,cd]);
  const gate = REALMS[0].trial;
  Object.assign(hero.progress, { xp: 1240, quest: 6 });
  choose('tu-phong');
  at(MAPS[mapId].points.find(m => m.id === gate.pointId));
  send({ action: 'startTrial', target: gate.pointId });
  assert.ok(hero.trial);
  choose('tan-van');
  assert.equal(hero.progress.earlyPractice,'tu-phong');
  assert.equal(view().campaign.skills.strike.hitDamage,82);
}

for (const [id,strike,small,large,radius] of [
  ['nhap-mon',58,87,87,84], ['tu-phong',67,78,78,84], ['tan-van',52,87,97,96.6],
]) {
  for (const count of [1,2,3,5]) {
    const { add, advance } = fixture([0,35,-35,72,-72].slice(0,count));
    const { hero, view, send, choose, at } = add();
    const observer = add();
    choose(id);
    const skill = view().campaign.skills;
    assert.deepEqual([skill.strike.hitDamage,skill.pulse.hitDamage,skill.pulse.splashRadius],[strike,small,radius]);
    assert.equal(observer.view().campaign.skills.strike.hitDamage,58);
    const target = view().monsters[0];
    at(target);
    send({ skill:'pulse', target:target.id });
    const hits = view().effects.filter(e => e.kind === 'damage');
    assert.deepEqual(hits.map(e=>e.amount), Array(count).fill(count>=3 ? large : small));
    assert.deepEqual(hits,observer.view().effects.filter(e=>e.kind==='damage'));
    assert.equal(new Set(hits.map(h=>h.actorId)).size,count);
    assert.equal(hero.energy,80);
    assert.equal(view().cooldowns.pulse,4600);
    choose(id === 'nhap-mon' ? 'tu-phong' : 'nhap-mon');
    assert.equal(view().campaign.practice.selected,id);
    advance(2400);
    const energy = hero.energy;
    const hp = hero.hp;
    const cooldown = hero.cooldown.pulse;
    at(MAPS[mapId].sanctuary);
    advance(2400);
    choose('nhap-mon');
    assert.equal(hero.cooldown.pulse,cooldown);
    assert.ok(hero.energy >= energy && hero.hp >= hp);
  }
  const { add } = fixture([0]);
  const { choose, at, view, send } = add();
  choose(id);
  const target = view().monsters[0];
  at(target);
  send({ skill:'strike', target:target.id });
  assert.equal(target.hp - view().monsters[0].hp,strike);
  assert.equal(view().cooldowns.strike,680);
}

// After combat expires but before the 4.6s cooldown ends, swapping is free and does not refresh it.
{
  const { add, advance } = fixture([0]);
  const p = add();
  p.choose('tu-phong');
  p.at(p.view().monsters[0]);
  p.send({ skill:'pulse', target:p.view().monsters[0].id });
  p.at(MAPS[mapId].sanctuary);
  advance(2350);
  const resources = () => [p.hero.hp, p.hero.energy, p.view().cooldowns.pulse];
  const before = resources();
  assert.ok(before[2] > 0);
  p.choose('tan-van');
  assert.equal(p.view().campaign.practice.selected, 'tan-van');
  assert.deepEqual(resources(), before);
}

// Only the third wolf notices the player. It leaves the ring before impact.
{
  const { add, advance } = fixture([0,20,90]);
  const p = add();
  p.choose('tan-van');
  p.at({x:824,y:630});
  advance(400);
  const [a,b,c] = p.view().monsters;
  assert.ok(c.y-a.y > 96.6 && b.y-a.y < 96.6, JSON.stringify([a.y,b.y,c.y]));
  p.send({ skill:'pulse', target:a.id });
  assert.deepEqual(p.view().effects.filter(e=>e.kind==='damage').map(e=>e.amount), [87,87]);
}

// The expanded ring is inclusive at the new radius. An outsider does not trigger the bonus.
for (const [edge, n, amount] of [[96.59,3,97],[96.61,2,87]]) {
  const { add } = fixture([0,20,edge]);
  const p = add();
  p.choose('tan-van');
  p.at(p.view().monsters[0]);
  p.send({ skill:'pulse', target:p.view().monsters[0].id });
  assert.deepEqual(p.view().effects.filter(e=>e.kind==='damage').map(e=>e.amount),Array(n).fill(amount));
}
const sample = { id: 'm1', hp: 1 };
assert.deepEqual(practiceTargets([sample, sample, {id:'m2',hp:0}, {id:'m3',hp:1,mirage:true},
  {id:'m4',hp:1,owner:'peer'}, {id:'m5',hp:1,floor:1}], m => !m.owner && m.hp > (m.floor || 0)),[sample]);

// Cross the actual gate using the server warnings and regular movement inputs.
for (const id of ['tu-phong','tan-van']) {
  const { add,advance } = fixture([]);
  const { hero, send, choose, at, view } = add({ quest:6,xp:1240 });
  choose(id);
  const target = REALMS[0].trial.pointId;
  at(MAPS[mapId].points.find(m=>m.id===target));
  send({ action:'startTrial',target });
  let lastRound = 0;
  for(let i=0; i<300 && hero.trial; i++) {
    if(hero.trial.round !== lastRound && hero.trial.hazards.length) {
      lastRound = hero.trial.round;
      send({ destination:{ x:hero.x+(lastRound%2 ? -165 : 165), y:hero.y } });
    }
    advance(40);
  }
  assert.equal(hero.progress.realm,1);
  assert.equal(view().campaign.practice.history,id==='tu-phong'?'Tụ Phong':'Tán Vân');
  choose('nhap-mon');
  assert.equal(hero.progress.earlyPractice,id);
  assert.equal(view().campaign.skills.strike.hitDamage,51);
  assert.equal(view().campaign.skills.pulse.splashRadius,84);
  at(MAPS[hero.progress.mapId].points.find(m=>m.id==='bia-thu-phai'));
  send({ action:'previewPath',target:'kiem_tu' });
  assert.equal(view().campaign.pathPreview.id,'kiem_tu');
  assert.equal(view().campaign.skills.strike.hitDamage,54);
  send({ action:'choosePath',target:'kiem_tu' });
  assert.equal(view().campaign.skills.strike.hitDamage,54);
}
console.log('P0b: gating, modifiers, radius, peers, cooldowns, trial and path preview passed.');
