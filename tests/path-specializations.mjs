import assert from 'node:assert/strict';
import { MAPS, PATHS, REALMS } from '../campaign-data.mjs';
import { advanceTrial, newProgress } from '../campaign.mjs';
import { createWorld } from '../world.mjs';

const world = createWorld({ random: () => 0.999 });
let now = Date.now();
function step(ms) {
  now += ms;
  world.step(now, 0);
}

function add(name, progress) {
  const player = world.addPlayer(name, { progress });
  world.connect(player);
  return player;
}

function send(player, message) {
  world.input(player, { seq: player.lastSequence + 1, ...message });
}

const choose = (player, target) => send(player, { action: 'choosePath', target });
const novice = add('Người nhập môn', newProgress('Người nhập môn'));
choose(novice, 'kiem_tu');
let view = world.snapshot(novice);
assert.equal(view.campaign.path, null, 'A Luyện Khí character cannot select a path');
assert.equal(view.campaign.pathAvailable, false);
assert.equal(view.campaign.pathLocked, false);
assert.equal(view.campaign.skills.pulse.name, 'Tụ Khí Chưởng');
assert.equal(view.campaign.skills.pulse.icon, 'novice:pulse');
assert.ok(view.campaign.paths.every(path => !path.available));

const olderProgress = {
  ...newProgress('Hồ sơ cũ'), path: 'phap_tu', xp: 1240, quest: REALMS[0].quests.length,
  inventory: { 'ong-dan-mach': 1, 'phan-luu-doan-kiem': 1 },
  equipment: { weapon: 'phan-luu-doan-kiem' },
};
const older = add('Hồ sơ cũ', olderProgress);
view = world.snapshot(older);
assert.equal(view.players.find(player => player.id === older.id).path, null, 'Other clients see the effective novice path');
assert.equal(view.campaign.skills.strike.name, 'Lạc Diệp');
assert.equal(view.campaign.xp, 1240);
assert.equal(view.campaign.equipment.weapon.id, 'phan-luu-doan-kiem');
older.trial = { round: 3, rounds: 3, strikeAt: now, hazards: [] };
advanceTrial(older, {
  now, relocate: mapId => older.progress.mapId = mapId,
  effect() {}, note() {}, commit() {},
});
view = world.snapshot(older);
assert.equal(view.campaign.realm, 1);
assert.equal(view.campaign.path, null, 'A previously selected novice preference must not lock the new path');
assert.equal(view.campaign.pathAvailable, true);
assert.ok(view.campaign.paths.every(path => path.available));
choose(older, 'kiem_tu');
choose(older, 'the_tu');
view = world.snapshot(older);
assert.equal(view.campaign.path, 'kiem_tu');
assert.equal(view.campaign.pathLocked, true);
assert.equal(view.campaign.pathAvailable, false);
assert.equal(view.campaign.skills.strike.name, 'Ngự Kiếm Quyết');
assert.equal(view.campaign.skills.pulse.name, 'Vạn Kiếm Quy Tông');
assert.equal(view.campaign.skills.pulse.icon, 'kiem_tu:pulse');
assert.equal(view.campaign.equipment.weapon.id, 'phan-luu-doan-kiem', 'Choice keeps a crafted and equipped weapon');
assert.ok(view.campaign.inventory.some(item => item.id === 'ong-dan-mach'), 'Previously owned weapons survive');

const legacyPath = add('Trúc Cơ cũ', { ...newProgress('Trúc Cơ cũ'), realm: 1, path: 'phap_tu' });
choose(legacyPath, 'kiem_tu');
assert.equal(world.snapshot(legacyPath).campaign.path, 'phap_tu');

const { cap, quests, trial } = REALMS[1];
const unsettled = add('Chưa khai môn', {
  ...newProgress('Chưa khai môn'), realm: 1, xp: cap, quest: quests.length, mapId: trial.mapId,
});
const altar = MAPS[trial.mapId].points.find(point => point.id === trial.pointId);
Object.assign(unsettled, { x: altar.x, y: altar.y });
send(unsettled, { action: 'startTrial', target: altar.id });
assert.equal(unsettled.trial, null);
assert.match(world.snapshot(unsettled).feed.at(-1).text, /Chọn đường tu/);

const signatureNames = new Set();
for (const [path, definition] of Object.entries(PATHS)) {
  const player = add(definition.name, { ...newProgress(definition.name), realm: 1 });
  choose(player, path);
  const chosen = world.snapshot(player);
  assert.equal(chosen.campaign.path, path);
  const kit = Object.entries(chosen.campaign.skills).filter(([slot]) => slot !== 'basic');
  assert.equal(kit.length, 3);
  for (const [slot, skill] of kit) {
    assert.equal(skill.icon, path + ':' + slot);
    assert.ok(!signatureNames.has(skill.name), 'Class skills must have individual names');
    signatureNames.add(skill.name);
  }
  assert.equal(chosen.campaign.equipment.weapon.id, definition.weapon);
}

const witness = add('Người đứng xem', newProgress('Người đứng xem'));
const tank = add('Thể Tu', { ...newProgress('Thể Tu'), realm: 1, path: 'the_tu' });
const target = world.snapshot(tank).monsters.find(monster => monster.kind === 'lam-giac-trach-thu');
Object.assign(tank, { x: target.x + 70, y: target.y });
step(65);
send(tank, { skill: 'pulse' });
view = world.snapshot(tank);
const cast = view.effects.find(effect => effect.actorId === tank.id && effect.kind === 'pulse');
assert.ok(cast);
assert.equal(cast.path, 'the_tu');
assert.equal(cast.x, tank.x);
assert.equal(cast.y, tank.y);
assert.equal(cast.radius, view.campaign.skills.pulse.splashRadius);
assert.equal(cast.splashStyle, 'self');
assert.ok(view.players.find(player => player.id === tank.id).shield > 0);
assert.ok(view.monsters.find(monster => monster.id === target.id).hp < target.hp);
assert.deepEqual(world.snapshot(witness).effects.find(effect => effect.id === cast.id), cast);
console.log('Trúc Cơ unlock, one-time selection, legacy profiles, six icon sets and shared specialization effects passed.');
