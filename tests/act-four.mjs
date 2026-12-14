import assert from 'node:assert/strict';
import { newProgress } from '../campaign.mjs';
import { inEncounterZone } from '../encounters.mjs';
import { createWorld } from '../world.mjs';

const coast = 'ngoai-hai-thach-than';
const harbor = 'hai-tram';
const mist = 'an-vu-linh-khe';
const world = createWorld({ random: () => 1 });
let now = Date.now();

function progress(name, extra = {}) {
  return { ...newProgress(name), realm: 3, mapId: coast, path: 'phap_tu', visited: [coast], ...extra };
}

function join(character) {
  const player = world.addPlayer(character.name, { progress: character });
  world.connect(player);
  let seq = 0;
  return {
    character, player,
    view: () => world.snapshot(player),
    send: options => world.input(player, { seq: ++seq, ...options }),
    reopen() {
      world.disconnect(player);
      world.remove(player);
      return join(JSON.parse(JSON.stringify(character)));
    },
    point(id) {
      const marker = this.view().campaign.markers.find(entry => entry.id === id);
      assert.ok(marker, 'Missing ' + id);
      return marker;
    },
    click(id) {
      const { x, y } = this.point(id);
      Object.assign(player, { x, y, destination: null });
      this.send({ action: 'interact', target: id });
    },
  };
}

function tick(ms) {
  const end = now + ms;
  while (now < end) {
    const dt = Math.min(end - now, 65);
    now += dt;
    world.step(now, dt / 1000);
  }
}

const main = subject => subject.view().campaign.quests.find(quest => !quest.side);
const localGuard = (subject, story) => subject.view().monsters.find(monster => monster.story === story);

function defeat(subject, story, turns = 210) {
  const guard = localGuard(subject, story);
  assert.ok(guard, 'Missing ' + story);
  const patterns = new Set();
  for (let turn = 0; turn < turns; turn++) {
    const view = subject.view();
    const enemy = view.monsters.find(monster => monster.id === guard.id);
    if (!enemy) return patterns;
    if (subject.player.deadUntil) {
      tick(4300);
      continue;
    }
    if (enemy.intent) patterns.add(enemy.intent.name);
    const candidates = Array.from({ length: 16 }, (_, index) => ({
      x: enemy.x + 104 * Math.cos(index * Math.PI / 8),
      y: enemy.y + 104 * Math.sin(index * Math.PI / 8),
    }));
    const spot = candidates.find(point =>
      Math.hypot(point.x - view.map.sanctuary.x, point.y - view.map.sanctuary.y) > view.map.sanctuary.radius &&
      enemy.intent?.zones.every(zone => !inEncounterZone(zone, point)));
    Object.assign(subject.player, spot || { x: enemy.x + 105, y: enemy.y });
    const waitingForPattern = story === 'coast-true-guard' && !patterns.has(
      enemy.phase === 1 ? 'Hải Vệ · Vành San Hô' : 'Hải Vệ · Phản Ảnh',
    );
    if (!waitingForPattern) {
      subject.send({ skill: 'strike', target: guard.id });
      subject.send({ skill: 'pulse', target: guard.id });
      subject.send({ skill: 'basic', target: guard.id });
    }
    subject.send({ skill: 'heal' });
    tick(135);
  }
  assert.fail('Private guard was not defeated: ' + story);
}

let pilgrim = join(progress('Đạo hữu ngoài rạn'));
const peer = join(progress('Người ở bờ bên'));
assert.equal(pilgrim.view().campaign.actFour?.stage, 'anchor');
assert.equal(pilgrim.view().campaign.actFour.anchor.lit, false);
pilgrim.click('do-phu');
pilgrim.click('bai-coc');
pilgrim.player.x += 125;
tick(1850);
assert.equal(main(pilgrim).target, 'bai-coc');
assert.equal(localGuard(pilgrim, 'coast-anchor-guard'), undefined);
pilgrim.click('bai-coc');
tick(1850);
assert.equal(pilgrim.view().campaign.actFour.anchor.lit, true);
assert.equal(peer.view().campaign.actFour.anchor.lit, false);
const first = localGuard(pilgrim, 'coast-anchor-guard');
assert.ok(first);
assert.ok(!peer.view().monsters.some(entry => entry.id === first.id));
pilgrim = pilgrim.reopen();
assert.equal(pilgrim.view().campaign.actFour.anchor.lit, true);
assert.notEqual(localGuard(pilgrim, 'coast-anchor-guard').id, first.id);
defeat(pilgrim, 'coast-anchor-guard');
assert.equal(pilgrim.character.xp, 520);

pilgrim.click('moc-thu-anh');
tick(1950);
assert.equal(pilgrim.view().campaign.actFour.stage, 'echoes');
pilgrim.click('da-anh-ngoai-hai');
assert.equal(pilgrim.view().campaign.actFour.signals.count, 0);
assert.match(pilgrim.view().feed.at(-1).text, /ảnh|Ảnh/);
pilgrim.click('da-that-ngoai-hai');
pilgrim = pilgrim.reopen();
assert.equal(pilgrim.view().campaign.actFour.signals.count, 1);
assert.equal(peer.view().campaign.actFour.signals.count, 0);
pilgrim.click('bia-that-ngoai-hai');
const boss = localGuard(pilgrim, 'coast-true-guard');
assert.ok(boss);
assert.equal(boss.phaseName, 'Giữ Rạn');
assert.equal(peer.view().monsters.some(entry => entry.id === boss.id), false);
assert.ok(peer.view().monsters.some(entry => entry.kind === 'thach-than-hai-ve' && !entry.story));
const patterns = defeat(pilgrim, 'coast-true-guard');
assert.ok(patterns.has('Hải Vệ · Vành San Hô'));
assert.ok(patterns.has('Hải Vệ · Phản Ảnh'));
assert.equal(pilgrim.character.xp, 520, 'No alternate grind reward is required');
pilgrim.click('do-phu');
assert.equal(pilgrim.character.xp, 1210);
assert.equal(pilgrim.view().campaign.trial.status, 'ready');
pilgrim.click('do-phu');
assert.equal(pilgrim.character.xp, 1210);

const legacyGuard = join(progress('Lưu cũ trước Hải Vệ', { quest: 1, step: 1, xp: 520 }));
assert.equal(main(legacyGuard).target, 'thach-than-hai-ve');
assert.ok(localGuard(legacyGuard, 'coast-true-guard'));
const legacyReport = join(progress('Lưu cũ đã hạ Hải Vệ', { quest: 1, step: 2, xp: 520 }));
assert.equal(main(legacyReport).target, 'do-phu');
assert.equal(localGuard(legacyReport, 'coast-true-guard'), undefined);

const platform = pilgrim.point('dai-than-thuc');
Object.assign(pilgrim.player, { x: platform.x, y: platform.y });
pilgrim.send({ action: 'startTrial', target: platform.id });
assert.match(pilgrim.view().campaign.trial.rhythm, /Giữ Neo/);
assert.equal(peer.view().campaign.trial, null);
for (const next of ['Ảnh Trễ', 'Soi Thần Thức', null]) {
  const current = pilgrim.view().campaign.trial;
  const trueHazards = current.hazards.filter(hazard => !hazard.illusion);
  assert.ok(current.hazards.some(hazard => hazard.illusion));
  const fake = current.hazards.find(hazard => hazard.illusion && trueHazards.every(real =>
    Math.hypot(hazard.x - real.x, hazard.y - real.y) > real.radius));
  assert.ok(fake, 'A fake ring must leave a readable safe center');
  Object.assign(pilgrim.player, { x: fake.x, y: fake.y });
  tick(current.remainingMs + 655);
  if (next) assert.match(pilgrim.view().campaign.trial.rhythm, new RegExp(next));
}
assert.equal(pilgrim.view().campaign.realm, 4);
assert.equal(pilgrim.view().map.id, mist);

const mage = join(progress('Giữ hai lối cảng', { mapId: harbor, visited: [harbor, coast] }));
const lanternQuest = mage.view().campaign.quests.find(quest => quest.id === 'ht_variant_lac_loi');
assert.deepEqual(lanternQuest.reward.items, [{ name: 'Lạc Lôi Phân Giới', count: 1 }]);
mage.click('ban-ho-dang-hai-tram');
mage.click('den-ho-dang-dong');
tick(1850);
assert.equal(mage.character.side.ht_variant_lac_loi.step, 1, 'East cannot be held first');
mage.click('den-ho-dang-tay');
tick(1850);
mage.click('den-ho-dang-dong');
tick(2200);
mage.click('ban-ho-dang-hai-tram');
assert.equal(mage.character.side.ht_variant_lac_loi.done, true);
assert.deepEqual(mage.character.divineVariants, ['lac_loi_phan_gioi']);
assert.equal(mage.reopen().character.side.ht_variant_lac_loi.done, true);

const swordsman = join(progress('Đọc thân thật', { realm: 4, path: 'kiem_tu', mapId: mist, visited: [mist] }));
const witness = join(progress('Người ở đài bên', { realm: 4, path: 'kiem_tu', mapId: mist, visited: [mist] }));
swordsman.click('huyen-anh-dai');
const reflectionGuard = localGuard(swordsman, 'mist-echo-practice');
assert.ok(reflectionGuard);
assert.equal(witness.view().monsters.some(entry => entry.id === reflectionGuard.id), false);
assert.ok(witness.view().monsters.some(entry => entry.kind === 'an-vu-song-dien' && !entry.story));
Object.assign(swordsman.player, { x: reflectionGuard.x - 120, y: reflectionGuard.y });
for (let turn = 0; turn < 15 && !localGuard(swordsman, 'mist-echo-practice').intent; turn++) tick(75);
const incoming = localGuard(swordsman, 'mist-echo-practice').intent;
assert.equal(incoming.name, 'Song Diện · Lưỡng Ảnh');
assert.ok(incoming.zones.some(zone => inEncounterZone(zone, swordsman.player)));
assert.ok(swordsman.view().monsters.some(enemy => enemy.mirage));
assert.equal(witness.view().monsters.some(enemy => enemy.mirage), false);
const safe = { x: reflectionGuard.x - 120, y: reflectionGuard.y + 100 };
assert.ok(incoming.zones.every(zone => !inEncounterZone(zone, safe)));
swordsman.send({ destination: safe });
tick(incoming.remainingMs + 70);
swordsman.send({ skill: 'strike', target: reflectionGuard.id });
assert.equal(swordsman.character.side.av_variant_phan_anh.step, 2, 'Dodge and counter the real body before killing it');
defeat(swordsman, 'mist-echo-practice', 300);
swordsman.click('huyen-anh-dai');
assert.equal(swordsman.character.side.av_variant_phan_anh.done, true);
assert.deepEqual(swordsman.character.divineVariants, ['phan_anh_kiem']);
swordsman.click('huyen-anh-dai');
assert.deepEqual(swordsman.character.divineVariants, ['phan_anh_kiem']);
console.log('Hồi IV fixed-XP story, persistent anchor, delayed signs, personal bosses, true/fake trial and both solo variant sources passed.');
