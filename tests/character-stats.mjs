import assert from 'node:assert/strict';
import * as profile from '../public/profile-panels.mjs';
import { REALMS } from '../campaign-data.mjs';
import { createWorld } from '../world.mjs';
const world = createWorld();
const player = world.addPlayer('Nhân Vật Thử');
world.connect(player);
const view = () => world.snapshot(player);
const before = view();
assert.equal(before.campaign.attributes.power, 0);
assert.equal(before.campaign.skills.basic.hitDamage, 18);
assert.equal(before.campaign.skills.heal.healing, 64);
assert.equal(profile.profileSkillStatus(before, player, 'heal'), 'Đã đầy sinh lực');
{
  const practice = createWorld();
  const caster = practice.addPlayer('Điều tức');
  const witness = practice.addPlayer('Đồng hành');
  practice.connect(caster);
  practice.connect(witness);
  const heal = () => practice.input(caster, { seq: caster.lastSequence + 1, skill: 'heal' });
  const energy = caster.energy;
  heal();
  assert.equal(caster.energy, energy);
  assert.equal(practice.snapshot(caster).cooldowns.heal, 0);
  caster.progress.inventory['lam-vu-y'] = 1;
  practice.input(caster, { seq: caster.lastSequence + 1, action: 'equip', target: 'lam-vu-y' });
  assert.ok(caster.maxHp > 128);
  const recovery = Math.ceil(caster.maxHp / 2);
  assert.equal(practice.snapshot(caster).campaign.skills.heal.healing, recovery);
  caster.hp = 1;
  caster.energy = 19;
  heal();
  assert.equal(caster.hp, 1);
  caster.energy = energy;
  heal();
  heal();
  assert.equal(caster.hp, 1 + recovery);
  assert.equal(caster.energy, energy - 20);
  const result = practice.snapshot(caster);
  assert.equal(result.cooldowns.heal, 6000);
  const event = result.effects.find(fx => fx.kind === 'heal');
  assert.equal(event.healing, recovery);
  assert.deepEqual(practice.snapshot(witness).effects.find(fx => fx.id === event.id), event);
  practice.step(Date.now() + 6100, 0);
  caster.hp = caster.maxHp - 7;
  heal();
  assert.equal(caster.hp, caster.maxHp);
  assert.ok(practice.snapshot(caster).effects.some(fx => fx.kind === 'heal' && fx.healing === 7));
}
// A full character can still use a shield, or use a cleanse if it has an effect.
for (const [path, usable] of [
  ['kiem_tu', true], ['phap_tu', false], ['the_tu', true],
  ['phu_tu', false], ['tran_tu', false], ['ngu_thu', true],
]) {
  const room = createWorld();
  const caster = room.addPlayer(path);
  room.connect(caster);
  caster.progress.realm = 1;
  caster.progress.path = path;
  const state = room.snapshot(caster);
  assert.equal(profile.profileSkillState(state, caster, 'heal').code, usable ? 'ready' : 'full-health', path);
  room.input(caster, { seq: 1, skill: 'heal' });
  assert.equal(room.snapshot(caster).cooldowns.heal > 0, usable, path);
  if (path === 'the_tu') {
    assert.equal(state.campaign.skills.heal.wardDuration, 4300);
    assert.equal(room.snapshot(caster).players.find(hero => hero.id === caster.id).shield, state.campaign.skills.heal.shield);
  }
  if (path === 'phu_tu') {
    caster.slowUntil = Date.now() + 3000;
    assert.equal(profile.profileSkillState(room.snapshot(caster), caster, 'heal').code, 'ready');
    room.input(caster, { seq: 2, skill: 'heal' });
    const cleansed = room.snapshot(caster);
    assert.ok(cleansed.cooldowns.heal > 0);
    assert.equal(cleansed.players.find(hero => hero.id === caster.id).slowRemaining, 0);
  }
}

assert.equal(before.campaign.attributes.moveSpeed, 234);
player.progress.realm = 1;
world.input(player, { seq: 1, action: 'choosePath', target: 'kiem_tu' });
assert.ok(view().campaign.equipment.weapon, 'Choosing a path equips its practice weapon.');
player.progress.inventory['phan-luu-doan-kiem'] = 1;
world.input(player, { seq: 2, action: 'equip', target: 'phan-luu-doan-kiem' });
const armed = view().campaign;
const weapon = armed.equipment.weapon;
const item = armed.inventory.find(entry => entry.id === weapon.id);
assert.ok(item && item.effective.power > 0);
assert.equal(armed.attributes.gear.power, item.effective.power);
assert.equal(armed.attributes.base.power + armed.attributes.gear.power, armed.attributes.power);
assert.equal(armed.skills.basic.hitDamage, armed.skills.basic.damage + Math.round(armed.attributes.power * .78));
world.input(player, { seq: 3, action: 'unequip', target: 'weapon' });
const unarmed = view().campaign;
assert.ok(unarmed.attributes.power < armed.attributes.power);
assert.ok(unarmed.skills.strike.hitDamage < armed.skills.strike.hitDamage);

const novice = world.addPlayer('Luyện Khí Thử');
world.connect(novice);
novice.progress.xp = 100;
novice.progress.inventory['phan-luu-doan-kiem'] = 1;
novice.progress.inventory['lam-vu-y'] = 1;
novice.progress.inventory['thanh-thiet'] = 1;
const noviceView = () => world.snapshot(novice);
const scene = noviceView();
const self = scene.players.find(player => player.id === scene.self);
const noviceCampaign = scene.campaign;
assert.deepEqual(profile.vitalReading(0, 100), { text: '0 / 100', fraction: 0 });
assert.deepEqual(profile.vitalReading(169, 240), { text: '169 / 240', fraction: 169 / 240 });
assert.deepEqual(profile.vitalReading(undefined, 240), { text: 'Tối đa 240' });
assert.deepEqual(profile.vitalReading(30, null), { text: 'Chưa có dữ liệu' });
assert.equal(profile.vitalReading(138, 128).fraction, 1);
assert.equal(profile.cultivationAction(noviceCampaign).target, 'paths');
assert.equal(profile.cultivationAction({ finished: true }).target, undefined);

assert.equal(typeof profile.cultivationProgress, 'function', 'The profile must distinguish the next tier from realm completion.');
const progress = profile.cultivationProgress(noviceCampaign, self);
assert.equal(progress.nextTierLabel, 'Còn 90 tu vi đến Tầng 3');
assert.equal(progress.realmLabel, 'Luyện Khí viên mãn 100 / 1.240');
novice.progress.xp = 1240;
assert.equal(profile.cultivationProgress(noviceView().campaign, self).atCap, true);
assert.deepEqual(profile.cultivationAction(noviceView().campaign), { label: 'Xem điều kiện', target: 'journal' });
novice.progress.xp = 100;

assert.equal(typeof profile.filterBagItems, 'function', 'Slot filters must keep only equipment for that slot.');
assert.deepEqual(profile.filterBagItems(noviceCampaign.inventory, 'weapon', '').map(item => item.id), ['phan-luu-doan-kiem']);
const choices = profile.filterBagItems(noviceCampaign.inventory, 'weapon', 'doan kiem');
assert.deepEqual(choices.map(item => item.id), ['phan-luu-doan-kiem']);

assert.equal(typeof profile.equipmentChanges, 'function', 'The bag must preview the actual total after equipping or removing gear.');
const sword = choices[0];
assert.deepEqual(profile.equipmentChanges(noviceCampaign, sword).map(change => [change.key, change.before, change.after, change.delta]),
  [['power', 6, 15, 9]]);
world.input(novice, { seq: 1, action: 'equip', target: sword.id });
const armedNovice = noviceView().campaign;
const wornSword = armedNovice.inventory.find(item => item.id === sword.id);
assert.equal(armedNovice.attributes.power, 15);
assert.equal(armedNovice.skills.basic.hitDamage, 30);
const withQuest = { ...armedNovice, quests: [{ id: 'clv_main_04' }] };
assert.equal(profile.firstGearOffer(withQuest), undefined, 'Do not offer an equipped sword');
assert.equal(profile.firstGearOffer({ ...withQuest, inventory: [sword], equipment: { weapon: { id: 'another' } } }),
  undefined, 'Do not prompt to replace a different weapon');
const levelUp = profile.gearConfirmation(noviceCampaign, { ...armedNovice, level: armedNovice.level + 1 }, sword, false);
assert.match(levelUp.title, /Đã trang bị/);
assert.equal(levelUp.stats, undefined, 'A simultaneous level-up is not an equipment bonus');
assert.equal(levelUp.skills, undefined);
assert.deepEqual(profile.equipmentChanges(armedNovice, wornSword).map(change => [change.key, change.before, change.after, change.delta]),
  [['power', 15, 6, -9]]);
world.input(novice, { seq: 2, action: 'unequip', target: 'weapon' });
assert.equal(noviceView().campaign.attributes.power, 6);

novice.progress.refinements[sword.id] = 1;
const refined = noviceView().campaign;
const refinedSword = refined.inventory.find(item => item.id === sword.id);
assert.equal(profile.equipmentChanges(refined, refinedSword)[0].after, 18);

// Isolated refinement controls at the same tier, independent of the live
// first-craft route and its limited starting funds.
for (const [level, power, basic, strike] of [[1, 36, 46, 70], [3, 42, 51, 76]]) {
  const yard = createWorld({ combatRandom: () => 0.5 });
  const tester = yard.addPlayer('Đối chứng');
  Object.assign(tester.progress, { xp: 470, inventory: { [sword.id]: 1 }, refinements: { [sword.id]: level } });
  yard.connect(tester);
  yard.input(tester, { seq: 1, action: 'equip', target: sword.id });
  const view = () => yard.snapshot(tester);
  const { campaign, monsters } = view();
  assert.equal(campaign.level, 5);
  assert.equal(campaign.attributes.power, power);
  const wolves = monsters.filter(enemy => enemy.kind === 'wolf' && !enemy.story);
  for (const [seq, skill, expected] of [[2, 'basic', basic], [3, 'strike', strike]]) {
    const target = wolves.shift();
    Object.assign(tester, { x: target.x, y: target.y });
    assert.equal(campaign.skills[skill].hitDamage, expected);
    yard.input(tester, { seq, skill, target: target.id });
    if (skill === 'basic') yard.step(Date.now() + 200, 0.2);
    assert.equal(target.hp - view().monsters.find(m => m.id === target.id).hp, expected);
  }
}

novice.progress.xp = REALMS[0].cap;
novice.progress.quest = REALMS[0].quests.length;
const ready = noviceView().campaign;
assert.deepEqual(profile.cultivationAction(ready), { label: 'Đột phá', target: 'journal' });
assert.equal(profile.cultivationAction({ ...ready, pathAvailable: true }).target, 'paths');
const altar = ready.markers.find(point => point.id === ready.trial.pointId);
Object.assign(novice, { x: altar.x, y: altar.y });
world.input(novice, { seq: 3, action: 'startTrial', target: altar.id });
assert.equal(noviceView().campaign.trial.status, 'active');
assert.equal(profile.cultivationAction(noviceView().campaign).target, undefined);
world.input(novice, { seq: 4, action: 'equip', target: sword.id });
assert.equal(noviceView().campaign.equipment.weapon, undefined);
console.log('Character stats and skill previews update with actual equipment and combat formulas.');
