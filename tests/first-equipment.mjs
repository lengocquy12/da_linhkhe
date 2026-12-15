import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from '../server.mjs';
import { createSaves } from '../saves.mjs';
import { createWorld } from '../world.mjs';
import { firstGearOffer, gearConfirmation, equipmentChanges } from '../public/profile-panels.mjs';
import { joinGame } from './http-player.mjs';
import { firstItemRoute, mainQuest, walkTo } from './first-item-route.mjs';

const sword = 'phan-luu-doan-kiem';
const pill = 'ho-mach-dan';
const coat = 'lam-vu-y';
const costs = {
  [sword]: { coins: 12, materials: { 'thanh-thiet': 2, 'lang-nha': 1 } },
  [pill]: { coins: 8, materials: { 'lam-diep-thao': 2 } },
};
const itemCount = (c, id) => c.inventory.find(item => item.id === id)?.count ?? 0;
const totals = c => [c.attributes.power, c.skills.basic.hitDamage, c.skills.strike.hitDamage];
function savedValues(c) {
  return {
    xp: c.xp, level: c.level, coins: c.coins, equipment: c.equipment,
    inventory: c.inventory.map(({ id, count, equipped, refineLevel }) => ({ id, count, equipped, refineLevel })),
    attributes: c.attributes, hits: totals(c), quests: c.completedQuests.map(q => q.id),
    step: c.quests.filter(q => !q.side).map(q => [q.id, q.stepNumber]),
    receipt: c.linhLo?.receipt, next: c.linhLo?.nextOperation,
  };
}

// Continue with the exact character saved by the loopback server. Reset the
// encounter between measurements, never the player's inventory, XP or gear.
async function fight(directory, saveKey, recipe) {
  const saves = createSaves(directory);
  const progress = saves.open(saveKey);
  const start = progress.coins;
  let world, player, now, elapsed = 0;
  const stamps = {};
  const scene = () => world.snapshot(player);
  const campaign = () => scene().campaign;
  const input = message => world.input(player, { seq: player.lastSequence + 1, ...message });
  const action = (action, target) => input({ action, target });
  function resetEncounter() {
    world = createWorld({ random: () => 1, combatRandom: () => 0.5, onProgress: p => saves.changed(p.saveKey) });
    player = world.addPlayer(progress.name, { progress, saveKey });
    world.connect(player);
    now = Date.now();
    if (scene().map.settlement) action('travel', 'coc-lam-vu');
    assert.equal(scene().map.id, 'coc-lam-vu');
  }
  function advance(ms) {
    while (ms > 0) {
      const dt = Math.min(40, ms);
      ms -= dt;
      now += dt;
      elapsed += dt;
      world.step(now, dt / 1000);
    }
  }
  function standAt(point) {
    Object.assign(player, { x: point.x, y: point.y, destination: null });
  }
  function wolf() {
    const target = scene().monsters.find(m => m.kind === 'wolf' && !m.story && m.x < 500);
    assert.equal(target.hp, target.maxHp);
    standAt(target);
    return target;
  }
  function hit(skill) {
    resetEncounter();
    const target = wolf();
    const expected = campaign().skills[skill].hitDamage;
    assert.ok(target.hp > expected && !target.armored && !target.exposedFor && !target.statuses?.length);
    assert.equal(target.element, 'Thủy');
    input({ skill, target: target.id });
    advance(200);
    const next = scene();
    const event = next.effects.find(e => e.kind === 'damage' && e.actorId === target.id && e.skill === skill);
    assert.ok(event, 'Expected a direct ' + skill + ' on ' + target.id);
    assert.ok(!next.effects.some(e => e.kind === 'miss') && !event.critical && !event.advantage && !event.armored);
    const lost = target.hp - next.monsters.find(m => m.id === target.id).hp;
    assert.equal(lost, event.amount);
    assert.equal(lost, expected);
    stamps.firstHit ??= elapsed - event.age;
    if (next.campaign.equipment.weapon?.id === sword) stamps.firstArmedHit ??= elapsed - event.age;
    return lost;
  }
  function bite() {
    resetEncounter();
    wolf();
    const hp = player.hp;
    advance(800);
    const event = scene().effects.find(e => e.kind === 'hurt' && e.actorId === player.id);
    assert.equal(event.species, 'wolf');
    assert.equal(hp - player.hp, event.amount);
    return event.amount;
  }
  resetEncounter();
  assert.deepEqual(totals(campaign()), [24, 37, 58]);
  assert.equal(campaign().xp, 470);
  if (recipe === sword) {
    // Independent copies from this same save. Each command is followed by 20 x 40 ms.
    stamps.combos = [];
    for (const [species, skills, remaining] of [
      ['wolf', ['basic','strike'], [11,0]],
      ['wolf', ['strike','strike'], [0,0]],
      ['wolf', ['basic','basic','basic'], [0,0]],
      ['spirit', ['basic','strike'], [49,33]],
      ['spirit', ['strike','strike'], [28,10]],
    ]) {
      const result = [];
      for (const equipped of [false,true]) {
        const arena = createWorld({ random: () => 1, combatRandom: () => .5 });
        const hero = arena.addPlayer(progress.name, { progress: JSON.parse(JSON.stringify(progress)) });
        arena.connect(hero);
        const send = cmd => arena.input(hero, { seq: hero.lastSequence + 1, ...cmd });
        if (equipped) send({ action: 'equip', target: sword });
        const view = () => arena.snapshot(hero);
        const foe = view().monsters.find(m => m.kind === species && !m.story);
        assert.equal(foe.hp, species === 'wolf' ? 106 : 144);
        Object.assign(hero, { x: foe.x, y: foe.y });
        let clock = Date.now();
        for (const skill of skills) {
          send({ skill, target: foe.id });
          for (let i=0; i<20; i++) arena.step(clock += 40, .04);
        }
        const after = view().monsters.find(m => m.id === foe.id);
        if (!after) assert.equal(hero.progress.kills, progress.kills + 1);
        result.push(after?.hp ?? 0);
      }
      assert.deepEqual(result, remaining);
      stamps.combos.push({ species, skills, remaining: result });
    }
    // Replay the story encounter from the same save, without advancing the control.
    stamps.valve = [];
    for (const equipped of [false, true]) {
      const arena = createWorld({ random: () => 1, combatRandom: () => 0.5 });
      const hero = arena.addPlayer(progress.name, { progress: JSON.parse(JSON.stringify(progress)) });
      arena.connect(hero);
      const observe = () => arena.snapshot(hero);
      const send = command => arena.input(hero, { seq: hero.lastSequence + 1, ...command });
      if (equipped) send({ action: 'equip', target: sword });
      const gate = observe().campaign.markers.find(m => m.id === 'them-cong');
      Object.assign(hero, { x: gate.x, y: gate.y });
      send({ action: 'interact', target: gate.id });
      const enemy = observe().monsters.find(m => m.story === 'upper-valve');
      assert.equal(enemy.kind, 'ban-can-moc-anh');
      Object.assign(hero, { x: enemy.x, y: enemy.y });
      let time = Date.now();
      const losses = [];
      for (let tick = 0; tick < 160; tick++) {
        const before = observe().monsters.find(m => m.id === enemy.id);
        if (!before) break;
        send({ skill: 'strike', target: enemy.id });
        arena.step(time += 100, 0.1);
        const after = observe().monsters.find(m => m.id === enemy.id);
        if (before.hp !== after?.hp) losses.push(before.hp - (after?.hp ?? 0));
      }
      assert.equal(losses[0], equipped ? 67 : 58);
      assert.equal(losses.reduce((sum, hp) => sum + hp, 0), enemy.hp);
      assert.equal(mainQuest(observe()).target, 'van-tren');
      stamps.valve.push(losses);
    }
    const item = firstGearOffer(campaign());
    assert.equal(item.id, sword);
    assert.equal(equipmentChanges(campaign(), item)[0].delta, 9);
    assert.equal(gearConfirmation(campaign(), campaign(), item, false), undefined);
    const rows = [];
    for (const mode of ['before', 'equip', 'unequip', 'equip']) {
      const before = campaign();
      if (mode !== 'before') {
        const remove = mode === 'unequip';
        action(mode, remove ? 'weapon' : sword);
        const confirmation = gearConfirmation(before, campaign(), item, remove);
        assert.match(confirmation.stats, remove ? /33 → 24 \(-9\)/ : /24 → 33 \(\+9\)/);
        assert.match(confirmation.skills, remove ? /67 → 58/ : /58 → 67/);
        if (!remove) stamps.equipped ??= elapsed;
      }
      const c = campaign();
      assert.equal(c.level, 5);
      assert.equal(c.attributes.base.power, 24);
      assert.equal(c.coins, start);
      assert.equal(itemCount(c, sword), 1);
      const expected = mode === 'equip' ? [33, 44, 67] : [24, 37, 58];
      assert.deepEqual(totals(c), expected);
      const measured = [hit('basic'), hit('strike')];
      assert.deepEqual(measured, expected.slice(1));
      rows.push(measured);
    }
    stamps.hpLoss = rows;
    for (let cycle = 0; cycle < 20; cycle++) {
      action('unequip', 'weapon');
      assert.deepEqual(totals(campaign()), [24, 37, 58]);
      action('equip', sword);
      assert.deepEqual(totals(campaign()), [33, 44, 67]);
    }
    assert.equal(itemCount(campaign(), sword), 1);
    assert.equal(campaign().coins, start);
  } else {
    action('use', pill);
    assert.equal(itemCount(campaign(), pill), 1, 'Full HP must not spend a pill');
    hit('basic');
    advance(9200);
    const hp = player.hp;
    assert.ok(player.maxHp - hp >= 56);
    action('use', pill);
    stamps.used = elapsed;
    assert.equal(player.hp - hp, 56);
    assert.equal(itemCount(campaign(), pill), 0);
    assert.match(scene().feed.at(-1).text, /Hồi 56 sinh lực/);
    action('use', pill);
    assert.equal(player.hp, hp + 56);
    const interact = id => {
      standAt(campaign().markers.find(m => m.id === id));
      action('interact', id);
    };
    interact('them-cong');
    for (let i = 0; i < 90 && mainQuest(scene()).type === 'kill'; i++) {
      const enemy = scene().monsters.find(m => m.story === 'upper-valve');
      standAt(enemy);
      for (const skill of ['pulse', 'strike', 'basic']) input({ skill, target: enemy.id });
      advance(150);
    }
    assert.equal(mainQuest(scene()).target, 'van-tren');
    interact('van-tren');
    stamps.reward = elapsed;
    const before = campaign();
    assert.equal(mainQuest(scene()).id, 'clv_main_05');
    const item = firstGearOffer(before);
    assert.equal(item.id, coat);
    assert.equal(itemCount(before, coat), 1);
    assert.ok(!before.equipment.armor);
    const unarmored = bite();
    action('equip', coat);
    stamps.equipped = elapsed;
    const after = campaign();
    assert.equal(after.attributes.maxHp - before.attributes.maxHp, 12);
    assert.equal(after.attributes.defense - before.attributes.defense, 2);
    assert.deepEqual(totals(after), totals(before));
    assert.equal(firstGearOffer(after), undefined);
    assert.match(gearConfirmation(before, after, item, false).stats, /\+12.*\+2/s);
    stamps.bites = [unarmored, bite()];
    assert.deepEqual(stamps.bites, [10, 8]);
  }
  await saves.flush();
  return { stamps, final: savedValues(campaign()) };
}

async function run(action, target) {
  const saveDirectory = await mkdtemp(join(tmpdir(), 'linh-khe-first-'));
  const streams = new Set();
  let server, saveKey;
  const clock = {};
  const start = Date.now();
  const mark = id => { clock[Object.keys(clock).length + '-' + id] = Date.now() - start; };
  async function stop() {
    for (const stream of streams) stream.destroy();
    if (server?.listening) await new Promise(resolve => server.close(resolve));
  }
  async function startSession() {
    await stop();
    server = createServer({ saveDirectory });
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
    const client = await joinGame('http://127.0.0.1:' + server.address().port, streams,
      saveKey ? { saveKey } : { name: 'Thử lò' });
    saveKey ??= client.saveKey;
    assert.equal(client.saveKey, saveKey);
    await client.until(scene => scene.campaign, 'Join');
    return client;
  }
  try {
    const first = await startSession();
    const { campaign: before } = await firstItemRoute(first, mark);
    const command = { action, target };
    if (action === 'loCraft') command.operationId = before.linhLo.nextOperation + ':first-item-test';
    // Drop the HTTP response only after the real handler has flushed the save.
    server.prependOnceListener('request', (req, res) => {
      assert.equal(req.url, '/api/input');
      const writeHead = res.writeHead.bind(res);
      res.writeHead = code => {
        if (code === 204) res.destroy();
        return writeHead(code);
      };
    });
    await assert.rejects(first.input(command), { code: 'ECONNRESET' });
    mark('craft-response-lost');
    const retry = await startSession();
    const { campaign: crafted } = retry.latest();
    assert.equal(mainQuest(retry.latest()).id, 'clv_main_04');
    assert.equal(crafted.xp, 470);
    assert.equal(crafted.attributes.base.power - before.attributes.base.power, 12);
    assert.equal(crafted.attributes.gear.power, 0);
    const cost = costs[target];
    assert.equal(crafted.coins, before.coins + 15 - cost.coins);
    assert.equal(itemCount(crafted, target), 1);
    assert.deepEqual(crafted.equipment, {});
    for (const id of ['thanh-thiet', 'lang-nha', 'lam-diep-thao']) {
      assert.equal(itemCount(before, id) - itemCount(crafted, id), cost.materials[id] ?? 0);
    }
    assert.equal(crafted.linhLo.receipt?.id, command.operationId);
    if (action === 'loCraft') {
      assert.equal(crafted.linhLo.receipt.ok, true);
      assert.equal(crafted.linhLo.receipt.cost, cost.coins);
      assert.equal(crafted.linhLo.receipt.itemId, target);
    }
    await walkTo(retry, 'ban-ren');
    await retry.input(command);
    const tick = retry.latest().tick;
    const replay = await retry.until(scene => scene.tick > tick, 'Snapshot after retry');
    assert.deepEqual(savedValues(replay.campaign), savedValues(crafted));
    mark('replayed');
    await stop();
    const { stamps, final } = await fight(saveDirectory, saveKey, target);
    const restored = await startSession();
    assert.deepEqual(savedValues(restored.latest().campaign), final);
    assert.equal(final.equipment[target === sword ? 'weapon' : 'armor'].id, target === sword ? sword : coat);
    console.log(action, target, 'HTTP ms', JSON.stringify(clock), 'combat simulation ms / HP', JSON.stringify(stamps));
  } finally {
    await stop();
    await rm(saveDirectory, { recursive: true, force: true });
  }
}

const runs = ['craftQuest', 'loCraft'].flatMap(action => [sword, pill].map(target => run(action, target)));
const results = await Promise.allSettled(runs);
for (const result of results) if (result.status === 'rejected') throw result.reason;
