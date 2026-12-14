import assert from 'node:assert/strict';
import { request } from 'node:http';
import { createServer } from '../server.mjs';
import { createGroundLoot, describeDrops } from '../ground-loot.mjs';
import { bossMinimumContribution, crowdBossMaxHealth } from '../crowd-hunting.mjs';
import { MONSTERS } from '../campaign-data.mjs';

const dragon = describeDrops(MONSTERS['bach-cot-huyen-giao']);
const scales = dragon.find(drop => drop.id === 'huyen-giao-lan');
assert.equal(scales.chance, 1);
assert.deepEqual([scales.min, scales.max], [3, 3], 'Guaranteed sources sum exactly.');
assert.deepEqual(scales.rolls.map(roll => roll.count), [1, 2]);

const fake = { rank: 'elite', drops: [
  { itemId: 'lang-nha', count: 2, chance: .2 },
  { itemId: 'lang-nha', count: 3, chance: .5 },
] };
const [fang] = describeDrops(fake);
assert.ok(Math.abs(fang.chance - .6) < .00001);
assert.deepEqual([fang.min, fang.max], [2, 5]);

const collector = { id: 'p-test', x: 400, y: 400, progress: { mapId: 'coc-lam-vu' } };
const generator = createGroundLoot(() => .1);
generator.create(collector, { x: 400, y: 400, mapId: 'coc-lam-vu' }, fake, 0);
const [marker] = generator.viewFor(collector, 0);
const [stack] = generator.take(collector, marker.id, 0).items;
assert.equal(stack.count, fang.max);
const generatorEmpty = createGroundLoot(() => .9);
generatorEmpty.create(collector, { x: 400, y: 400, mapId: 'coc-lam-vu' }, fake, 0);
assert.deepEqual(generatorEmpty.viewFor(collector, 0), []);

const server = createServer();
await new Promise((resolve, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', resolve);
});
try {
  const response = await new Promise((resolve, reject) => {
    const req = request('http://127.0.0.1:' + server.address().port + '/api/bestiary', { agent: false }, resolve);
    req.once('error', reject);
    req.end();
  });
  assert.equal(response.statusCode, 200);
  let json = '';
  response.setEncoding('utf8');
  for await (const chunk of response) json += chunk;
  const book = JSON.parse(json);
  assert.equal(book.regions.length, 11);
  assert.deepEqual(book.monsters.find(monster => monster.id === 'bach-cot-huyen-giao').drops, dragon);
  const wolf = book.monsters.find(monster => monster.id === 'wolf');
  assert.equal(wolf.drops.find(drop => drop.id === 'lang-nha').chance, 1);
  assert.ok(wolf.drops.some(drop => drop.chance > 0 && drop.chance < 1));
  assert.equal(book.rules.expirySeconds, 90);
  assert.equal(book.rules.worldBossContributionPercent, 4);
  for (const boss of book.monsters.filter(monster => ['regional-boss', 'world-boss'].includes(monster.rank))) {
    const percent = boss.rank === 'regional-boss' ? book.rules.regionalBossContributionPercent
      : book.rules.worldBossContributionPercent;
    assert.equal(boss.lootMinimumDamage, bossMinimumContribution(MONSTERS[boss.id].hp, percent), boss.name);
  }
  const lamGiac = book.monsters.find(monster => monster.id === 'lam-giac-trach-thu');
  assert.equal(lamGiac.hp, 540);
  assert.equal(crowdBossMaxHealth(lamGiac.hp, 12), 1080);
  assert.equal(lamGiac.lootMinimumDamage, 22);
  assert.equal(wolf.lootMinimumDamage, undefined);
} finally {
  await new Promise(resolve => server.close(resolve));
}
console.log('Bestiary rates are generated from the same rules that create actual loot.');
