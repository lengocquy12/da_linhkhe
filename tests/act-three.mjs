import assert from 'node:assert/strict';
import { newProgress } from '../campaign.mjs';
import { inEncounterZone } from '../encounters.mjs';
import { createWorld } from '../world.mjs';

const village = 'thon-pham-dang';
const world = createWorld({ random: () => 1 });
let now = Date.now();
const progress = (extra = {}) => ({
  ...newProgress('Người giữ mạch'),
  realm: 2, path: 'kiem_tu', mapId: village, visited: [village], ...extra,
});

function join(character) {
  const player = world.addPlayer(character.name, { progress: character });
  world.connect(player);
  let seq = 0;
  return {
    character,
    player,
    view: () => world.snapshot(player),
    send: options => world.input(player, { seq: ++seq, ...options }),
    reopen() {
      world.disconnect(player);
      world.remove(player);
      return join(JSON.parse(JSON.stringify(character)));
    },
    point(id) {
      const marker = this.view().campaign.markers.find(entry => entry.id === id);
      assert.ok(marker, 'Missing quest point: ' + id);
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
let guide = join(progress({ path: 'phap_tu' }));
const observer = join(progress({ name: 'Người đứng bờ' }));
assert.equal(guide.view().campaign.actThree?.stage, 'measurement', 'The first quest shows three personal measurement points');
for (const id of ['moc-tam-pham-dang', 'gieng-lang', 'nha-benh', 'ben-xom']) guide.click(id);
assert.equal(guide.view().campaign.actThree.samples.every(sample => sample.read), true);
assert.equal(observer.view().campaign.actThree.samples.some(sample => sample.read), false);
assert.equal(main(guide).target, 'coc-do-tay');
guide.click('cua-thu-xa-pham-dang');
assert.equal(guide.view().monsters.some(monster => monster.story === 'pham-dang-discharge'), false,
  'The sluice cannot open before both measurement poles are secured');
guide.click('coc-do-tay');
guide.player.x -= 118;
tick(1600);
assert.equal(main(guide).target, 'coc-do-tay', 'Moving off a pole cancels the unfinished hold');
guide.click('coc-do-tay');
tick(1600);
assert.equal(main(guide).target, 'coc-do-dong');
guide = guide.reopen();
assert.equal(main(guide).target, 'coc-do-dong');
assert.equal(guide.view().campaign.actThree.discharge.nodes[0].lit, true);
guide.click('coc-do-dong');
tick(1600);
guide.click('cua-thu-xa-pham-dang');
const guard = guide.view().monsters.find(monster => monster.story === 'pham-dang-discharge');
assert.ok(guard);
assert.equal(observer.view().monsters.some(monster => monster.story === 'pham-dang-discharge'), false);
guide = guide.reopen();
const restarted = guide.view().monsters.find(monster => monster.story === 'pham-dang-discharge');
assert.notEqual(restarted.id, guard.id, 'Reconnect gets a fresh private opponent without resetting the poles');
assert.equal(restarted.hp, restarted.maxHp);

Object.assign(guide.player, { x: restarted.x + 110, y: restarted.y });
const checks = new Set();
for (let turns = 0; turns < 160; turns++) {
  const enemy = guide.view().monsters.find(monster => monster.id === restarted.id);
  if (!enemy) break;
  if (enemy.intent) {
    checks.add(enemy.intent.name);
    if (enemy.intent.zones.some(zone => inEncounterZone(zone, guide.player))) {
      const safe = Array.from({ length: 16 }, (_, index) => ({
        x: enemy.x + 157 * Math.cos(index * Math.PI / 8),
        y: enemy.y + 157 * Math.sin(index * Math.PI / 8),
      })).find(point => enemy.intent.zones.every(zone => !inEncounterZone(zone, point)));
      if (safe) guide.send({ destination: safe });
    }
  }
  guide.send({ skill: 'strike', target: restarted.id });
  guide.send({ skill: 'pulse', target: restarted.id });
  guide.send({ skill: 'heal' });
  tick(120);
}
assert.ok(checks.has('Tam Lũng · Tràn Luống'), 'The personal opponent projects its authored flood warning');
assert.equal(main(guide).target, 'so-dan-sinh');
assert.equal(observer.view().campaign.actThree.register.entered, false);
assert.equal(guide.character.xp, 0, 'The guardian grants no XP before reporting the quest');
guide.click('so-dan-sinh');
assert.equal(guide.view().campaign.dialogue.speaker, 'Mộc Tầm');
assert.equal(guide.view().campaign.actThree.register.entered, true);
guide.click('ta-vong-pham-dang');
assert.equal(guide.character.xp, 340);
guide.click('ta-vong-pham-dang');
assert.equal(guide.character.xp, 340, 'Repeating the encounter report cannot claim the reward again');

const saved = join(progress({ name: 'Lưu trước Hồi III', step: 5, xp: 124 }));
assert.equal(main(saved).target, 'ta-vong-pham-dang', 'A legacy character who already defeated the guardian may report directly');
saved.click('ta-vong-pham-dang');
assert.equal(saved.view().campaign.xp, 464);
assert.equal(main(saved).id, 'kd_main_02');

const tide = 'vuc-cuu-trieu';
const harbor = 'hai-tram';
const coast = 'ngoai-hai-thach-than';
const tideGuide = join(progress({ name: 'Kim Đan chờ Giám Triều', mapId: tide, quest: 1, step: 5, xp: 340 }));
const tidePeer = join(progress({ name: 'Khách xem trận', mapId: tide, quest: 1, step: 0, xp: 340 }));
const tideBoss = tideGuide.view().monsters.find(monster => monster.story === 'cuu-trieu-proof');
assert.ok(tideBoss);
assert.equal(tidePeer.view().monsters.some(monster => monster.id === tideBoss.id), false);
assert.equal(tidePeer.view().monsters.some(monster => monster.kind === 'giam-trieu' && !monster.story), true);

const harborGuide = join(progress({ name: 'Kim Đan chờ Triều Kình', mapId: harbor, quest: 2, step: 4, xp: 720 }));
const harborBoss = harborGuide.view().monsters.find(monster => monster.story === 'hai-tram-evacuation');
assert.ok(harborBoss);
const ready = join(progress({ name: 'Đợi Kết Anh', mapId: harbor, quest: 3, xp: 1160 }));
const platform = ready.point('dai-ket-anh');
Object.assign(ready.player, platform);
ready.send({ action: 'startTrial', target: 'dai-ket-anh' });
const rhythm = () => ready.view().campaign.trial;
assert.match(rhythm().rhythm, /Giếng/);
assert.equal(rhythm().hazards.length, 1);
for (const [name, count] of [['Hiên', 2], ['Thuyền', 3]]) {
  ready.player.y += 108;
  for (let slice = 0; slice < 40 && !(rhythm()?.rhythm.includes(name) && rhythm().hazards.length); slice++) tick(65);
  assert.ok(rhythm().rhythm.includes(name));
  assert.equal(rhythm().hazards.length, count);
}
ready.player.y += 108;
tick(1300);
assert.equal(ready.view().map.id, coast);
assert.equal(ready.view().campaign.realm, 3);

const manual = (subject, id) => subject.view().campaign.martial.manuals.find(book => book.id === id);
const beast = join(progress({ name: 'Người gọi Điêu', path: 'ngu_thu' }));
beast.click('bia-tim-linh-dieu');
beast.click('long-dieu-bac');
assert.equal(beast.character.side.pd_manual_beast.count, 0);
beast.click('vet-chan-linh-dieu');
beast.click('long-dieu-bac');
beast.click('be-goi-linh-dieu');
tick(2000);
beast.click('be-goi-linh-dieu');
assert.equal(manual(beast, 'tam_tuc_thu_quyen')?.owned, true);
assert.equal(manual(beast.reopen(), 'tam_tuc_thu_quyen')?.eligible, false);

const formation = join(progress({ name: 'Người đặt Kỳ', path: 'tran_tu', mapId: tide }));
formation.click('bia-san-giap');
formation.click('ky-san-giap-tay');
tick(1600);
formation.click('ky-san-giap-dong');
tick(1600);
formation.click('ban-doi-ky');
assert.equal(manual(formation, 'di_ky_tran_do')?.owned, true);
assert.equal(manual(formation, 'di_ky_tran_do')?.eligible, false);

const talisman = join(progress({ name: 'Người khảo Phù', path: 'phu_tu', realm: 3, mapId: harbor }));
talisman.click('ban-phu-luc-hai-tram');
talisman.send({ action: 'travel', target: coast });
assert.equal(talisman.view().map.id, coast);
talisman.click('bia-phu-thach-than');
talisman.click('ban-thu-ngoai-hai');
tick(1900);
assert.equal(manual(talisman, 'thanh_tam_phu_luc')?.owned, true);
assert.equal(manual(talisman, 'thanh_tam_phu_luc')?.eligible, true);
assert.equal(manual(talisman, 'thanh_tam_phu_luc')?.learned, false);
console.log('Hồi III measurements, interrupted holds, solo encounters, legacy saves, three trial rhythms and manual sources passed.');
