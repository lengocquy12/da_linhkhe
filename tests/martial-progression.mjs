import assert from 'node:assert/strict';
import { MAPS, PATHS } from '../campaign-data.mjs';
import { advancedSkillFor, awardManual, getMartialConfig, martialInput, martialView } from '../martial.mjs';

const map = MAPS['tram-tinh-mon'];
const character = (path, realm = 1) => ({
  progress: { path, realm, mapId: map.id },
  x: map.sanctuary.x, y: map.sanctuary.y,
});
const commands = [];
const ctx = { now: 100, commit: () => commands.push('commit'), note: text => commands.push(text) };
function action(player, type, target) {
  return martialInput(player, type, target, ctx);
}

for (const path of Object.keys(PATHS)) {
  const player = character(path);
  let catalogue = martialView(player, ctx.now);
  assert.equal(catalogue.slots.length, 8);
  assert.equal(catalogue.slots.filter(slot => slot.skill).length, 3);
  assert.equal(catalogue.skills.filter(skill => skill.learned && skill.kind === 'active').length, 4);
  assert.equal(catalogue.skills.filter(skill => !skill.learned).length, 2);
  const trucc = catalogue.skills.find(skill => skill.realm === 1 && skill.advanced);
  const kim = catalogue.skills.find(skill => skill.realm === 2 && skill.kind === 'active');
  const passive = catalogue.skills.find(skill => skill.kind === 'passive');
  action(player, 'equipMartial', 'strike|' + kim.id);
  assert.equal(advancedSkillFor(player, 'strike'), undefined, 'Kim Đan skill is still locked');
  action(player, 'equipMartial', 'strike|' + trucc.id);
  assert.equal(advancedSkillFor(player, 'strike').icon, trucc.id);
  player.progress.realm = 2;
  catalogue = martialView(player, ctx.now);
  assert.equal(catalogue.slots.filter(slot => slot.id !== 'passive').length, 8);
  assert.deepEqual(catalogue.slots.find(slot => slot.id === 'passive'), { id: 'passive', skill: null });
  assert.equal(advancedSkillFor(player, 'aux').icon, kim.id);
  action(player, 'equipMartial', 'passive|' + passive.id);
  assert.equal(getMartialConfig(player).passive, passive.id.split(':')[1]);
  player.battleUntil = 300;
  action(player, 'equipMartial', 'strike|' + kim.id);
  assert.equal(advancedSkillFor(player, 'strike').icon, trucc.id);
  player.battleUntil = 0;
  action(player, 'equipMartial', 'strike|' + kim.id);
  assert.equal(advancedSkillFor(player, 'strike').icon, kim.id);
  assert.equal(advancedSkillFor(player, 'aux').icon, trucc.id);
  const cloned = { ...player, progress: JSON.parse(JSON.stringify(player.progress)) };
  assert.deepEqual(getMartialConfig(cloned), getMartialConfig(player));
  player.progress.realm = 5;
  const available = martialView(player, ctx.now).skills.filter(skill => skill.learned && skill.kind === 'active');
  const keys = ['strike', 'pulse', 'heal', 'aux', 'slot5', 'slot6', 'slot7', 'slot8'];
  for (const key of keys) {
    const slots = getMartialConfig(player).slots;
    if (!slots[key]) {
      const next = available.find(skill => !Object.values(slots).includes(skill.id));
      action(player, 'equipMartial', key + '|' + next.id);
    }
  }
  const full = getMartialConfig(player);
  assert.deepEqual(Object.keys(full.slots), keys);
  assert.equal(new Set(Object.values(full.slots).filter(Boolean)).size, 8);
  assert.equal(full.passive, passive.id.split(':')[1]);
  action(player, 'equipMartial', 'slot9|' + kim.id);
  action(player, 'equipMartial', 'slot8|novice:heal');
  assert.deepEqual(getMartialConfig(player), full);
  action(player, 'equipMartial', 'slot8|' + full.slots.slot5);
  assert.equal(getMartialConfig(player).slots.slot5, full.slots.slot8);
  assert.equal(getMartialConfig(player).slots.slot8, full.slots.slot5);
  const restored = { ...player, progress: JSON.parse(JSON.stringify(player.progress)) };
  assert.deepEqual(getMartialConfig(restored), getMartialConfig(player));
  action(player, 'equipMartial', 'slot8|');
  assert.equal(getMartialConfig(player).slots.slot8, null);
}

assert.equal(martialView(character('__proto__'), ctx.now), null);
assert.equal(awardManual(character(undefined).progress, 'unknown'), false);
const sword = character('kiem_tu');
const book = 'thu_phong_kiem_pho';
assert.equal(awardManual(sword.progress, 'phan_loi_chu_giai'), false);
assert.equal(awardManual(sword.progress, book), true);
assert.equal(awardManual(sword.progress, book), false, 'Grant is idempotent');
action(sword, 'learnManual', book);
assert.equal(martialView(sword, ctx.now).manuals[0].learned, false);
sword.progress.realm = 2;
action(sword, 'learnManual', book);
action(sword, 'slotManual', book);
assert.equal(getMartialConfig(sword).manual, book);
action(sword, 'equipMartial', 'pulse|kiem_tu:liem_phong_kiem');
assert.equal(getMartialConfig(sword).manual, null, 'Changing out the affected skill disables the manual');
console.log('Hồi II: 6 phái, mốc võ học, khóa vòng nghỉ và Bí tịch cấp một lần đã qua.');
