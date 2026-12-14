import assert from 'node:assert/strict';
import { MAPS } from '../campaign-data.mjs';
import { newProgress } from '../campaign.mjs';
import { createWorld } from '../world.mjs';
import * as divine from '../transmission.mjs';

const time = 17000;
const rift = MAPS['vo-khich-son'];
const variants = {
  the_tu: ['hau_tho_tran_mach', 5, 'vo-khich-son', 'bia-ho-mach-vo-khich'],
  phu_tu: ['hoi_quang_phu_an', 5, 'vo-khich-son', 'bia-giai-ach'],
  tran_tu: ['luong_nghi_hoan_vi', 6, 'hop-luu-son', 'bia-hop-ky'],
  ngu_thu: ['thien_phong_hoi_dieu', 7, 'thien-mon-dai', 'moc-goi-dieu'],
};
const messages = [];
const ctx = { now: time, note: text => messages.push(text), commit() {} };
function player(path, currentRealm = 8, gear = true) {
  const person = {
    id: path, ...rift.sanctuary, facing: 1, energy: 100, active: true, martialCooldown: {},
    progress: { path, realm: currentRealm, mapId: rift.id },
  };
  if (gear) {
    assert.equal(divine.awardInheritance(person.progress), true);
    assert.equal(divine.awardDivineVariant(person.progress, variants[path][0]), true);
    assert.equal(divine.chooseDivineVariant(person, variants[path][0], ctx), true);
  }
  return person;
}
for (const [path, [id, realm, mapId, point]] of Object.entries(variants)) {
  const early = player(path, realm - 1, false);
  assert.equal(divine.awardDivineVariant(early.progress, id), false, 'Award waits for the appropriate region and realm');
  assert.equal(divine.chooseDivineVariant(early, id, ctx), false);
  const ready = player(path, realm);
  const row = divine.transmissionView(ready, time).variants[0];
  assert.deepEqual(row.sourcePoint, { mapId, id: point });
  assert.equal(row.realm, realm);
  assert.equal(row.active, true);
  assert.equal(divine.awardDivineVariant(ready.progress, id), false, 'The manuscript cannot be duplicated');
  assert.equal(divine.divineSpec(JSON.parse(JSON.stringify(ready.progress))).id, id);
}

const body = player('the_tu');
const talisman = player('phu_tu');
const formation = player('tran_tu');
const keeper = player('ngu_thu');
const witness = { ...talisman, id: 'peer', x: talisman.x - 30 };
const party = new Map([body,talisman,formation,keeper,witness].map(p => [p.id, p]));
const enemy = { id: 'enemy', kind: 'vo-khich-hac-hat', x: body.x + 72, y: body.y, hp: 1700 };
const other = { id: 'another', kind: 'wolf', x: enemy.x + 14, y: enemy.y+15, hp: 380 };
const effects = [];
const hits = [];
const retired = [];
const engine = divine.createDivineCombat({
  players: party, monsters: new Map([enemy,other].map(a => [a.id,a])),
  visibleMonster: () => true, findTarget: (_p, _r, selected) => selected === other.id ? other : enemy,
  mapOf: () => rift, bounded: point => point, inSanctuary: () => false,
  supportTarget: (caster, receiver, _range) => !receiver || receiver === caster.id ? caster : party.get(receiver),
  retireFlags: (_caster, key) => { retired.push(key); return true; },
  hit: (_p,target,id,_skill,options) => { hits.push({target:target.id,id,factor:options.factor}); return 1; },
  effect: (_map,_kind,data,audience) => { effects.push({...data,audience}); return effects.length; },
  note: text => messages.push(text),
});

divine.recordDivine(body, { type:'guard', amount:0, source:enemy }, time);
assert.equal(divine.divineReadiness(body,time).ready,false);
divine.recordDivine(body, { type:'guard', amount:24, source:enemy }, time);
assert.equal(engine.cast(body,enemy.id,undefined,time+10),true);
engine.step(body,time+700);
assert.equal(engine.reduceIncoming(witness, { x: body.x-120, y:body.y }, 90, time+800), 0, 'A strike from behind does not hit the forward ward');
assert.ok(engine.reduceIncoming(witness, enemy,90,time+900)>0);
assert.equal(engine.reduceIncoming(body,enemy,90,time+905),0, 'Only one protected blow per pillar');
assert.equal(hits.length,0,'The variant has no counterattack');

assert.equal(divine.divineReadiness(talisman,time).ready,true, 'A proactive talisman can be set before the debuff');
assert.equal(engine.cast(talisman,witness.id,undefined,time+10),true);
engine.step(talisman,time+600);
assert.equal(engine.blockAffliction(talisman,'slow',time+700),false);
assert.equal(engine.blockAffliction(witness,'unblockable',time+700),false);
assert.equal(engine.blockAffliction(witness,'slow',time+800),true);
assert.equal(engine.blockAffliction(witness,'slow',time+860),false);
assert.ok(effects.some(e=>e.skillId==='hoi_quang_phu_an'&&e.stage==='impact'&&e.targetId===witness.id));

const points=[{x:formation.x-55,y:formation.y-20},{x:formation.x+55,y:formation.y-20},{x:formation.x,y:formation.y+46}];
divine.recordDivine(formation,{type:'flags',points,key:'three-solids',expires:time+3200},time);
assert.equal(engine.cast(formation,undefined,undefined,time+20),true);
assert.deepEqual(retired,[], 'The original poles remain until the warning finishes');
engine.step(formation,time+680);
assert.deepEqual(retired,['three-solids']);
const pattern=effects.find(e=>e.skillId==='luong_nghi_hoan_vi'&&e.stage==='zone');
assert.ok(pattern);
assert.deepEqual(pattern.vertices.slice(0,2),points.slice(0,2));
assert.equal(pattern.vertices[2].y,2*points[0].y-points[2].y);
assert.ok(pattern.duration<2300);

divine.recordDivine(keeper,{type:'hit',target:enemy,skill:'strike',castKey:'call-1'},time);
divine.recordDivine(keeper,{type:'hit',target:enemy,skill:'pulse',castKey:'call-2'},time+120);
assert.equal(engine.cast(keeper,other.id,undefined,time+140),false,'Cannot switch quarry during recall');
assert.equal(engine.cast(keeper,enemy.id,undefined,time+150),true);
engine.step(keeper,time+820);
assert.deepEqual(hits.filter(h=>h.id==='thien_phong_hoi_dieu').map(h=>h.target),[enemy.id]);
const returnTrail=effects.find(e=>e.skillId==='thien_phong_hoi_dieu'&&e.stage==='windup');
assert.equal(returnTrail.toX,keeper.x);
assert.equal(returnTrail.toY,keeper.y);
assert.ok(returnTrail.fromX>enemy.x);
assert.equal(keeper.x,rift.sanctuary.x,'Wyvern recall does not teleport the character');
function field(path, realm) {
  const game = createWorld({ random: () => .99 });
  let now = Date.now();
  const progress = { ...newProgress('Nghiệm thu dị bản'), realm, path };
  assert.ok(divine.awardInheritance(progress));
  assert.ok(divine.awardDivineVariant(progress, variants[path][0]));
  progress.divineVariant = variants[path][0];
  const player = game.addPlayer(progress.name, { progress });
  game.connect(player);
  const snapshot = () => game.snapshot(player);
  const boss = () => snapshot().monsters.find(m => m.kind === 'lam-giac-trach-thu');
  const first = boss();
  Object.assign(player, { x: first.x - 115, y: first.y });
  const tick = (ms) => {
    const end = now + ms;
    while (now < end) {
      const delta = Math.min(65, end - now);
      now += delta;
      game.step(now, delta / 1000);
    }
  };
  const send = packet => game.input(player, { seq: player.lastSequence + 1, ...packet });
  return { boss, player, snapshot, tick, send };
}

const soloWard = field('phu_tu',5);
soloWard.tick(850);
assert.equal(soloWard.boss().intent.name, 'Lam Giác · Vũng Níu Chân');
soloWard.send({ skill: 'divine', target: soloWard.player.id });
soloWard.tick(1150);
const soloSnapshot = soloWard.snapshot();
assert.equal(soloSnapshot.players.find(p => p.id === soloWard.player.id).slowRemaining, 0);
assert.ok(soloSnapshot.effects.some(e => e.skillId === 'hoi_quang_phu_an' && e.stage === 'impact'),
  'The world consumes a solo Hồi Quang on a real slowing blow');

const liveFormation = field('tran_tu',6);
liveFormation.tick(95);
liveFormation.send({ skill: 'pulse', target: liveFormation.boss().id });
assert.equal(liveFormation.snapshot().campaign.transmission.ready, true);
liveFormation.send({ skill: 'divine' });
liveFormation.tick(650);
assert.ok(liveFormation.snapshot().effects.some(e => e.skillId === 'luong_nghi_hoan_vi' && e.stage === 'zone'),
  'The real Tam Tài flags are retired and replaced through the server');

console.log('Four late variant sources, save eligibility, directional guard, proactive cleanse, formation shift and one-target recall passed.');
