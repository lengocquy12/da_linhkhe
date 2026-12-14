import assert from 'node:assert/strict';
import { MAPS } from '../campaign-data.mjs';
import { newProgress } from '../campaign.mjs';
import { createWorld } from '../world.mjs';

const map = MAPS['thon-pham-dang'];
const species = 'anh-truyen-thua';

function setup(path) {
  let now = Date.now();
  let commits = 0;
  const world = createWorld({ random: () => .99, onProgress: () => commits++ });
  function join(name, kind) {
    const progress = { ...newProgress(name), realm: 3, path: kind, mapId: map.id, visited: [map.id] };
    const player = world.addPlayer(name, { progress });
    world.connect(player);
    return player;
  }
  const player = join('Khảo hạch solo', path);
  const peer = join('Đối chứng', 'kiem_tu');
  const send = (actor, data) => world.input(actor, { seq: actor.lastSequence + 1, ...data });
  const advance = millis => {
    const until = now + millis;
    while (now < until) {
      const step = Math.min(65, until - now);
      now += step;
      world.step(now, step / 1000);
    }
  };
  const view = (who = player) => world.snapshot(who);
  function enter() {
    const stele = view().campaign.markers.find(marker => marker.id === 'bia-truyen-thua');
    assert.ok(stele, 'Bia Truyền Thừa opens in the village');
    assert.equal(view().campaign.transmission.phase, 'available');
    Object.assign(player, { x: stele.x, y: stele.y });
    send(player, { action: 'interact', target: stele.id });
    advance(65);
    const target = view().monsters.find(monster => monster.kind === species);
    assert.ok(target, 'The transmission shadow is spawned for the participating character');
    assert.equal(view(peer).monsters.some(monster => monster.kind === species), false);
    assert.ok(view().campaign.skills.divine);
    assert.equal(view().campaign.skills.slot5, undefined);
    Object.assign(player, { x: target.x + 24, y: target.y + 114 });
    return target;
  }
  return { world, player, peer, send, advance, view, enter, commits: () => commits };
}

const mage = setup('phap_tu');
mage.send(mage.player, { action: 'equipMartial', target: 'strike|phap_tu:lac_tinh_an' });
const focus = mage.enter();
mage.send(mage.player, { skill: 'divine', target: focus.id });
assert.equal(mage.view().effects.some(event => event.skillId === 'loi_vong_truy_tinh'), false);
mage.send(mage.player, { skill: 'pulse', target: focus.id });
mage.send(mage.player, { skill: 'strike', target: focus.id, aim: { x: focus.x + 39, y: focus.y } });
mage.advance(730);
assert.equal(mage.view().campaign.transmission.ready, true);
mage.send(mage.player, { skill: 'divine', target: focus.id });
assert.ok(mage.view().effects.some(event => event.skillId === 'loi_vong_truy_tinh' && event.stage === 'windup'));
assert.equal(mage.view(mage.peer).effects.some(event => event.skillId === 'loi_vong_truy_tinh'), false);
mage.advance(750);
assert.equal(mage.player.progress.transmission, 'phap_tu');
assert.equal(mage.view().campaign.transmission.phase, 'learned');
assert.ok(mage.commits() >= 2, 'Both equip and the inheritance award persist');
const mageSave = JSON.parse(JSON.stringify(mage.player.progress));
mage.world.disconnect(mage.player);
const replay = mage.world.addPlayer(mageSave.name, { progress: mageSave });
mage.world.connect(replay);
assert.equal(mage.view(replay).campaign.transmission.phase, 'learned');
assert.ok(mage.view(replay).campaign.skills.divine);
assert.equal(mage.view(replay).campaign.martial.slots.filter(slot => slot.id === 'slot5').length, 1);
mage.send(replay, { action: 'equipMartial', target: 'slot5|phap_tu:strike' });
assert.equal(mage.view(replay).campaign.skills.divine, undefined);
assert.equal(mage.view(replay).campaign.skills.slot5.id, 'strike');
mage.send(replay, { action: 'equipMartial', target: 'slot5|' });
assert.ok(mage.view(replay).campaign.skills.divine);

const talisman = setup('phu_tu');
const source = talisman.enter();
talisman.advance(2150);
assert.ok(talisman.view().players.find(bearer => bearer.id === talisman.player.id).slowRemaining > 0, 'The practice shadow applies a real dispellable slow');
talisman.send(talisman.player, { skill: 'heal', target: source.id });
assert.equal(talisman.view().campaign.transmission.ready, true);
talisman.send(talisman.player, { skill: 'divine' });
talisman.advance(620);
assert.equal(talisman.player.progress.transmission, 'phu_tu');
assert.equal(talisman.peer.progress.transmission, undefined);
const sword = setup('kiem_tu');
const blade = sword.enter();
sword.send(sword.player, { skill: 'pulse', target: blade.id });
sword.advance(2150);
assert.ok(sword.view().monsters.find(monster => monster.id === blade.id).exposedFor > 0);
sword.send(sword.player, { skill: 'strike', target: blade.id });
assert.equal(sword.view().campaign.transmission.ready, true);
sword.send(sword.player, { skill: 'divine', target: blade.id });
sword.advance(575);
assert.equal(sword.player.progress.transmission, 'kiem_tu');

const guard = setup('the_tu');
guard.send(guard.player, { action: 'equipMartial', target: 'strike|the_tu:hoanh_oan_thuc' });
const fist = guard.enter();
guard.advance(1700);
guard.send(guard.player, { skill: 'strike', target: fist.id });
guard.advance(425);
assert.equal(guard.view().campaign.transmission.ready, true);
guard.send(guard.player, { skill: 'divine', target: fist.id });
guard.advance(525);
assert.equal(guard.player.progress.transmission, 'the_tu');

const flags = setup('tran_tu');
const tripod = flags.enter();
flags.send(flags.player, { skill: 'pulse', target: tripod.id });
assert.equal(flags.view().campaign.transmission.ready, true);
flags.send(flags.player, { skill: 'divine' });
flags.advance(640);
assert.equal(flags.player.progress.transmission, 'tran_tu');

const keeper = setup('ngu_thu');
const hunt = keeper.enter();
keeper.send(keeper.player, { skill: 'strike', target: hunt.id });
keeper.send(keeper.player, { skill: 'pulse', target: hunt.id });
assert.equal(keeper.view().campaign.transmission.ready, true);
keeper.send(keeper.player, { skill: 'divine', target: hunt.id });
keeper.advance(710);
assert.equal(keeper.player.progress.transmission, 'ngu_thu');

console.log('All six solo transmissions earned by real inputs, with isolated peer and saved spell slot.');
