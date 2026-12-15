import assert from 'node:assert/strict';
import { MAPS } from '../campaign-data.mjs';
import { newProgress } from '../campaign.mjs';
import { inEncounterZone } from '../encounters.mjs';
import { createWorld } from '../world.mjs';

const star = 'tram-tinh-mon';
const starTown = 'thanh-vong-tinh';
// Keep combat rolls reproducible independently of loot. Seed 8 causes early Phản Quang.
const options = new URL(import.meta.url).searchParams;
const seed = Number(options.get('seed') ?? process.argv.find(s => s.startsWith('--seed='))?.slice(7) ?? 8);
assert.ok(Number.isSafeInteger(seed) && seed >= 0 && seed <= 0xffffffff);
const control = process.argv.includes('--control');
let state = seed;
const combatRandom = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
const world = createWorld({ random: () => 1, combatRandom });
let now = Date.now();

function advance(ms) {
  const end = now + ms;
  while (now < end) {
    const dt = Math.min(45, end - now);
    now += dt;
    world.step(now, dt / 1000);
  }
}

function character(name, profile = {}) {
  const progress = Object.assign(newProgress(name), {
    realm: 1, mapId: star, path: 'phap_tu', visited: ['coc-lam-vu', star],
  }, profile);
  const player = world.addPlayer(name, { progress });
  world.connect(player);
  let seq = 0;
  const view = () => world.snapshot(player);
  const owned = id => view().campaign.martial.manuals.find(manual => manual.id === id)?.owned;
  const journal = () => view().campaign.quests.find(quest => !quest.side);
  const send = (command) => world.input(player, { seq: ++seq, ...command });
  const action = (action, target) => send({ action, target });
  const at = id => {
    const point = MAPS[progress.mapId].points.find(entry => entry.id === id);
    assert.ok(point, id);
    Object.assign(player, { x: point.x, y: point.y, destination: null });
  };
  const interact = id => {
    at(id);
    action('interact', id);
  };
  const reopen = () => {
    world.disconnect(player);
    world.remove(player);
    return character(name, JSON.parse(JSON.stringify(progress)));
  };
  return { player, progress, view, owned, journal, send, action, at, interact, reopen };
}

const guide = character('Hoa tiêu', { mapId: starTown });
const other = character('Đạo hữu');
assert.equal(guide.journal().target, 'lam-do');
assert.equal(guide.journal().mapId, starTown);
guide.interact('lam-do');
guide.interact('cong-ra-tram');
assert.equal(guide.view().campaign.actTwo?.stage, 'survey', 'Survey markers belong to the hunting map');
guide.interact('bia-dinh-nham');
assert.equal(guide.view().campaign.actTwo.survey.find(bia => bia.id === 'bia-dinh-nham').read, true);
assert.equal(other.view().campaign.actTwo.survey.find(bia => bia.id === 'bia-dinh-nham').read, false);
guide.interact('bia-tan-thach');
guide.interact('bia-doan-kieu');
assert.equal(guide.progress.xp, 400);
guide.interact('thuy-luc-cac');
assert.equal(guide.progress.step, 0, 'The archive remains closed until the missing route is joined');
assert.equal(guide.journal().target, 'bia-doi-tuyen');
guide.interact('moc-chot-tuyen');
assert.equal(guide.view().campaign.actTwo.bridge.nodes.filter(node => node.lit).length, 0);
guide.interact('moc-neo-tuyen');
guide.interact('moc-chot-tuyen');
assert.equal(guide.view().campaign.actTwo.bridge.nodes.filter(node => node.lit).length, 0,
  'The drafter can recover from the wrong marker order');
guide.interact('moc-neo-tuyen');
const resumed = guide.reopen();
assert.equal(resumed.view().campaign.actTwo.bridge.nodes.filter(node => node.lit).length, 1);
resumed.interact('moc-noi-tuyen');
resumed.interact('moc-chot-tuyen');
resumed.interact('thuy-luc-cac');
const guard = resumed.view().monsters.find(monster => monster.story === 'water-ledger');
assert.ok(guard, 'The main route creates a personal archive guard');
assert.ok(!other.view().monsters.some(monster => monster.id === guard.id));
assert.equal(resumed.journal().target, 'thu-luc-thach-khoi');
const archive = () => resumed.view().monsters.find(monster => monster.id === guard.id);
Object.assign(resumed.player, { x: guard.x + 105, y: guard.y });
waitFor(() => {
  const enemy = archive();
  if (!enemy) return true;
  const position = { x: resumed.player.x, y: resumed.player.y };
  if (enemy.intent?.zones.some(zone => inEncounterZone(zone, position))) {
    const exit = Array.from({ length: 12 }, (_, index) => ({
      x: enemy.x + 156 * Math.cos(index * Math.PI / 6),
      y: enemy.y + 156 * Math.sin(index * Math.PI / 6),
    })).find(point => enemy.intent.zones.every(zone => !inEncounterZone(zone, point)));
    if (exit) resumed.send({ destination: exit });
  }
  resumed.send({ skill: 'strike', target: guard.id });
  resumed.send({ skill: 'pulse', target: guard.id });
  resumed.send({ skill: 'heal' });
}, 19_000);
assert.equal(resumed.journal().target, 'lam-do');
assert.equal(resumed.progress.xp, 400, 'A story encounter does not require or grant grind XP');
enterCity(resumed);
resumed.interact('lam-do');
assert.equal(resumed.progress.xp, 920);
assert.equal(resumed.progress.inventory['vong-tinh-binh'], 1);

const returned = character('Hồ sơ cũ đang trả sổ', {
  quest: 1, step: 2, xp: 400, inventory: { 'vong-tinh-sa': 4, 'vong-tinh-y': 1 },
});
enterCity(returned);
returned.interact('lam-do');
assert.equal(returned.progress.xp, 920);
assert.equal(returned.progress.inventory['vong-tinh-binh'], 1);
assert.equal(returned.journal().id, 'ttm_main_03');
assert.equal(returned.view().campaign.trial, null, 'The evacuation response precedes the breakthrough');

function enterCity(character) {
  character.at('cong-ve-vong-tinh');
  advance(2400);
  character.action('interact', 'cong-ve-vong-tinh');
  assert.equal(character.view().map.id, starTown);
}

function evacuation(character, route, target) {
  if (character.view().map.id === starTown) character.interact('cong-ra-tram');
  character.interact('ban-phan-dong');
  character.interact('den-bao-ben');
  assert.equal(character.journal().target, 'ban-phan-dong', 'A branch cannot be advanced before committing to it');
  character.action('chooseSpillRoute', route);
  assert.equal(character.journal().target, 'ban-phan-dong', 'A branch requires the player at the chart');
  character.at('ban-phan-dong');
  character.action('chooseSpillRoute', route);
  assert.equal(character.journal().target, target);
  return character.reopen();
}

const signal = evacuation(returned, 'sendBeacon', 'den-bao-ben');
const oldCompleted = character('Hồ sơ cũ đã trả sổ', {
  quest: 2, xp: 920, inventory: { 'vong-tinh-binh': 1 },
});
const brace = evacuation(oldCompleted, 'bracePier', 'neo-ben-so-tan');
signal.interact('neo-ben-so-tan');
assert.equal(signal.journal().target, 'den-bao-ben');
signal.interact('den-bao-ben');
brace.interact('neo-ben-so-tan');
for (const player of [signal, brace]) {
  assert.equal(player.journal().target, 'sao-bao-hoi');
  player.interact('sao-bao-hoi');
  enterCity(player);
  player.interact('lam-do');
  player.interact('lam-do');
  assert.equal(player.view().campaign.trial?.status, 'ready');
  assert.equal(player.view().campaign.trial?.rounds, 3);
  assert.equal(player.progress.xp, 920);
  assert.equal(player.progress.inventory['vong-tinh-binh'], 1, 'Previously granted equipment is never granted again');
}
signal.interact('cong-ra-tram');
brace.interact('cong-ra-tram');
assert.notEqual(signal.view().campaign.actTwo.evacuation.text, brace.view().campaign.actTwo.evacuation.text);
assert.equal(other.view().campaign.actTwo.evacuation.route, null, 'The choice is private');

const mage = character('Pháp Tu đi diễn tập', { realm: 2, quest: 0 });
mage.interact('ban-ho-dang');
mage.interact('den-tap-ha');
assert.equal(mage.owned('phan_loi_chu_giai'), false, 'Both practice lamps must be recovered');
mage.interact('den-tap-thuong');
advance(1800);
const mageReload = mage.reopen();
mageReload.interact('den-tap-ha');
advance(1800);
assert.equal(mageReload.owned('phan_loi_chu_giai'), true,
  'A solo Pháp Tu receives Phân Lôi Chú Giải after relighting both lamps, even across reconnect');
mageReload.interact('den-tap-ha');
advance(1800);
assert.deepEqual(mageReload.progress.martial.owned, ['phan_loi_chu_giai']);

const investigator = character('Người chép bia');
investigator.interact('bia-doi-chieu-toa-do');
investigator.interact('da-dau-cham');
investigator.interact('da-giao-duong');
assert.equal(investigator.view().campaign.quests.find(quest => quest.id === 'ttm_side_doi_chieu').progress, 0);
for (const id of ['da-dau-cham', 'da-huong-ngam', 'da-giao-duong', 'bia-doi-chieu-toa-do']) {
  investigator.interact(id);
}
assert.ok(investigator.view().campaign.completedQuests.some(quest => quest.id === 'ttm_side_doi_chieu'));
investigator.interact('nguoi-trong-ben');
investigator.interact('kho-day-ben');
investigator.interact('ben-ke-tiep-te');
investigator.at('kho-day-ben');
advance(1800);
assert.equal(investigator.view().campaign.quests.find(quest => quest.id === 'ttm_side_hau_can').target, 'ben-ke-tiep-te');
investigator.interact('ben-ke-tiep-te');
advance(1800);
investigator.interact('nguoi-trong-ben');
assert.ok(investigator.view().campaign.completedQuests.some(quest => quest.id === 'ttm_side_hau_can'));
assert.equal(investigator.progress.xp, 0, 'Optional errands need not be farmed for the realm milestone');

function waitFor(read, limit = 12_000) {
  const expiry = now + limit;
  while (now < expiry) {
    const found = read();
    if (found) return found;
    advance(45);
  }
  throw new Error('The expected combat event did not occur within ' + limit + ' ms.');
}

const body = character('Thể Tu tỷ thí', { realm: 2, path: 'the_tu', xp: 760 });
body.interact('ban-ho-dang');
assert.ok(!body.view().campaign.quests.some(quest => quest.id === 'ttm_manual_mage'));
body.interact('bia-ty-thi-can-nhip');
const dummy = body.view().monsters.find(monster => monster.story === 'guard-practice');
assert.ok(dummy);
assert.ok(!other.view().monsters.some(monster => monster.id === dummy.id));
Object.assign(body.player, { x: dummy.x - 75, y: dummy.y });
const bodyIntent = () => body.view().monsters.find(monster => monster.id === dummy.id)?.intent;
const bodyBeat = () => body.view().campaign.quests.find(quest => quest.id === 'ttm_manual_body');
function takeDummyStrike(guardSkill) {
  const warning = waitFor(bodyIntent);
  if (guardSkill) body.send({ skill: guardSkill });
  advance(warning.remainingMs + 25);
  body.send({ skill: 'strike', target: dummy.id });
}
takeDummyStrike();
assert.equal(bodyBeat().progress, 0, 'A hit after an unguarded warning is not a guard counter');
takeDummyStrike('heal');
assert.equal(bodyBeat().progress, 1, 'Bất Động Kim Thân absorbs a real attack before the first counter');
takeDummyStrike('pulse');
assert.equal(body.owned('phan_chan_quyen_kinh'), true, 'Two shielded counters award Phản Chấn Quyền Kinh');

const sword = character('Kiếm Tu tập Phản Tinh', { realm: 2, path: 'kiem_tu', xp: 1000 });
sword.interact('bia-tap-phan-tinh');
const mirror = () => sword.view().monsters.find(monster => monster.story === 'mirror-practice');
const mirrorId = mirror()?.id;
assert.ok(mirrorId);
assert.ok(!other.view().monsters.some(monster => monster.id === mirrorId));
// At 111 the stationary player can already stand in the gap between the rays.
// Stay inside the warning until the HP floor has been observed, then dodge deliberately.
const offset = control ? 111 : 32;
Object.assign(sword.player, { x: mirror().x + offset, y: mirror().y });
const start = now, hits = new Map();
let firstReflection;
try {
  waitFor(() => {
    const view = sword.view();
    const enemy = view.monsters.find(m => m.id === mirrorId);
    for (const fx of view.effects) {
      if (fx.actorId === mirrorId && fx.kind === 'damage') hits.set(fx.id, fx.amount);
    }
    if (!firstReflection && enemy?.intent?.name === 'Kính Khôi · Lưỡng Tuyến') {
      firstReflection = { ms: now - start, hp: enemy.hp,
        threatened: enemy.intent.zones.some(zone => inEncounterZone(zone, sword.player)) };
    }
    if (enemy?.hp === 1) return enemy;
    sword.send({ skill: 'strike', target: mirrorId });
    sword.send({ skill: 'pulse', target: mirrorId });
    sword.send({ skill: 'heal' });
  }, 15_000);
} catch (error) {
  const enemy = mirror();
  console.error(JSON.stringify({ seed, offset, elapsedMs: now - start, firstReflection,
    hits: hits.size, damage: [...hits.values()], playerHp: sword.player.hp,
    mirrorHp: enemy?.hp ?? null, mirrorPresent: Boolean(enemy), intent: enemy?.intent?.name ?? null,
    quest: sword.progress.side.ttm_manual_sword, owned: sword.owned('thu_phong_kiem_pho') }));
  throw error;
}
assert.equal(sword.owned('thu_phong_kiem_pho'), false, 'Damage cannot finish the practice before the dodge');
const reflection = waitFor(() => {
  const attack = mirror()?.intent;
  return attack?.name === 'Kính Khôi · Lưỡng Tuyến' && attack.remainingMs >= 700 ? attack : null;
});
const center = mirror();
const safe = Array.from({ length: 16 }, (_, index) => ({
  x: center.x + 116 * Math.cos(index * Math.PI / 8),
  y: center.y + 116 * Math.sin(index * Math.PI / 8),
})).find(position => reflection.zones.every(zone => !inEncounterZone(zone, position)));
assert.ok(safe, 'The two rays leave a reachable opening');
Object.assign(sword.player, safe);
advance(reflection.remainingMs + 25);
sword.send({ skill: 'strike', target: mirrorId });
assert.equal(sword.progress.side.ttm_manual_sword.step, 2, 'A dodge followed by a hit during recovery clears the reflection beat');
sword.send({ skill: 'pulse', target: mirrorId });
waitFor(() => {
  if (sword.owned('thu_phong_kiem_pho')) return true;
  sword.send({ skill: 'strike', target: mirrorId });
}, 3000);
assert.deepEqual(sword.progress.martial.owned, ['thu_phong_kiem_pho']);

console.log('Hồi II checkpoints, evacuation branches, side quests, and all three solo manual sources passed.');
