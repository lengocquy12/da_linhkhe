import assert from 'node:assert/strict';
import { MAPS } from '../campaign-data.mjs';
import { newProgress } from '../campaign.mjs';
import { getMartialConfig, martialInput, martialView } from '../martial.mjs';
import { createWorld } from '../world.mjs';

const mist = MAPS['an-vu-linh-khe'];
const lessons = {
  kiem_tu: ['chieu_anh_kiem', 'thinh_kiem'],
  phap_tu: ['chieu_mach_tinh_do', 'minh_mach'],
  the_tu: ['thua_the_song_chuong', 'quan_tuc'],
  phu_tu: ['hien_hinh_phu', 'trien_minh'],
  tran_tu: ['dinh_anh_tran', 'vong_mach'],
  ngu_thu: ['tam_tung_lenh', 'bien_tung'],
};
const ctx = { now: 100, commit() {}, note() {} };
for (const [path, [active, passive]] of Object.entries(lessons)) {
  const progress = { realm: 3, path, mapId: mist.id };
  const player = { progress, ...mist.sanctuary };
  const full = id => path + ':' + id;
  const skill = id => martialView(player, ctx.now).skills.find(entry => entry.id === full(id));
  const equip = (slot, id) => martialInput(player, 'equipMartial', slot + '|' + full(id), ctx);
  assert.equal(skill(active)?.learned, false, path + ' can inspect the Hóa Thần art before breakthrough');
  equip('aux', active);
  assert.notEqual(getMartialConfig(player).slots.aux, full(active));
  progress.realm = 4;
  equip('aux', active);
  equip('passive', passive);
  assert.equal(skill(active).learned, true);
  assert.equal(getMartialConfig(player).slots.aux, full(active));
  assert.equal(getMartialConfig(player).passive, passive);
  assert.equal(Object.keys(getMartialConfig(player).slots).length, 8);
  const restored = { ...player, progress: JSON.parse(JSON.stringify(progress)) };
  assert.deepEqual(getMartialConfig(restored), getMartialConfig(player));
}

function room(path) {
  const world = createWorld({ random: () => .999 });
  let now = Date.now();
  function add(road) {
    const progress = { ...newProgress('QA Hóa Thần'), realm: 4, path: road, mapId: mist.id, visited: [mist.id] };
    const player = world.addPlayer('QA Hóa Thần', { progress });
    world.connect(player);
    return player;
  }
  const player = add(path);
  const peer = add('the_tu');
  const view = (who = player) => world.snapshot(who);
  const send = (input, who = player) => world.input(who, { seq: who.lastSequence + 1, ...input });
  const tick = (ms, seconds = 0) => { now += ms; world.step(now, seconds); };
  const boss = () => view().monsters.find(entity => entity.kind === 'an-vu-song-dien' && !entity.mirage);
  const equip = (slot, id) => send({ action: 'equipMartial', target: slot + '|' + path + ':' + id });
  const putByBoss = () => { const target = boss(); Object.assign(player, { x: target.x - 100, y: target.y }); tick(720); };
  return { player, peer, view, send, tick, boss, equip, putByBoss };
}

{
  const r = room('kiem_tu');
  r.equip('aux', 'chieu_anh_kiem');
  r.putByBoss();
  const ghost = r.view().monsters.filter(entity => entity.mirage)
    .sort((a, b) => Math.hypot(a.x-r.player.x, a.y-r.player.y) - Math.hypot(b.x-r.player.x, b.y-r.player.y))[0];
  assert.ok(ghost, 'Song Diện creates selectable transient images on the opening warning');
  assert.ok(r.view(r.peer).monsters.some(entity => entity.id === ghost.id), 'Both tabs can target the same public image');
  assert.equal(r.boss().mirageHidden, true);
  const hp = r.boss().hp;
  r.send({ skill: 'aux', target: ghost.id });
  r.tick(480);
  const failedOn = state => state.effects.find(event => event.skillId === 'chieu_anh_kiem' && event.stage === 'false');
  assert.equal(failedOn(r.view())?.targetId, ghost.id);
  assert.deepEqual(failedOn(r.view()), failedOn(r.view(r.peer)));
  assert.equal(r.boss().hp, hp, 'Attacking a fake never awards damage or transfers damage to the true body');
  r.tick(6500);
  r.send({ skill: 'aux', target: r.boss().id });
  r.tick(480);
  assert.ok(r.boss().hp < hp, 'The named body can take the Sword strike');
}

{
  const r = room('phap_tu');
  r.equip('aux', 'chieu_mach_tinh_do');
  r.equip('strike', 'lac_tinh_an');
  r.equip('passive', 'minh_mach');
  r.putByBoss();
  const main = r.boss();
  const effects = state => state.effects.filter(event => event.skillId === 'chieu_mach_tinh_do');
  r.send({ skill: 'aux', aim: { x: main.x, y: main.y } });
  const windup = effects(r.view()).find(event => event.stage === 'windup');
  assert.equal(windup?.shape, 'cone');
  assert.deepEqual(effects(r.view()), effects(r.view(r.peer)));
  r.tick(285);
  assert.equal(r.boss().hp, main.hp, 'The first scan reveals, without dealing early damage');
  assert.ok(effects(r.view()).some(event => event.stage === 'reveal' && event.targetId === main.id));
  r.tick(350);
  assert.ok(r.boss().hp < main.hp);
  assert.equal(r.view(r.peer).monsters.find(m => m.id === main.id).hp, r.boss().hp);
  r.send({ skill: 'strike', aim: { x: main.x, y: main.y } });
  assert.equal(r.view().effects.find(event => event.skillId === 'lac_tinh_an' && event.stage === 'windup')?.duration, 380,
    'The following Pháp cast spends Minh Mạch on its windup');
}

{
  const r = room('the_tu');
  r.equip('aux', 'thua_the_song_chuong');
  r.equip('passive', 'quan_tuc');
  r.putByBoss();
  const id = r.boss().id;
  r.send({ skill: 'aux', target: id });
  r.tick(230);
  const hp = r.boss().hp;
  assert.ok(r.view().cooldowns.aux > 0);
  r.send({ skill: 'aux', target: id });
  assert.equal(r.boss().hp, hp);
  r.tick(970);
  assert.equal(r.view().cooldowns.aux, 0, 'Closing the source warning opens the manual second palm');
  assert.ok(r.view().effects.some(event => event.skillId === 'quan_tuc'));
  r.send({ skill: 'aux', target: id });
  assert.ok(r.boss().hp < hp);
  assert.ok(r.view().cooldowns.aux > 0, 'A second palm spends the opening without restarting cooldown');
  r.player.x += 10;
  r.send({ skill: 'basic', target: id });
  assert.ok(r.view().effects.some(event => event.kind === 'basic' && event.windup === 65), 'Quan Tức shortens real melee commitment');
}

{
  const r = room('phu_tu');
  r.equip('aux', 'hien_hinh_phu');
  r.equip('pulse', 'ky_an_phu');
  r.equip('passive', 'trien_minh');
  r.putByBoss();
  const aim = r.boss();
  r.send({ skill: 'aux', aim });
  r.tick(250);
  assert.equal(r.boss().hp, aim.hp);
  assert.ok(r.boss().revealedFor > 1200);
  r.send({ skill: 'strike', target: aim.id });
  const afterStrike = r.boss().hp;
  r.send({ skill: 'pulse', target: aim.id });
  assert.ok(r.boss().revealedFor > 3000, 'A matching mark spends Triện Minh to extend the shared reveal');
  r.tick(2600);
  assert.ok(r.boss().hp < afterStrike, 'The ground talisman bursts at the end of its two and a half second field');
}

{
  const r = room('tran_tu');
  r.equip('aux', 'dinh_anh_tran');
  r.equip('passive', 'vong_mach');
  r.putByBoss();
  const ghost = r.view().monsters.filter(entity => entity.mirage).sort((a, b) => a.y - b.y)[0];
  const aim = { x: ghost.x - 58, y: ghost.y + 58 };
  r.send({ skill: 'aux', aim });
  r.tick(350);
  assert.equal(r.view().effects.find(event => event.skillId === 'dinh_anh_tran' && event.stage === 'zone')?.vertices.length, 3);
  let counted = false;
  for (let update = 0; update < 23; update++) {
    r.tick(100, .1);
    counted ||= r.view().effects.some(event => event.skillId === 'dinh_anh_tran' && event.stage === 'false' && event.targetId === ghost.id);
  }
  assert.ok(counted,
    'An actual moving image crosses two edges and leaves a broken footprint');
}

{
  const r = room('ngu_thu');
  r.equip('aux', 'tam_tung_lenh');
  r.equip('passive', 'bien_tung');
  r.putByBoss();
  const ghost = r.view().monsters.find(entity => entity.mirage);
  const boss = r.boss();
  r.send({ skill: 'aux', aim: ghost, target: ghost.id });
  r.tick(540);
  assert.ok(r.view().effects.some(event => event.skillId === 'tam_tung_lenh' && event.stage === 'false'));
  assert.equal(r.boss().hp, boss.hp);
  const spent = r.player.energy;
  r.tick(680);
  assert.equal(r.player.energy, spent + 10, 'Biện Tung returns energy only after the scouting beast returns');
}

{
  const r = room('kiem_tu');
  r.equip('passive', 'thinh_kiem');
  r.putByBoss();
  r.tick(1200);
  r.tick(1565);
  assert.equal(r.boss().intent?.name, 'Song Diện · Đạp Bóng');
  r.player.y -= 100;
  r.tick(1290);
  const id = r.boss().id;
  r.send({ skill: 'strike', target: id });
  assert.ok(r.view().effects.some(event => event.skillId === 'thinh_kiem' && event.stage === 'impact'));
}

{
  const world = createWorld();
  const mapId = 'ngoai-hai-thach-than';
  const progress = { ...newProgress('QA Thể Tu solo'), realm: 3, path: 'the_tu', mapId, visited: [mapId], quest: 0, step: 2, actFour: true };
  const player = world.addPlayer(progress.name, { progress });
  const witness = world.addPlayer('Ngoài trận', { progress: { ...newProgress('Ngoài trận'), realm: 3, mapId, visited: [mapId] } });
  world.connect(player);
  world.connect(witness);
  world.step(Date.now(), 0);
  const local = () => world.snapshot(player).monsters.find(entity => entity.story === 'coast-anchor-guard');
  const guard = local();
  assert.ok(guard);
  Object.assign(player, { x: guard.x - 45, y: guard.y });
  world.input(player, { seq: 1, skill: 'pulse' });
  assert.ok(local().hp < guard.hp, 'Self-centered Thể Tu attacks can hit the personal coast guardian');
  const pulse = viewer => world.snapshot(viewer).effects.find(event => event.kind === 'pulse' && event.actorId === player.id);
  assert.ok(pulse(player));
  assert.equal(pulse(witness), undefined);
}

console.log('Hồi IV: Sáu bộ Hóa Thần, thân thật/ảnh giả, hiệu ứng công cộng hai phiên và đòn tự tâm vào trận riêng.');
