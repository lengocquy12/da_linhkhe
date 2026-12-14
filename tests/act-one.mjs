import assert from 'node:assert/strict';
import { MAPS, PATHS, REALMS } from '../campaign-data.mjs';
import { newProgress } from '../campaign.mjs';
import { createWorld } from '../world.mjs';

const valleyTown = 'lam-vu-thon';
const starTown = 'thanh-vong-tinh';
const world = createWorld({ random: () => 1 });
let now = Date.now();

function advance(ms) {
  const until = now + ms;
  while (now < until) {
    const dt = Math.min(40, until - now);
    now += dt;
    world.step(now, dt / 1000);
  }
}

function character(name, profile = {}) {
  const progress = Object.assign(newProgress(name), profile);
  const player = world.addPlayer(name, { progress });
  world.connect(player);
  let seq = 0;
  const view = () => world.snapshot(player);
  const journal = () => view().campaign.quests.find(quest => !quest.side);
  const send = message => world.input(player, { seq: ++seq, ...message });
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
  return { player, progress, view, journal, send, action, at, interact };
}

const a = character('A', { mapId: valleyTown, visited: [valleyTown] });
const b = character('B');
assert.equal(a.journal().summary, undefined, 'An undiscovered first clue does not reveal the outcome');
assert.deepEqual(['strike', 'pulse', 'heal'].map(id => a.view().campaign.skills[id].name),
  ['Lạc Diệp', 'Tụ Khí Chưởng', 'Dưỡng Tức']);
a.interact('moc-tam');
assert.match(a.journal().summary, /áp ống đồng/);
a.interact('cong-ra-coc');
a.interact('bia-da');
assert.equal(a.view().campaign.story.echo.stage, 'measured');
assert.equal(b.view().campaign.story.echo.stage, 'idle');
a.interact('cong-ve-lam-vu');
a.interact('moc-tam');
assert.ok(a.view().campaign.completedQuests[0].summary);
assert.equal(a.view().campaign.completedQuests[0].reward.xp, 100);
a.interact('cong-ra-coc');
a.interact('tho-nem');
assert.deepEqual(a.journal().choices.map(choice => choice.id), ['reed', 'stone']);
a.action('chooseEscortRoute', 'stone');
assert.equal(a.view().campaign.story.escort.route, 'stone');
a.interact('coc-trang');
assert.equal(a.progress.step, 1, 'Cannot skip the stone ambush by touching the shared checkpoint');
a.interact('bo-da-ho-tong');
const ambush = a.view().monsters.find(monster => monster.kind === 'wolf' && monster.story === 'escort');
assert.ok(ambush, 'The stone route uses a real Lang Sương fight');
assert.ok(!b.view().monsters.some(monster => monster.id === ambush.id));
a.at('coc-trang');
a.action('chooseEscortRoute', 'reed');
assert.equal(a.view().campaign.story.escort.route, 'reed');

const mage = character('Chế đan', { mapId: valleyTown, quest: 2, step: 3, coins: 0, xp: 250 });
mage.interact('ban-ren');
assert.equal(mage.progress.coins, 8);
mage.interact('ban-ren');
assert.equal(mage.progress.coins, 8, 'Recovery supplies are only issued once');
mage.progress.inventory['lam-diep-thao'] = 4;
mage.progress.coins = 40;
mage.action('craftQuest', 'ho-mach-dan');
const afterCraft = character('Nối lại sau chế', JSON.parse(JSON.stringify(mage.progress)));
afterCraft.at('ban-ren');
afterCraft.action('craftQuest', 'ho-mach-dan');
assert.equal(afterCraft.progress.inventory['ho-mach-dan'], 1);
assert.equal(afterCraft.progress.coins, 47);
assert.equal(afterCraft.progress.inventory['lam-diep-thao'], 2);
assert.equal(mage.progress.inventory['ho-mach-dan'], 1);
assert.equal(mage.progress.xp, 470);
assert.equal(mage.view().campaign.completedQuests.find(quest => quest.id === 'clv_main_03').reward.items[0].name, 'Hộ Mạch Đan');

const water = character('Nêm', { quest: 4, step: 0, xp: 680, coins: 88 });
water.interact('van-duoi');
assert.equal(water.view().campaign.story.water.phase, 'warning');
water.interact('mieng-muong');
assert.equal(water.progress.step, 1, 'The first wave must elapse before opening the ditch');
const warning = water.view().campaign.story.water;
Object.assign(water.player, { x: warning.x, y: warning.y });
advance(warning.startsAt - now + 40);
assert.equal(water.player.x, warning.safeX);
assert.equal(water.view().campaign.story.water.phase, 'idle', 'A failed wave can be retried from the dry bank');
water.interact('van-duoi');
advance(950);
assert.equal(water.view().campaign.story.water.phase, 'active');
Object.assign(water.player, { x: 1160, y: 706, destination: null });
water.action('interact', 'mieng-muong');
assert.equal(water.progress.step, 1, 'Water must clear before an interaction on the dry bank');
advance(550);
water.interact('mieng-muong');
assert.equal(water.progress.step, 2);
assert.equal(water.view().campaign.story.herbs.restored, 1);
assert.equal(b.view().campaign.story.herbs.restored, 0);
water.interact('van-duoi');
advance(8200);
water.interact('mieng-muong');
assert.equal(water.progress.step, 3, 'Expired wedge does not advance the second beat');
const reopened = character('Nối lại', JSON.parse(JSON.stringify(water.progress)));
assert.equal(reopened.view().campaign.story.herbs.restored, 1);
assert.equal(reopened.journal().target, 'van-duoi');
reopened.interact('van-duoi');
advance(1500);
reopened.interact('mieng-muong');
assert.equal(reopened.view().campaign.story.herbs.restored, 2);
reopened.at('cong-ve-lam-vu');
advance(2400);
reopened.interact('cong-ve-lam-vu');
reopened.interact('ba-lien');
reopened.interact('ba-lien');
assert.equal(reopened.progress.xp, 950);
assert.equal(reopened.progress.inventory['lam-vu-ngo'], 1);
assert.equal(water.progress.xp, 680);

const elite = character('Giữ chốt', { quest: 3, step: 0, xp: 470 });
elite.interact('them-cong');
const personalElite = elite.view().monsters.find(monster => monster.kind === 'ban-can-moc-anh' && monster.story);
assert.ok(personalElite);
assert.ok(!b.view().monsters.some(monster => monster.id === personalElite.id));
b.at('them-cong');
b.send({ skill: 'pulse', target: personalElite.id });
assert.equal(elite.view().monsters.find(monster => monster.id === personalElite.id).hp, personalElite.hp);

const boss = character('Cửa xả', { quest: 5, step: 0, xp: 950 });
boss.interact('cua-xa');
const personalBoss = boss.view().monsters.find(monster => monster.kind === 'ham-toa-suong-lang' && monster.story);
assert.ok(personalBoss);
boss.interact('van-giam-ap');
assert.equal(boss.progress.step, 1, 'Cannot open valve before a missed charge');
boss.at('cua-xa');
advance(780);
const charge = boss.view().monsters.find(enemy => enemy.id === personalBoss.id)?.intent;
assert.match(charge?.name ?? '', /Đột Lưu/);
boss.at('van-giam-ap');
advance(charge.remainingMs + 40);
assert.equal(boss.view().campaign.story.pressure.open, true);
assert.equal(b.view().campaign.story.pressure.open, false);
boss.action('interact', 'van-giam-ap');
assert.equal(boss.view().campaign.story.pressure.released, true);
assert.equal(boss.progress.step, 2);
assert.equal(boss.view().campaign.story.tablet.visible, false);
const shared = createWorld({ random: () => 1 });
const storyPlayer = shared.addPlayer('Truyện', { progress: { ...newProgress('Truyện'), quest: 5, step: 1, xp: 950 } });
const visitor = shared.addPlayer('Đạo hữu');
for (const player of [storyPlayer, visitor]) {
  shared.connect(player);
  Object.assign(player, { x: 1197, y: 700, destination: null });
}
let sharedTime = Date.now();
function advanceShared(ms) {
  const until = sharedTime + ms;
  while (sharedTime < until) {
    const step = Math.min(40, until - sharedTime);
    sharedTime += step;
    shared.step(sharedTime, step / 1000);
  }
}
const lockWolf = player => shared.snapshot(player).monsters.find(monster => monster.kind === personalBoss.kind);
advanceShared(790);
const privateCharge = lockWolf(storyPlayer);
const publicCharge = lockWolf(visitor);
assert.ok(privateCharge?.intent && publicCharge?.intent);
shared.input(storyPlayer, { seq: 1, destination: { x: 1228, y: 775 } });
advanceShared(Math.max(privateCharge.intent.remainingMs, publicCharge.intent.remainingMs) + 20);
const charges = player => shared.snapshot(player).effects.filter(event =>
  event.kind === 'monsterCast' && event.species === personalBoss.kind).map(event => event.actorId);
assert.deepEqual(charges(storyPlayer), [privateCharge.id], 'The visible warning must belong to the private boss');
assert.deepEqual(charges(visitor), [publicCharge.id], 'The public boss warning remains visible to the other player');
assert.equal(REALMS[0].quests.reduce((sum, quest) => sum + quest.reward.xp, 0), 1240);

const star = character('Sân thử', { realm: 1, mapId: starTown, visited: ['coc-lam-vu', 'tram-tinh-mon', starTown] });
const practice = MAPS[starTown].points.find(point => point.id === 'bia-thu-phai');
assert.ok(practice);
star.action('previewPath', 'phap_tu');
assert.ok(!star.view().campaign.pathPreview, 'Preview is restricted to its training area');
Object.assign(star.player, { x: practice.x, y: practice.y });
star.action('interact', 'bia-thu-phai');
assert.match(star.view().campaign.dialogue.text, /Đường tu.*Thử bộ chiêu/);
for (const [id, option] of Object.entries(PATHS)) {
  star.action('previewPath', id);
  const campaign = star.view().campaign;
  assert.equal(campaign.pathPreview.id, id);
  assert.equal(campaign.path, null);
  assert.deepEqual(['strike', 'pulse', 'heal'].map(slot => campaign.skills[slot].name),
    ['strike', 'pulse', 'heal'].map(slot => option.skills[slot].name));
}
star.action('previewPath', 'phap_tu');
const beforePractice = { energy: star.player.energy, hp: star.player.hp, cooldown: { ...star.player.cooldown } };
star.send({ skill: 'strike' });
assert.ok(star.view().effects.some(effect => effect.kind === 'strike' && effect.path === 'phap_tu'));
assert.deepEqual({ energy: star.player.energy, hp: star.player.hp, cooldown: star.player.cooldown }, beforePractice);
star.player.x -= 115;
advance(40);
assert.ok(!star.view().campaign.pathPreview);
assert.equal(star.view().campaign.skills.strike.name, 'Lạc Diệp');
assert.equal(star.progress.path, null);
Object.assign(star.player, { x: practice.x, y: practice.y });
star.action('previewPath', 'kiem_tu');
world.disconnect(star.player);
world.connect(star.player);
assert.equal(star.view().campaign.pathPreview, null);
star.action('choosePath', 'tran_tu');
star.action('previewPath', 'kiem_tu');
assert.equal(star.view().campaign.pathPreview, null);
assert.equal(star.progress.path, 'tran_tu');
Object.assign(star.player, { x: practice.x, y: practice.y });
star.action('interact', 'bia-thu-phai');
assert.equal(star.view().campaign.dialogue.speaker, practice.name);
star.action('travel', 'loi-te-phong');
assert.equal(star.view().campaign.dialogue.speaker, practice.name, 'Rejected travel leaves the dialogue open');
star.action('travel', 'coc-lam-vu');
assert.equal(star.view().map.id, 'coc-lam-vu');
assert.equal(star.view().campaign.dialogue, null, 'Successful travel clears dialogue from the previous map');
console.log('Act I branch choices, personal encounters, craft recovery and two wedge beats verified.');
