const at = ({ x, y }) => ({ x, y });
const span = (from, to) => Math.hypot(to.x - from.x, to.y - from.y);
const scope = entity => entity.owner ?? null;
const passiveIs = (player, id) => player.martialCombat?.passive === id;

function nearest(entities, point) {
  return entities.reduce((best, entity) => !best || span(point, entity) < span(point, best) ? entity : best, null);
}

function edges(vertices) {
  return vertices.map((from, index) => ({ fromX: from.x, fromY: from.y, ...vertices[(index + 1) % vertices.length] }));
}

export function createAwakenedCombat({
  stateOf, visible, monsters, visibleMonster, findTarget, inSanctuary,
  bounded, mapOf, show, endEffect, ready, spend, restore, hit, note,
  groundPoint, direction, offset, inLane, project, crossesFence, beginFlight, beginReturn,
}) {
  function awakeFor(player, now) {
    return stateOf(player, now).awake ??= {};
  }

  function reveal(player, skill, entity, now, duration, personal = false, extend = false) {
    const audience = personal ? player.id : scope(entity);
    if (entity.mirage) {
      show(player, skill, 'false', { ...at(entity), shape: 'mark', radius: 21, targetId: entity.id }, 700, audience);
      return false;
    }
    if (!extend && !entity.mirages?.size && !(entity.revealUntil > now)) return false;
    if (!(entity.revealEpochUntil > now)) {
      entity.revealEpoch = (entity.revealEpoch || 0) + 1;
      entity.revealEpochUntil = now + duration;
    }
    if (personal) (entity.revealBy ??= new Map()).set(player.id, now + duration);
    else entity.revealUntil = Math.max(entity.revealUntil || 0, now + duration);
    show(player, skill, 'reveal', { ...at(entity), shape: 'mark', radius: 23, targetId: entity.id }, duration, audience);
    return true;
  }

  function geometryFor(player, skill, center, target) {
    const directionOfCast = direction(player, center, player.facing);
    const bound = point => bounded(point, mapOf(player));
    const startsAt = { fromX: player.x, fromY: player.y, radius: skill.splash, targetId: target?.id };
    if (skill.id === 'chieu_mach_tinh_do') return {
      ...startsAt, ...bound(offset(player, directionOfCast, skill.range)), radius: skill.range, spread: skill.spread,
    };
    if (skill.id === 'dinh_anh_tran') {
      const heading = Math.atan2(directionOfCast.y, directionOfCast.x);
      const vertices = [0, 1, 2].map(index => {
        const angle = heading + index * Math.PI * 2 / 3;
        return bound(offset(center, { x: Math.cos(angle), y: Math.sin(angle) }, skill.splash));
      });
      return { ...startsAt, ...at(center), vertices };
    }
    if (skill.id === 'chieu_anh_kiem' || skill.id === 'thua_the_song_chuong') {
      return { ...startsAt, ...bound(offset(player, directionOfCast, Math.min(skill.range + 30, span(player, center) + 18))) };
    }
    return { ...startsAt, ...at(center) };
  }

  function inside(skill, geometry, entity) {
    if (skill.shape === 'cone') {
      const { forward, sideways } = project(geometry, entity);
      return forward >= 0 && forward * forward + sideways * sideways <= geometry.radius * geometry.radius &&
        Math.abs(Math.atan2(sideways, forward)) <= geometry.spread / 2;
    }
    if (skill.id === 'tam_tung_lenh' || skill.shape === 'lane') return inLane(geometry, entity);
    return span(geometry, entity) <= geometry.radius;
  }

  function cast(player, skill, targetId, aim, now) {
    const shared = stateOf(player, now);
    const state = awakeFor(player, now);
    if (skill.id === 'thua_the_song_chuong' && state.palms && player.martialCooldown[skill.id] > now) {
      if (!canRecast(player, skill.id, now)) return;
      const target = monsters.get(state.palms.targetId);
      if (targetId && targetId !== target.id) return note('Chưởng thứ hai phải đánh đúng nguồn vừa hạ thế.', player.id);
      state.palms = null;
      const geometry = geometryFor(player, skill, target, target);
      show(player, skill, 'impact', { ...geometry, echo: true }, 540, scope(target));
      hit(player, target, skill.id, skill, { direct: true, factor: 1.34, castKey: skill.id + ':reply:' + now });
      return;
    }
    if (shared.pending || shared.guard || state.windup || inSanctuary(player) ||
        player.energy < skill.cost || player.martialCooldown[skill.id] > now) return;
    const target = skill.aim === 'ground' ? null : findTarget(player, skill.range, targetId, true);
    const center = skill.aim === 'ground' ? groundPoint(player, skill, targetId, aim) : target;
    if (!center) return note(skill.aim === 'ground' ? 'Chọn điểm đất trong tầm chiêu.' : 'Chọn một mục tiêu trong tầm chiêu.', player.id);
    const geometry = geometryFor(player, skill, center, target);
    const covered = visible(player).filter(entity => inside(skill, geometry, entity));
    const exact = target ?? covered.find(entity => entity.id === targetId);
    const audience = exact ? scope(exact) : covered.some(entity => !entity.owner) ? null : covered[0]?.owner ?? null;
    const windup = adjustWindup(player, skill.id, skill.windup, target, now);
    if (skill.id === 'tam_tung_lenh') beginFlight(shared, player);
    player.energy -= skill.cost;
    player.martialCooldown[skill.id] = now + skill.cooldown;
    player.battleUntil = now + 2300;
    if (skill.id === 'thua_the_song_chuong') state.rootUntil = now + windup;
    state.windup = {
      skill, geometry, targetId: exact?.id, audience, readyAt: now + windup,
      castKey: skill.id + ':' + now, eventId: show(player, skill, 'windup', geometry, windup, audience),
    };
  }

  function resolve(player, state, pending, now) {
    const { skill, geometry, targetId, audience, castKey, second } = pending;
    const selected = monsters.get(targetId);
    const targets = visible(player).filter(entity => scope(entity) === audience && inside(skill, geometry, entity));
    if (skill.id === 'chieu_mach_tinh_do' && !second) {
      for (const entity of targets) if (!entity.mirage) reveal(player, skill, entity, now, 1680);
      state.windup = {
        ...pending, second: true, readyAt: now + 320,
        eventId: show(player, skill, 'windup', { ...geometry, scanned: true }, 320, audience),
      };
      return;
    }
    if (skill.id === 'hien_hinh_phu' || skill.id === 'dinh_anh_tran') {
      if (state.zone) endEffect(state.zone.eventId);
      state.zone = {
        ...pending,
        expiresAt: now + skill.duration,
        readings: new Map(),
        eventId: show(player, skill, 'zone', geometry, skill.duration, audience),
        edges: geometry.vertices ? edges(geometry.vertices) : null,
      };
      return;
    }
    show(player, skill, 'impact', geometry, 520, audience);
    if (skill.id === 'tam_tung_lenh') {
      const contact = targets.includes(selected) ? selected : nearest(targets, { x: geometry.fromX, y: geometry.fromY });
      const wait = contact?.mirage ? 410 : 0;
      if (contact?.mirage) {
        reveal(player, skill, contact, now, 700);
        if (passiveIs(player, 'bien_tung') && ready(player, 'bien_tung', now)) {
          spend(player, 'bien_tung', now, 4350);
          state.traceReturn = { ...at(contact), audience, at: now + wait + 260 };
        }
      } else if (contact) {
        reveal(player, skill, contact, now, 2000);
        hit(player, contact, skill.id, skill, { direct: true, castKey });
      }
      beginReturn(stateOf(player, now), contact || geometry, player, now + wait);
      return;
    }
    if (skill.id === 'chieu_mach_tinh_do') {
      for (const body of targets) if (!body.mirage) {
        hit(player, body, skill.id, skill, { direct: false, castKey, center: at(geometry) });
      }
      return;
    }
    if (!targets.includes(selected)) return;
    if (selected.mirage) {
      if (skill.id === 'chieu_anh_kiem') reveal(player, skill, selected, now, 700);
      return;
    }
    if (skill.id === 'chieu_anh_kiem') reveal(player, skill, selected, now, 2300, true);
    if (hit(player, selected, skill.id, skill, { direct: true, castKey }) && skill.id === 'thua_the_song_chuong') {
      state.palms = {
        targetId: selected.id, expiresAt: now + 5300,
        openUntil: selected.lastResolvedAt > now - 900 && selected.staggerUntil > now ? selected.lastResolvedAt + 900 : 0,
      };
    }
  }

  function stepZones(player, now) {
    const state = player.martialCombat?.awake;
    const zone = state?.zone;
    if (!zone) return;
    const { skill, geometry, audience, castKey, readings } = zone;
    const targets = visible(player).filter(entity => scope(entity) === audience);
    if (zone.expiresAt <= now) {
      state.zone = null;
      if (!zone.edges) {
        show(player, skill, 'impact', geometry, 480, audience);
        for (const entity of targets) if (!entity.mirage && span(geometry, entity) <= geometry.radius * .7) {
          hit(player, entity, skill.id, skill, { direct: false, castKey, center: at(geometry) });
        }
      }
      return;
    }
    for (const entity of targets) {
      if (!zone.edges) {
        if (readings.has(entity.id) || span(geometry, entity) > geometry.radius) continue;
        readings.set(entity.id, at(entity));
        reveal(player, skill, entity, now, 1750);
        continue;
      }
      const previous = readings.get(entity.id);
      const seen = previous?.seen ?? new Set();
      readings.set(entity.id, { ...at(entity), seen });
      if (!previous || seen.size >= 2) continue;
      zone.edges.forEach((edge, index) => {
        if (crossesFence(edge, previous, entity)) seen.add(index);
      });
      if (!seen.size) continue;
      if (!entity.mirage && !state.track && passiveIs(player, 'vong_mach') && (entity.revealUntil > now || entity.mirages?.size) &&
          ready(player, 'vong_mach', now)) {
        state.track = { id: entity.id, expiresAt: now + 1200 };
        spend(player, 'vong_mach', now, 3650);
        show(player, { id: 'vong_mach', shape: 'mark' }, 'reveal',
          { ...at(entity), targetId: entity.id, fromX: previous.x, fromY: previous.y, radius: 18 }, 1200, player.id);
      }
      if (seen.size < 2) continue;
      reveal(player, skill, entity, now, 2000);
      if (!entity.mirage) hit(player, entity, skill.id, skill, { direct: false, castKey, center: at(geometry) });
    }
  }

  function step(player, state, now) {
    const awake = state.awake;
    if (state.passive === 'quan_tuc') {
      const source = visible(player).find(entity => entity.intent && span(player, entity) <= 145 &&
        (entity.intent.zones.length > 1 || entity.intent.zones.some(zone => zone.shape !== 'lane')));
      if (source) awakeFor(player, now).readWarning = { id: source.id, resolvesAt: source.intent.resolvesAt };
    }
    if (awake?.windup?.readyAt <= now) {
      const pending = awake.windup;
      awake.windup = null;
      resolve(player, awake, pending, now);
    }
    if (awake?.palms && (awake.palms.expiresAt <= now ||
        (awake.palms.openUntil && (awake.palms.openUntil <= now || !canRecast(player, 'thua_the_song_chuong', now))))) {
      awake.palms = null;
    }
    if (awake?.track?.expiresAt <= now) awake.track = null;
    if (awake?.traceReturn?.at <= now) {
      const trace = awake.traceReturn;
      awake.traceReturn = null;
      restore(player, 10);
      show(player, { id: 'bien_tung', shape: 'mark' }, 'false', { x: trace.x, y: trace.y, radius: 17 }, 460, trace.audience);
    }
  }

  function finishWarning(player, source, plan, dodged, now) {
    const passive = player.martialCombat?.passive;
    const awake = player.martialCombat?.awake;
    if (awake?.palms?.targetId === source.id && awake.palms.expiresAt > now) {
      awake.palms.openUntil = now + 900;
      show(player, { id: 'thua_the_song_chuong', shape: 'mark' }, 'zone',
        { ...at(source), radius: 22, targetId: source.id, echo: true }, 900, player.id);
    }
    if (passive === 'thinh_kiem' && !plan.mirage && (plan.lockedDash || plan.dash) && dodged && ready(player, passive, now)) {
      awakeFor(player, now).swordRead = { id: source.id, expiresAt: now + 2000 };
      show(player, { id: passive, shape: 'lane' }, 'zone',
        { ...at(source), fromX: player.x, fromY: player.y, radius: 10, targetId: source.id }, 580, player.id);
    }
    if (passive === 'quan_tuc' && awake?.readWarning?.id === source.id && awake.readWarning.resolvesAt === plan.resolvesAt &&
        ready(player, passive, now)) {
      awake.recovery = { id: source.id, expiresAt: now + Math.min(plan.staggerMs, 1300) };
      show(player, { id: passive, shape: 'mark' }, 'zone', { ...at(player), radius: 19 }, 600, player.id);
    }
  }

  function adjustWindup(player, skillId, duration, source, now) {
    const state = player.martialCombat?.awake;
    if (!state || !duration) return duration;
    if (skillId !== 'basic' && skillId !== 'heal' && passiveIs(player, 'minh_mach') && state.focusUntil > now) {
      state.focusUntil = 0;
      return Math.max(85, duration - 170);
    }
    if (passiveIs(player, 'quan_tuc') && state.recovery && state.recovery.id === source?.id && state.recovery.expiresAt > now) {
      state.recovery = null;
      spend(player, 'quan_tuc', now, 3900);
      state.rootUntil = now + Math.max(65, duration - 125);
      return Math.max(65, duration - 125);
    }
    return duration;
  }

  function matchesSword(player, body, kind, now) {
    const state = player.martialCombat?.awake;
    return passiveIs(player, 'thinh_kiem') && kind && kind !== 'heal' &&
      state?.swordRead?.id === body.id && state.swordRead.expiresAt > now;
  }

  function finishHit(player, body, reading, now, kind) {
    const passive = player.martialCombat?.passive;
    if (reading) {
      awakeFor(player, now).swordRead = null;
      spend(player, 'thinh_kiem', now, 4150);
      show(player, { id: 'thinh_kiem', shape: 'mark' }, 'impact',
        { ...at(body), radius: 22, targetId: body.id }, 480, scope(body));
    }
    if (passive === 'minh_mach' && kind !== 'basic' && body.mirages?.size && ready(player, passive, now)) {
      awakeFor(player, now).focusUntil = now + 2600;
      spend(player, passive, now, 4600);
      show(player, { id: passive, shape: 'mark' }, 'impact', { ...at(player), radius: 21 }, 420, player.id);
    }
    if (passive === 'trien_minh' && kind !== 'basic' && body.revealUntil > now) {
      const state = awakeFor(player, now);
      if (!state.markCharge || state.markCharge.id !== body.id || state.markCharge.epoch !== body.revealEpoch) {
        state.markCharge = { id: body.id, epoch: body.revealEpoch, expiresAt: now + 2000 };
      }
    }
    const state = player.martialCombat?.awake;
    if (passive === 'vong_mach' && kind === 'strike' && state?.track?.id === body.id && state.track.expiresAt > now) {
      state.track = null;
      state.refundStrike = true;
    }
  }

  function extendMark(player, body, skill, now) {
    const state = player.martialCombat?.awake;
    const charge = state?.markCharge;
    if (!passiveIs(player, 'trien_minh') || charge?.id !== body.id || charge.expiresAt <= now) return;
    charge.expiresAt = 0;
    reveal(player, skill, body, now, skill.duration, false, true);
  }

  function cooldownFor(player, kind, cooldown) {
    const awake = player.martialCombat?.awake;
    if (kind !== 'strike' || !awake?.refundStrike) return cooldown;
    awake.refundStrike = false;
    return Math.ceil(cooldown * .66);
  }

  function canRecast(player, id, now) {
    if (id !== 'thua_the_song_chuong' || inSanctuary(player)) return false;
    const palms = player.martialCombat?.awake?.palms;
    const body = monsters.get(palms?.targetId);
    return Boolean(palms?.openUntil > now && body && visibleMonster(player, body) && span(player, body) <= 132);
  }

  function clear(state) {
    if (state.awake?.windup?.eventId) endEffect(state.awake.windup.eventId);
    if (state.awake?.zone?.eventId) endEffect(state.awake.zone.eventId);
  }

  return { cast, step, stepZones, adjustWindup, finishWarning, matchesSword, finishHit, extendMark, cooldownFor, canRecast, clear };
}
