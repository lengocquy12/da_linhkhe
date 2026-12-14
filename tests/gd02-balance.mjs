// node tests/gd02-balance.mjs [--confirm] [--raw] [--farm]
// JSON Lines to stdout. Redirect to a private test directory to retain individual trials.
import { execFileSync } from 'node:child_process';
import { createWorld } from '../world.mjs';
import { levelOf, newProgress } from '../campaign.mjs';
import { MONSTERS, PATHS, ITEMS } from '../campaign-data.mjs';
import { variants } from './gd02-config.mjs';

const map = 'tram-tinh-mon';
const targets = [
  ['single', map, 'tinh-sa-linh-mieu'], ['single', 'thon-pham-dang', 'ruong-linh-thu'],
  ['single', map, 'dinh-nham-thu'], ['single', map, 'thuy-luc-khoi'],
  ['single', 'thon-pham-dang', 'dang-tam-anh'], ['boss', map, 'vong-tinh-kinh-khoi'],
  ['group', map, 'dinh-nham-thu'],
];
const farm = process.argv.includes('--farm');
const runs = farm ? 1 : process.argv.includes('--confirm') ? 100 : 20;
const tick = 65;
const skills = ['pulse', 'strike', 'basic'];
const log = data => console.log(JSON.stringify(data));
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
log({ commit: git('rev-parse', 'HEAD'), dirty: Boolean(git('status', '--porcelain')), runs,
  realm: 1, tier: 1, gear: [], players: 1, tick, skills, targets: farm ? [['farm', map, 'normal']] : targets,
  control: farm ? 'nearest normal, approach, loot, repeat for ten minutes' : 'stationary at 48, no healing or dodge' });

const rng = seed => () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32);
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function scene(variant, { path, mapId, seed, mode, kind }) {
  const stats = { direct: 0, deferred: 0, overkill: 0, blocked: 0, exposed: 0, energySpent: 0,
    zonesHit: 0, absorbed: 0, guarded: 0, taken: 0, tierHp: 0, reviveHp: 0, dot: 0 };
  const measure = event => {
    for (const [key, amount] of Object.entries(event)) stats[key] += amount;
  };
  const simulation = { ...variant, measure };
  if (mode === 'group') {
    // Formation only in this world. Simultaneous aggro, same attack, rank and loot as the field.
    simulation.sites = region => region.id === mapId
      ? [0, -36, 36, -72, 72].map(offset => ({ kind, x: 590, y: 500 + offset })) : [];
  }
  const world = createWorld({ simulation, combatRandom: rng(seed), random: farm ? rng(seed ^ 0x5a5a5a5a) : () => .99 });
  const progress = { ...newProgress(path, mapId), realm: 1, path, quest: 1 };
  const hero = world.addPlayer(path, { progress });
  world.connect(hero);
  let now = Date.now() + 1, seq = 0;
  world.step(now, 0);
  const input = command => world.input(hero, { seq: ++seq, ...command });
  const startHp = hero.hp;
  return {
    hero, progress, input, stats, startHp,
    view: (includeCampaign = false) => world.snapshot(hero, { includeCampaign }),
    attack(target) {
      for (const skill of skills) if (hero.cooldown[skill] <= now) input({ skill, target });
    },
    step(ms = tick) { world.step(now += ms, ms / 1000); },
  };
}

function fight(variant, spec) {
  const { hero, view, attack, stats, startHp, step } = scene(variant, spec);
  const enemies = view().monsters.filter(m => m.kind === spec.kind);
  const expected = spec.mode === 'group' ? 5 : 1;
  if (enemies.length < expected) throw Error('Missing spawn');
  const ids = new Set(enemies.slice(0, expected).map(m => m.id));
  Object.assign(hero, { x: enemies[0].x - 48, y: enemies[0].y });
  let foe = enemies[0], ms = 0, outcome = 'timeout';
  while (ms + tick <= 35000) {
    attack(foe.id);
    step();
    ms += tick;
    foe = view().monsters.find(m => ids.has(m.id));
    if (hero.deadUntil) { outcome = 'death'; break; }
    if (!foe) {
      if (hero.progress.kills < expected) throw Error('No contribution reward');
      outcome = 'win';
      break;
    }
  }
  return { outcome, ms, approach: 0, startHp, endHp: hero.hp, lost: startHp - hero.hp,
    healed: hero.hp - startHp + stats.taken - stats.tierHp, ...stats };
}

function hunt(variant, spec) {
  const { hero, progress, input, view, attack, step, stats, startHp } = scene(variant, spec);
  const coins = progress.coins;
  let target, bag, previous, deaths = 0, approach = 0, firstAttack, pickups = 0, cappedAt, moving = 0;
  const seen = new Set();
  for (let ms = 0; ms < 600000; ms += tick) {
    const dt = Math.min(tick, 600000 - ms);
    const before = progress.kills;
    const wasDead = Boolean(hero.deadUntil);
    if (!wasDead) {
      const candidates = view().monsters.filter(m => MONSTERS[m.kind]?.rank === 'normal' && !m.story);
      target = candidates.find(m => m.id === target?.id) ?? candidates.sort((a,b) => distance(hero,a) - distance(hero,b))[0];
      if (bag && (ms >= bag.until || distance(hero, bag) <= 78)) {
        if (ms < bag.until) {
          input({ action: 'pickup', target: bag.id });
          if (!view(true).campaign.markers.some(m => m.id === bag.id)) pickups++;
        }
        bag = undefined;
      }
      const goal = bag ?? target;
      if (goal && distance(hero, goal) > 65) {
        if (previous !== goal.id || !hero.destination) input({ destination: { x: goal.x, y: goal.y } });
        previous = goal.id;
        moving += dt;
        if (!bag && !seen.has(goal.id)) approach += dt;
      } else if (target && !bag) {
        firstAttack ??= ms;
        seen.add(target.id);
        attack(target.id);
      }
    }
    step(dt);
    if (!wasDead && hero.deadUntil) { deaths++; bag = undefined; target = undefined; }
    if (progress.kills !== before) {
      const loot = view(true).campaign.markers.filter(m => m.kind === 'loot')
        .sort((a,b) => distance(hero,a) - distance(hero,b))[0];
      if (loot) bag = { ...loot, until: ms + 3000 };
      if (levelOf(hero) === 9) cappedAt ??= ms + dt;
    }
    if (progress.mapId !== spec.mapId) throw Error('Hunter left the field');
  }
  const materials = Object.entries(progress.inventory).reduce((sum, [id,n]) => sum + (ITEMS[id].kind === 'material' ? n : 0), 0);
  return { outcome: 'complete', ms: 600000, firstAttack, approach, moving, deaths, kills: progress.kills,
    coins: progress.coins - coins, materials, pickups, xp: progress.xp, cappedAt, startHp, endHp: hero.hp,
    healed: hero.hp - startHp + stats.taken - stats.tierHp - stats.reviveHp, ...stats };
}

function summary(rows) {
  const wins = rows.filter(r => r.outcome === 'win');
  const times = wins.map(r => r.ms).sort((a,b) => a-b);
  const pct = q => times[Math.ceil(q * times.length) - 1] ?? null;
  const averages = {};
  for (const key of Object.keys(wins[0] ?? {})) {
    if (typeof wins[0][key] === 'number') averages[key] = +(wins.reduce((n, r) => n + r[key], 0) / wins.length).toFixed(2);
  }
  return { n: rows.length, wins: wins.length, ...Object.fromEntries(['death','timeout','error'].map(k =>
    [k, rows.filter(r => r.outcome === k).length])), p50: pct(.5), p90: pct(.9), averages };
}

for (const variant of variants) {
  for (const path of Object.keys(PATHS)) {
    const rows = [];
    for (const [i, [mode, mapId, kind]] of (farm ? [['farm', map, 'normal']] : targets).entries()) {
      const batch = [];
      for (let j = 0; j < runs; j++) {
        // First 20 match the legacy seeds, including boss index zero. Preserve them when extending to 100.
        const index = mode === 'boss' ? 0 : i;
        const ordinal = j < 20 ? index * 20 + j : 200 + index * 80 + (j - 20);
        const spec = { config: variant.id, path, mapId, mode, kind, seed: Math.imul(ordinal + 17, 2654435761) };
        let result;
        try { result = farm ? hunt(variant, spec) : fight(variant, spec); }
        catch (error) { result = { outcome: 'error', reason: error.message }; process.exitCode = 1; }
        if (farm || result.outcome !== 'win' || process.argv.includes('--raw')) log({ ...spec, ...result });
        batch.push(result);
      }
      if (!farm) log({ config: variant.id, path, mode, kind, ...summary(batch) });
      if (mode === 'single') rows.push(...batch);
    }
    if (!farm) log({ config: variant.id, path, mode: 'solo', ...summary(rows) });
  }
}
