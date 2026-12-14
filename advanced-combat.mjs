import { MONSTERS } from './campaign-data.mjs';
import { inEncounterZone } from './encounters.mjs';
import { getMartialConfig, healRestriction, PHAN_CHAN_WARD_DURATION, THANH_TAM_PHU_RANGE } from './martial.mjs';
import { createAwakenedCombat } from './awakened-combat.mjs';
import { createLateCombat } from './late-combat.mjs';

const distance = (from, to) => Math.hypot(to.x - from.x, to.y - from.y);
const position = ({ x, y }) => ({ x, y });
const isNormal = monster => !monster.mirage && MONSTERS[monster.kind].rank === 'normal';
const exposed = (monster, now) => monster.staggerUntil > now;
const point = aim => aim && Number.isFinite(aim.x) && Number.isFinite(aim.y);

function direction(from, to, facing) {
  const span = distance(from, to);
  return span > 0.01 ? { x: (to.x - from.x) / span, y: (to.y - from.y) / span } : { x: facing, y: 0 };
}

const offset = (origin, heading, length) => ({ x: origin.x + heading.x * length, y: origin.y + heading.y * length });

function project(line, target) {
  const start = { x: line.fromX, y: line.fromY };
  const heading = direction(start, line, 1);
  return {
    forward: (target.x - start.x) * heading.x + (target.y - start.y) * heading.y,
    sideways: (target.y - start.y) * heading.x - (target.x - start.x) * heading.y,
    length: distance(start, line),
  };
}

function inLane(line, target) {
  const { forward, sideways, length } = project(line, target);
  return forward >= 0 && forward <= length && Math.abs(sideways) <= line.radius;
}

function crossesFence(line, from, to) {
  const first = project(line, from);
  const second = project(line, to);
  if (first.sideways * second.sideways > 0 || first.sideways === second.sideways) return false;
  const fraction = first.sideways / (first.sideways - second.sideways);
  const intersection = first.forward + fraction * (second.forward - first.forward);
  return intersection >= 0 && intersection <= first.length;
}

function circleCenters(center, heading, separation, bound) {
  const normal = { x: -heading.y, y: heading.x };
  return [-separation, separation].map(span => bound(offset(center, normal, span)));
}

const cross = (first, second, target) =>
  (second.x - first.x) * (target.y - first.y) - (second.y - first.y) * (target.x - first.x);

function inTriangle(vertices, target) {
  const [a, b, c] = vertices;
  const sides = [cross(a, b, target), cross(b, c, target), cross(c, a, target)];
  return sides.every(value => value >= 0) || sides.every(value => value <= 0);
}

export function createAdvancedCombat({
  players, monsters, visibleMonster, findTarget, supportTarget, bounded, mapOf, inSanctuary, hit, note, effect, endEffect, energyMax,
  record = () => {},
}) {
  function stateOf(player, now) {
    player.martialCombat ??= {
      anchor: position(player), standingSince: now, passive: null, movedSinceBrace: true, marks: new Map(), delayed: [],
    };
    return player.martialCombat;
  }

  const visible = player => [...monsters.values()].filter(monster => visibleMonster(player, monster));
  const privateAudience = (player, target) => target ? target.owner ?? null : player.storyEncounter?.owner ?? null;
  const awakened = createAwakenedCombat({
    stateOf, visible, monsters, visibleMonster, findTarget, inSanctuary,
    bounded, mapOf, show, endEffect, ready, spend, restore, hit, note,
    groundPoint, direction, offset, inLane, project, crossesFence, beginFlight, beginReturn,
  });
  const late = createLateCombat({
    stateOf, visible, visibleMonster, players, monsters, findTarget, supportTarget, mapOf, inSanctuary, bounded,
    show, endEffect, ready, spend, restore, hit, note, record, direction, offset, inLane, crossesFence, isNormal,
  });

  function show(player, skill, stage, geometry, duration, audience = null) {
    return effect(player.progress.mapId, 'martial', {
      ...geometry, shape: geometry.shape || skill.shape, stage, duration, skillId: skill.id,
      actorId: player.id, path: player.progress.path,
    }, audience, duration);
  }

  function clear(player) {
    const state = player.martialCombat;
    if (!state) return;
    awakened.clear(state);
    late.clear(state);
    for (const entry of [
      state.pending, state.guard, state.zone, state.remnant, state.charge, state.stake, state.beastMark, state.formation, state.flags,
      ...state.marks.values(), ...state.delayed,
    ]) {
      if (entry?.eventId) endEffect(entry.eventId);
    }
    player.martialCombat = null;
  }

  function ready(player, id, now) {
    return !(player.martialPassiveCooldown[id] > now);
  }

  function spend(player, id, now, cooldown) {
    player.martialPassiveCooldown[id] = now + cooldown;
  }

  function restore(player, amount) {
    player.energy = Math.min(energyMax, player.energy + amount);
  }

  function bonusForArea(player, count, at, now) {
    if (count < 3 || getMartialConfig(player).passive !== 'dan_mach' || !ready(player, 'dan_mach', now)) return;
    spend(player, 'dan_mach', now, 4900);
    restore(player, 12);
    show(player, { id: 'dan_mach', shape: 'circle' }, 'impact', { ...at, radius: 28 }, 480, privateAudience(player));
  }

  function groundPoint(player, skill, targetId, aim) {
    if (aim !== undefined) {
      const map = mapOf(player);
      if (!point(aim) || aim.x < 130 || aim.x > map.width - 130 || aim.y < 130 || aim.y > map.height - 130 ||
          distance(player, aim) > skill.range) return undefined;
      return position(aim);
    }
    const target = findTarget(player, skill.range, targetId, true);
    if (target) return bounded(offset(player, direction(player, target, player.facing), Math.min(skill.range, distance(player, target))), mapOf(player));
    if (targetId) return undefined;
    return bounded(offset(player, { x: player.facing, y: 0 }, skill.range * 0.65), mapOf(player));
  }

  function cast(player, skill, targetId, aim, now) {
    const state = stateOf(player, now);
    if (skill.realm >= 5) return late.cast(player, skill, targetId, aim, now);
    if (skill.realm === 4) return awakened.cast(player, skill, targetId, aim, now);
    if (skill.id === 'luu_ky_tran' && state.stake?.expiresAt > now) {
      return linkStake(player, state, skill, now);
    }
    if (state.pending || state.guard || state.awake?.windup || player.energy < skill.cost || player.martialCooldown[skill.id] > now) return;
    if (inSanctuary(player)) return;
    const guarded = skill.shape === 'guard';
    const ground = skill.aim === 'ground';
    const ally = skill.aim === 'ally';
    const target = ally ? supportTarget(player, targetId, skill.range) : guarded
      ? findTarget(player, 420, targetId, true)
      : ground ? undefined : findTarget(player, skill.range, targetId, true);
    const origin = position(player);
    const destination = ground ? groundPoint(player, skill, targetId, aim) : target;
    if (!destination && !guarded) return note(ground ? 'Chọn một điểm đất trong tầm chiêu.' : 'Hãy đến gần mục tiêu hơn.', player.id);
    const heading = direction(origin, destination || origin, player.facing);
    const facing = Math.abs(heading.x) > .01 ? Math.sign(heading.x) : player.facing;
    const radius = skill.splash;
    let geometry = { fromX: origin.x, fromY: origin.y, radius, ...position(destination || origin), targetId: target?.id };
    if (guarded) {
      geometry = { fromX: origin.x, fromY: origin.y, radius: radius || 46, ...offset(origin, heading, radius || 46) };
    } else if (skill.shape === 'fence' && skill.id !== 'luu_ky_tran') {
      const normal = { x: -heading.y, y: heading.x };
      const start = bounded(offset(destination, normal, -70), mapOf(player));
      const end = bounded(offset(destination, normal, 70), mapOf(player));
      geometry = { fromX: start.x, fromY: start.y, ...end, radius };
    } else if (skill.shape === 'lane' && !ground) {
      const reach = Math.max(skill.range, distance(origin, destination)) + 12;
      geometry = { ...geometry, ...offset(origin, heading, reach), radius: radius || 22 };
    } else if (skill.id === 'bon_tap_lenh') {
      const contact = bounded(offset(target, heading, -14), mapOf(player));
      geometry = { ...geometry, ...contact };
    } else if (skill.id === 'toan_hau_lenh') {
      const end = bounded({ x: target.x - target.facing * 30, y: target.y }, mapOf(player));
      const bend = bounded({ x: target.x, y: target.y + (origin.y <= target.y ? -68 : 68) }, mapOf(player));
      geometry = { ...geometry, ...end, toX: bend.x, toY: bend.y };
    } else if (skill.id === 'phan_lo_lenh') {
      geometry.centers = circleCenters(target, heading, 58, at => bounded(at, mapOf(player)));
    }
    player.energy -= skill.cost;
    player.martialCooldown[skill.id] = now + skill.cooldown;
    player.battleUntil = now + 2300;
    player.facing = facing;
    const audience = privateAudience(player, target);
    if (state.zone && (skill.shape === 'fence' || skill.shape === 'square')) {
      endEffect(state.zone.eventId);
      state.zone = null;
    }
    if (skill.id === 'han_tinh_vu') return layStars(player, state, skill, destination, heading, targetId, now);
    if (skill.id === 'tinh_mach_phu') return purify(player, target, skill, now);
    if (skill.id === 'luu_ky_tran') {
      const eventId = show(player, skill, 'zone', { ...geometry, shape: 'mark', radius: 19 }, 4000, audience);
      state.stake = { ...destination, placedFrom: origin, eventId, audience, expiresAt: now + 4000 };
      return;
    }
    if (guarded) {
      const duration = skill.duration || skill.windup;
      player.destination = null;
      player.direction = { x: 0, y: 0 };
      player.pendingBasic = null;
      const eventId = show(player, skill, 'windup', geometry, duration, audience);
      state.guard = { skill, geometry, heading, eventId, expiresAt: now + duration, audience };
      return;
    }
    let windup = awakened.adjustWindup(player, skill.id, skill.windup || 0, target, now);
    if (skill.shape === 'companion' && state.beastReadyUntil > now && ready(player, 'thinh_lenh', now) &&
        getMartialConfig(player).passive === 'thinh_lenh') {
      windup = Math.max(150, windup - 140);
      state.beastReadyUntil = 0;
      spend(player, 'thinh_lenh', now, 3700);
    }
    const entry = { skill, geometry, targetId: target?.id, audience, readyAt: now + windup, castKey: skill.id + ':' + now };
    if (skill.shape === 'companion') beginFlight(state, player);
    if (windup) {
      entry.eventId = show(player, skill, 'windup', geometry, windup, audience);
      state.pending = entry;
    } else {
      resolve(player, state, entry, now);
    }
  }

  function delayedHit(player, state, entry, now, duration) {
    const eventId = show(player, entry.skill, 'windup', entry.geometry, duration, entry.audience);
    state.delayed.push({ ...entry, eventId, readyAt: now + duration });
  }

  function layStars(player, state, skill, destination, heading, targetId, now) {
    const centers = [-67, 0, 67].map(span => bounded(offset(destination, heading, span), mapOf(player)));
    const covered = visible(player).filter(monster => centers.some(center => distance(monster, center) <= skill.splash));
    const explicit = covered.find(monster => monster.id === targetId);
    const audience = explicit ? explicit.owner ?? null
      : covered.some(monster => !monster.owner) ? null : covered.find(monster => monster.owner)?.owner ?? null;
    const first = awakened.adjustWindup(player, skill.id, 450, null, now);
    for (const [index, center] of centers.entries()) {
      delayedHit(player, state, {
        skill, geometry: { ...center, radius: skill.splash, cluster: index },
        audience, limitedToAudience: true, castKey: skill.id + ':' + now,
      }, now, first + index * 300);
    }
  }

  function linkStake(player, state, skill, now) {
    if (inSanctuary(player)) return;
    const stake = state.stake;
    const span = distance(player, stake);
    if (distance(player, stake.placedFrom) < 42 || span < 44 || span > skill.range) {
      return note('Đổi chỗ ít nhất 42 bước rồi nối mắt trận trong tầm 44 đến 230.', player.id);
    }
    endEffect(stake.eventId);
    state.stake = null;
    const geometry = { ...position(stake), fromX: player.x, fromY: player.y, radius: skill.splash };
    startZone(player, state, { skill, geometry, audience: stake.audience, castKey: skill.id + ':' + now }, now);
  }

  function beginFlight(state, player) {
    state.flight = { previous: position(player), walked: 0 };
  }

  function beginReturn(state, geometry, player, now) {
    state.beastReturnAt = now + 260;
    if (state.flight) {
      state.flight.returnTo = position(player);
      state.flight.from = position(geometry);
    }
  }

  function mark(player, state, entry, target, now) {
    if (!target || target.mirage) return;
    const previous = state.marks.get(entry.skill.id);
    if (previous) endEffect(previous.eventId);
    const duration = entry.skill.duration;
    const geometry = { ...entry.geometry, ...position(target), radius: 22 };
    const eventId = show(player, entry.skill, 'zone', geometry, duration, entry.audience);
    state.marks.set(entry.skill.id, { ...entry, eventId, expiresAt: now + duration });
    awakened.extendMark(player, target, entry.skill, now);
  }

  function startZone(player, state, entry, now) {
    const duration = entry.skill.duration;
    const eventId = show(player, entry.skill, 'zone', entry.geometry, duration, entry.audience);
    const lastPositions = entry.skill.shape === 'fence'
      ? new Map(visible(player).filter(isNormal).map(monster => [monster.id, position(monster)]))
      : null;
    state.zone = { ...entry, eventId, expiresAt: now + duration, lastPositions, hit: new Set(), nextAt: now };
  }

  function resolve(player, state, entry, now) {
    const { skill, geometry, targetId, audience, castKey } = entry;
    const target = monsters.get(targetId);
    const chosen = target && visibleMonster(player, target) ? target : null;
    if (skill.id === 'chan_bo_khai_lo') return shoulderCharge(player, entry, now);
    if (skill.shape === 'mark') return mark(player, state, entry, chosen, now);
    if (skill.shape === 'fence' || skill.shape === 'square') return startZone(player, state, entry, now);
    show(player, skill, 'impact', geometry, 500, audience);
    if (skill.shape === 'companion') {
      beginReturn(state, geometry, player, now);
      if (!chosen || distance(chosen, geometry) > geometry.radius) return;
      const stronger = skill.id === 'bon_tap_lenh' ? exposed(chosen, now)
        : skill.id === 'toan_hau_lenh' && chosen.facing * (geometry.x - chosen.x) < 0;
      hit(player, chosen, skill.id, skill, { direct: true, factor: stronger ? 1.29 : 1, castKey });
      if (skill.id === 'phan_lo_lenh') {
        const spare = visible(player).filter(monster => monster !== chosen && (monster.owner ?? null) === audience);
        for (const center of geometry.centers) {
          const side = spare.filter(monster => distance(monster, center) <= geometry.radius)
            .sort((first, second) => distance(first, center) - distance(second, center))[0];
          if (!side) continue;
          spare.splice(spare.indexOf(side), 1);
          hit(player, side, skill.id, skill, { direct: false, factor: .55, castKey });
        }
      }
      return;
    }
    if (skill.id === 'hoi_anh_kiem') {
      if (!chosen || !inLane(geometry, chosen)) return;
      hit(player, chosen, skill.id, skill, { direct: true, castKey });
      const origin = { x: geometry.fromX, y: geometry.fromY };
      const eventId = show(player, skill, 'zone', { ...origin, shape: 'mark', radius: 23 }, 1800, audience);
      state.delayed.push({ ...entry, geometry, origin, recall: true, readyAt: now + 1800, eventId });
      return;
    }
    if (skill.id === 'liem_phong_kiem') {
      if (chosen && inLane(geometry, chosen)) {
        hit(player, chosen, skill.id, skill, { direct: true, factor: exposed(chosen, now) ? 1.25 : 1, castKey });
      }
      return;
    }
    if (skill.id === 'quan_tam_kiem') {
      const lockedDistance = chosen ? project(geometry, chosen).forward : Infinity;
      const blockers = visible(player).filter(monster =>
        monster !== chosen && (monster.owner ?? null) === audience && isNormal(monster) &&
        inLane(geometry, monster) && project(geometry, monster).forward < lockedDistance);
      const blocker = blockers.sort((left, right) => project(geometry, left).forward - project(geometry, right).forward)[0];
      const victim = blocker || (chosen && inLane(geometry, chosen) ? chosen : null);
      if (victim) {
        const centered = victim === chosen && Math.abs(project(geometry, victim).sideways) <= geometry.radius / 2;
        hit(player, victim, skill.id, skill, { direct: true, factor: centered ? 1.24 : 1, castKey });
      }
      return;
    }
    let count = 0;
    for (const monster of visible(player)) {
      if (entry.limitedToAudience && (monster.owner ?? null) !== audience) continue;
      const span = distance(monster, geometry);
      if (skill.shape === 'lane' ? !inLane(geometry, monster) : span > geometry.radius) continue;
      const factor = skill.shape === 'circle' && span <= geometry.radius * .4 ? 1.24 : 1;
      if (hit(player, monster, skill.id, skill, { direct: false, factor, castKey, center: position(geometry) })) count++;
    }
    bonusForArea(player, count, geometry, now);
  }

  function recallSword(player, entry) {
    const target = monsters.get(entry.targetId);
    const line = { ...position(player), fromX: entry.origin.x, fromY: entry.origin.y, radius: entry.skill.splash };
    show(player, entry.skill, 'impact', line, 480, entry.audience);
    if (target && distance(player, entry.origin) >= 12 && visibleMonster(player, target) && inLane(line, target)) {
      hit(player, target, entry.skill.id, entry.skill, { direct: true, factor: .72, castKey: entry.castKey });
    }
  }

  function shoulderCharge(player, { skill, geometry, audience, castKey }, now) {
    const start = { x: geometry.fromX, y: geometry.fromY };
    const line = { ...geometry, ...bounded(geometry, mapOf(player)) };
    if (distance(start, line) < 5) return;
    player.destination = null;
    player.direction = { x: 0, y: 0 };
    Object.assign(player, position(line));
    show(player, skill, 'impact', line, 550, audience);
    const heading = direction(start, line, player.facing);
    const normal = { x: -heading.y, y: heading.x };
    for (const monster of visible(player)) {
      if (!inLane(line, monster)) continue;
      const sideways = project(line, monster).sideways;
      if (hit(player, monster, skill.id, skill, { direct: false, castKey }) && monsters.has(monster.id) && isNormal(monster)) {
        Object.assign(monster, bounded(offset(monster, normal, sideways < 0 ? -43 : 43), mapOf(player)));
      }
    }
    player.battleUntil = Math.max(player.battleUntil, now + 500);
  }

  function insideWarning(player) {
    return visible(player).some(monster => monster.intent?.zones.some(zone => inEncounterZone(zone, player)));
  }

  function updateStance(player, state, passive, now) {
    const moved = distance(player, state.anchor) > .75;
    if (moved || passive !== state.passive) {
      state.anchor = position(player);
      state.standingSince = now;
      state.movedSinceBrace ||= moved;
      if (state.charge?.eventId) endEffect(state.charge.eventId);
      state.charge = null;
      state.passive = passive;
    }
    if (passive !== 'duong_phong') return;
    if (insideWarning(player)) {
      state.standingSince = now;
      if (state.charge?.eventId) endEffect(state.charge.eventId);
      state.charge = null;
      return;
    }
    if (state.charge?.expiresAt > now || now - state.standingSince < 600 || !ready(player, passive, now)) return;
    spend(player, passive, now, 3500);
    const eventId = show(player, { id: passive, shape: 'mark' }, 'zone', { ...position(player), radius: 22 }, 2000);
    state.charge = { eventId, expiresAt: now + 2000 };
  }

  function stepZone(player, now) {
    const state = player.martialCombat;
    const zone = state?.zone;
    if (!zone) return;
    const { skill, geometry, hit: victims, lastPositions } = zone;
    if (zone.expiresAt <= now) {
      state.zone = null;
      const center = lastPositions ? { x: (geometry.x + geometry.fromX) / 2, y: (geometry.y + geometry.fromY) / 2 } : geometry;
      if (victims.size && distance(player, center) <= 145 && getMartialConfig(player).passive === 'thu_ky' && ready(player, 'thu_ky', now)) {
        restore(player, 13);
        spend(player, 'thu_ky', now, 4800);
        show(player, { id: 'thu_ky', shape: 'square' }, 'impact', { ...position(center), radius: 28 }, 500, zone.audience);
      }
      return;
    }
    crossOwnZone(player, zone, now);
    if (!lastPositions && zone.nextAt > now) return;
    zone.nextAt = now + 1000;
    for (const monster of visible(player)) {
      if (!isNormal(monster)) continue;
      const before = lastPositions?.get(monster.id);
      lastPositions?.set(monster.id, position(monster));
      const meets = lastPositions
        ? before && !victims.has(monster.id) && crossesFence(geometry, before, monster)
        : Math.abs(monster.x - geometry.x) <= geometry.radius && Math.abs(monster.y - geometry.y) <= geometry.radius;
      if (!meets) continue;
      hit(player, monster, skill.id, { ...skill, slow: lastPositions ? 750 : 470 },
        { direct: false, factor: lastPositions ? .68 : .36 });
      victims.add(monster.id);
      show(player, skill, 'impact', { ...position(monster), shape: 'mark', radius: 18 }, 420, privateAudience(player, monster));
    }
  }

  function crossOwnZone(player, zone, now) {
    if (zone.crossed || getMartialConfig(player).passive !== 'lien_mach') return;
    const { geometry, lastPositions } = zone;
    const { forward, sideways, length } = project(geometry, player);
    const inside = lastPositions
      ? forward >= 0 && forward <= length && Math.abs(sideways) <= geometry.radius
      : Math.abs(player.x - geometry.x) <= geometry.radius && Math.abs(player.y - geometry.y) <= geometry.radius;
    const relX = player.x - geometry.x;
    const relY = player.y - geometry.y;
    const edge = lastPositions ? Math.sign(sideways)
      : Math.abs(relX) > Math.abs(relY) ? (relX > 0 ? 'east' : 'west') : (relY > 0 ? 'south' : 'north');
    if (inside && !zone.entry && zone.lastOutside && (!lastPositions || zone.lastOutside.edge)) {
      zone.entry = { edge: zone.lastOutside.edge, at: now };
    }
    if (!inside) {
      zone.lastOutside = { edge };
      if (zone.entry && edge && zone.entry.edge !== edge && now - zone.entry.at <= 3000) {
        zone.crossed = true;
        restore(player, 12);
        show(player, { id: 'lien_mach', shape: 'mark' }, 'impact', { ...position(player), radius: 24 }, 500, zone.audience);
      }
      zone.entry = null;
    }
  }

  function step(player, now) {
    const passive = getMartialConfig(player).passive;
    if (player.trial || inSanctuary(player)) {
      clear(player);
      return;
    }
    if (!player.martialCombat && !passive) return;
    const state = stateOf(player, now);
    updateStance(player, state, passive, now);
    awakened.step(player, state, now);
    late.step(player, now, cleanse, plantPurity);
    if (state.pending?.readyAt <= now) {
      const pending = state.pending;
      state.pending = null;
      resolve(player, state, pending, now);
    }
    const due = state.delayed.filter(entry => entry.readyAt <= now);
    if (due.length) state.delayed = state.delayed.filter(entry => entry.readyAt > now);
    for (const entry of due) {
      if (entry.recall) recallSword(player, entry);
      else if (entry.moveFormation) moveFormation(player, state, entry, now);
      else if (entry.hunt) huntWithManual(player, state, entry, now);
      else resolve(player, state, entry, now);
    }
    if (state.guard?.expiresAt <= now) {
      late.guardClosed(player, state.guard.heading, now);
      state.guard = null;
    }
    if (state.stake?.expiresAt <= now) state.stake = null;
    if (state.flags?.expiresAt <= now) state.flags = null;
    if (state.formation?.expiresAt <= now) state.formation = null;
    if (state.beastMark?.expiresAt <= now) state.beastMark = null;
    if (state.flight) {
      state.flight.walked += distance(player, state.flight.previous);
      state.flight.previous = position(player);
    }
    if (state.beastReturnAt && state.beastReturnAt <= now) {
      state.beastReadyUntil = state.beastReturnAt + 1500;
      state.beastReturnAt = 0;
      const flight = state.flight;
      state.flight = null;
      late.beastArrived(player, now);
      if (passive === 'dong_tuc' && flight && flight.walked >= 40 && distance(player, flight.returnTo) <= 105 && ready(player, passive, now)) {
        spend(player, passive, now, 5400);
        state.hasteUntil = now + 950;
        show(player, { id: passive, shape: 'companion' }, 'impact',
          { ...position(player), fromX: flight.from.x, fromY: flight.from.y, radius: 26 }, 480, privateAudience(player));
      }
    }
    for (const [id, mark] of state.marks) {
      if (mark.expiresAt <= now || !monsters.has(mark.targetId)) {
        endEffect(mark.eventId);
        state.marks.delete(id);
      }
    }
    if (state.remnant?.expiresAt <= now) state.remnant = null;
    if (state.remnant && distance(player, state.remnant.createdFrom) > .75 && distance(player, state.remnant) <= 29) {
      const remnant = state.remnant;
      state.remnant = null;
      endEffect(remnant.eventId);
      restore(player, 11);
      show(player, { id: 'dan_an', shape: 'mark' }, 'impact', { ...position(player), radius: 23 }, 430, remnant.audience);
    }
    if (state.reaction) {
      const { skill, sourceId, audience } = state.reaction;
      state.reaction = null;
      const source = monsters.get(sourceId);
      if (source && visibleMonster(player, source) && distance(player, source) <= skill.range) {
        show(player, skill, 'impact', { ...position(source), fromX: player.x, fromY: player.y, radius: 32 }, 510, audience);
        hit(player, source, skill.id, skill, { direct: true });
      }
    }
  }

  function prepareHit(player, monster, direct, now, kind) {
    const state = player.martialCombat;
    if (!state) return {};
    const reading = awakened.matchesSword(player, monster, kind, now);
    const next = late.beforeHit(player, monster, kind, direct, now);
    if (!direct) return { reading, lateScale: next.scale, pierce: next.pierce };
    const marks = [...state.marks.values()].filter(mark => mark.targetId === monster.id && mark.expiresAt > now);
    let flank = false;
    let facingHit;
    if (getMartialConfig(player).passive === 'truy_phong_kiem_y') {
      const heading = direction(monster, player, player.facing);
      const last = state.flanks?.get(monster.id);
      flank = last?.id === monster.id && now - last.at <= 3000 &&
        heading.x * last.heading.x + heading.y * last.heading.y <= -.65 && ready(player, 'truy_phong_kiem_y', now);
      facingHit = { id: monster.id, heading, at: now };
    }
    return {
      marks, flank, facingHit, reading, lateScale: next.scale,
      pierce: Math.max(next.pierce ?? 0, marks.some(mark => mark.skill.id === 'khuyet_giap_phu') ? .48 : 0),
      charge: distance(player, state.anchor) <= .75 && state.charge?.expiresAt > now && !insideWarning(player) ? state.charge : null,
    };
  }

  function finishHit(player, monster, { marks = [], charge, flank, facingHit, reading }, now, kind, direct) {
    const state = player.martialCombat;
    if (!state) return;
    awakened.finishHit(player, monster, reading, now, kind);
    late.afterHit(player, monster, kind, direct, now);
    if (facingHit) {
      const tracked = state.flanks ??= new Map();
      if (tracked.size >= 32 && !tracked.has(monster.id)) tracked.delete(tracked.keys().next().value);
      tracked.set(monster.id, facingHit);
    }
    if (flank) {
      spend(player, 'truy_phong_kiem_y', now, 3600);
      show(player, { id: 'truy_phong_kiem_y', shape: 'mark' }, 'impact', { ...position(monster), radius: 25 }, 420,
        privateAudience(player, monster));
    }
    if (kind === 'basic' && state.breath?.expiresAt > now && getMartialConfig(player).passive === 'hoan_tuc') {
      const amount = state.breath.amount;
      state.breath = null;
      player.hp = Math.min(player.maxHp, player.hp + amount);
      show(player, { id: 'hoan_tuc', shape: 'mark' }, 'impact', { ...position(player), radius: 23 }, 520, privateAudience(player));
    }
    if (charge) {
      endEffect(charge.eventId);
      state.charge = null;
    }
    if (!marks.length) return;
    for (const mark of marks) {
      state.marks.delete(mark.skill.id);
      endEffect(mark.eventId);
      show(player, mark.skill, 'impact', { ...position(monster), radius: 21 }, 480, mark.audience);
      if (mark.skill.id === 'ky_an_phu' && monsters.has(monster.id)) {
        hit(player, monster, mark.skill.id, mark.skill, { direct: false, factor: .48 });
      }
    }
    if (getMartialConfig(player).passive === 'dan_an' && ready(player, 'dan_an', now)) {
      spend(player, 'dan_an', now, 4100);
      const spot = position(monster);
      if (state.remnant?.eventId) endEffect(state.remnant.eventId);
      const audience = marks[0].audience;
      const eventId = show(player, { id: 'dan_an', shape: 'mark' }, 'zone', { ...spot, radius: 29 }, 1500, audience);
      state.remnant = { ...spot, createdFrom: position(player), audience, eventId, expiresAt: now + 1500 };
    }
  }

  function reduceHit(player, source, raw, now) {
    const blockedLate = late.reduceGuard(player, source, raw, now);
    if (blockedLate) return blockedLate;
    const state = player.martialCombat;
    const guard = state?.guard;
    if (!source || !guard || guard.expiresAt <= now) return 0;
    const incoming = direction(player, source, -player.facing);
    if (incoming.x * guard.heading.x + incoming.y * guard.heading.y < Math.cos(.82)) return 0;
    state.guard = null;
    endEffect(guard.eventId);
    show(player, guard.skill, 'impact', guard.geometry, 450, guard.audience);
    if (guard.skill.id === 'toa_ma_phan_quyen' && distance(player, source) <= guard.skill.range) {
      state.reaction = { skill: guard.skill, sourceId: source.id, audience: privateAudience(player, source) };
    }
    const blocked = Math.max(1, Math.min(raw, Math.round(raw * .7), Math.round(player.maxHp * .17)));
    record(player, { type: 'guard', amount: blocked, source }, now);
    late.held(player, source, blocked, now, true);
    return blocked;
  }

  function reduceKnockback(player, amount, now) {
    const state = player.martialCombat;
    if (!state?.movedSinceBrace || state.passive !== 'tram_kien' || now - state.standingSince < 650 ||
        !ready(player, 'tram_kien', now)) return amount;
    state.movedSinceBrace = false;
    spend(player, 'tram_kien', now, 4100);
    show(player, { id: 'tram_kien', shape: 'square' }, 'impact', { ...position(player), radius: 26 }, 550, privateAudience(player));
    return amount * .35;
  }

  function applyManualWard(player, skill, now) {
    player.martialWard = null;
    if (skill.id !== 'heal' || getMartialConfig(player).manual !== 'phan_chan_quyen_kinh') return;
    player.shieldUntil = now + PHAN_CHAN_WARD_DURATION;
    player.martialWard = { expiresAt: now + 550 };
  }

  function absorbWard(player, source, absorbed, now, incoming = absorbed) {
    late.fullShield(player, source, absorbed, incoming, now);
    if (absorbed > 0 && player.tanKhiWard) {
      player.tanKhiWard = false;
      player.shield = 0;
    }
    if (source && incoming > 0 && absorbed >= incoming && player.ownWard &&
        getMartialConfig(player).passive === 'hoan_tuc') {
      player.ownWard = false;
      stateOf(player, now).breath = { amount: Math.max(3, Math.round(absorbed * .58)), expiresAt: now + 1500 };
      show(player, { id: 'hoan_tuc', shape: 'mark' }, 'zone', { ...position(player), radius: 20 }, 1500, privateAudience(player, source));
    }
    const ward = player.martialWard;
    if (!ward || ward.expiresAt <= now || !source || absorbed <= 0) return;
    player.martialWard = null;
    record(player, { type: 'guard', amount: absorbed, source }, now);
    const skill = { id: 'phan_chan_quyen_kinh', range: 118, damage: 33, shape: 'guard' };
    if (distance(player, source) <= skill.range) {
      stateOf(player, now).reaction = { skill, sourceId: source.id, audience: privateAudience(player, source) };
    }
  }

  function afterHurt(player, amount, source, now) {
    late.tookDamage(player, amount, now);
    if (!player.hp || amount <= player.maxHp / 4 || player.energy < 16 ||
        getMartialConfig(player).passive !== 'tan_khi_ho_mach' || !ready(player, 'tan_khi_ho_mach', now)) return;
    const capacity = Math.round(player.maxHp * .18);
    if (player.shieldUntil > now && player.shield >= capacity) return;
    spend(player, 'tan_khi_ho_mach', now, 5900);
    player.energy -= 16;
    player.ownWard = false;
    player.tanKhiWard = true;
    player.shield = capacity;
    player.shieldUntil = now + 2000;
    show(player, { id: 'tan_khi_ho_mach', shape: 'mark' }, 'zone', { ...position(player), radius: 31 }, 2000, privateAudience(player, source));
  }

  function manualPulse(player, skill, target, now) {
    if (skill.id !== 'pulse' || !target) return undefined;
    const { manual } = getMartialConfig(player);
    const start = position(player);
    const heading = direction(start, target, player.facing);
    const origin = { fromX: start.x, fromY: start.y, ...position(target), targetId: target.id };
    const audience = privateAudience(player, target);
    if (manual === 'thu_phong_kiem_pho') {
      const geometry = { ...origin, shape: 'cone', radius: distance(start, target) + 21, spread: .55 };
      const victims = exposed(target, now)
        ? [target]
        : visible(player).filter(monster => {
          const { forward, sideways } = project(geometry, monster);
          return forward >= 0 && distance(start, monster) <= geometry.radius && Math.abs(Math.atan2(sideways, forward)) <= geometry.spread / 2;
        });
      show(player, { id: manual }, 'impact', geometry, 550, audience);
      return { victims, factor: exposed(target, now) ? 1.28 : 1 };
    }
    if (manual === 'phan_loi_chu_giai') {
      const geometry = { ...origin, shape: 'circle', radius: 67, centers: circleCenters(target, heading, 53, at => bounded(at, mapOf(player))) };
      const victims = visible(player).filter(monster => geometry.centers.some(center => distance(monster, center) <= geometry.radius));
      show(player, { id: manual }, 'impact', geometry, 570, audience);
      return { victims, factor: .87 };
    }
  }

  function cleanse(caster, receiver, now) {
    if (!(receiver.slowUntil > now)) return false;
    receiver.slowUntil = now;
    record(caster, { type: 'cleanse', receiver }, now);
    late.lifted(caster, receiver, now);
    preparePurity(caster, receiver, now);
    return true;
  }

  function preparePurity(caster, receiver, now) {
    if (getMartialConfig(caster).passive !== 'ho_tuc_phu_y' || !ready(caster, 'ho_tuc_phu_y', now)) return;
    spend(caster, 'ho_tuc_phu_y', now, 4800);
    receiver.purityUntil = now + 4000;
    show(caster, { id: 'ho_tuc_phu_y', shape: 'mark' }, 'zone',
      { ...position(receiver), targetId: receiver.id, radius: 20 }, 4000, privateAudience(caster));
  }

  function applySlow(receiver, ms, now) {
    const ward = receiver.purifyWard;
    receiver.purifyWard = null;
    if (ward?.expires > now && ward.caster.active && ward.caster.progress.mapId === receiver.progress.mapId) {
      endEffect(ward.eventId);
      record(ward.caster, { type: 'cleanse', receiver }, now);
      late.lifted(ward.caster, receiver, now);
      preparePurity(ward.caster, receiver, now);
      show(ward.caster, { id: 'tinh_mach_phu', shape: 'mark' }, 'impact',
        { ...position(receiver), radius: 24 }, 510, privateAudience(ward.caster));
      return;
    }
    if (late.resist(receiver, now)) return;
    const protectedSlow = receiver.purityUntil > now;
    receiver.purityUntil = 0;
    receiver.slowUntil = Math.max(receiver.slowUntil, now + Math.round(protectedSlow ? ms * .48 : ms));
  }

  function purify(player, receiver, skill, now) {
    const geometry = { ...position(receiver), targetId: receiver.id, radius: 24 };
    const audience = privateAudience(player);
    if (cleanse(player, receiver, now)) {
      show(player, skill, 'impact', geometry, 470, audience);
      return;
    }
    if (receiver.purifyWard?.eventId) endEffect(receiver.purifyWard.eventId);
    const eventId = show(player, skill, 'zone', geometry, 1000, audience);
    receiver.purifyWard = { expires: now + 1000, caster: player, eventId };
  }

  function plantPurity(caster, receiver, now) {
    if (receiver.purifyWard?.eventId) endEffect(receiver.purifyWard.eventId);
    const eventId = show(caster, { id: 'giai_ach_phu', shape: 'mark' }, 'zone',
      { ...position(receiver), targetId: receiver.id, radius: 19 }, 850, privateAudience(caster));
    receiver.purifyWard = { expires: now + 850, caster, eventId };
  }

  function formFlags(player, center, now, reveal = true) {
    const points = [[-61, -35], [61, -35], [0, 70]].map(([x, y]) =>
      bounded({ x: center.x + x, y: center.y + y }, mapOf(player)));
    const recordFlags = { type: 'flags', points, key: 'tam-tai:' + now, expires: now + 3450 };
    if (reveal && player.progress.realm >= 3) {
      const state = stateOf(player, now);
      if (state.flags?.eventId) endEffect(state.flags.eventId);
      const eventId = show(player, { id: 'tam_tai_tran_mach', shape: 'triangle' }, 'zone',
        { ...position(center), radius: 58, vertices: points }, 3450, privateAudience(player));
      state.flags = { eventId, expiresAt: now + 3450, key: recordFlags.key };
      recordFlags.effectId = eventId;
    }
    record(player, recordFlags, now);
    return points;
  }

  function moveFormation(player, state, entry, now) {
    const { formation, skill, geometry, audience } = entry;
    if (state.formation !== formation || formation.expiresAt <= now) return;
    endEffect(formation.eventId);
    const remaining = formation.expiresAt - now;
    const eventId = show(player, skill, 'zone', geometry, remaining, audience);
    const key = skill.id + ':' + now;
    state.formation = { ...formation, geometry, eventId, key };
    record(player, { type: 'flags', points: geometry.vertices, key, expires: formation.expiresAt, effectId: eventId }, now);
    for (const monster of visible(player)) if (isNormal(monster) && inTriangle(geometry.vertices, monster)) {
      monster.slowUntil = Math.max(monster.slowUntil || 0, now + 790);
    }
  }

  function castFormation(player, state, base, targetId, aim, now) {
    const formation = state.formation;
    const choice = groundPoint(player, base, targetId, aim);
    if (!choice) return note('Chọn một điểm đất trong tầm chiêu.', player.id);
    const skill = { ...base, id: 'di_ky_tran_do', shape: 'triangle' };
    const audience = privateAudience(player);
    if (formation?.expiresAt > now) {
      if (formation.moved || distance(formation.geometry.vertices[2], choice) < 23) return;
      const [first, second] = formation.geometry.vertices;
      if (Math.abs(cross(first, second, choice)) < 120) return note('Chọn vị trí để ba kỳ tạo thành một tam giác.', player.id);
      formation.moved = true;
      record(player, { type: 'flags' }, now);
      const vertices = [first, second, choice];
      const geometry = {
        x: vertices.reduce((sum, at) => sum + at.x, 0) / 3,
        y: vertices.reduce((sum, at) => sum + at.y, 0) / 3,
        radius: 87, vertices,
      };
      delayedHit(player, state, { skill, geometry, formation, audience, moveFormation: true }, now, 360);
      return;
    }
    if (player.energy < base.cost || player.cooldown.pulse > now) return;
    player.energy -= base.cost;
    player.cooldown.pulse = now + base.cooldown;
    player.battleUntil = now + 2300;
    const geometry = { ...choice, radius: base.splashRadius, vertices: formFlags(player, choice, now, false) };
    const eventId = show(player, skill, 'zone', geometry, 3450, audience);
    show(player, skill, 'impact', { ...choice, radius: geometry.radius, shape: 'circle' }, 490, audience);
    state.formation = { geometry, eventId, expiresAt: now + 3450, key: 'tam-tai:' + now };
    for (const monster of visible(player)) if (distance(monster, choice) <= geometry.radius) hit(player, monster, base.id, base, { direct: false });
  }

  function callBeast(player, state, skill, now) {
    const mark = state.beastMark;
    const locked = monsters.get(mark.targetId);
    const origin = locked && visibleMonster(player, locked) ? position(locked) : mark.last;
    const geometry = { ...position(player), fromX: origin.x, fromY: origin.y, radius: 31 };
    endEffect(mark.eventId);
    state.beastMark = null;
    show(player, skill, 'impact', geometry, 470, mark.audience);
    beginReturn(state, origin, player, now);
    const side = visible(player).filter(monster => monster.id !== mark.targetId && inLane(geometry, monster))
      .sort((left, right) => distance(left, origin) - distance(right, origin))[0];
    if (side) hit(player, side, skill.id, skill, { direct: false, factor: .48 });
  }

  function huntWithManual(player, state, { geometry, skill, targetId, audience, castKey }, now) {
    const target = monsters.get(targetId);
    if (!target || !visibleMonster(player, target) || distance(target, geometry) > 84) return;
    const markPosition = position(target);
    const eventId = show(player, skill, 'zone', { ...markPosition, shape: 'mark', targetId, radius: 20 }, 2700, audience);
    state.beastMark = { targetId, last: markPosition, audience, expiresAt: now + 2700, eventId };
    show(player, skill, 'impact', { ...geometry, ...markPosition }, 470, audience);
    hit(player, target, 'strike', skill, { direct: true, castKey });
  }

  function castHunt(player, state, base, targetId, now) {
    const skill = { ...base, id: 'tam_tuc_thu_quyen', shape: 'companion' };
    if (state.beastMark?.expiresAt > now) return callBeast(player, state, skill, now);
    if (player.energy < base.cost || player.cooldown.strike > now || state.delayed.some(entry => entry.hunt)) return;
    const target = findTarget(player, base.range, targetId, true);
    if (!target) return note('Hãy đến gần mục tiêu hơn.', player.id);
    player.energy -= base.cost;
    player.cooldown.strike = now + base.cooldown;
    player.battleUntil = now + 2300;
    beginFlight(state, player);
    const geometry = { ...position(target), fromX: player.x, fromY: player.y, radius: 29, targetId: target.id };
    delayedHit(player, state, {
      skill, geometry, audience: privateAudience(player, target), targetId: target.id, hunt: true, castKey: base.id + ':' + now,
    }, now, 335);
  }

  function castManual(player, base, targetId, aim, now, healing) {
    const { manual } = getMartialConfig(player);
    if (base.id === 'heal' && manual === 'thanh_tam_phu_luc') {
      if (player.energy < base.cost || player.cooldown.heal > now) return true;
      const receiver = supportTarget(player, targetId, THANH_TAM_PHU_RANGE);
      const restriction = receiver ? healRestriction(player, base, now, receiver) :
        { message: 'Chọn người nhận trong tầm chiêu.' };
      if (restriction) {
        note(restriction.message, player.id, null, 'skill-blocked');
        return true;
      }
      cleanse(player, receiver, now);
      if (receiver === player) player.hp = Math.min(player.maxHp, player.hp + Math.round(healing * .56));
      player.energy -= base.cost;
      player.cooldown.heal = now + base.cooldown;
      show(player, { id: manual, shape: 'mark' }, 'impact', { ...position(receiver), radius: 27 }, 520, privateAudience(player));
      return true;
    }
    if ((manual !== 'di_ky_tran_do' || base.id !== 'pulse') && (manual !== 'tam_tuc_thu_quyen' || base.id !== 'strike')) return false;
    if (player.trial || inSanctuary(player)) return true;
    const state = stateOf(player, now);
    if (manual === 'di_ky_tran_do') castFormation(player, state, base, targetId, aim, now);
    else castHunt(player, state, base, targetId, now);
    return true;
  }

  function canRecast(player, skillId, now) {
    if (late.canRecast(player, skillId, now)) return true;
    if (skillId === 'thua_the_song_chuong') return awakened.canRecast(player, skillId, now);
    const state = player.martialCombat;
    if (skillId === 'luu_ky_tran') return state?.stake?.expiresAt > now;
    const { manual } = getMartialConfig(player);
    if (skillId === 'pulse' && manual === 'di_ky_tran_do') return state?.formation?.expiresAt > now && !state.formation.moved;
    if (skillId === 'strike' && manual === 'tam_tuc_thu_quyen') return state?.beastMark?.expiresAt > now;
    return false;
  }

  function retireFlags(player, key) {
    if (late.retireFlags(player, key)) return true;
    const state = player.martialCombat;
    for (const name of ['flags', 'formation']) {
      if (state?.[name]?.key !== key) continue;
      if (state[name].eventId) endEffect(state[name].eventId);
      state[name] = null;
      return true;
    }
    return false;
  }

  return {
    cast, clear, step, stepZone, prepareHit, finishHit, reduceHit, reduceKnockback,
    applyManualWard, absorbWard, bonusForArea, manualPulse,
    afterHurt, cleanse, applySlow, formFlags, castManual, canRecast, retireFlags, supportSucceeded: late.supportSucceeded,
    finishWarning(player, source, plan, dodged, now) {
      awakened.finishWarning(player, source, plan, dodged, now);
      late.warning(player, source, plan, dodged, now);
    },
    adjustWindup: awakened.adjustWindup, cooldownFor: awakened.cooldownFor,
    stepAwakeZones: awakened.stepZones,
    stepLateZones: late.stepAfterMonsters,
    moveScale: (player, now) => (player.martialCombat?.hasteUntil > now ? 1.18 : 1) * late.moveScale(player, now),
    rooted: (player, now) => late.rooted(player, now) || player.martialCombat?.guard?.expiresAt > now || player.martialCombat?.pending?.skill.id === 'chan_bo_khai_lo' ||
      player.martialCombat?.awake?.rootUntil > now,
  };
}
