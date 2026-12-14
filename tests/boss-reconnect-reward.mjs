import assert from 'node:assert/strict';
import { MAPS, MONSTERS, REALMS } from '../campaign-data.mjs';
import { newProgress } from '../campaign.mjs';
import { createWorld } from '../world.mjs';

const bossKind = 'lam-giac-trach-thu';
const bossSpecies = MONSTERS[bossKind];
const trophy = 'luu-bun-ngoa';

function run(mode) {
  const notices = [];
  const world = createWorld({
    random: () => 0.9999,
    combatRandom: () => .5, // The weak attack must land without a critical to stay below the reward threshold.
    onProgress: player => notices.push(player.saveKey),
  });
  let now = Date.now() + 1;
  const advance = ms => world.step(now += ms, 0);
  function add(name, xp, realm) {
    const progress = { ...newProgress(name), xp, realm, path: 'phap_tu' };
    const player = world.addPlayer(name, { progress, saveKey: name });
    world.connect(player);
    return player;
  }
  let a = add('A', 820, 0);
  const b = add('B', 1100, 8);
  const weak = add('Dưới ngưỡng', 0, 0);
  const newcomer = world.addPlayer('Mới', { saveKey: 'Mới' });
  const snap = player => world.snapshot(player);
  const boss = () => snap(b).monsters.find(monster => monster.kind === bossKind);
  const home = boss();
  const place = player => Object.assign(player, { x: home.x + 75, y: home.y });
  const send = (player, input) => world.input(player, { seq: player.lastSequence + 1, ...input });
  const hit = (player, skill = 'strike') => send(player, { skill, target: home.id });
  const bags = player => snap(player).campaign.markers.filter(marker =>
    marker.kind === 'loot' && marker.name.includes('Lưu Bùn Ngoa'));
  const copyPosition = player => Object.assign(player, { x: boss().x + 60, y: boss().y });
  for (const player of [a, b, weak]) place(player);

  hit(weak, 'basic');
  advance(240);
  const minimum = Math.ceil(home.maxHp * 0.04);
  const weakDamage = home.hp - boss().hp;
  assert.ok(weakDamage > 0 && weakDamage < minimum);
  world.disconnect(weak);

  const before = boss().hp;
  hit(a);
  assert.ok(before - boss().hp >= minimum);
  if (mode === 'left-region') {
    advance(2400);
    const visited = 'tram-tinh-mon';
    a.progress.visited.push(visited);
    send(a, { action: 'travel', target: visited });
    assert.equal(a.progress.mapId, visited);
  } else if (mode === 'far') {
    Object.assign(a, { x: home.x + 700, y: home.y });
  }
  if (mode !== 'control') world.disconnect(a);
  if (mode.startsWith('resume-')) {
    if (mode === 'resume-grace-expired') advance(12_000);
    const previousPlayer = a;
    world.remove(previousPlayer);
    a = world.addPlayer('A', { progress: previousPlayer.progress, saveKey: 'A', previousPlayer });
    world.connect(a);
    assert.ok(Math.hypot(a.x - boss().x, a.y - boss().y) > 580, 'resuming still starts at the entrance');
    if (mode === 'resume-dropped-again' || mode === 'resume-grace-expired') {
      world.disconnect(a);
      world.connect(a);
      world.disconnect(a);
    }
    if (mode === 'resume-grace-expired') advance(18_001);
    if (mode === 'resume-moved') {
      const before = Math.hypot(a.x - boss().x, a.y - boss().y);
      send(a, { destination: { x: home.x + 70, y: home.y } });
      world.step(now += 200, .2);
      const after = Math.hypot(a.x - boss().x, a.y - boss().y);
      assert.ok(580 < after && after < before, 'rejoining player has started to return from the entrance');
    }
    if (mode === 'resume-travelled') {
      const visited = 'tram-tinh-mon';
      a.progress.visited.push(visited);
      send(a, { action: 'travel', target: visited });
      assert.equal(a.progress.mapId, visited);
      send(a, { action: 'travel', target: 'coc-lam-vu' });
      assert.equal(a.progress.mapId, 'coc-lam-vu');
    }
    if (mode === 'resume-trial') {
      const { quests, cap, trial } = REALMS[0];
      a.progress.quest = quests.length;
      a.progress.xp = cap;
      const shrine = MAPS[trial.mapId].points.find(point => point.id === trial.pointId);
      Object.assign(a, { x: shrine.x, y: shrine.y });
      send(a, { action: 'startTrial', target: trial.pointId });
      assert.equal(snap(a).campaign.trial.status, 'active');
      send(a, { action: 'leaveTrial' });
      assert.ok(!a.trial);
    }
  }
  if (mode === 'expired') advance(30_001);

  for (let casts = 0; casts < 16 && boss(); casts++) {
    copyPosition(b);
    hit(b);
    if (boss()) advance(850);
  }
  assert.ok(!boss(), 'B should defeat the boss');
  assert.equal(b.progress.kills, 1);
  assert.equal(bags(b).length, 1);
  assert.equal(weak.progress.kills, 0, 'below threshold does not qualify even during reconnect grace');
  assert.equal(bags(weak).length, 0);
  assert.equal(newcomer.progress.kills, 0, 'a profile with no connection or contribution does not qualify');
  assert.equal(bags(newcomer).length, 0);

  if (['left-region', 'expired', 'far', 'resume-grace-expired', 'resume-travelled', 'resume-trial'].includes(mode)) {
    assert.equal(a.progress.kills, 0, mode + ': no kill credit');
    assert.equal(a.progress.xp, mode === 'resume-trial' ? REALMS[0].cap : 820, mode + ': no tu vi');
    assert.equal(bags(a).length, 0, mode + ': no loot');
    return;
  }

  if (mode !== 'control' && !a.active) world.connect(a);
  assert.equal(a.progress.kills, 1, mode + ': receives exactly one kill credit');
  assert.equal(a.progress.xp, 820 + bossSpecies.xp, mode + ': receives tu vi');
  assert.equal(notices.filter(key => key === 'A').length, 1, mode + ': grants committed once');
  assert.equal(bags(a).length, 1, mode + ': owns exactly one trophy bag');
  const [bag] = bags(a);
  assert.notEqual(bag.id, bags(b)[0].id);
  Object.assign(b, { x: bag.x, y: bag.y });
  send(b, { action: 'pickup', target: bag.id });
  assert.equal(bags(a).length, 1, 'companion cannot claim the reconnecting player’s loot');

  const savedProgress = a.progress;
  world.disconnect(a);
  world.remove(a);
  a = world.addPlayer('A', { progress: savedProgress, saveKey: 'A' });
  world.connect(a);
  assert.equal(bags(a)[0].id, bag.id, 'private drop is visible when resuming the saved profile');
  assert.equal(a.progress.kills, 1, 'resuming profile does not repeat kill credit');
  Object.assign(a, { x: bag.x, y: bag.y });
  send(a, { action: 'pickup', target: bag.id });
  send(a, { action: 'pickup', target: bag.id });
  assert.equal(a.progress.inventory[trophy], 1, 'pickup and retry grant a single trophy');
  assert.equal(bags(a).length, 0);
  advance(bossSpecies.respawnMs + 1);
  assert.notEqual(boss()?.id, home.id, 'a fresh encounter uses a new monster ID');
}

for (const mode of [
  'control', 'same-stream', 'resume-before-kill', 'resume-dropped-again', 'expired', 'left-region', 'far',
  'resume-grace-expired', 'resume-travelled', 'resume-moved', 'resume-trial',
]) run(mode);
console.log('Boss reward reconnect eligibility, private pickup and respawn passed.');
