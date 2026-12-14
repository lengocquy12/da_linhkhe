import assert from 'node:assert/strict';
import { MAPS, SIDE_QUESTS } from '../campaign-data.mjs';
import { inEncounterZone } from '../encounters.mjs';
import { createWorld } from '../world.mjs';
import { advanceQuestMechanics, campaignEncounterCounter, campaignInput, campaignView, newProgress } from '../campaign.mjs';

const notes = [];
let commits = 0;
const ctx = { now: 1000, note: text => notes.push(text), commit: () => commits++ };
const player = { progress: newProgress('Tester'), x: 0, y: 0, gathered: {} };
const view = id => campaignView(player, {}, ctx.now).quests.find(quest => quest.id === id);
const moved = new Set(['moc-tam', 'tho-nem-vong-nghi']);
const choose = id => {
  if (moved.has(id)) player.progress.mapId = 'lam-vu-thon';
  else if (player.progress.mapId === 'lam-vu-thon') player.progress.mapId = 'coc-lam-vu';
  const point = MAPS[player.progress.mapId].points.find(marker => marker.id === id);
  assert.ok(point, id);
  Object.assign(player, { x: point.x, y: point.y });
  campaignInput(player, 'interact', id, ctx);
};

const starter = { progress: newProgress('Mộc An'), gathered: {} };
const starterView = () => campaignView(starter, {}, ctx.now);
assert.equal(starterView().quests[0].status, 'available');
assert.equal(starterView().quests[0].stepTotal, 3);
assert.deepEqual(starterView().completedQuests, []);
for (const [index, id] of ['moc-tam', 'bia-da', 'moc-tam'].entries()) {
  starter.progress.mapId = id === 'moc-tam' ? 'lam-vu-thon' : 'coc-lam-vu';
  const point = MAPS[starter.progress.mapId].points.find(marker => marker.id === id);
  Object.assign(starter, { x: point.x, y: point.y });
  campaignInput(starter, 'interact', id, ctx);
  if (index < 2) {
    assert.equal(starterView().quests[0].status, 'active');
    assert.equal(starterView().quests[0].stepNumber, index + 2);
  }
}
assert.deepEqual(starterView().completedQuests.map(quest => quest.id), ['clv_main_01']);
assert.equal(starterView().quests[0].status, 'available');

const seal = 'clv_side_phu_tin';
assert.ok(!view(seal));
choose('phu-bo-lau');
assert.match(player.dialogue?.text || '', /Trấn cốc.*Thợ Nêm/);
assert.equal(player.progress.side[seal], undefined);
choose('den-bo');
assert.match(player.dialogue?.text || '', /Trấn cốc.*Mộc Tầm/);
player.progress.quest = 2;
choose('phu-luu');
assert.match(player.dialogue?.text || '', /Thợ Nêm.*Phù tín bờ lau/);
choose('den-da');
assert.match(player.dialogue?.text || '', /Mộc Tầm.*Đèn dẫn bờ/);
choose('moc-tam');
choose('den-da');
assert.match(player.dialogue?.text || '', /Cọc đèn bờ cạn/);
choose('den-bo');
assert.match(player.dialogue?.text || '', /Vệt sáng/);
assert.equal(view('clv_side_lanterns').target, 'den-da');
player.progress.mapId = 'lam-vu-thon';
assert.equal(view(seal).target, 'tho-nem-vong-nghi');
choose('tho-nem-vong-nghi');
assert.equal(view(seal).count, 3);
choose('phu-bo-lau');
assert.match(player.dialogue?.text || '', /nước đi trước/);
choose('phu-luu');
assert.equal(view(seal).progress, 1);
assert.match(player.dialogue?.text || '', /1\/3/);
choose('phu-dinh');
assert.equal(view(seal).progress, 0);
assert.match(player.dialogue?.text || '', /tản về nước/);
choose('phu-luu');
choose('phu-phong');
choose('phu-dinh');
assert.equal(view(seal).target, 'tho-nem-vong-nghi');
choose('tho-nem-vong-nghi');
assert.equal(player.progress.side[seal].done, true);
assert.ok(campaignView(player, {}, ctx.now).completedQuests.some(quest => quest.id === seal && quest.side));
choose('phu-bo-lau');
assert.match(player.dialogue?.text || '', /đã hoàn thành/);

const medicine = 'pd_side_duoc_an';
player.progress.mapId = 'thon-pham-dang';
assert.ok(!view(medicine), 'A quest should respect the minimum realm');
player.progress.realm = 2;
player.progress.quest = 0;
choose('moc-tam-pham-dang');
choose('ban-duoc-an');
assert.ok(view(medicine).holdRemaining > 0);
assert.equal(campaignView(player, {}, ctx.now).holdZone.radius, 72);
ctx.now += 1500;
player.x += 100;
advanceQuestMechanics(player, ctx);
assert.equal(view(medicine).holdRemaining, undefined, 'Leaving the area interrupts the timed objective');
assert.equal(campaignView(player, {}, ctx.now).holdZone, null);
choose('ban-duoc-an');
ctx.now += 12000;
advanceQuestMechanics(player, ctx);
assert.equal(view(medicine).target, 'moc-tam-pham-dang');
choose('moc-tam-pham-dang');
assert.ok(player.progress.side[medicine].done);
player.progress.mapId = 'vuc-cuu-trieu';
choose('quan-so-cuu-toa');
choose('bia-doan-luu');
const before = commits;
campaignEncounterCounter(player, player.progress.mapId, 'nghich-luu-khoi', ctx, 'Giám Triều · Đoạn Lưu');
assert.equal(commits, before);
campaignEncounterCounter(player, player.progress.mapId, 'giam-trieu', ctx, 'Giám Triều · Khóa Thế');
assert.equal(view('ct_side_doan_luu').target, 'giam-trieu');
campaignEncounterCounter(player, player.progress.mapId, 'giam-trieu', ctx, 'Giám Triều · Đoạn Lưu');
assert.equal(view('ct_side_doan_luu').target, 'quan-so-cuu-toa');

player.progress.mapId = 'hop-luu-son';
player.progress.realm = 6;
player.progress.quest = 1;
player.progress.step = 1;
player.progress.side.hl_side_tam_ky = { step: 2, count: 0, done: false };
choose('dai-dai-thua');
assert.ok(view('hpt_main_02').holdRemaining > 0, 'The shared altar starts the main hold first');
assert.equal(view('hl_side_tam_ky').holdRemaining, undefined);
ctx.now += 1750;
advanceQuestMechanics(player, ctx);
assert.equal(view('hpt_main_02').target, 'giam-tich', 'A hold bonus must not block the shared main objective');
assert.equal(player.progress.side.hl_side_tam_ky.step, 2, 'The shorter main hold does not complete the optional hold');
choose('dai-dai-thua');
assert.ok(view('hl_side_tam_ky').holdRemaining > 0);
ctx.now += 4250;
advanceQuestMechanics(player, ctx);
assert.equal(view('hl_side_tam_ky').target, 'giam-tich');

for (const quest of SIDE_QUESTS) {
  assert.ok(MAPS[quest.startMapId], quest.id);
  for (const step of quest.steps.filter(step => step.type === 'interact')) {
    const markers = MAPS[step.mapId].points.map(point => point.id);
    for (const id of [step.target, ...(step.sequence?.candidates || [])]) assert.ok(markers.includes(id), id);
  }
}
console.log('Ordered clues, hold interruption/retry and verified boss counter objectives passed.');

function smokeCounter(config) {
  const world = createWorld();
  const progress = { ...newProgress('Đạo hữu'), realm: config.realm, mapId: config.mapId, path: 'phap_tu' };
  const player = world.addPlayer(progress.name, { progress });
  world.connect(player);
  let sequence = 0;
  let now = Date.now();

  function advance(ms) {
    const until = now + ms;
    while (now < until) {
      const slice = Math.min(until - now, 40);
      now += slice;
      world.step(now, slice / 1000);
    }
  }

  const snap = () => world.snapshot(player);
  const objective = () => snap().campaign.quests.find(quest => quest.id === config.quest);
  const mob = () => snap().monsters.find(monster => monster.kind === config.boss);
  const input = message => world.input(player, { ...message, seq: ++sequence });
  const read = id => {
    const point = MAPS[config.mapId].points.find(mark => mark.id === id);
    Object.assign(player, { x: point.x, y: point.y, destination: null });
    input({ action: 'interact', target: id });
  };

  for (const id of config.intro) read(id);
  assert.equal(objective().target, config.boss);
  const initial = mob();
  Object.assign(player, { x: initial.x - 82, y: initial.y, destination: null });

  for (const name of config.patterns) {
    for (let i = 0; i < 100 && !mob().intent; i++) advance(40);
    const enemy = mob();
    const intent = enemy?.intent;
    assert.equal(intent?.name, name);
    if (intent.zones.some(zone => inEncounterZone(zone, player))) {
      const map = MAPS[config.mapId];
      const strikeRange = snap().campaign.skills.strike.range;
      const ranges = [65, 100, 130, 165, 205];
      const steps = ranges.flatMap(length => Array.from({ length: 16 }, (_, index) => {
        const angle = index * Math.PI / 8;
        return { x: player.x + Math.cos(angle) * length, y: player.y + Math.sin(angle) * length };
      }));
      const safe = steps.find(point =>
        point.x >= 135 && point.y >= 135 && point.x <= map.width - 135 && point.y <= map.height - 135 &&
        Math.hypot(point.x - enemy.x, point.y - enemy.y) < strikeRange - 5 &&
        Math.hypot(point.x - player.x, point.y - player.y) < (intent.remainingMs - 120) * 0.234 &&
        intent.zones.every(zone => !inEncounterZone(zone, point)));
      assert.ok(safe, 'The signaled attack has a safe position within reach of the class');
      input({ destination: safe });
    }
    advance(intent.remainingMs + 35);
    assert.ok(mob().exposedFor > 300);
    assert.equal(objective().target, config.boss, 'Surviving the warning alone does not count');
    const currentHp = mob().hp;
    input({ skill: 'strike', target: mob().id });
    assert.ok(mob().hp < currentHp, 'The real counterattack did authoritative damage');
    const expected = name === config.patterns.at(-1) ? config.intro[0] : config.boss;
    assert.equal(objective().target, expected, 'Only the named recovery permits quest progress');
  }
  read(config.intro[0]);
  assert.equal(objective(), undefined);
  assert.ok(progress.side[config.quest].done);
}

smokeCounter({
  realm: 2, mapId: 'vuc-cuu-trieu', quest: 'ct_side_doan_luu', boss: 'giam-trieu',
  intro: ['quan-so-cuu-toa', 'bia-doan-luu'], patterns: ['Giám Triều · Khóa Thế', 'Giám Triều · Đoạn Lưu'],
});
smokeCounter({
  realm: 8, mapId: 'loi-te-phong', quest: 'lt_side_loi_vong', boss: 'phong-dinh-loi-ve',
  intro: ['lam-chan'], patterns: ['Phong Đỉnh · Lôi Võng'],
});
console.log('Both named boss counter quests completed against the real world loop.');
