import assert from 'node:assert/strict';
import { MAPS, MONSTERS, PATHS, REALMS, ITEMS, RECIPES } from '../campaign-data.mjs';
import { createWorld } from '../world.mjs';
import { newProgress } from '../campaign.mjs';
import { inEncounterZone } from '../encounters.mjs';

const expected = ['Luyện Khí', 'Trúc Cơ', 'Kim Đan', 'Nguyên Anh', 'Hóa Thần',
  'Luyện Hư', 'Hợp Thể', 'Đại Thừa', 'Độ Kiếp'];
assert.deepEqual(REALMS.map(realm => realm.name), expected);
assert.equal(Object.keys(PATHS).length, 6);
for (const realm of REALMS) {
  assert.ok(realm.quests.reduce((total, q) => total + q.reward.xp, 0) >= realm.cap, realm.name + ' can advance from its story');
  assert.ok(MAPS[realm.trial.mapId].points.some(point => point.id === realm.trial.pointId));
}
for (const [id, recipe] of Object.entries(RECIPES)) {
  assert.ok(ITEMS[id], id);
  assert.ok(Object.keys(recipe.materials).every(key => ITEMS[key]), id + ' references unknown materials');
}
for (const map of Object.values(MAPS)) {
  assert.ok(map.sites.every(site => MONSTERS[site.kind]), map.name + ' references unknown monsters');
}

// The optional P0c mode stops after choosing a path. Normal and GD-01 runs
// keep the entire nine-realm campaign and their original assertions.
const p0c = process.argv.includes('--p0c');
const practice = process.env.LINH_KHE_TEST_PRACTICE || 'nhap-mon';
const useCraft = p0c && process.argv.includes('--use-craft');
const audit = p0c || process.env.LINH_KHE_TEST_AUDIT === '1';
const events = [];
const world = createWorld({
  random: () => 1,
  ...(p0c && { playtest: { practice: true, p0b1: true, p0c: true } }),
  ...(audit && { combatRandom: () => 0.5, onEvent: event => events.push(event) }),
});
let player = world.addPlayer('Hành Giả', { progress: newProgress('Hành Giả', 'lam-vu-thon') });
world.connect(player);
let now = Date.now();
let sequence = 0;
const send = options => world.input(player, { seq: ++sequence, ...options });
const action = (name, target) => send({ action: name, target });
const scene = () => world.snapshot(player);
const self = () => scene().players.find(entry => entry.id === player.id);
const span = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function advance(millis) {
  const end = now + millis;
  while (now < end) {
    const dt = Math.min(65, end - now);
    now += dt;
    world.step(now, dt / 1000);
  }
}

function go(point, range = 32, arrivalMap) {
  if (scene().map.id === arrivalMap || span(self(), point) <= range) return;
  for (let retry = 0; retry < 3; retry++) {
    send({ destination: { x: point.x, y: point.y } });
    for (let attempts = 0; attempts < 100; attempts++) {
      advance(65);
      if (scene().map.id === arrivalMap || (span(self(), point) <= range && !self().reviveIn)) return;
      if (self().reviveIn) { advance(4300); break; }
    }
  }
  throw new Error('Cannot reach ' + point.name + ' in ' + scene().map.name);
}

function stop() {
  const current = self();
  send({ destination: { x: current.x, y: current.y } });
}

function visit(mapId) {
  if (scene().map.id === mapId) return;
  const gate = scene().campaign.markers.find(marker => marker.walkRadius && marker.travelTo === mapId);
  if (gate) {
    go(gate, gate.walkRadius, mapId);
    if (scene().map.id !== mapId) {
      advance(2400);
      if (scene().map.id !== mapId) action('interact', gate.id);
    }
    assert.equal(scene().map.id, mapId, 'Use the gate marked ' + gate.name);
    return;
  }
  advance(2400);
  action('travel', mapId);
  if (scene().map.id !== mapId) {
    go({ ...scene().map.sanctuary, name: 'Vòng nghỉ' }, 58);
    stop();
    advance(2400);
    action('travel', mapId);
  }
  assert.equal(scene().map.id, mapId, 'Travel to the current quest region: ' + JSON.stringify(scene().feed.at(-1)));
}

function near(id, range = 58) {
  const target = scene().campaign.markers.find(marker => marker.id === id);
  assert.ok(target, 'Missing marker ' + id);
  go(target, range);
  stop();
  return target;
}

function kill(kind) {
  const view = scene();
  const enemies = view.monsters.filter(enemy => enemy.kind === kind);
  const found = enemies.find(enemy => enemy.story) ?? enemies[0];
  assert.ok(found, 'No ' + kind + ' in ' + view.map.id);
  const angle = found.x >= view.map.sanctuary.x ? 1 : -1;
  const flank = { x: Math.max(140, Math.min(view.map.width - 140, found.x + angle * 105)), y: found.y, name: found.name };
  go(flank, 38);
  stop();
  let avoidedUntil = 0;
  for (let attempts = 0; attempts < 320; attempts++) {
    const enemy = scene().monsters.find(entry => entry.id === found.id);
    if (!enemy) return;
    const current = self();
    if (enemy.story === 'pressure' && scene().campaign.story.pressure.open) {
      near('van-giam-ap');
      action('interact', 'van-giam-ap');
      continue;
    }
    if (current.reviveIn) {
      advance(4300);
      go(flank, 38);
      stop();
      continue;
    }
    if (current.hp * 2 < current.maxHp) {
      send({ skill: 'heal' });
      const medicine = scene().campaign.inventory.find(item => item.kind === 'consumable');
      if (medicine) action('use', medicine.id);
    }
    const zones = enemy.intent?.zones || [];
    if (zones.length) {
      if (avoidedUntil <= now && zones.some(zone => inEncounterZone(zone, current))) {
        const candidates = [105, 155, 205].flatMap(reach => Array.from({ length: 16 }, (_, index) => {
          const angle = Math.PI * index / 8;
          return { x: current.x + Math.cos(angle) * reach, y: current.y + Math.sin(angle) * reach };
        }));
        const safe = candidates.find(candidate => candidate.x >= 132 && candidate.x <= view.map.width - 132 &&
          candidate.y >= 132 && candidate.y <= view.map.height - 132 && span(candidate, view.map.sanctuary) > view.map.sanctuary.radius &&
          zones.every(zone => !inEncounterZone(zone, candidate)));
        if (safe) {
          send({ destination: safe });
          avoidedUntil = now + enemy.intent.remainingMs;
        }
      }
    } else if (enemy.windup && span(current, enemy) < enemy.radius + 12) {
      const push = current.y < view.map.height / 2 ? 1 : -1;
      send({ destination: { x: current.x, y: current.y + 160 * push } });
    } else if (span(current, enemy) > Math.min(scene().campaign.skills.strike.range - 8, 145)) {
      send({ destination: { x: enemy.x, y: enemy.y } });
    }
    send({ skill: 'pulse', target: enemy.id });
    send({ skill: 'strike', target: enemy.id });
    send({ skill: 'basic', target: enemy.id });
    advance(140);
  }
  throw new Error('Could not defeat ' + found.name + ' at ' + scene().campaign.realmName +
    ' / ' + JSON.stringify({ self: self(), mob: scene().monsters.find(enemy => enemy.id === found.id) }));
}

function dodgeTrial() {
  let lastRound = 0;
  for (let attempts = 0; attempts < 800 && scene().campaign.trial?.status === 'active'; attempts++) {
    const trial = scene().campaign.trial;
    const current = self();
    const real = trial.hazards.filter(hazard => !hazard.illusion);
    if (trial.round !== lastRound && real.some(hazard => span(hazard, current) < hazard.radius + 12)) {
      lastRound = trial.round;
      const candidates = Array.from({ length: 12 }, (_, index) => {
        const angle = Math.PI * index / 6;
        return { x: current.x + Math.cos(angle) * 155, y: current.y + Math.sin(angle) * 155 };
      });
      const safe = candidates.find(candidate => candidate.x >= 135 && candidate.x <= scene().map.width - 135 &&
        candidate.y >= 135 && candidate.y <= scene().map.height - 135 &&
        real.every(hazard => span(hazard, candidate) >= hazard.radius + 15));
      assert.ok(safe, 'A telegraphed trial can be dodged near a map edge');
      send({ destination: safe });
    }
    advance(65);
  }
}

const initial = scene();
assert.equal(initial.map.id, 'lam-vu-thon');
assert.equal(initial.campaign.realmName, expected[0]);
assert.equal(initial.campaign.quests[0].title, 'Ba tiếng từ khe đá');
assert.deepEqual(initial.campaign.regions.filter(region => region.open).map(region => region.id), ['coc-lam-vu', 'lam-vu-thon']);
action('travel', REALMS[8].mapId);
assert.equal(scene().map.id, initial.map.id);
const path = process.env.LINH_KHE_TEST_PATH || 'phap_tu';
const escort = process.env.LINH_KHE_TEST_ESCORT || 'reed';
const firstCraft = process.env.LINH_KHE_TEST_CRAFT || (escort === 'stone' ? 'ho-mach-dan' : 'phan-luu-doan-kiem');
let interaction;
function checkFirstCraft(before) {
  const { inventory, coins } = player.progress;
  const recipe = RECIPES[firstCraft];
  for (const [id, needed] of Object.entries(recipe.materials)) {
    assert.ok(before.inventory[id] >= needed, id + ' available from the solo route');
    assert.equal(inventory[id] ?? 0, before.inventory[id] - needed);
  }
  assert.ok(before.coins >= recipe.coins);
  assert.equal(coins, before.coins - recipe.coins + REALMS[0].quests[2].reward.coins);
  assert.equal(inventory[firstCraft], 1);
  assert.equal(scene().campaign.firstCraft, firstCraft);
  assert.equal(scene().campaign.equipment.weapon, undefined);
  action('choosePractice', practice);
  assert.equal(scene().campaign.practice.selected, practice);
  if (!useCraft) return;
  if (firstCraft === 'phan-luu-doan-kiem') {
    const power = player.power;
    action('equip', firstCraft);
    assert.equal(scene().campaign.equipment.weapon.id, firstCraft);
    assert.equal(player.power - power, 9);
    interaction = { equipped: firstCraft, powerGain: player.power - power };
    return;
  }
  assert.equal(self().hp, self().maxHp);
  action('use', firstCraft);
  assert.equal(inventory[firstCraft], 1);
  assert.equal(events.filter(e => e.type === 'item_used').length, 0);
  visit('coc-lam-vu');
  const wolf = scene().monsters.filter(m => m.kind === 'wolf').sort((a, b) => span(a, player) - span(b, player))[0];
  go(wolf, 40);
  stop();
  for (let i = 0; i < 80 && player.hp === player.maxHp; i++) advance(65);
  const injury = player.maxHp - player.hp;
  assert.ok(injury > 0 && player.hp > 0, 'The wolf injured the player');
  action('use', firstCraft);
  assert.equal(inventory[firstCraft], undefined);
  const healing = Math.min(injury, 56);
  assert.equal(player.hp, player.maxHp - injury + healing);
  assert.deepEqual(events.filter(e => e.type === 'item_used').map(e => e.healing), [healing]);
  interaction = { keptAtFullHp: true, injury, healing };
}
action('choosePath', path);
assert.equal(scene().campaign.path, null, 'The first realm uses the shared novice kit');
const guide = scene().campaign.quests[0];
near(guide.target);
action('interact', guide.target);
const passed = scene().campaign.quests[0].target;
world.input(player, { seq: sequence, action: 'interact', target: passed });
assert.equal(scene().campaign.quests[0].target, passed, 'A replayed command cannot advance the journal');

let forged = false;
let cleared = 0;
let questActions = 0;
for (let realm = 0; realm < REALMS.length; realm++) {
  assert.equal(scene().campaign.realm, realm);
  for (let limit = 0; limit < 90; limit++) {
    const step = scene().campaign.quests.find(entry => !entry.side);
    if (!step) break;
    const same = () => scene().campaign.quests.find(entry => !entry.side);
    visit(step.mapId);
    switch (step.type) {
      case 'travel':
        break;
      case 'interact':
        if (step.id === 'clv_main_02' && step.target === 'tho-nem' && step.choices) {
          near('tho-nem');
          action('chooseEscortRoute', escort);
          if (p0c) assert.equal(scene().campaign.story.escort.route, escort);
        } else if (step.id === 'ttm_main_02' && step.target === 'bia-doi-tuyen') {
          for (const target of ['moc-neo-tuyen', 'moc-noi-tuyen', 'moc-chot-tuyen']) {
            near(target);
            action('interact', target);
          }
        } else if (step.id === 'ttm_main_03' && step.choices?.length) {
          near('ban-phan-dong');
          action('chooseSpillRoute', 'sendBeacon');
        } else if (step.id === 'na_main_02' && step.markerIds?.includes('da-that-ngoai-hai')) {
          for (const target of ['da-that-ngoai-hai', 'bia-that-ngoai-hai']) {
            near(target);
            action('interact', target);
          }
        } else if (step.id === 'clv_main_06' && step.target === 'van-giam-ap') {
          kill('ham-toa-suong-lang');
        } else {
          if (step.escortRecovery) near(step.escortRecovery.id);
          const isWedgeStep = step.id === 'clv_main_05' && ['van-duoi', 'mieng-muong'].includes(step.target);
          near(step.target, isWedgeStep ? 32 : 58);
          if (step.lateBeat) {
            const cycle = scene().campaign.endgame.cycle;
            if (cycle.key !== step.lateBeat) advance(cycle.remainingMs + 24);
          }
          action('interact', step.target);
          if (step.id === 'kd_main_01' && ['coc-do-tay', 'coc-do-dong'].includes(step.target)) advance(1400);
          if (step.id === 'na_main_01' && step.target === 'bai-coc') advance(1650);
          if (step.id === 'na_main_02' && step.target === 'moc-thu-anh') advance(1850);
          if (realm >= 4 && step.holdMs) advance(step.holdMs + 100);
          if (step.id === 'clv_main_02') advance(1200);
          if (step.id === 'clv_main_02' && step.target === 'coc-trang') {
            assert.equal(same()?.target, 'cong-ve-lam-vu', 'The escort continues through the town gate.');
            const progress = JSON.parse(JSON.stringify(player.progress));
            world.disconnect(player);
            world.remove(player);
            player = world.addPlayer('Hành Giả', { progress });
            world.connect(player);
            assert.equal(same()?.escortRecovery?.id, 'coc-trang', 'Reload resumes the escort via Cọc trắng.');
          }
          if (isWedgeStep && step.target === 'van-duoi') advance(1450);
        }
        break;
      case 'kill':
        kill(step.target);
        break;
      case 'craft': {
        const station = scene().campaign.markers.find(marker => marker.kind === 'station');
        near(station.id);
        const recipe = step.id === 'clv_main_03' ? firstCraft : step.target;
        const before = p0c && { coins: player.progress.coins, inventory: { ...player.progress.inventory } };
        action(step.id === 'clv_main_03' ? 'craftQuest' : 'craft', recipe);
        assert.ok(scene().campaign.inventory.some(entry => entry.id === recipe), 'The crafted item is in the bag');
        if (p0c) checkFirstCraft(before);
        forged = true;
        break;
      }
      default: throw new Error('Unknown objective ' + step.type);
    }
    questActions++;
    const next = same();
    assert.notDeepEqual(next, step, 'A story action must advance ' + step.id + ' · ' + step.text + ' · ' + JSON.stringify(scene().feed.at(-1)));
  }
  const trial = scene().campaign.trial;
  assert.equal(trial?.status, 'ready', 'Story rewards alone and required encounters give enough XP in ' + REALMS[realm].name);
  assert.equal(scene().campaign.xp, REALMS[realm].cap);
  if (realm === 0) {
    const campaign = scene().campaign;
    assert.equal(campaign.story.tablet.read, true);
    assert.equal(campaign.story.herbs.restored, 2);
    assert.equal(campaign.completedQuests.filter(quest => !quest.side).reduce((sum, quest) => sum + quest.reward.xp, 0), 1240);
    assert.equal(campaign.inventory.find(item => item.id === 'an-thu-mach')?.count, 1);
    assert.equal(campaign.inventory.find(item => item.id === 'the-dong')?.count, 1);
  }
  visit(trial.mapId);
  near(trial.pointId);
  const beforeTrial = p0c && JSON.parse(JSON.stringify(player.progress));
  action('startTrial', trial.pointId);
  assert.equal(scene().campaign.trial?.status, 'active');
  if (realm <= 3) {
    advance(7500);
    assert.equal(scene().campaign.realm, realm, 'Ignoring telegraphs must not pass a trial');
    assert.equal(scene().campaign.trial?.status, 'ready');
    if (p0c) assert.deepEqual(player.progress, beforeTrial, 'Failure does not charge or award anything');
    near(trial.pointId);
    action('startTrial', trial.pointId);
  }
  dodgeTrial();
  assert.ok(realm === 8 ? scene().campaign.finished : scene().campaign.realm === realm + 1, trial.name + ': ' + JSON.stringify(scene().feed.at(-1)));
  if (realm === 0) {
    assert.equal(scene().map.id, 'thanh-vong-tinh');
    assert.equal(scene().campaign.pathAvailable, true);
    assert.equal(scene().campaign.quests[0].target, 'lam-do');
    assert.equal(scene().campaign.xp, 0);
    const equipped = scene().campaign.equipment.weapon;
    action('choosePath', path);
    assert.equal(scene().campaign.path, path);
    assert.equal(scene().campaign.pathLocked, true);
    assert.ok(scene().campaign.inventory.some(entry => entry.id === PATHS[path].weapon));
    assert.equal(scene().campaign.equipment.weapon.id, equipped?.id ?? PATHS[path].weapon,
      'Choosing a path awards its starter weapon and keeps crafted gear equipped');
    if (p0c) {
      action('choosePath', path);
      assert.equal(scene().campaign.firstCraft, undefined);
      assert.equal(scene().campaign.practice.selected, undefined);
      assert.equal(player.progress.coins, beforeTrial.coins);
      assert.deepEqual(player.progress.inventory, { ...beforeTrial.inventory, [PATHS[path].weapon]: 1 });
      assert.equal(events.filter(e => e.source === 'path' && e.type === 'item_created').length, 1);
      assert.equal(scene().campaign.quests[0].target, 'lam-do');
      if (useCraft && firstCraft === 'phan-luu-doan-kiem') assert.equal(player.progress.equipment.weapon, firstCraft);
    }
  }
  cleared++;
  if (p0c) break;
}
assert.equal(cleared, p0c ? 1 : 9);
if (audit) {
  const attempts = events.filter(e => e.type === 'trial_attempt');
  const results = events.filter(e => e.type === 'trial_result');
  assert.equal(new Set(events.map(e => e.eventId)).size, events.length);
  assert.equal(results.filter(e => e.result === 'won').length, cleared);
  for (const a of attempts) assert.equal(results.filter(e => e.attemptId === a.attemptId).length, 1);
  assert.equal(events.filter(e => e.source === 'craft' && e.templateId === firstCraft).length, 1);
  const excess = REALMS.slice(0, cleared).map(({ cap }, realm) => {
    const grants = events.filter(e => e.type === 'xp_granted' && e.realm === realm);
    assert.equal(grants.reduce((n, e) => n + e.credited, 0), cap);
    return grants.reduce((n, e) => n + e.overflow, 0);
  });
  if (p0c) {
    assert.ok(events.every(e => e.config === 'p0c'));
    assert.equal(attempts.length, 2);
    assert.deepEqual(results.map(e => [e.result, e.hits, e.round]), [['failed', 2, 2], ['won', 0, 3]]);
    assert.ok(!useCraft || interaction);
    console.log(JSON.stringify({ escort, firstCraft, practice, path, trials: results.map(e => e.result), interaction }));
  } else console.log(JSON.stringify({ path, escort, firstCraft, excess, trials: cleared }));
}
assert.ok(forged);
if (!p0c) {
  assert.match(scene().campaign.epilogue, /Phi Thăng Điện/);
  assert.match(scene().campaign.epilogue, /Thần Phần Vực/);
  console.log(PATHS[path].name + ' cleared ' + questActions + ' story steps and all nine personal trials from a new character.');
}
