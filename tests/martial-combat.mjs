import assert from 'node:assert/strict';
import { newProgress } from '../campaign.mjs';
import { awardManual } from '../martial.mjs';
import { createWorld, MAP } from '../world.mjs';
import { conditionText, targetConditions } from '../public/field-hud.mjs';
import { expandFrame, packActor, MONSTER_FIELDS, PACKED_ACTORS } from '../public/network-frame.mjs';

function room() {
  const world = createWorld({ random: () => 0.999 });
  let now = Date.now();
  function add(name, path, realm = 2) {
    const player = world.addPlayer(name, {
      progress: { ...newProgress(name), path, realm },
    });
    world.connect(player);
    return player;
  }
  return {
    add, world,
    step(ms, seconds = 0) {
      now += ms;
      world.step(now, seconds);
    },
    send(player, message) {
      world.input(player, { seq: player.lastSequence + 1, ...message });
    },
  };
}

function publicTarget(world, player) {
  return world.snapshot(player).monsters.find(monster => monster.kind === 'lam-giac-trach-thu');
}

{
  const { add, world, step, send } = room();
  const mage = add('Pháp trận', 'phap_tu');
  const witness = add('Người xem', 'kiem_tu');
  const target = publicTarget(world, mage);
  Object.assign(mage, { x: target.x - 195, y: target.y });
  step(1);
  const energy = mage.energy;

  send(mage, { skill: 'aux', aim: { x: target.x + 3000, y: target.y } });
  assert.equal(mage.energy, energy, 'Out-of-range ground aim is rejected without using energy');

  send(mage, { skill: 'aux', aim: { x: target.x + 45, y: target.y } });
  let state = world.snapshot(mage);
  const charge = state.effects.find(event => event.kind === 'martial' && event.stage === 'windup');
  assert.ok(charge, 'Kim Đan ground cast publishes an authoritative windup');
  assert.equal(charge.skillId, 'tu_loi_vong');
  assert.equal(charge.fromX, mage.x);
  assert.equal(charge.x, target.x + 45);
  assert.deepEqual(world.snapshot(witness).effects.find(event => event.id === charge.id), charge);
  assert.equal(publicTarget(world, mage).hp, target.hp, 'The windup never deals damage');

  step(550);
  state = world.snapshot(mage);
  const impact = state.effects.find(event => event.kind === 'martial' && event.stage === 'impact');
  assert.ok(impact);
  assert.equal(impact.x, charge.x);
  assert.equal(impact.fromX, charge.fromX);
  assert.deepEqual(world.snapshot(witness).effects.find(event => event.id === impact.id), impact);
  assert.ok(publicTarget(world, mage).hp < target.hp, 'Locked ground lane damages the creature in the lane');
  assert.ok(state.cooldowns.aux > 0);
  Object.assign(mage, MAP.sanctuary);
  step(2400);
  send(mage, { action: 'equipMartial', target: 'strike|phap_tu:tu_loi_vong' });
  state = world.snapshot(mage);
  assert.equal(state.campaign.skills.strike.name, 'Tụ Lôi Võng');
  assert.ok(state.cooldowns.strike > 0, 'A skill carries its cooldown to another slot');
  assert.equal(state.campaign.skills.aux.name, 'Hàn Tinh Chỉ', 'A default skill retains behavior after a slot swap');
  Object.assign(mage, { x: target.x - 195, y: target.y });
  send(mage, { skill: 'aux', target: target.id });
  assert.ok(world.snapshot(mage).effects.some(event => event.kind === 'strike' && event.actorId === mage.id));
}

{
  const { add, world, step, send } = room();
  const mage = add('Phân Lôi', 'phap_tu');
  const witness = add('Người xem', 'kiem_tu');
  const target = publicTarget(world, mage);
  assert.ok(awardManual(mage.progress, 'phan_loi_chu_giai'));
  send(mage, { action: 'learnManual', target: 'phan_loi_chu_giai' });
  send(mage, { action: 'slotManual', target: 'phan_loi_chu_giai' });
  Object.assign(mage, { x: target.x - 245, y: target.y });
  step(1);
  send(mage, { skill: 'pulse', target: target.id });
  const state = world.snapshot(mage);
  const split = state.effects.find(event => event.skillId === 'phan_loi_chu_giai');
  assert.equal(split.shape, 'circle');
  assert.equal(split.centers.length, 2);
  assert.ok(split.centers.every(center => Math.hypot(center.x - target.x, center.y - target.y) < split.radius));
  assert.deepEqual(world.snapshot(witness).effects.find(event => event.id === split.id), split);
  const damage = state.effects.filter(event => event.kind === 'damage' && event.actorId === target.id);
  assert.equal(damage.length, 1, 'The target in the overlapping centers only takes one hit');
}

{
  const { add, world, step, send } = room();
  const talisman = add('Dẫn Ấn', 'phu_tu');
  const ally = add('Người đánh trước', 'kiem_tu');
  send(talisman, { action: 'equipMartial', target: 'heal|phu_tu:ky_an_phu' });
  send(talisman, { action: 'equipMartial', target: 'passive|phu_tu:dan_an' });
  const target = publicTarget(world, talisman);
  Object.assign(talisman, { x: target.x - 155, y: target.y });
  Object.assign(ally, { x: target.x - 160, y: target.y });
  step(1);
  send(talisman, { skill: 'heal', target: target.id });
  send(ally, { skill: 'strike', target: target.id });
  let state = world.snapshot(talisman);
  assert.ok(state.effects.some(event => event.skillId === 'ky_an_phu' && event.stage === 'zone'));
  assert.ok(!state.effects.some(event => event.kind === 'damage' && event.skill === 'ky_an_phu'));
  send(talisman, { skill: 'strike', target: target.id });
  state = world.snapshot(talisman);
  assert.equal(state.effects.filter(event => event.kind === 'damage' && event.skill === 'ky_an_phu').length, 1);
  const remnant = state.effects.find(event => event.skillId === 'dan_an' && event.stage === 'zone');
  assert.ok(remnant, 'The owner consuming the mark creates a refund pickup');
  const energy = talisman.energy;
  Object.assign(talisman, { x: remnant.x, y: remnant.y });
  step(1);
  assert.equal(talisman.energy, energy + 11);
  step(1);
  assert.equal(talisman.energy, energy + 11, 'Walking over the same spot cannot refund twice');
}

{
  const { add, world, step, send } = room();
  const body = add('Tọa Mã', 'the_tu');
  const wolf = world.snapshot(body).monsters.find(monster => monster.kind === 'wolf' && monster.x === 313);
  Object.assign(body, { x: wolf.x - 32, y: wolf.y });
  step(610);
  send(body, { skill: 'aux', target: wolf.id });
  send(body, { direction: { x: -1, y: 0 } });
  step(150, .15);
  assert.equal(body.x, wolf.x - 32, 'A guard holds the player in the cast position');
  step(1);
  assert.ok(world.snapshot(body).effects.some(event =>
    event.kind === 'damage' && event.actorId === wolf.id && event.skill === 'toa_ma_phan_quyen'),
  'A direct hit inside the guard triggers one counter against its source');
}

{
  const { add, world, step, send } = room();
  const ward = add('Lưỡng Kỳ', 'tran_tu');
  send(ward, { action: 'equipMartial', target: 'heal|tran_tu:luong_ky_khoa_lo' });
  const wolf = world.snapshot(ward).monsters.find(monster => monster.kind === 'wolf' && monster.x === 313);
  Object.assign(ward, { x: wolf.x + 147, y: wolf.y });
  step(1);
  send(ward, { skill: 'heal', aim: { x: wolf.x + 42, y: wolf.y } });
  const fence = world.snapshot(ward).effects.find(event => event.skillId === 'luong_ky_khoa_lo');
  assert.equal(fence.x, fence.fromX);
  assert.ok(Math.abs(fence.y - fence.fromY) > 100, 'Both visible poles are separated across the aiming direction');
  const fenceHits = () => world.snapshot(ward).effects.filter(event =>
    event.kind === 'damage' && event.actorId === wolf.id && event.skill === 'luong_ky_khoa_lo');
  assert.equal(fenceHits().length, 0, 'Setting the fence does not immediately hit');
  step(600, .6);
  assert.equal(fenceHits().length, 1, 'A common monster crossing the line takes a hit');
  step(600, .6);
  assert.equal(fenceHits().length, 1, 'A monster can only take one hit from the same fence');
}

{
  const { add, world, step, send } = room();
  const sword = add('Dưỡng Phong', 'kiem_tu');
  send(sword, { action: 'equipMartial', target: 'passive|kiem_tu:duong_phong' });
  const target = publicTarget(world, sword);
  Object.assign(sword, { x: target.x - 180, y: target.y });
  step(1);
  step(610);
  assert.ok(world.snapshot(sword).effects.some(event => event.skillId === 'duong_phong'));
  const expected = world.snapshot(sword).campaign.skills.strike.hitDamage;
  send(sword, { skill: 'strike', target: target.id });
  const actual = world.snapshot(sword).effects.find(event => event.kind === 'damage' && event.actorId === target.id);
  assert.ok(actual.amount > expected, 'Standing outside warnings boosts a direct sword hit');
  assert.ok(!world.snapshot(sword).effects.some(event => event.skillId === 'duong_phong'), 'The boost is consumed by the hit');
}

{
  const { add, world, step, send } = room();
  const mage = add('Dẫn Mạch', 'phap_tu');
  send(mage, { action: 'equipMartial', target: 'passive|phap_tu:dan_mach' });
  const target = world.snapshot(mage).monsters.find(monster => monster.kind === 'wolf' && monster.x === 824);
  Object.assign(mage, { x: target.x - 215, y: target.y });
  step(1);
  const energy = mage.energy;
  send(mage, { skill: 'pulse', target: target.id });
  const state = world.snapshot(mage);
  assert.equal(state.effects.filter(event => event.kind === 'damage').length, 3);
  assert.ok(state.effects.some(event => event.skillId === 'dan_mach'));
  assert.equal(mage.energy, energy - state.campaign.skills.pulse.cost + 12);
}

{
  const { add, world, step, send } = room();
  const sword = add('Thi triển ô tám', 'kiem_tu', 1);
  const peer = add('Đồng đội', 'phap_tu');
  send(sword, { action: 'equipMartial', target: 'slot8|kiem_tu:liem_phong_kiem' });
  const target = publicTarget(world, sword);
  Object.assign(sword, { x: target.x - 130, y: target.y });
  step(1);
  const energy = sword.energy;
  send(sword, { skill: 'slot7', target: target.id });
  send(sword, { skill: 'slot9', target: target.id });
  assert.equal(sword.energy, energy);
  send(sword, { skill: 'slot8', target: target.id });
  step(450);
  const hit = world.snapshot(sword).effects.find(fx => fx.skillId === 'liem_phong_kiem' && fx.stage === 'impact');
  assert.ok(hit);
  assert.deepEqual(world.snapshot(peer).effects.find(fx => fx.id === hit.id), hit);
  Object.assign(sword, MAP.sanctuary);
  step(2400);
  send(sword, { action: 'equipMartial', target: 'slot6|kiem_tu:liem_phong_kiem' });
  const after = world.snapshot(sword);
  assert.ok(after.cooldowns.slot6 > 0, 'Đổi ô không xóa thời gian hồi');
  assert.equal(after.campaign.skills.slot8, undefined);
}

{
  const { add, world, send, step } = room();
  const sword = add('Thử hộ thuẫn', 'kiem_tu');
  const talisman = add('Thử làm chậm', 'phu_tu');
  assert.deepEqual(world.snapshot(sword).conditions, { rest: true });
  send(sword, { skill: 'heal' });
  const hud = world.snapshot(sword, { crowded: true, includeCampaign: false });
  const shield = hud.players.find(actor => actor.id === sword.id).shield;
  assert.ok(shield > 0 && hud.conditions.shield > 0);
  assert.ok(conditionText('shield', hud.conditions.shield, shield).detail.includes(shield + ' HP'));
  assert.equal(world.snapshot(talisman).conditions.shield, undefined);
  step(hud.conditions.shield + 1);
  assert.equal(world.snapshot(sword).conditions.shield, undefined);
  const target = publicTarget(world, talisman);
  Object.assign(talisman, { x: target.x - 120, y: target.y });
  send(talisman, { skill: 'pulse', target: target.id });
  const chilled = publicTarget(world, sword);
  assert.ok(chilled.slowRemaining > 0);
  const packed = packActor(chilled, MONSTER_FIELDS);
  const peer = expandFrame({ actorEncoding: PACKED_ACTORS, monsters: [packed], players: [] }).monsters[0];
  assert.equal(targetConditions(peer).chilled, chilled.slowRemaining);
  assert.equal(conditionText('chilled', 890).harmful, true);
  assert.deepEqual(targetConditions({ ...peer, mirageHidden: true }), {});
  step(chilled.slowRemaining + 1);
  assert.equal(targetConditions(publicTarget(world, sword)).chilled, undefined);
}

console.log('Võ học Hồi II kiểm tầm, hình chung hai phiên, hồi chiêu, Phân Lôi, dấu phù, đỡ đòn, cọc và nội tại.');
