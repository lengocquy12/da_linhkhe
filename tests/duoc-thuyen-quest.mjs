import assert from 'node:assert/strict';
import { DUOC_MAP, DUOC_POINTS, DUOC_GUARD, DUOC_BOSS, DUOC_STORY } from '../duoc-thuyen-data.mjs';
import {
  duocThuyenInteract, chooseDuocThuyenRoute, advanceDuocThuyen, duocThuyenEncounter,
  duocThuyenKill, recordDuocThuyenHunt, duocThuyenView, duocPointVisible,
} from '../duoc-thuyen.mjs';

function profile(realm = 1) {
  return { progress: { realm, mapId: DUOC_MAP, coins: 0, inventory: {} }, x: 0, y: 0 };
}

let now = 10_000;
let hits = 0;
const ctx = {
  get now() { return now; },
  note() {},
  commit() {},
  hurtDuocThuyen(amount) { hits += amount; },
};
const view = player => duocThuyenView(player, now);
const scene = player => view(player).scene;
const copyProgress = player => JSON.parse(JSON.stringify(player.progress));
const point = id => DUOC_POINTS.find(entry => entry.id === 'duoc-thuyen-' + id);
const at = (player, marker) => Object.assign(player, { x: marker.x, y: marker.y });
function interact(player, id) {
  const marker = point(id);
  assert.ok(marker, id);
  at(player, marker);
  assert.equal(duocThuyenInteract(player, marker, ctx), true, id);
}
function pass(player, elapsed = 5_000) {
  now += elapsed;
  advanceDuocThuyen(player, ctx);
}
function start(player, route, legacy = false) {
  const choicePoint = legacy ? 'ban-phan' : 'lenh';
  if (legacy) {
    player.progress.duocThuyen = { stage: 'survey', survey: 0, practice: 0 };
    interact(player, 'ben-dong');
    interact(player, 'ben-dong');
    assert.equal(player.dialogue.text, point('ben-dong').description, 're-reading a surveyed landing preserves the clue');
    assert.equal(scene(player).surveyed, 1);
    for (const site of ['nha-benh', 'kho']) interact(player, site);
  } else {
    interact(player, 'lenh');
    assert.deepEqual(player.dialogue.choices.map(choice => choice.id), ['people', 'supplies']);
    interact(player, 'ben-dong');
    assert.equal(scene(player).surveyed, 0, 'new saves can skip surveying');
  }
  assert.equal(scene(player).stage, 'route');
  assert.equal(view(player).quest.choicesMarkerId, point(choicePoint).id);
  assert.deepEqual(view(player).quest.choices.map(choice => choice.id), ['people', 'supplies']);
  chooseDuocThuyenRoute(player, route, ctx);
  assert.equal(scene(player).stage, 'route', 'choices require proximity');
  interact(player, choicePoint);
  chooseDuocThuyenRoute(player, route, ctx);
  interact(player, route === 'people' ? 'nha-benh' : 'kho');
  interact(player, 'dung-cu');
  assert.equal(scene(player).tools, true);
  interact(player, 'cua');
  assert.equal(scene(player).stage, 'bank', 'examining Thạch Ngấn is optional in a new route');
  if (legacy) {
    player.progress.duocThuyen.stage = 'inspect';
    interact(player, 'vet-nuoc');
  }
  interact(player, 'nga-re');
}
function finish(player) {
  interact(player, 'chot-ha');
  assert.equal(scene(player).stage, 'upper', 'lower cannot be finished first');
  interact(player, 'chot-thuong');
  player.x += 100;
  pass(player, 50);
  assert.equal(scene(player).stakes.upper, false, 'leaving interrupts a stake hold');
  interact(player, 'chot-thuong');
  pass(player);
  assert.equal(scene(player).stakes.upper, true);
  const saved = copyProgress(player);
  const restored = profile();
  restored.progress = saved;
  assert.equal(scene(restored).stage, 'lower');
  assert.equal(scene(restored).stakes.upper, true, 'checkpoint survives a fresh player object');
  interact(restored, 'chot-ha');
  pass(restored);
  interact(restored, 'mau-bun');
  interact(restored, 'day-keo');
  interact(restored, 'neo-ghe');
  assert.equal(scene(restored).secured, true);
  interact(restored, 'dai-xa');
  assert.equal(duocThuyenEncounter(restored).kind, DUOC_BOSS);
  assert.equal(duocThuyenKill(restored, 'tram-tinh-mon', DUOC_BOSS, DUOC_STORY.boss, ctx), true);
  assert.equal(scene(restored).stage, 'boss', 'a mismatched defeat never completes the objective');
  assert.equal(duocThuyenKill(restored, DUOC_MAP, DUOC_BOSS, DUOC_STORY.boss, ctx), true);
  interact(restored, 'tram');
  assert.equal(scene(restored).complete, true);
  const reward = copyProgress(restored);
  interact(restored, 'tram');
  assert.equal(restored.progress.coins, reward.coins, 'settlement pays once');
  assert.deepEqual(restored.progress.inventory, reward.inventory);
  assert.equal(view(restored).huntQuest.status, 'active', 'talking again starts the repeatable patrol');
  return restored;
}

const locked = profile(0);
assert.equal(view(locked).quest, undefined);
assert.equal(duocPointVisible(locked, point('lenh')), false);
interact(locked, 'lenh');
assert.equal(locked.progress.duocThuyen, undefined);

const rescued = profile();
start(rescued, 'people');
chooseDuocThuyenRoute(rescued, 'left', ctx);
assert.equal(scene(rescued).stage, 'leftWave');
interact(rescued, 'bo-trai');
assert.ok(scene(rescued).wave);
pass(rescued);
assert.ok(hits > 0);
assert.equal(scene(rescued).stage, 'leftWave', 'standing in the water does not clear the crossing');
interact(rescued, 'bo-trai');
rescued.y -= 65;
pass(rescued);
assert.equal(scene(rescued).stage, 'leftWedge');
interact(rescued, 'bo-trai');
const people = finish(rescued);

const stocked = profile(8);
assert.equal(scene(stocked).stage, 'offer', 'legacy progressed characters can start');
start(stocked, 'supplies', true);
chooseDuocThuyenRoute(stocked, 'right', ctx);
interact(stocked, 'bo-phai');
assert.equal(duocThuyenEncounter(stocked).kind, DUOC_GUARD);
assert.equal(duocThuyenEncounter(people), null);
assert.equal(duocThuyenKill(stocked, DUOC_MAP, DUOC_GUARD, DUOC_STORY.guard, ctx), true);
const supplies = finish(stocked);
assert.notEqual(scene(people).aftermath, scene(supplies).aftermath);
assert.equal(people.progress.coins, supplies.progress.coins);
assert.equal(people.progress.inventory['duoc-thuyen-ho-duoc-boi'], 1);
assert.equal(supplies.progress.inventory['duoc-thuyen-ho-kho-boi'], 1);

assert.equal(view(people).huntQuest.progress, 0);
assert.equal(recordDuocThuyenHunt(people, 'tram-tinh-mon', 'wolf', null, ctx), false);
assert.equal(recordDuocThuyenHunt(people, DUOC_MAP, 'wolf', 'escort', ctx), false);
assert.equal(recordDuocThuyenHunt(people, DUOC_MAP, DUOC_GUARD, DUOC_STORY.guard, ctx), false);
assert.equal(recordDuocThuyenHunt(people, DUOC_MAP, 'ban-can-moc-anh', null, ctx), false);
assert.equal(view(people).huntQuest.progress, 0, 'other areas, story quái and elites do not count');
assert.equal(recordDuocThuyenHunt(people, DUOC_MAP, 'wolf', null, ctx), true);
interact(people, 'tram');
assert.equal(view(people).huntQuest.progress, 1, 'visiting the station mid-hunt preserves the count');
const patroller = profile();
patroller.progress = copyProgress(people);
assert.equal(view(patroller).huntQuest.progress, 1, 'credited kills survive reload');
for (const kind of ['spirit', 'wolf', 'spirit']) assert.equal(recordDuocThuyenHunt(patroller, DUOC_MAP, kind, null, ctx), true);
assert.equal(recordDuocThuyenHunt(patroller, DUOC_MAP, 'wolf', null, ctx), false);
assert.equal(view(patroller).huntQuest.type, 'interact');
const before = patroller.progress.coins;
interact(patroller, 'tram');
assert.equal(patroller.progress.coins, before + 12);
assert.equal(patroller.progress.inventory['lam-diep-thao'], 2);
assert.equal(view(patroller).huntQuest.status, 'available');
interact(patroller, 'tram');
assert.equal(view(patroller).huntQuest.progress, 0, 'another round can start immediately');
assert.equal(patroller.progress.coins, before + 12, 'starting another round cannot pay the last reward again');
assert.equal(view(supplies).huntQuest.progress, 0, 'another player retains their own hunt count');

interact(people, 'khac-ap');
interact(people, 'tap-ha');
assert.equal(scene(people).practice, 1, 'wrong valve cannot skip a mastery beat');
for (const name of ['tap-thuong', 'tap-ha', 'tap-trung']) interact(people, name);
assert.equal(scene(people).practice, 4);
assert.ok(view(people).masteryCompleted);
assert.equal(people.progress.coins, 46);
interact(people, 'tap-trung');
assert.equal(people.progress.coins, 46, 'practice pays once');
console.log('Hộ Tống Dược Thuyền: chọn bến trực tiếp, hai đường solo, save cũ, thưởng một lần và tuần bến lặp có cộng dồn đã qua.');
