import assert from 'node:assert/strict';
import { newProgress } from '../campaign.mjs';
import { createWorld } from '../world.mjs';

const world = createWorld();
function join(name, x, y, extra = {}) {
  const player = world.addPlayer(name, { progress: { ...newProgress(name), ...extra } });
  world.connect(player);
  Object.assign(player, { x, y });
  return player;
}

const viewer = join('Viewer', 1280, 500);
for (const player of [viewer, ...Array.from({ length: 48 }, (_, i) =>
  join('Neighbor ' + i, 1280 + i % 4, 500 + i % 6))]) {
  player.hp = 95;
  world.input(player, { seq: 1, skill: 'heal' });
}
const remote = join('Far side', 1930, 1270);
remote.hp = 95;
world.input(remote, { seq: 1, skill: 'heal' });
const otherMap = join('Other map', 1281, 500, { mapId: 'tram-tinh-mon' });

const full = world.snapshot(viewer);
const crowded = world.snapshot(viewer, { crowded: true });
assert.equal(full.players.length, 50);
assert.ok(!Object.hasOwn(full, 'playerCount'), 'Default clients keep the original snapshot shape.');
assert.ok(crowded.players.length <= 13);
assert.ok(crowded.players.length > 1);
assert.equal(crowded.playerCount, 50, 'Count includes active peers outside the render list.');
assert.deepEqual(crowded.players.find(player => player.id === viewer.id),
  full.players.find(player => player.id === viewer.id));
assert.ok(!crowded.players.some(player => [remote.id, otherMap.id].includes(player.id)));
for (const monster of crowded.monsters) {
  assert.deepEqual(monster, full.monsters.find(entry => entry.id === monster.id));
}
const hiddenOrdinary = full.monsters.find(monster => monster.rank === 'normal' &&
  Math.hypot(monster.x - viewer.x, monster.y - viewer.y) > 650);
assert.ok(hiddenOrdinary);
assert.ok(!crowded.monsters.some(monster => monster.id === hiddenOrdinary.id), 'Distant normal monsters are omitted in crowded views.');
assert.ok(crowded.monsters.some(monster => monster.rank === 'world-boss'), 'World bosses remain available for hunt guidance.');
assert.deepEqual(crowded.cooldowns, full.cooldowns);
assert.deepEqual(crowded.campaign, full.campaign);
assert.ok(crowded.effects.length < full.effects.length, 'Crowd cosmetics are bounded.');
assert.ok(crowded.effects.some(effect => effect.actorId === viewer.id && effect.kind === 'heal'));
assert.ok(!crowded.effects.some(effect => effect.actorId === remote.id));

const thin = world.snapshot(viewer, { crowded: true, includeCampaign: false });
assert.ok(!Object.hasOwn(thin, 'campaign'));
assert.deepEqual(thin.cooldowns, crowded.cooldowns);
assert.deepEqual(thin.players, crowded.players);

world.disconnect(remote);
assert.equal(world.snapshot(viewer, { crowded: true }).playerCount, 49);
world.connect(remote);
assert.equal(world.snapshot(viewer, { crowded: true }).playerCount, 50);

const fighter = join('Story boss owner', 1470, 1215, {
  realm: 1, duocThuyen: { stage: 'boss', route: 'people', survey: 3, practice: 0 },
});
const privateBoss = world.snapshot(fighter, { crowded: true }).monsters.find(monster => monster.story === 'duoc-thuyen-boss');
assert.ok(privateBoss);
assert.ok(!world.snapshot(viewer, { crowded: true }).monsters.some(monster => monster.id === privateBoss.id));

const firstTick = Date.now() + 1000;
world.step(firstTick, .065);
world.step(firstTick + 1800, .065);
assert.ok(world.snapshot(fighter, { crowded: true }).effects.some(effect =>
  effect.kind === 'monsterCast' && effect.actorId === privateBoss.id));
assert.ok(!world.snapshot(viewer, { crowded: true }).effects.some(effect => effect.actorId === privateBoss.id));

for (let i = 0; i < 360; i++) join('Large crowd ' + i, 940 + i % 3, 468 + i % 4);
Object.assign(viewer, { x: 940, y: 470 });
world.step(firstTick + 3000, 0);
world.step(firstTick + 4400, 0);
const packed = world.snapshot(viewer, { crowded: true, includeCampaign: false });
const packedAgain = world.snapshot(viewer, { crowded: true, includeCampaign: false });
const allMonsters = world.snapshot(viewer).monsters;
const span = monster => Math.hypot(monster.x - viewer.x, monster.y - viewer.y);
const normalInRange = allMonsters.filter(monster => monster.rank === 'normal' && span(monster) <= 640);
const localNormals = packed.monsters.filter(monster => monster.rank === 'normal');
assert.equal(packed.playerCount, 411);
assert.ok(packed.players.length > 1 && packed.players.length <= 7);
assert.ok(normalInRange.length > 12, 'The fixture spawns a large public hunt.');
assert.equal(localNormals.length, 12, 'The large view only carries the nearest regular monsters.');
assert.deepEqual(localNormals.map(span), normalInRange.map(span).sort((a, b) => a - b).slice(0, 12));
assert.ok(packed.monsters.some(monster => monster.rank === 'world-boss'));
assert.ok(packed.monsters.some(monster => monster.rank === 'elite'));
assert.strictEqual(packed.players[0], packedAgain.players[0], 'Reuse same-tick player DTO.');
assert.strictEqual(packed.monsters[0], packedAgain.monsters[0], 'Reuse same-tick public monster DTO.');

world.input(viewer, { seq: 2, direction: { x: 1, y: 0 } });
world.step(firstTick + 4465, .065);
assert.notStrictEqual(world.snapshot(viewer, { crowded: true }).players[0], packed.players[0], 'Rebuild DTOs after movement.');
console.log('Crowded views bound cosmetic peers, preserve personal and boss state, and can omit only the campaign payload.');
