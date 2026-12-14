import assert from 'node:assert/strict';
import { createWorld } from '../world.mjs';
import { newProgress } from '../campaign.mjs';
import { createSaves } from '../saves.mjs';
import { MAPS, REALMS } from '../campaign-data.mjs';

const town = 'lam-vu-thon';
const hunt = 'coc-lam-vu';
const saves = createSaves(null);
const progress = saves.create('town-test', 'Về thôn');
assert.equal(progress.mapId, town, 'A new online character arrives inside the village.');

const world = createWorld();
const player = world.addPlayer(progress.name, { progress });
world.connect(player);
let seq = 0;
let now = Date.now();
const view = () => world.snapshot(player);
const send = options => world.input(player, { ...options, seq: ++seq });
const action = (verb, target) => send({ action: verb, target });
function at(id, dx = 0, dy = 0) {
  const point = MAPS[progress.mapId].points.find(marker => marker.id === id);
  assert.ok(point, id);
  Object.assign(player, { x: point.x + dx, y: point.y + dy });
  return point;
}
function advance(ms) {
  const end = now + ms;
  while (now < end) {
    const dt = Math.min(65, end - now);
    now += dt;
    world.step(now, dt / 1000);
  }
}

assert.equal(view().map.settlement, true);
assert.equal(view().map.huntMapId, hunt);
assert.equal(view().monsters.length, 0);

assert.deepEqual(view().skillRestrictions.combat,
  { code: 'settlement', message: 'Qua cổng đến Cốc Lam Vụ để chiến đấu.' });
send({ skill: 'strike' });
const blocked = view().feed.at(-1);
assert.equal(blocked.text, 'Qua cổng đến Cốc Lam Vụ để chiến đấu.');
assert.equal(blocked.code, 'skill-blocked');
assert.equal(view().campaign.markers.find(marker => marker.id === 'moc-tam').questCue, 'available');
at('moc-tam');
action('interact', 'moc-tam');
assert.equal(view().campaign.quests[0].mapId, hunt);
at('cong-ra-coc');
advance(65);
assert.equal(view().map.id, town, 'Standing on a gate does not transfer without entry.');
const outsideGate = at('cong-ra-coc', -68);
player.battleUntil = now + 800;
send({ destination: { x: outsideGate.x, y: outsideGate.y } });
advance(400);
assert.equal(view().map.id, town, 'Walking through a gate in combat refuses travel.');
action('interact', outsideGate.id);
assert.equal(view().map.id, town, 'An explicit gate interaction cannot bypass combat.');
advance(550);
assert.equal(view().map.id, town, 'Leaving combat while idle on the gate does not transfer.');
at('cong-ra-coc', -68);
send({ destination: { x: outsideGate.x + 64, y: outsideGate.y } });
advance(650);
assert.equal(view().map.id, town, 'A route to another location can pass a gate without transferring.');
assert.ok(player.x > outsideGate.x + 58, 'The character still reaches the ground target beyond the gate.');
at('cong-ra-coc', -68);
send({ direction: { x: 1, y: 0 } });
advance(325);
assert.equal(view().map.id, hunt);
advance(200);
assert.equal(view().map.id, hunt, 'Arrival does not bounce the player back through the gate.');
assert.equal(view().map.townMapId, town);

Object.assign(player, MAPS[hunt].sanctuary);
assert.equal(view().skillRestrictions.combat.message, 'Ra khỏi vòng nghỉ để tấn công.');

assert.ok(view().monsters.length > 0);
assert.ok(!view().campaign.markers.some(marker => ['moc-tam', 'tan-thuong-coc', 'ban-ren'].includes(marker.id)));
at('bia-da');
action('interact', 'bia-da');
assert.equal(view().campaign.quests[0].mapId, town);
const homeGate = at('cong-ve-lam-vu', 0, 62);
send({ destination: { x: homeGate.x, y: homeGate.y } });
advance(325);
assert.equal(view().map.id, town);
assert.equal(view().monsters.length, 0);
assert.equal(view().campaign.markers.find(marker => marker.id === 'moc-tam').questCue, 'turnIn');
at('moc-tam');
action('interact', 'moc-tam');
assert.equal(progress.quest, 1);

// Legacy interaction still works for a nearby gate. A return array requires its own input.
at('cong-ra-coc');
action('interact', 'cong-ra-coc');
assert.equal(view().map.id, hunt);
const array = view().campaign.markers.find(marker => marker.kind === 'teleport');
assert.ok(array, 'The far hunting grounds expose a return array.');
at(array.id, -90);
action('teleport', town);
assert.equal(view().map.id, hunt, 'A distant interaction cannot activate a return array.');
at(array.id, -54);
send({ destination: { x: array.x, y: array.y } });
advance(325);
assert.equal(view().map.id, hunt, 'A return array waits for the player to choose it.');
action('interact', array.id);
assert.equal(view().map.id, hunt, 'A normal interaction with the array cannot pick a destination.');
player.deadUntil = now + 500;
action('teleport', town);
assert.equal(view().map.id, hunt, 'A defeated player cannot use the array.');
player.deadUntil = 0;
player.battleUntil = now + 500;
action('teleport', town);
assert.equal(view().map.id, hunt, 'A return array cannot be used during combat.');
advance(520);
const economy = [progress.coins, progress.xp];
action('teleport', town);
assert.equal(view().map.id, town, 'The array returns directly to the village.');
assert.ok(Math.hypot(player.x - MAPS[town].sanctuary.x, player.y - MAPS[town].sanctuary.y) < 60,
  'Teleporting arrives at the default sanctuary rather than the matching walking gate.');
assert.deepEqual([progress.coins, progress.xp], economy, 'Teleporting costs no money or experience.');

at('cong-ra-coc');
action('interact', 'cong-ra-coc');
const firstRealm = REALMS[0];
progress.quest = firstRealm.quests.length;
progress.xp = firstRealm.cap;
at(firstRealm.trial.pointId);
action('startTrial', firstRealm.trial.pointId);
assert.equal(view().campaign.trial.status, 'active');
const trialGate = at('cong-ve-lam-vu', -68);
send({ destination: { x: trialGate.x, y: trialGate.y } });
advance(325);
assert.equal(view().map.id, hunt, 'Walking through a gate cannot bypass a private trial.');
action('interact', trialGate.id);
assert.equal(view().map.id, hunt, 'Explicit gate interaction cannot bypass a private trial.');
at(array.id);
action('teleport', town);
assert.equal(view().map.id, hunt, 'The return array cannot bypass the trial either.');

const lateMap = 'an-vu-linh-khe';
const city = 'thanh-vong-tinh';
const visitedField = 'ngoai-hai-thach-than';
const established = { ...newProgress('Đạo hữu xa thành', lateMap), realm: 4, xp: 130, quest: 1, step: 1,
  visited: [lateMap, city, visitedField] };
const away = world.addPlayer(established.name, { progress: established });
world.connect(away);
const distantArray = MAPS[lateMap].points.find(marker => marker.kind === 'teleport');
assert.ok(distantArray);
Object.assign(away, { x: distantArray.x, y: distantArray.y });
const linked = 'tram-tinh-mon';
const known = world.snapshot(away).campaign.regions;
assert.ok(known.find(region => region.id === linked).open, 'An adjacent map can be open before the first visit.');
world.input(away, { seq: 1, action: 'teleport', target: linked });
assert.equal(world.snapshot(away).map.id, lateMap, 'An open map cannot be reached by teleport until visited.');
assert.equal(known.find(region => region.id === linked).visited, false);
assert.equal(known.find(region => region.id === city).visited, true);
world.input(away, { seq: 2, action: 'teleport', target: 'unregistered-region' });
assert.equal(world.snapshot(away).map.id, lateMap, 'Only actual maps are valid destinations.');
world.input(away, { seq: 3, action: 'teleport', target: lateMap });
assert.equal(away.x, distantArray.x, 'Selecting the current map must not reset the character position.');
world.input(away, { seq: 4, action: 'teleport', target: visitedField });
assert.equal(world.snapshot(away).map.id, visitedField, 'Previously visited hunting regions are also destinations.');
world.input(away, { seq: 5, action: 'travel', target: lateMap });
assert.equal(world.snapshot(away).map.id, lateMap);
Object.assign(away, { x: distantArray.x, y: distantArray.y });
world.input(away, { seq: 6, action: 'teleport', target: city });
assert.equal(world.snapshot(away).map.id, city, 'A distant array returns directly to the previously unlocked city.');
assert.equal(world.snapshot(away).skillRestrictions.combat.message, 'Qua cổng đến Trạm Tinh Môn để chiến đấu.');
assert.ok(Math.hypot(away.x - MAPS[city].sanctuary.x, away.y - MAPS[city].sanctuary.y) < MAPS[city].sanctuary.radius);
assert.deepEqual([established.realm, established.xp, established.quest, established.step], [4, 130, 1, 1]);

const unfinished = { ...newProgress('Đang hộ tống', hunt), quest: 1, step: 2, visited: [hunt, town] };
const escort = world.addPlayer(unfinished.name, { progress: unfinished });
world.connect(escort);
Object.assign(escort, { x: array.x, y: array.y });
world.input(escort, { seq: 1, action: 'teleport', target: town });
assert.equal(world.snapshot(escort).map.id, hunt, 'A teleport array cannot complete or bypass the walk home with Thợ Nêm.');
assert.ok(!unfinished.actOne?.escortHome);

console.log('The main quest crosses a safe hub on foot, with no arrival bounce. Return arrays check range, combat and trial state.');
