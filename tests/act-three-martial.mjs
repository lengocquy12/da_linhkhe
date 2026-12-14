import assert from 'node:assert/strict';
import { MAPS } from '../campaign-data.mjs';
import { newProgress } from '../campaign.mjs';
import { awardManual, getMartialConfig, martialInput, martialView } from '../martial.mjs';
import { createWorld } from '../world.mjs';

const grove = MAPS['thon-pham-dang'];
const additions = {
  kiem_tu: ['hoi_anh_kiem', 'truy_phong_kiem_y'],
  phap_tu: ['han_tinh_vu', 'tan_khi_ho_mach'],
  the_tu: ['chan_bo_khai_lo', 'hoan_tuc'],
  phu_tu: ['tinh_mach_phu', 'ho_tuc_phu_y'],
  tran_tu: ['luu_ky_tran', 'lien_mach'],
  ngu_thu: ['phan_lo_lenh', 'dong_tuc'],
};
const books = { phu_tu: 'thanh_tam_phu_luc', tran_tu: 'di_ky_tran_do', ngu_thu: 'tam_tuc_thu_quyen' };
const ctx = { now: 100, commit() {}, note() {} };

for (const [path, [active, passive]] of Object.entries(additions)) {
  const progress = { realm: 2, path, mapId: grove.id };
  const player = { progress, ...grove.sanctuary };
  const catalogue = () => martialView(player, ctx.now);
  const equip = (slot, id) => martialInput(player, 'equipMartial', slot + '|' + path + ':' + id, ctx);
  const skill = id => catalogue().skills.find(entry => entry.id === path + ':' + id);
  assert.equal(skill(active)?.learned, false, path + ' can inspect the Nguyên Anh skill at Kim Đan');
  equip('strike', active);
  assert.equal(getMartialConfig(player).slots.strike, path + ':strike');
  const book = books[path];
  if (book) {
    assert.equal(awardManual(progress, book), true);
    assert.equal(awardManual(progress, book), false);
    martialInput(player, 'learnManual', book, ctx);
    assert.equal(catalogue().manuals.find(manual => manual.id === book).learned, false);
  }
  progress.realm = 3;
  assert.equal(skill(active).learned, true);
  assert.equal(skill(passive).learned, true);
  if (book) {
    martialInput(player, 'learnManual', book, ctx);
    martialInput(player, 'slotManual', book, ctx);
    assert.equal(getMartialConfig(player).manual, book);
  }
  equip('aux', active);
  equip('passive', passive);
  assert.equal(getMartialConfig(player).slots.aux, path + ':' + active);
  assert.equal(getMartialConfig(player).passive, passive);
  assert.equal(catalogue().slots.filter(slot => slot.id !== 'passive').length, 8);
  const restored = { ...player, progress: JSON.parse(JSON.stringify(progress)) };
  assert.deepEqual(martialView(restored, ctx.now), catalogue());
}

function combatRoom(path, mapId = 'coc-lam-vu') {
  const world = createWorld({ random: () => 0.999 });
  let now = Date.now();
  function add(road) {
    const player = world.addPlayer('QA võ học', {
      progress: { ...newProgress('QA võ học'), realm: 3, path: road, mapId, visited: [mapId] },
    });
    world.connect(player);
    return player;
  }
  const player = add(path);
  const snapshot = who => world.snapshot(who ?? player);
  const send = (message, who = player) => world.input(who, { seq: who.lastSequence + 1, ...message });
  return {
    world, player, add, snapshot, send, time: () => now,
    tick(ms) {
      now += ms;
      world.step(now, 0);
    },
    equip(slot, id) {
      send({ action: 'equipMartial', target: slot + '|' + path + ':' + id });
    },
    manual(id) {
      assert.equal(awardManual(player.progress, id), true);
      send({ action: 'learnManual', target: id });
      send({ action: 'slotManual', target: id });
    },
    target: () => snapshot().monsters.find(monster => monster.kind === 'lam-giac-trach-thu'),
  };
}

{
  const room = combatRoom('phap_tu');
  const { player, tick, send, snapshot } = room;
  const witness = room.add('kiem_tu');
  room.equip('aux', 'han_tinh_vu');
  const target = room.target();
  Object.assign(player, { x: target.x - 215, y: target.y });
  tick(2);
  send({ skill: 'aux', aim: target });
  const warningsOf = who => snapshot(who).effects.filter(event => event.skillId === 'han_tinh_vu' && event.stage === 'windup');
  assert.equal(warningsOf(player).length, 3, 'All three fixed clusters publish their own warning');
  assert.deepEqual(warningsOf(player), warningsOf(witness));
  assert.ok(warningsOf(player)[0].x < warningsOf(player)[1].x && warningsOf(player)[1].x < warningsOf(player)[2].x);
  const hp = () => snapshot().monsters.find(monster => monster.id === target.id).hp;
  assert.equal(hp(), target.hp, 'Warning alone cannot damage the target');
  tick(820);
  assert.ok(hp() < target.hp, 'The middle cluster lands on the target at its own impact time');
  assert.deepEqual(snapshot(witness).monsters.find(monster => monster.id === target.id), snapshot().monsters.find(monster => monster.id === target.id));
}

for (const pick of ['public-target', 'public-ground', 'private-ground']) {
  const room = combatRoom('phap_tu', grove.id);
  const { player, send, tick, snapshot } = room;
  const peer = room.add('kiem_tu');
  room.equip('aux', 'han_tinh_vu');
  const stele = snapshot().campaign.markers.find(marker => marker.id === 'bia-truyen-thua');
  Object.assign(player, { x: stele.x, y: stele.y });
  send({ action: 'interact', target: stele.id });
  tick(65);
  const practice = snapshot().monsters.find(monster => monster.kind === 'anh-truyen-thua');
  const shared = snapshot().monsters.find(monster => monster.kind === 'dang-tam-anh' && monster.x === 731);
  assert.ok(practice);
  assert.ok(shared);
  const isPublic = pick !== 'private-ground';
  Object.assign(player, isPublic ? { x: 600, y: 525 } : { x: practice.x + 24, y: practice.y + 112 });
  const aim = isPublic ? shared : practice;
  send({ skill: 'aux', aim, target: pick === 'public-target' ? shared.id : undefined });
  const stars = who => snapshot(who).effects.filter(event => event.skillId === 'han_tinh_vu');
  assert.equal(stars(player).filter(event => event.stage === 'windup').length, 3, pick + ' publishes all three warnings to the caster');
  if (isPublic) assert.deepEqual(stars(peer), stars(player), 'The public target has the same warnings on both tabs even during private practice');
  else assert.equal(stars(peer).length, 0, 'The aim covering only the personal shadow stays private');
  tick(820);
  if (isPublic) {
    assert.deepEqual(stars(peer), stars(player));
    assert.equal(snapshot().monsters.find(monster => monster.id === practice.id).hp, practice.hp);
    assert.ok(snapshot(peer).monsters.find(monster => monster.id === shared.id).hp < shared.hp);
  } else {
    assert.equal(stars(peer).length, 0);
    assert.equal(snapshot(peer).monsters.find(monster => monster.id === shared.id).hp, shared.hp);
    assert.ok(snapshot().monsters.find(monster => monster.id === practice.id).hp < practice.hp);
  }
}

{
  const room = combatRoom('kiem_tu');
  const { player, send, tick, snapshot } = room;
  room.equip('aux', 'hoi_anh_kiem');
  room.equip('passive', 'truy_phong_kiem_y');
  const target = room.target();
  Object.assign(player, { x: target.x - 128, y: target.y });
  tick(2);
  send({ skill: 'aux', target: target.id });
  tick(285);
  const afterStrike = room.target().hp;
  assert.ok(afterStrike < target.hp);
  assert.ok(snapshot().effects.some(event => event.skillId === 'hoi_anh_kiem' && event.stage === 'zone'));
  player.x = target.x + 112;
  tick(1780);
  assert.equal(room.target().hp, afterStrike);
  tick(35);
  assert.ok(room.target().hp < afterStrike, 'Returning sword crosses the original target once');
  assert.ok(snapshot().effects.some(event => event.skillId === 'truy_phong_kiem_y' && event.stage === 'impact'));
}

{
  const room = combatRoom('phu_tu');
  const { player, send, tick, snapshot, time } = room;
  room.equip('aux', 'tinh_mach_phu');
  room.equip('passive', 'ho_tuc_phu_y');
  room.manual('thanh_tam_phu_luc');
  const ally = room.add('kiem_tu');
  const target = room.target();
  Object.assign(player, { x: target.x - 185, y: target.y });
  Object.assign(ally, { x: player.x + 70, y: player.y, slowUntil: time() + 2200 });
  tick(5);
  assert.equal(snapshot(ally).conditions.slow, 2195);
  assert.equal(snapshot().conditions?.slow, undefined);
  send({ skill: 'aux', target: ally.id });
  assert.equal(ally.slowUntil, time());
  assert.equal(snapshot(ally).conditions.slow, undefined);
  assert.equal(snapshot(ally).conditions.purity, 4000);
  assert.ok(snapshot(ally).effects.some(event => event.skillId === 'ho_tuc_phu_y'));
  ally.slowUntil = time() + 1700;
  send({ skill: 'heal', target: ally.id });
  assert.equal(ally.slowUntil, time(), 'Manual removes a selected ally’s slow through the normal cast entry');
  assert.ok(snapshot().effects.some(event => event.skillId === 'thanh_tam_phu_luc'));
}

{
  const room = combatRoom('tran_tu');
  const { player, send, tick, snapshot } = room;
  room.equip('aux', 'luu_ky_tran');
  room.manual('di_ky_tran_do');
  const target = room.target();
  Object.assign(player, { x: target.x - 135, y: target.y });
  tick(1);
  const stake = { x: player.x + 108, y: player.y + 110 };
  send({ skill: 'aux', aim: stake });
  assert.ok(snapshot().effects.some(event => event.skillId === 'luu_ky_tran' && event.shape === 'mark'));
  assert.equal(snapshot().cooldowns.aux, 0);
  send({ skill: 'aux', aim: stake });
  assert.ok(!snapshot().effects.some(event => event.skillId === 'luu_ky_tran' && event.shape === 'fence'), 'The caster must move after placing the stake');
  player.y += 55;
  tick(1);
  send({ skill: 'aux', aim: stake });
  assert.ok(snapshot().effects.some(event => event.skillId === 'luu_ky_tran' && event.shape === 'fence'));
  assert.ok(snapshot().cooldowns.aux > 0, 'Second action consumes the prepared stake rather than resetting its cooldown');
  send({ skill: 'pulse', aim: target });
  const original = snapshot().effects.find(event => event.skillId === 'di_ky_tran_do' && event.stage === 'zone');
  const [left, right] = original.vertices;
  const midpoint = { x: (left.x + right.x) / 2, y: (left.y + right.y) / 2 };
  send({ skill: 'pulse', aim: midpoint });
  assert.ok(!snapshot().effects.some(event => event.skillId === 'di_ky_tran_do' && event.stage === 'windup'));
  assert.equal(snapshot().cooldowns.pulse, 0, 'A collinear move does not consume Di Kỳ');
  const move = { x: target.x - 55, y: target.y + 105 };
  send({ skill: 'pulse', aim: move });
  assert.ok(snapshot().effects.some(event => event.skillId === 'di_ky_tran_do' && event.stage === 'windup'));
  assert.ok(snapshot().effects.some(event => event.id === original.id));
  tick(370);
  const moved = snapshot().effects.find(event => event.skillId === 'di_ky_tran_do' && event.stage === 'zone');
  assert.deepEqual(moved.vertices, [...original.vertices.slice(0, 2), move]);
  assert.ok(!snapshot().effects.some(event => event.id === original.id));
}

{
  const room = combatRoom('ngu_thu');
  const { player, send, tick, snapshot } = room;
  room.equip('aux', 'phan_lo_lenh');
  room.equip('passive', 'dong_tuc');
  room.manual('tam_tuc_thu_quyen');
  const target = room.target();
  Object.assign(player, { x: target.x - 163, y: target.y });
  tick(1);
  send({ skill: 'aux', target: target.id });
  player.x += 44;
  tick(520);
  assert.ok(snapshot().effects.some(event => event.skillId === 'phan_lo_lenh' && event.stage === 'impact'));
  tick(270);
  assert.ok(snapshot().effects.some(event => event.skillId === 'dong_tuc'));
  send({ skill: 'strike', target: target.id });
  tick(345);
  assert.ok(snapshot().effects.some(event => event.skillId === 'tam_tuc_thu_quyen' && event.stage === 'zone'));
  assert.equal(snapshot().cooldowns.strike, 0);
  send({ skill: 'strike', target: target.id });
  assert.ok(snapshot().effects.some(event => event.skillId === 'tam_tuc_thu_quyen' && event.stage === 'impact'));
  assert.ok(snapshot().cooldowns.strike > 0);
}
console.log('Hồi III: võ học Nguyên Anh, quyền học Bí tịch, lưu bộ chiêu và vùng tác động hai phiên đã qua.');
