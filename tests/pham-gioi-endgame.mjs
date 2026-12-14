import assert from 'node:assert/strict';
import { MAPS, REALMS } from '../campaign-data.mjs';
import { newProgress } from '../campaign.mjs';
import { inEncounterZone } from '../encounters.mjs';
import { createWorld } from '../world.mjs';

const world = createWorld({ random: () => 1 });
const defaults = ['an-vu-linh-khe', 'vo-khich-son', 'hop-luu-son', 'thien-mon-dai', 'loi-te-phong'];
const xp = [1280, 1380, 1480, 1560, 1660];
let now = Date.now();

function advance(ms) {
  const end = now + ms;
  while (now < end) {
    const dt = Math.min(65, end - now);
    now += dt;
    world.step(now, dt / 1000);
  }
}

function progress(name, realm, extra = {}) {
  const mapId = defaults[realm - 4];
  return { ...newProgress(name), realm, mapId, visited: [mapId], path: 'phap_tu', ...extra };
}

function join(state) {
  const player = world.addPlayer(state.name, { progress: state });
  world.connect(player);
  let seq = 0;
  const view = () => world.snapshot(player);
  const send = input => world.input(player, { seq: ++seq, ...input });
  const place = ({ x, y }) => Object.assign(player, { x, y, destination: null });
  const leave = () => world.remove(player);
  return {
    state, view, send, place, leave,
    point(id) {
      const marker = view().campaign.markers.find(point => point.id === id);
      assert.ok(marker, id);
      return marker;
    },
    click(id) { this.place(this.point(id)); send({ action: 'interact', target: id }); },
    reopen() { leave(); return join(JSON.parse(JSON.stringify(state))); },
  };
}

const main = actor => actor.view().campaign.quests.find(quest => !quest.side);
const solo = (actor, id) => actor.view().monsters.find(monster => monster.story === id && !monster.mirage);
const polar = (at, radius, angle) => ({ x: at.x + radius * Math.cos(angle), y: at.y + radius * Math.sin(angle) });

function defeat(actor, story) {
  const phases = new Set();
  for (let i = 0; i < 240; i++) {
    const boss = solo(actor, story);
    if (!boss) return phases;
    const spots = Array.from({ length: 16 }, (_, index) => polar(boss, 87, index * Math.PI / 8));
    const spot = spots.find(point => !boss.intent?.zones.some(zone => inEncounterZone(zone, point)));
    actor.place(spot ?? spots[0]);
    const phase = boss.phase ?? 1;
    if (boss.intent) phases.add(phase);
    if (phases.has(phase)) {
      for (const skill of ['strike', 'pulse', 'basic']) actor.send({ skill, target: boss.id });
    }
    actor.send({ skill: 'heal' });
    advance(135);
  }
  assert.fail('Could not defeat ' + story);
}

let traveler = join(progress('Phong', 4));
const observer = join(progress('Bạn đồng hành', 4));
assert.equal(traveler.view().campaign.endgame?.mapId, defaults[0]);
assert.equal(traveler.view().campaign.endgame?.phase, 'story');
traveler.click('thanh-khe');
assert.equal(main(traveler).target, 'dau-nhip-dong');
traveler.click('dau-nhip-dong');
assert.equal(main(traveler).target, 'moc-dong');
traveler.click('an-suong-doi');
assert.equal(main(traveler).target, 'dau-nhip-dong');
traveler.click('dau-nhip-dong');
traveler = traveler.reopen();
assert.equal(main(traveler).target, 'moc-dong');
traveler.click('moc-dong');
assert.ok(solo(traveler, 'mist-fragment'));
assert.ok(!solo(observer, 'mist-fragment'));
assert.equal(main(observer).target, 'thanh-khe');
defeat(traveler, 'mist-fragment');
assert.equal(traveler.state.xp, 580);
traveler.click('moc-bac');
traveler.place(traveler.view().map.sanctuary);
advance(1750);
assert.equal(main(traveler).target, 'moc-bac', 'An interrupted anchor does not advance the saved cursor');
traveler.click('moc-bac');
advance(1750);
assert.ok(solo(traveler, 'mist-true-current'));
assert.deepEqual([...defeat(traveler, 'mist-true-current')], [1, 2]);
traveler.click('thanh-khe');
assert.equal(traveler.state.xp, 1280);
assert.equal(traveler.view().campaign.endgame?.phase, 'trial');
traveler.leave();
observer.leave();

const gates = join(progress('An', 5, { step: 1 }));
let beat = gates.view().campaign.endgame.cycle;
if (beat.key === 'inner') advance(beat.remainingMs + 2);
gates.click('khe-noi');
assert.equal(gates.view().campaign.holdZone, null);
beat = gates.view().campaign.endgame.cycle;
advance(beat.remainingMs + 2);
gates.click('khe-noi');
assert.ok(gates.view().campaign.holdZone);
advance(1300);
assert.equal(main(gates).target, 'khe-ngoai');
assert.ok(gates.view().campaign.endgame.nodes.find(node => node.id === 'khe-noi').lit);
gates.leave();

const oldLock = join(progress('Trận nhãn đã khóa', 6, { step: 3 }));
assert.deepEqual(oldLock.view().campaign.endgame.nodes.filter(node => node.lit).map(node => node.id), ['nhan-tay', 'nhan-bac']);
assert.equal(main(oldLock).target, 'nhan-dong');
oldLock.leave();

function clearTrial(actor, realmIndex, tested) {
  const realm = REALMS[realmIndex];
  actor.place(actor.point(realm.trial.pointId));
  actor.send({ action: 'startTrial', target: realm.trial.pointId });
  const names = [];
  for (let round = 1; round <= realm.trial.rounds; round++) {
    const trial = actor.view().campaign.trial;
    assert.equal(trial.round, round);
    assert.ok(trial.rhythm && trial.theme && trial.hint);
    names.push(trial.rhythm);
    const safe = trial.hazards.find(zone => zone.illusion && trial.hazards.every(real =>
      real.illusion || Math.hypot(real.x - zone.x, real.y - zone.y) > real.radius));
    const target = safe ?? Array.from({ length: 16 }, (_, index) => polar(actor.view().players.find(p => p.id === actor.view().self),
      155, index * Math.PI / 8)).find(point =>
      point.x > 130 && point.y > 130 && point.x < actor.view().map.width - 130 && point.y < actor.view().map.height - 130 &&
      trial.hazards.every(zone => zone.illusion || Math.hypot(zone.x - point.x, zone.y - point.y) > zone.radius));
    assert.ok(target, tested + ' always has a safe walk-sized step');
    actor.place(target);
    advance(trial.remainingMs + 50);
    if (round < realm.trial.rounds) advance(actor.view().campaign.trial.remainingMs + 50);
  }
  assert.equal(new Set(names).size, realm.trial.rounds);
}

for (let index = 0; index < defaults.length; index++) {
  const realmIndex = index + 4;
  const checkpoint = progress('Qua ải ' + index, realmIndex, { quest: 2, xp: xp[index] });
  let actor = join(checkpoint);
  assert.ok(actor.view().campaign.trial.status === 'ready');
  if (index === 4) {
    const bystander = join(progress('Người dưới đàn', realmIndex));
    const point = actor.point('dai-phi-thang');
    actor.place(point);
    actor.send({ action: 'startTrial', target: point.id });
    for (let strikes = 0; strikes < 2; strikes++) {
      const trial = actor.view().campaign.trial;
      actor.place(trial.hazards[0]);
      advance(trial.remainingMs + 50);
      if (!strikes) advance(actor.view().campaign.trial.remainingMs + 50);
    }
    assert.equal(actor.state.xp, 1660);
    assert.equal(actor.view().campaign.trial.status, 'ready');
    assert.equal(bystander.view().campaign.trial, null);
    assert.ok(!bystander.view().campaign.finished);
    bystander.leave();
  }
  clearTrial(actor, realmIndex, defaults[index]);
  if (index < 4) {
    assert.equal(actor.state.realm, realmIndex + 1);
    assert.equal(actor.state.mapId, defaults[index + 1]);
  } else {
    assert.equal(actor.state.realm, 8);
    assert.ok(actor.state.finished);
    actor = actor.reopen();
    assert.equal(actor.view().campaign.endgame?.phase, 'finished');
    assert.match(actor.view().campaign.epilogue, /Phi Thăng Điện.+Thần Phần Vực/u);
    assert.equal(actor.view().campaign.trial, null);
    assert.equal(actor.view().campaign.regions.length, Object.keys(MAPS).length);
  }
  actor.leave();
}

const seeker = (realm, path) => join(progress('Học dị bản', realm, { quest: 2, xp: xp[realm - 4], path }));
const reward = (actor, id, returnMarker) => {
  actor.click(returnMarker);
  actor.click(returnMarker);
  assert.deepEqual(actor.state.divineVariants, [id]);
  const restored = actor.reopen();
  assert.deepEqual(restored.state.divineVariants, [id]);
  restored.leave();
};

const healer = seeker(5, 'phu_tu');
healer.click('bia-giai-ach');
for (const id of ['bia-dan-doc', 'bia-tach-doc', 'bia-go-doc', 'nguoi-tran-khe']) healer.click(id);
advance(1900);
reward(healer, 'hoi_quang_phu_an', 'bia-giai-ach');

const formation = seeker(6, 'tran_tu');
formation.click('bia-hop-ky');
formation.click('truc-ky-tay');
advance(1400);
formation.click('truc-ky-dong');
advance(1650);
defeat(formation, 'confluence-pivot-practice');
reward(formation, 'luong_nghi_hoan_vi', 'bia-hop-ky');

function counter(actor, story, evade) {
  let boss = solo(actor, story);
  assert.ok(boss);
  actor.place({ x: boss.x + 106, y: boss.y });
  advance(810);
  boss = solo(actor, story);
  assert.ok(boss.intent);
  if (evade) {
    const safe = Array.from({ length: 12 }, (_, i) => polar(boss, 100, i * Math.PI / 6)).find(point =>
      boss.intent.zones.every(zone => !inEncounterZone(zone, point)));
    assert.ok(safe);
    actor.place(safe);
  } else {
    actor.send({ skill: 'heal' });
  }
  advance(boss.intent.remainingMs + 25);
  boss = solo(actor, story);
  assert.ok(boss.exposedFor > 0);
  actor.place({ x: boss.x + 74, y: boss.y });
  actor.send({ skill: 'strike', target: boss.id });
  advance(100);
}

const body = seeker(5, 'the_tu');
body.click('bia-ho-mach-vo-khich');
counter(body, 'rift-ward-practice', false);
assert.equal(body.state.side.vk_variant_hau_tho.step, 2);
defeat(body, 'rift-ward-practice');
reward(body, 'hau_tho_tran_mach', 'bia-ho-mach-vo-khich');

const falcon = seeker(7, 'ngu_thu');
for (const id of ['moc-goi-dieu', 'vet-long-dieu-nam', 'vet-long-dieu-dong']) falcon.click(id);
counter(falcon, 'summit-falcon-practice', true);
assert.equal(falcon.state.side.tm_variant_thien_phong.step, 3);
defeat(falcon, 'summit-falcon-practice');
reward(falcon, 'thien_phong_hoi_dieu', 'moc-goi-dieu');

console.log('Phàm giới cuối: tuyến cá nhân, cửa luân phiên, lưu chốt và Phi Thăng, năm lượt ải, bốn nguồn dị bản solo.');
