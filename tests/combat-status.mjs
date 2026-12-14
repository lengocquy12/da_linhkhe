import assert from 'node:assert/strict';
import { newProgress } from '../campaign.mjs';
import { createWorld } from '../world.mjs';

const region = 'tram-tinh-mon';
const normal = 'dinh-nham-thu';
const elite = 'thien-tinh-thach-ve';
const boss = 'vong-tinh-kinh-khoi';

function fixture(species, map = region, profiles = [[1, 'phu_tu'], [1, 'phap_tu']]) {
  const world = createWorld({ random: () => 1, combatRandom: () => .5 });
  let now = Date.now() + 100;
  const players = profiles.map(([realm, path], index) => {
    const progress = { ...newProgress('CA ' + index, map), realm, path, quest: 1 };
    const player = world.addPlayer(progress.name, { progress });
    world.connect(player);
    return player;
  });
  world.step(now, 0);
  const target = world.snapshot(players[0]).monsters.find(monster => monster.kind === species);
  assert.ok(target, 'Missing test creature ' + species);
  const sequences = new Map();
  return {
    players, target,
    send(player, options) {
      const seq = (sequences.get(player) || 0) + 1;
      sequences.set(player, seq);
      world.input(player, { seq, ...options });
    },
    tick(ms) {
      const end = now + ms;
      while (now < end) {
        const elapsed = Math.min(65, end - now);
        now += elapsed;
        world.step(now, elapsed / 1000);
      }
    },
    place(player, dx, dy = 0) { Object.assign(player, { x: target.x + dx, y: target.y + dy }); },
    snapshot(player) { return world.snapshot(player); },
    seen(player) { return world.snapshot(player).monsters.find(monster => monster.id === target.id); },
  };
}

const fire = fixture(normal);
const [talisman, observer] = fire.players;
fire.place(talisman, 125);
fire.place(observer, 135);
fire.send(talisman, { skill: 'strike', target: fire.target.id });
const burning = fire.seen(talisman);
assert.deepEqual(burning.statuses?.map(({ id, stacks }) => [id, stacks]), [['burn', 1]]);
assert.deepEqual(fire.seen(observer).statuses, burning.statuses);
const losses = [];
let hp = burning.hp;
for (let n = 0; n < 3; n++) {
  fire.tick(1000);
  const next = fire.seen(observer).hp;
  assert.ok(next < hp);
  losses.push(hp - next);
  hp = next;
}
assert.ok(!fire.seen(talisman).statuses?.length);
assert.equal(losses.reduce((total, amount) => total + amount, 0) + burning.maxHp - burning.hp,
  34 + talisman.power, 'Burn moves part of damage instead of granting an additional hit');

for (const [kind, result] of [[normal, 'freeze'], [elite, 'slow'], [boss, 'resist']]) {
  const frost = fixture(kind);
  const [watcher, mage] = frost.players;
  frost.place(watcher, 160);
  frost.place(mage, 145);
  frost.send(mage, { skill: 'strike', target: frost.target.id });
  assert.ok(frost.seen(watcher).statuses?.some(status => status.id === 'chill'));
  frost.send(mage, { skill: 'pulse', target: frost.target.id });
  const affected = frost.seen(watcher);
  const frozen = affected?.statuses?.some(status => status.id === 'freeze') ?? false;
  assert.equal(frozen, result === 'freeze', kind);
  if (result === 'slow') assert.ok(affected.slowRemaining > 0);
  if (result === 'resist') assert.ok(frost.snapshot(watcher).effects.some(effect =>
    effect.kind === 'status' && effect.statusId === 'freeze' && effect.stage === 'resist'));
  assert.deepEqual(frost.seen(mage)?.statuses, affected?.statuses);
}

const venom = fixture('kien-tam-duoc-trung', 'thon-pham-dang', [[2, 'ngu_thu'], [2, 'the_tu']]);
const [beast, defender] = venom.players;
beast.progress.martial = { owned: ['doc_linh_an'], learned: ['doc_linh_an'], manual: 'doc_linh_an' };
venom.place(beast, 165);
venom.place(defender, 143);
venom.send(beast, { skill: 'strike', target: venom.target.id });
assert.ok(venom.seen(defender).statuses?.some(status => status.id === 'poison'));
defender.progress.inventory['giai-doc-dan'] = 1;
venom.tick(2000);
const defenderView = () => venom.snapshot(defender).players.find(actor => actor.id === defender.id);
assert.ok(defenderView().statuses?.some(status => status.id === 'poison'), 'A drench from the real creature poisons its target');
venom.send(defender, { action: 'use', target: 'giai-doc-dan' });
assert.ok(!defenderView().statuses?.some(status => status.id === 'poison'));
assert.ok(!defender.progress.inventory['giai-doc-dan']);
console.log('Thiêu Đốt, Trúng Độc và Băng Phong được đồng bộ giữa hai phiên, đối chiếu ba cấp quái.');
