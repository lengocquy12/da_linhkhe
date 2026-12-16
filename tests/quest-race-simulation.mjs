// Replay Linh_Khe_Review_6a31d0c against the server. No HTTP server or game saves.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createWorld } from '../world.mjs';
import { newProgress } from '../campaign.mjs';
import { REALMS } from '../campaign-data.mjs';

const mapId = 'coc-lam-vu', weapon = 'phan-luu-doan-kiem', tick = 65;
const layouts = { tight: [0, 35, -35, 70, -70], spread: [0, 45, -45, 90, -90] };
const xpAt = q => REALMS[0].quests.slice(0, q).reduce((n, item) => n + item.reward.xp, 0);
const folder = '.linh-khe/quest-race';
mkdirSync(folder, {recursive: true});
assert.equal(xpAt(3), 470);

function run(stage, practice, layout, order, seed) {
  const natural = layout === 'natural';
  const accounts = new Map();
  let random = seed;
  const world = createWorld({
    playtest: {practice: true, p0b1: true},
    ...(natural ? {} : {simulation: {sites: region => region.id === mapId
      ? layouts[layout].map(dy => ({kind:'wolf', x:824, y:395 + dy})) : []}}),
    random: () => .99,
    combatRandom: () => (random = (Math.imul(random, 1664525) + 1013904223) >>> 0) / 2**32,
    onEvent(e) {
      if (e.type === 'connected') accounts.set(e.profileId, {xp: 0, hits: 0});
      if (e.type === 'xp_granted') accounts.get(e.profileId).xp += e.credited;
      if (e.type === 'impact') accounts.get(e.profileId).hits++;
    },
  });
  let now = Date.now() + 1;
  world.step(now, 0);
  const input = (p, cmd) => world.input(p, {seq:p.lastSequence + 1, ...cmd});
  const party = [stage, 3].map((quest, i) => {
    const progress = {...newProgress(i ? 'B' : 'A', mapId), quest, xp:xpAt(quest)};
    if (!i) {
      progress.inventory[weapon] = 1;
      progress.equipment.weapon = weapon;
    }
    const p = world.addPlayer(progress.name, {progress});
    world.connect(p);
    input(p, {action:'choosePractice', target:i ? 'nhap-mon' : practice});
    return Object.assign(p, {x:776, y:395});
  });
  const view = () => world.snapshot(party[0], {includeCampaign:false}).monsters;
  const distance = m => Math.hypot(m.x - 776, m.y - 395);
  const wolves = view().filter(m => m.kind === 'wolf' && !m.story).sort((a,b) => distance(a) - distance(b));
  assert.equal(wolves.length, natural ? 6 : 5);
  const [first, second] = wolves;
  if (natural) assert.deepEqual([first.x, first.y, second.x, second.y], [824,395,872,495]);
  let ms = 0;
  for (; ms < (natural ? 2600 : 35000); ms += tick) {
    for (const i of order === 'BA' ? [1,0] : [0,1]) {
      if (i && (natural || order === 'late') && ms < 260) continue;
      const p = party[i], current = view();
      // A only pursues the first. A missing ID is not an instruction to cast at the nearest.
      const foe = natural ? current.find(m => m.id === first.id) ??
        (i && order === 'switch' ? current.find(m => m.id === second.id) : undefined) : current[0];
      if (!foe) continue;
      if (Math.hypot(p.x-foe.x, p.y-foe.y) > 106) input(p, {destination:{x:foe.x, y:foe.y}});
      for (const skill of ['pulse','strike','basic']) {
        if (p.cooldown[skill] > now) continue;
        input(p, {skill, target:foe.id});
        if (!view().some(m => m.id === foe.id)) break;
      }
    }
    world.step(now += tick, tick / 1000);
    assert.ok(!party.some(p => p.deadUntil));
    if (!natural && !view().length) break;
  }
  assert.ok(natural ? !view().some(m => m.id === first.id) : view().length === 0);
  const stats = [...accounts.values()];
  assert.equal(stats.length, 2);
  for (const [i, p] of party.entries()) {
    const q = i ? 3 : stage;
    assert.equal(stats[i].xp, p.progress.xp - xpAt(q));
    assert.deepEqual([p.progress.quest, p.progress.step, p.progress.count ?? 0], [q,0,0]);
  }
  return {seed, a:stats[0].xp, b:stats[1].xp, bKills:party[1].progress.kills, bHits:stats[1].hits};
}

const rows = [];
for (const layout of ['tight','spread','natural']) {
  const natural = layout === 'natural';
  for (const stage of natural ? [3,5,6] : [3,4,5,6]) {
    for (const practice of ['nhap-mon','tan-van']) {
      for (const order of natural ? ['first','switch'] : ['AB','BA','late']) {
        const runs = Array.from({length:100}, (_,j) => run(stage, practice, layout, order, Math.imul(17+j,2654435761)));
        const row = {layout, stage, practice, order, n:runs.length, zeroB:runs.filter(r=>!r.b).length,
          meanB:runs.reduce((sum,r)=>sum+r.b,0)/runs.length, minB:Math.min(...runs.map(r=>r.b)), maxB:Math.max(...runs.map(r=>r.b))};
        rows.push(row);
        writeFileSync(folder+'/'+[layout,stage,practice,order].join('-')+'.json', JSON.stringify(runs));
        if (order === 'late' || natural) console.log(layout,stage,practice,order,row.zeroB,row.meanB);
      }
    }
  }
}
const keys = Object.keys(rows[0]);
writeFileSync(folder+'/summary.csv', [keys.join(','), ...rows.map(row => keys.map(k=>row[k]).join(','))].join('\n')+'\n');
assert.equal(rows.length,60);
for (const row of rows) {
  if (row.layout === 'natural') {
    const expected = row.order === 'first' ? 0 : 24;
    assert.deepEqual([row.minB,row.maxB],[expected,expected]);
  } else if (row.order === 'late') {
    if (row.layout === 'tight') assert.equal(row.zeroB,row.stage>=5?100:0);
    if (row.layout === 'spread' && row.stage >= 5) assert.equal(row.meanB,row.practice==='nhap-mon'?25.2:0);
  }
}
console.log('Verified 4800 staged and 1200 natural runs, XP events and both server progress records.');
