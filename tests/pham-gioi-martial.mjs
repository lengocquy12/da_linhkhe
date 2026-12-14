import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MAPS } from '../campaign-data.mjs';
import { newProgress } from '../campaign.mjs';
import { advancedSkillFor, getMartialConfig, martialInput, martialView } from '../martial.mjs';
import { createWorld } from '../world.mjs';

const realmNames = ['Luyện Hư', 'Hợp Thể', 'Đại Thừa', 'Độ Kiếp'];
const map = MAPS['an-vu-linh-khe'];
const lessons = readFileSync(new URL('../docs/chien-dau/VO-HOC-PHAM-GIOI/CAY-KY-NANG.md', import.meta.url), 'utf8')
  .split(/\r?\n/).map(line => line.match(/^\| (.*?) \| \*\*(.*?)\*\* · `(\w+):(\w+)` \| (.*?) \|/))
  .filter(match => match && realmNames.includes(match[1]))
  .map(([,realm,name,path,id,kind]) => ({ tier: realmNames.indexOf(realm) + 5, name, path, id, kind: kind === 'Chủ động' ? 'active' : 'passive' }));
assert.equal(lessons.length, 48);

for (const {tier,name,path,id,kind} of lessons) {
  const code = path + ':' + id;
  const player = { ...map.sanctuary, progress: { path, realm: tier - 1, mapId: map.id } };
  const ctx = { now: 100, commit() {}, note() {} };
  const slot = kind === 'active' ? 'aux' : 'passive';
  const configure = () => martialInput(player, 'equipMartial', slot + '|' + code, ctx);
  const entry = () => martialView(player, ctx.now).skills.find(skill => skill.id === code);
  const carried = () => kind === 'active' ? getMartialConfig(player).slots[slot] : getMartialConfig(player).passive;
  assert.equal(entry()?.name, name, code);
  assert.equal(entry().learned, false, code);
  assert.notEqual(carried(), kind === 'active' ? code : id);
  configure();
  assert.notEqual(carried(), kind === 'active' ? code : id);
  ++player.progress.realm;
  configure();
  assert.equal(entry().learned, true, code);
  assert.equal(carried(), kind === 'active' ? code : id);
  assert.equal(Object.keys(getMartialConfig(player).slots).length, 8);
  if (kind === 'active') assert.equal(advancedSkillFor(player, slot)?.id, id);
  const restored = { ...player, progress: JSON.parse(JSON.stringify(player.progress)) };
  assert.deepEqual(getMartialConfig(restored), getMartialConfig(player));
}

function room(path, realm) {
  const world = createWorld({ random: () => .999 });
  let now = Date.now();
  function add(road) {
    const progress = { ...newProgress('QA Võ học'), realm, path: road, mapId: map.id, visited: [map.id] };
    const player = world.addPlayer('QA Võ học', { progress });
    world.connect(player);
    return player;
  }
  const player = add(path);
  const peer = add('the_tu');
  const view = (who = player) => world.snapshot(who);
  const send = (input, who = player) => world.input(who, { seq: who.lastSequence + 1, ...input });
  const tick = (ms, seconds = 0) => { now += ms; world.step(now, seconds); };
  const boss = () => view().monsters.find(entity => entity.kind === 'an-vu-song-dien' && !entity.mirage);
  const equip = (id, slot = 'aux') => send({ action: 'equipMartial', target: slot + '|' + path + ':' + id });
  const putByBoss = (offset = 94) => { const target = boss(); Object.assign(player, { x: target.x - offset, y: target.y }); tick(5); };
  const effect = (id, p = player) => view(p).effects.filter(event => event.skillId === id);
  return { player, peer, view, send, tick, boss, equip, putByBoss, effect };
}

{
  const r = room('kiem_tu', 4);
  const normal = r.view().monsters.find(entity => entity.rank === 'normal');
  assert.ok(normal, 'An ordinary game monster is present before the late skills unlock');
  Object.assign(r.player, { x: normal.x - 12, y: normal.y });
  const hp = r.player.hp;
  for (let elapsed = 0; elapsed < 3500 && r.player.hp === hp; elapsed += 65) r.tick(65, .065);
  assert.ok(r.player.hp < hp, 'An ordinary attack resolves with no late skill or ward equipped');
  assert.equal(r.view(r.peer).players.find(p => p.id === r.player.id).hp, Math.round(r.player.hp));
}

{
  const r=room('kiem_tu',7);
  r.equip('tam_phong_doan_mach');
  r.putByBoss(80);
  const boss=r.boss();
  r.send({skill:'aux',target:boss.id});
  assert.equal(r.effect('tam_phong_doan_mach').at(-1)?.stage,'windup');
  r.tick(300);
  assert.ok(r.boss().hp < boss.hp, 'The first locked sword beat lands');
  const first=r.boss().hp;
  r.player.x -= 210;
  r.tick(330);
  assert.equal(r.boss().hp,first,'The second beat misses outside range');
  r.player.x = boss.x - 80;
  r.tick(340);
  assert.ok(r.boss().hp < first,'The caster can return for the third beat');
  assert.equal(r.view(r.peer).monsters.find(m=>m.id===boss.id).hp,r.boss().hp);
}

{
  const r=room('phap_tu',5);
  r.equip('liet_khong_loi');
  r.putByBoss(175);
  const boss=r.boss();
  r.send({skill:'aux',aim:{x:boss.x,y:boss.y}});
  const warnings=r.effect('liet_khong_loi').filter(event=>event.stage==='windup');
  assert.equal(warnings.length,2,'Two locked parallel warnings must keep the middle open');
  assert.deepEqual(warnings,r.effect('liet_khong_loi',r.peer));
  assert.notEqual(warnings[0].y,warnings[1].y);
  r.tick(450);
  r.tick(420);
  assert.equal(r.boss().hp,boss.hp,'The fixed center corridor is safe');
}

for (const { tier, path, id, kind } of lessons) {
  if (kind !== 'active') continue;
  const r = room(path, tier);
  r.equip(id);
  r.putByBoss();
  const boss = r.boss();
  const skill = r.view().campaign.skills.aux;
  assert.equal(skill.id, id);
  const energy = r.player.energy;
  const aim = { x: boss.x, y: boss.y };
  r.send({ skill: 'aux', target: skill.aim === 'ally' ? r.player.id : boss.id, ...(skill.aim === 'ground' ? { aim } : {}) });
  assert.ok(r.player.energy < energy, id + ' was accepted in the correct realm and spent energy');
  assert.ok(r.effect(id).some(event => ['windup', 'zone', 'impact'].includes(event.stage)), id + ' creates an authoritative effect');
  for (let elapsed = 0; elapsed < 2100; elapsed += 65) r.tick(65);
  assert.ok(Number.isFinite(r.player.hp), id + ' resolved in the game loop');
}

{
  const r = room('ngu_thu', 5);
  r.equip('dan_lo_lenh');
  r.putByBoss();
  const boss = r.boss();
  r.send({ skill: 'aux', aim: { x: boss.x - 38, y: boss.y } });
  r.tick(390);
  const recast = r.view().campaign.skills.aux;
  assert.equal(recast.recast, true);
  assert.equal(recast.aim, 'target');
  assert.equal(recast.cost, 0);
  assert.equal(r.view().cooldowns.aux, 0);
  const energy = r.player.energy;
  r.send({ skill: 'aux', target: boss.id });
  r.tick(325);
  assert.ok(r.boss().hp < boss.hp);
  assert.ok(r.player.energy >= energy, 'The second command uses the first cost');
  assert.ok(r.view().cooldowns.aux > 0);
}

console.log('48 late skill nodes, 24 real casts, ordinary hits and synchronized repeats passed.');
