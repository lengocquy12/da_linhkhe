import assert from 'node:assert/strict';
import { newProgress } from '../campaign.mjs';
import { createWorld } from '../world.mjs';

const world = createWorld({ random: () => 1 });
const title = 'Hộ Tống Dược Thuyền';

function join(name, profile = {}) {
  const progress = Object.assign(newProgress(name), profile);
  const player = world.addPlayer(name, { progress });
  world.connect(player);
  let seq = 0;
  const campaign = () => world.snapshot(player).campaign;
  const quest = () => campaign().quests.find(entry => entry.title === title);
  const send = message => world.input(player, { ...message, seq: ++seq });
  const act = (action, target) => send({ action, target });
  return { player, campaign, quest, act, send };
}

const fresh = join('Mới vào');
const veteran = join('Đã qua Thử Mạch', { realm: 1, visited: ['coc-lam-vu', 'tram-tinh-mon'] });
const peer = join('Chưa nhận việc', { realm: 2, visited: ['coc-lam-vu', 'tram-tinh-mon'] });
assert.equal(fresh.quest(), undefined, 'Hộ Tống Dược Thuyền opens after Thử Mạch.');
assert.equal(veteran.quest()?.title, title, 'An existing Trúc Cơ profile in Cốc Lam Vụ may start.');

const first = veteran.quest();
const marker = veteran.campaign().markers.find(entry => entry.id === first.target);
assert.ok(marker, 'The first objective has a real, visible marker.');
Object.assign(veteran.player, { x: 130, y: 130 });
veteran.act('interact', first.target);
assert.equal(veteran.quest()?.target, first.target, 'A distant interaction cannot start a private quest.');
Object.assign(veteran.player, { x: marker.x, y: marker.y });
veteran.act('interact', first.target);
assert.equal(veteran.campaign().duocThuyen?.stage, 'route', 'The normal interact action starts this quest at the choice.');
assert.deepEqual(veteran.quest()?.choices.map(choice => choice.id), ['people', 'supplies']);
assert.equal(peer.campaign().duocThuyen?.stage, 'offer', 'The other tab retains its independent progress.');

const saved = JSON.parse(JSON.stringify(veteran.player.progress));
const resumed = join('Tiếp tục', saved);
assert.equal(resumed.quest()?.target, veteran.quest()?.target, 'A reloaded profile retains the checkpoint.');
assert.equal(resumed.campaign().duocThuyen?.stage, veteran.campaign().duocThuyen?.stage);

const fighter = join('Vào trận', { realm: 1, duocThuyen: { stage: 'boss', route: 'people', survey: 3, practice: 0 } });
const boss = fighter.player.storyEncounter;
assert.ok(boss);
assert.equal(fighter.campaign().duocThuyen?.bossStory, boss.story, 'The owner HUD receives the story boss to prioritize.');
assert.equal(peer.campaign().duocThuyen?.bossStory, undefined);
assert.ok(!world.snapshot(peer.player).monsters.some(monster => monster.id === boss.id), 'Only the owner sees the boss.');
fighter.player.dialogue = { speaker: 'Mộc Tầm', text: 'Khi nó đảo chiều, nhìn vệt báo rồi đổi bờ.' };
Object.assign(fighter.player, { x: boss.x - 80, y: boss.y });
const now = Date.now() + 1000;
world.step(now, 0.065);
assert.ok(boss.intent, 'The owner can pull the boss from outside its body.');
assert.equal(fighter.campaign().dialogue, null, 'The combat warning is unobstructed by the entry dialogue.');

Object.assign(boss, { hp: 350, patternIndex: 1, lastPattern: 'Áp Lưu · Dẫn Thủy', intent: null });
Object.assign(fighter.player, { x: 130, y: 130 });
world.step(now + 65, 0.065);
assert.equal(boss.hp, boss.maxHp, 'Retreating resets the fight.');
assert.equal(boss.lastPattern, null, 'A fresh pull must play the first phase again.');

const completed = () => ({ realm: 8, duocThuyen: { stage: 'done', route: 'people', survey: 3, practice: 0 } });
const hunter = join('Đi tuần', completed());
const observer = join('Đứng xem', completed());
const patrolId = 'clv_duoc_thuyen_patrol';
const stationId = 'duoc-thuyen-tram';
const patrol = client => client.campaign().quests.find(entry => entry.id === patrolId);
const station = hunter.campaign().markers.find(point => point.id === stationId);
assert.ok(patrol(hunter), 'The repeatable hunt is offered after the story.');
for (const client of [hunter, observer]) {
  Object.assign(client.player, { x: station.x, y: station.y });
  client.act('interact', stationId);
}
assert.equal(patrol(hunter).progress, 0);

let time = now + 65;
for (let count = 1; count <= 4; count++) {
  const wolf = world.snapshot(hunter.player).monsters.find(monster => monster.kind === 'wolf' && !monster.story);
  assert.ok(wolf, 'The hunt uses a public Lang Sương already in the zone.');
  for (const client of [hunter, observer]) Object.assign(client.player, { x: wolf.x - 15, y: wolf.y + 18 });
  hunter.send({ skill: 'strike', target: wolf.id });
  assert.ok(!world.snapshot(hunter.player).monsters.some(monster => monster.id === wolf.id));
  assert.equal(patrol(observer).progress, 0, 'A nearby non-contributor gets no hunt credit.');
  if (count < 4) assert.equal(patrol(hunter).progress, count);
  time += 3000;
  world.step(time, 0.065);
}

const beforeClaim = hunter.player.progress.coins;
const beforeHerbs = hunter.player.progress.inventory['lam-diep-thao'] || 0;
Object.assign(hunter.player, { x: station.x, y: station.y });
hunter.act('interact', stationId);
assert.equal(hunter.player.progress.coins, beforeClaim + 12);
assert.equal(hunter.player.progress.inventory['lam-diep-thao'], beforeHerbs + 2);
hunter.act('interact', stationId);
assert.equal(hunter.player.progress.coins, beforeClaim + 12, 'Another interaction opens a new patrol and never pays the last patrol again.');
assert.equal(patrol(hunter).progress, 0);
console.log('Hộ Tống Dược Thuyền: unlock, checkpoints, owner-only boss, warning visibility, fight reset and credited public patrol passed.');
