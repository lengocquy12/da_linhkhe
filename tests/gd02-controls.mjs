import { inEncounterZone } from '../encounters.mjs';

const distance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
const toward = (a,b,span) => {
  const ratio = span / Math.max(1, distance(a,b));
  return { x: a.x + (b.x-a.x)*ratio, y: a.y + (b.y-a.y)*ratio };
};

// Plan only from visible warnings. Never inspect a monster's future pattern.
function escape(hero, target, enemies, map, range) {
  const zones = enemies.flatMap(m => m.intent?.zones ?? (m.windup && m.radius
    ? [{ shape: 'circle', x: m.x, y: m.y, radius: m.radius }] : []));
  const unsafe = p => zones.some(z => inEncounterZone(z,p));
  if (!unsafe(hero)) return;
  if (hero.destination && !unsafe(hero.destination)) return hero.destination;
  for (let span = 28; span <= 280; span += 14) {
    const options = [];
    for (let i = 0; i < 24; i++) {
      const p = { x: hero.x + span * Math.cos(i*Math.PI/12), y: hero.y + span * Math.sin(i*Math.PI/12) };
      if (p.x < 131 || p.y < 131 || p.x > map.width-131 || p.y > map.height-131 ||
          distance(map.sanctuary,p) <= map.sanctuary.radius || unsafe(p)) continue;
      options.push(p);
    }
    if (options.length) {
      const score = p => Math.abs(distance(p, target ?? hero) - range);
      return options.sort((a,b) => score(a) - score(b))[0];
    }
  }
}

export function controller(context, policy) {
  const { hero, input, view, stats } = context;
  const skills = view(true).campaign.skills;
  const range = Math.min(skills.basic.range, skills.strike.range || skills.basic.range) - 6;
  const times = { combatMs: 0, approachMs: 0, lootMs: 0, dodgeMs: 0, deadMs: 0, idleMs: 0 };
  const move = destination => {
    if (!hero.destination || distance(hero.destination, destination) > 6) input({ destination });
  };
  Object.assign(stats, { dodges: 0, heals: 0, walkingMs: 0, attackTicksMs: 0 });
  let avoiding = false;
  function act(frame, foe, bag, dt) {
    const dest = (policy === 'dodge' || policy === 'sustain') &&
      escape(hero, foe, frame.monsters, frame.map, range);
    if (dest && !avoiding) stats.dodges++;
    avoiding = Boolean(dest);
    if (policy === 'sustain' && hero.hp < hero.maxHp * .7 && context.ready('heal') &&
        hero.energy >= skills.heal.cost && !frame.skillRestrictions.selfHeal) {
      const old = hero.cooldown.heal;
      input({ skill: 'heal' });
      if (hero.cooldown.heal > old) stats.heals++;
    }
    if (dest) { move(dest); return 'dodgeMs'; }
    if (bag) {
      if (distance(hero,bag) > 78) move(bag);
      return 'lootMs';
    }
    if (!foe) return 'idleMs';
    const span = distance(hero,foe);
    const rest = frame.map.sanctuary;
    // A ranged hero can reach casting distance before leaving the no-attack area.
    // Move through its boundary first and never retreat back inside to kite.
    if (distance(hero, rest) <= rest.radius) {
      move(foe);
      return 'approachMs';
    }
    const next = toward(foe, hero, range);
    if (distance(next, rest) <= rest.radius + 3) {
      Object.assign(next, toward(rest, next, rest.radius + 6));
    }
    const unsafe = policy !== 'range' && frame.monsters.some(m => m.intent?.zones.some(z => inEncounterZone(z,next)));
    if (!unsafe && (span > range + 4 || (range > 130 && span < range * .70) ||
        (hero.destination && distance(hero.destination,foe) < 6 && range > 130))) move(next);
    let cast = false;
    for (const skill of ['pulse','strike','basic']) {
      const spec = skills[skill];
      if (!context.ready(skill) || hero.energy < spec.cost || span > (spec.selfCentered ? spec.splashRadius : spec.range)) continue;
      const old = hero.cooldown[skill];
      input({ skill, target: foe.id });
      if (hero.cooldown[skill] > old) cast = true;
    }
    if (cast) stats.attackTicksMs += dt;
    return cast || span <= range+6 ? 'combatMs' : 'approachMs';
  }
  function advance(phase,dt) {
    const {x,y} = hero;
    context.step(dt);
    times[phase] += dt;
    if (!hero.deadUntil && phase !== 'deadMs' && Math.hypot(x-hero.x,y-hero.y) > .01) stats.walkingMs += dt;
  }
  return { act, advance, times, range };
}
