import { inEncounterZone } from './encounters.mjs';
import { getMartialConfig } from './martial.mjs';

const at = ({ x, y }) => ({ x, y });
const range = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const ownerOf = target => target?.owner ?? null;
const centerOf = points => ({
  x: points.reduce((sum, p) => sum + p.x, 0) / points.length,
  y: points.reduce((sum, p) => sum + p.y, 0) / points.length,
});
const cross = (a, b, p) => (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
const dot = (a, b) => a.x * b.x + a.y * b.y;
const edgesOf = vertices => vertices.map((p, i) => ({
  fromX: p.x, fromY: p.y, ...vertices[(i + 1) % vertices.length], radius: 8,
}));
const polyContains = (vertices, p) => {
  const sides = vertices.map((v, i) => cross(v, vertices[(i + 1) % vertices.length], p));
  return sides.every(n => n >= 0) || sides.every(n => n <= 0);
};
const track = (from, to, radius) => ({ ...at(to), fromX: from.x, fromY: from.y, radius });
const PHAP_MULTI = new Set(['liet_khong_loi', 'tinh_hoa_giao_lien', 'thien_hoa_luu_tinh', 'cuu_tieu_giang_loi']);
const LATE_COMPANION = new Set(['dan_lo_lenh', 'song_tuyen_hop_vay', 'tam_diem_truy_kich', 'dap_loi_hoi_nha']);
const OLDER_COMPANION = new Set(['strike', 'pulse', 'boc_anh_lenh', 'hoanh_dieu_lenh', 'phan_lo_lenh', 'tam_tung_lenh']);

export function createLateCombat({
  stateOf, visible, visibleMonster, players, monsters, findTarget, supportTarget, mapOf, inSanctuary, bounded,
  show, endEffect, ready, spend, restore, hit, note, record, direction, offset, inLane, crossesFence, isNormal,
}) {
  const lateOf = (player, now) => stateOf(player, now).late ??= { jobs: [], marks: new Map(), steps: 0 };
  const equipped = player => getMartialConfig(player).passive;
  const live = entity => entity && !entity.deadUntil && entity.active !== false;
  const real = player => visible(player).filter(entity => !entity.mirage && entity.hp > 0);
  const within = (player, audience) => real(player).filter(entity => ownerOf(entity) === audience);
  const entity = (player, id, audience) => {
    const target = monsters.get(id);
    return target && !target.mirage && target.hp > 0 && visibleMonster(player, target) && ownerOf(target) === audience ? target : null;
  };
  const place = (player, p) => bounded(p, mapOf(player));

  function pass(player, id, now, cooldown, value = player) {
    spend(player, id, now, cooldown);
    show(player, { id, shape: 'mark' }, 'impact', { ...at(value), radius: 21 }, 480, player.storyEncounter?.owner ?? null);
  }

  function markTarget(player, state, entry, target, now, lesser = false) {
    const old = state.marks.get(target.id);
    if (old) endEffect(old.eventId);
    const mark = { targetId: target.id, expiresAt: now + (lesser ? 2650 : 3900), cost: entry.skill.cost,
      strength: lesser ? .10 : .21, single: !lesser, audience: entry.audience };
    mark.eventId = show(player, entry.skill, 'zone', { ...at(target), radius: lesser ? 16 : 29, targetId: target.id }, mark.expiresAt - now, entry.audience);
    state.marks.set(target.id, mark);
  }

  function inscribe(player, state, entry, now) {
    const body = entity(player, entry.targetId, entry.audience);
    if (entry.skill.id === 'song_phu_lien_an') {
      if (!body || range(player, body) > entry.skill.range + 14) return;
      strike(player, entry, body, 1, false);
      if (body.hp <= 0) return;
      markTarget(player, state, entry, body, now);
      const side = { x: 0, y: 48 };
      const p = place(player, { x: body.x + side.x, y: body.y + side.y });
      if (state.spareSeal) endEffect(state.spareSeal.eventId);
      state.spareSeal = { ...entry, primary: body.id, geometry: { ...p, radius: 31 }, expiresAt: now + 2200 };
      state.spareSeal.eventId = show(player, entry.skill, 'zone', state.spareSeal.geometry, 2200, entry.audience);
      return;
    }
    const selected = [...state.marks.values()].map(mark => entity(player, mark.targetId, entry.audience))
      .filter(m => m && range(player, m) <= entry.skill.range)
      .sort((a, b) => range(player, a) - range(player, b)).slice(0, 3);
    if (!selected.length && body && range(player, body) <= entry.skill.range) selected.push(body);
    const damaged = new Set();
    for (const m of selected) {
      const wasMarked = state.marks.has(m.id);
      const spent = state.marks.get(m.id);
      if (spent) {
        endEffect(spent.eventId);
        state.marks.delete(m.id);
      }
      const zone = { ...at(m), radius: entry.skill.splash };
      impact(player, entry, zone);
      for (const target of within(player, entry.audience).filter(target => range(m, target) <= zone.radius)) {
        if (damaged.has(target.id)) continue;
        damaged.add(target.id);
        strike(player, entry, target, target === m ? 1 : .58, false, zone);
      }
      if (m.hp > 0 && selected.length === 1 && !wasMarked) markTarget(player, state, entry, m, now);
    }
  }

  function placeField(player, state, entry, now) {
    const { skill, point, geometry, audience } = entry;
    if (state.zone) endEffect(state.zone.eventId);
    const duration = skill.id === 'giai_ach_phu' ? 1600 : skill.id === 'hoan_nhan_tran' ? 3900 : 5000;
    const zone = { ...entry, expiresAt: now + duration, next: now + 500, pulses: 0, visits: new Map(), previous: new Map(), warded: new Set() };
    if (skill.id === 'bat_mon_tran_vuc') {
      zone.geometry = {
        ...geometry, vertices: Array.from({ length: 8 }, (_, index) =>
          place(player, offset(point, { x: Math.cos(Math.PI * index / 4), y: Math.sin(Math.PI * index / 4) }, skill.splash))),
        holes: [0, 4],
      };
    } else if (skill.shape === 'triangle') {
      zone.geometry = { ...geometry, vertices: [[-54,-39], [54,-39], [0,65]].map(([x,y]) => place(player, { x: point.x + x, y: point.y + y })) };
    } else if (skill.id === 'am_duong_ho_tran') {
      const h = direction(entry.start, point, player.facing);
      const side = { x: -h.y, y: h.x };
      zone.geometry = { ...geometry, centers: [-63, 63].map(span => place(player, offset(point, side, span))) };
    }
    zone.edges = zone.geometry.vertices ? edgesOf(zone.geometry.vertices) : null;
    zone.eventId = show(player, skill, 'zone', zone.geometry, duration, audience);
    state.zone = zone;
    if (zone.geometry.vertices?.length === 3) {
      record(player, { type: 'flags', points: zone.geometry.vertices, key: zone.key, expires: zone.expiresAt, effectId: zone.eventId }, now);
      if (skill.id === 'hoan_nhan_tran') state.recast = { ...entry, zone, until: now + 3000 };
    }
  }

  function fieldContains(zone, who) {
    if (zone.geometry.vertices) return polyContains(zone.geometry.vertices, who);
    if (zone.geometry.centers) return zone.geometry.centers.some(center => range(center, who) <= zone.geometry.radius);
    return zone.skill.id === 'giai_ach_phu' ? inLane(zone.geometry, who) : range(zone.geometry, who) <= zone.geometry.radius;
  }

  function nearbyPlayers(player, audience) {
    if (audience) return [player];
    return [...players.values()].filter(p => live(p) && p.progress.mapId === player.progress.mapId && !p.trial && !inSanctuary(p));
  }

  function stepField(player, state, now, cleanse, preparePurity) {
    const zone = state.zone;
    if (!zone) return;
    const { skill, geometry, audience } = zone;
    if (zone.expiresAt <= now) {
      state.zone = null;
      endEffect(zone.eventId);
      return;
    }
    if (skill.id === 'giai_ach_phu') {
      for (const receiver of nearbyPlayers(player, audience)) {
        if (zone.warded.size >= 3 || zone.warded.has(receiver.id)) continue;
        const previous = zone.visits.get(receiver.id);
        zone.visits.set(receiver.id, at(receiver));
        if (!previous || range(previous, receiver) < 1 || !inLane(geometry, receiver)) continue;
        zone.warded.add(receiver.id);
        if (!cleanse(player, receiver, now)) preparePurity(player, receiver, now);
        supportSucceeded(player, now);
        impact(player, zone, { ...at(receiver), radius: 22 }, 'mark');
      }
      return;
    }
    const passive = equipped(player);
    const inside = fieldContains(zone, player);
    if (zone.edges) {
      const last = zone.previous.get(player.id);
      if (last && range(last, player) > 0.9) {
        const index = zone.edges.findIndex(edge => crossesFence(edge, last, player));
        if (index >= 0 && !zone.ownerCrossed) {
          if (inside && now - (zone.lastPulse ?? -5000) <= 420) zone.ownerEntered = index;
          if (!inside && zone.ownerEntered != null && zone.ownerEntered !== index && passive === 'ky_bo' &&
              ready(player, passive, now)) {
            zone.ownerCrossed = true;
            state.extraRange = { expiresAt: now + 3000 };
            pass(player, passive, now, 4300);
          }
        }
      }
      zone.previous.set(player.id, at(player));
    }
    if (passive === 'tran_tuc' && !inside && !zone.ownerShielded && zone.ownerBeats >= 2 && ready(player, passive, now)) {
      zone.ownerShielded = true;
      shield(player, Math.max(12, Math.round(player.maxHp * .085)), now, 1500);
      pass(player, passive, now, 4500);
    }
    const inEye = range(geometry, player) <= 28;
    if (passive === 'tru_nhan' && !zone.eyeUsed) {
      if (inEye) zone.eyeAt ??= now;
      else if (zone.eyeAt != null && now - zone.eyeAt >= 690) {
        zone.eyeUsed = true;
        zone.eyeReserve = true;
      } else zone.eyeAt = null;
    }
    if (skill.id === 'bat_mon_tran_vuc') {
      if (!zone.shifted && inEye) zone.gateAt ??= now;
      else if (!zone.shifted && zone.gateShiftAt == null) zone.gateAt = null;
      if (!zone.shifted && zone.gateAt != null && now - zone.gateAt >= 680 && zone.gateShiftAt == null) {
        zone.gateShiftAt = now + 350;
        show(player, skill, 'windup', { ...geometry, holes: [2,6] }, 350, audience);
      }
      if (zone.gateShiftAt != null && !zone.shifted && zone.gateShiftAt <= now) {
        zone.shifted = true;
        geometry.holes = [2,6];
        endEffect(zone.eventId);
        zone.eventId = show(player, skill, 'zone', geometry, zone.expiresAt - now, audience);
      }
      for (const m of within(player, audience).filter(isNormal)) {
        const previous = zone.previous.get(m.id);
        zone.previous.set(m.id, at(m));
        if (previous && zone.edges.some((edge, i) => !geometry.holes.includes(i) && crossesFence(edge, previous, m))) {
          m.slowUntil = Math.max(m.slowUntil || 0, now + 620);
        }
      }
    }
    if (skill.id === 'am_duong_ho_tran') {
      for (const receiver of nearbyPlayers(player, audience)) {
        if (!zone.warded.has(receiver.id) && range(geometry.centers[0], receiver) <= geometry.radius) {
          zone.warded.add(receiver.id);
          shield(receiver, Math.max(11, Math.round(receiver.maxHp * .08)), now, 1450, receiver === player);
          impact(player, zone, { ...at(receiver), radius: 26 }, 'mark');
        }
      }
    }
    if (zone.next > now || (skill.id === 'hoan_nhan_tran' && zone.pulses >= 2)) return;
    zone.pulses++;
    zone.next = now + 1250;
    zone.lastPulse = now;
    if (inside) zone.ownerBeats = (zone.ownerBeats || 0) + 1;
    const tail = zone.eyeReserve ? 300 : 0;
    zone.eyeReserve = false;
    if (skill.id === 'hoan_nhan_tran' || skill.id === 'am_duong_ho_tran' || tail) {
      const covered = within(player, audience).filter(m => skill.id === 'am_duong_ho_tran'
        ? range(geometry.centers[1], m) <= geometry.radius : fieldContains(zone, m));
      impact(player, zone, { ...geometry, pulse: zone.pulses });
      for (const m of covered) {
        if (isNormal(m)) m.slowUntil = Math.max(m.slowUntil || 0, now + 640 + (range(geometry, m) < 44 ? tail : 0));
        if (skill.id === 'hoan_nhan_tran' || (skill.id === 'am_duong_ho_tran' && zone.pulses === 1)) strike(player, zone, m, 1, false);
      }
    }
  }

  function companionImpact(player, state, entry, now) {
    const { skill, start, point, geometry, audience } = entry;
    const body = entity(player, entry.targetId, audience);
    const close = m => m && range(player, m) <= skill.range + 36;
    if (skill.id === 'dan_lo_lenh') {
      state.recast = { ...entry, until: now + 2000 };
      state.outbound = { ...at(point), expiresAt: now + 2000, skill, key: entry.key };
      state.outbound.eventId = show(player, skill, 'zone', { ...geometry, radius: 22 }, 2000, audience);
      return;
    }
    if (skill.id === 'dap_loi_hoi_nha') {
      const dodge = state.dodge;
      const near = range(point, player) <= 34;
      const targets = within(player, audience).filter(m => range(point, m) <= 152);
      const prey = close(body) ? body : targets.sort((a,b) => range(point,a) - range(point,b))[0];
      if (dodge && dodge.expiresAt > now && near && prey) {
        impact(player, entry, track(dodge.origin, prey, 34));
        strike(player, entry, prey);
        beginReturn(player, state, prey, skill.id, now);
      } else {
        impact(player, entry, { ...at(player), radius: 24 }, 'guard');
        shield(player, Math.max(12, Math.round(player.maxHp * .085)), now, 1400);
        beginReturn(player, state, point, skill.id, now);
      }
      return;
    }
    if (!body || !close(body)) return;
    if (skill.id === 'song_tuyen_hop_vay') {
      const side = direction(body, start, player.facing);
      const back = place(player, offset(body, side, -54));
      const touched = range(player, body) <= 108;
      impact(player, entry, { ...track(start, body, 30), centers: [start, back] });
      if (touched) strike(player, entry, body, .73);
      job(player, state, { ...entry, now }, 250, when => {
        const m = entity(player, entry.targetId, audience);
        if (m && range(back, m) <= 105 && range(player, m) <= 215) {
          const opposite = touched && dot(direction(m, player, 1), direction(m, back, 1)) <= -.5;
          impact(player, entry, track(back, m, 26));
          strike(player, entry, m, opposite ? .82 : .49);
          beginReturn(player, state, m, skill.id, when);
        }
      });
    } else {
      impact(player, entry);
      strike(player, entry, body);
      const selected = within(player, audience).filter(m => m.id !== body.id && range(body, m) <= 91)
        .sort((a,b) => range(body,a) - range(body,b)).slice(0, 2);
      for (const [index, ally] of selected.entries()) job(player, state, { ...entry, now }, 270 * (index + 1), when => {
        const m = entity(player, ally.id, audience);
        if (m && range(point, m) <= 114 && range(player, m) <= skill.range + 27) {
          impact(player, entry, track(point, m, 24));
          strike(player, entry, m, .54 - index * .09);
        }
        if (index === selected.length - 1) beginReturn(player, state, m ?? point, skill.id, when);
      });
      if (!selected.length) beginReturn(player, state, body, skill.id, now);
    }
  }

  function beginReturn(player, state, from, id, now) {
    state.returning = { ...at(from), to: at(player), began: now, until: now + 660, skill: id };
  }

  function recast(player, state, skill, targetId, aim, now) {
    const entry = state.recast;
    if (!entry || entry.skill.id !== skill.id || entry.until <= now || entry.committed) return false;
    if (skill.id === 'dan_lo_lenh') {
      const picked = findTarget(player, skill.range + 44, targetId, true);
      const body = picked || (aim && within(player, entry.audience)
        .filter(m => range(m, aim) <= 48 && range(m, entry.point) <= 168)
        .sort((a,b) => range(a,aim) - range(b,aim))[0]);
      if (!body || range(entry.point, body) > 168 || range(entry.point, player) > 263 || ownerOf(body) !== entry.audience) {
        note('Chọn một địch trong vùng lệnh chờ.', player.id);
        return true;
      }
      state.recast = null;
      if (state.outbound?.eventId) endEffect(state.outbound.eventId);
      state.outbound = null;
      const geom = track(entry.point, body, 29);
      job(player, state, { ...entry, now }, 290, when => {
        const current = entity(player, body.id, entry.audience);
        if (!current || range(entry.point, current) > 179 || range(player, current) > 278) return;
        impact(player, entry, geom);
        strike(player, entry, current);
        beginReturn(player, state, current, skill.id, when);
      }, geom);
      return true;
    }
    const selected = ground(player, aim, targetId, skill.range);
    if (!selected) return true;
    if (skill.id === 'tinh_hoa_giao_lien') {
      if (range(selected, entry.point) < 29 || range(selected, entry.point) > 142) {
        note('Tâm thứ hai phải lệch tâm đầu và còn đủ gần để giao vòng.', player.id);
        return true;
      }
      state.recast = null;
      endEffect(entry.firstEvent);
      const joined = { ...entry, now, committed: true };
      state.recast = joined;
      job(player, state, joined, 350, when => finishLens(player, state, joined, selected, when),
        { ...entry.geometry, centers: [entry.point, selected] });
      return true;
    }
    if (skill.id === 'hoan_nhan_tran') {
      const old = state.zone;
      if (old !== entry.zone) {
        state.recast = null;
        return true;
      }
      const vertices = [...old.geometry.vertices];
      const vertex = vertices.reduce((best, p, i) => range(p, selected) < range(vertices[best], selected) ? i : best, 0);
      if (range(vertices[vertex], selected) > 103 || range(vertices[vertex], selected) < 14) {
        note('Chọn vị trí dời gần một kỳ, cách vị trí cũ ít nhất 14 đơn vị.', player.id);
        return true;
      }
      vertices[vertex] = selected;
      if (Math.abs(cross(vertices[0], vertices[1], vertices[2])) < 1200) {
        note('Ba kỳ phải còn tạo thành tam giác.', player.id);
        return true;
      }
      state.recast = null;
      const geometry = { ...old.geometry, ...centerOf(vertices), vertices };
      job(player, state, { ...entry, now }, 350, when => {
        if (state.zone !== old || old.expiresAt <= when) return;
        endEffect(old.eventId);
        old.geometry = geometry;
        old.edges = edgesOf(vertices);
        old.key = skill.id + ':' + when;
        old.eventId = show(player, skill, 'zone', geometry, old.expiresAt - when, old.audience);
        record(player, { type: 'flags', points: vertices, key: old.key, expires: old.expiresAt, effectId: old.eventId }, when);
      }, geometry);
      return true;
    }
    return false;
  }

  function cast(player, skill, targetId, aim, now) {
    const state = lateOf(player, now);
    if (inSanctuary(player)) return;
    if (recast(player, state, skill, targetId, aim, now)) return;
    if (state.castUntil > now || state.travel || player.martialCooldown[skill.id] > now) return;
    const start = at(player);
    const dodge = state.dodge?.expiresAt > now;
    const boostedReach = (skill.id === 'dan_loi_nhap_kiem' && dodge ? 56 : 0) +
      (skill.realm >= 5 && player.progress.path === 'tran_tu' && state.extraRange?.expiresAt > now ? 43 : 0);
    const reach = skill.range + boostedReach;
    const target = skill.aim === 'target' ? findTarget(player, reach, targetId, true)
      : skill.aim === 'ally' ? supportTarget(player, targetId, reach) : null;
    const point = skill.aim === 'ground' ? ground(player, aim, targetId, reach) : target ? at(target) : start;
    if (!point || ((skill.aim === 'target' || skill.aim === 'ally') && !target)) {
      return note('Chọn đúng điểm hoặc mục tiêu trong tầm.', player.id);
    }
    if (skill.id === 'tieu_truyen_tong_phu' && !validRide(player, point)) {
      return note('Điểm truyền tống cần nằm trên nền chiến đấu của cùng khu vực.', player.id);
    }
    const rebate = state.costCut;
    const discounted = rebate?.expiresAt > now &&
      ((equipped(player) === 'hoi_bo_giau_kiem' && skill.aim === 'target' && skill.range >= 150) || equipped(player) === 'tang_ky');
    const cost = Math.max(0, skill.cost - (discounted ? 7 : 0));
    if (player.energy < cost) return;
    if (boostedReach && player.progress.path === 'tran_tu') state.extraRange = null;
    if (discounted) state.costCut = null;
    const ref = target || (targetId && findTarget(player, reach + 30, targetId, true));
    const audience = skill.aim === 'ally' ? (target === player ? player.storyEncounter?.owner ?? null : null)
      : ref ? ownerOf(ref) : audienceAt(player, point, skill.splash);
    const geometry = track(start, point, skill.splash);
    const entry = { skill, point, start, geometry: { ...geometry, targetId: target?.id }, targetId: target?.id ?? ref?.id, audience,
      now, key: skill.id + ':' + now, dodge, mobileFocus: state.mobileFocus > now };
    if (['liet_khong_loi', 'tinh_hoa_giao_lien', 'thien_hoa_luu_tinh'].includes(skill.id)) {
      entry.interruptBefore = now + skill.windup;
    }
    if (skill.aim === 'ground' && entry.mobileFocus) state.mobileFocus = 0;
    player.energy -= cost;
    player.martialCooldown[skill.id] = now + skill.cooldown;
    player.battleUntil = now + 2300;

    if (skill.id === 'ho_mach_lien_than' || skill.id === 'thua_loi_tran_bo') {
      const receiver = target || player;
      const watched = findTarget(player, 250, null, false);
      const heading = watched ? direction(receiver, watched, player.facing) : {x:player.facing, y:0};
      const g = track(receiver, place(player, offset(receiver, heading, 42)), skill.splash);
      state.guard = { ...entry, heading, geometry: g, receiverId: receiver.id, expiresAt: now + 650 };
      state.guard.eventId = show(player, skill, 'zone', g, 650, audience);
      return;
    }
    if (skill.id === 'tinh_hoa_giao_lien') {
      state.recast = { ...entry, until: now + 1200 };
      const waiting = state.recast;
      waiting.firstEvent = show(player, skill, 'windup', entry.geometry, 1200, audience);
      job(player, state, entry, 1200, when => finishLens(player, state, waiting, null, when), entry.geometry);
      return;
    }
    if (PHAP_MULTI.has(skill.id)) {
      lights(player, state, entry);
      return;
    }
    if (skill.id === 'tam_phong_doan_mach') {
      for (const [index, delay] of [280, 610, 940].entries()) job(player, state, entry, delay, when => {
        const body = entity(player, entry.targetId, audience);
        if (!body || range(player, body) > reach) return;
        impact(player, entry, { ...track(player, body, 22), pulse: index + 1 });
        strike(player, entry, body, index === 2 && body.staggerUntil > when ? 1.24 : 1);
      }, { ...entry.geometry, pulse: index + 1 });
      return;
    }
    state.castUntil = now + skill.windup;
    if (skill.id === 'song_phong_hop_kiem') {
      entry.geometry = { ...entry.geometry,
        centers: [-38, 38].map(y => place(player, { x: start.x, y: start.y + y })) };
    }
    const resolve = when => {
      if (player.progress.path === 'ngu_thu') companionImpact(player, state, entry, when);
      else if (player.progress.path === 'tran_tu' || skill.id === 'giai_ach_phu') placeField(player, state, entry, when);
      else if (skill.id === 'song_phu_lien_an' || skill.id === 'lien_hoan_pha_an') inscribe(player, state, entry, when);
      else turn(player, state, entry, when);
    };
    job(player, state, entry, skill.windup, resolve, entry.geometry);
  }

  function canRecast(player, id, now) {
    const recast = player.martialCombat?.late?.recast;
    return Boolean(recast?.until > now && !recast.committed && recast.skill.id === id &&
      (id !== 'hoan_nhan_tran' || player.martialCombat.late.zone === recast.zone));
  }

  function retireFlags(player, key) {
    const state = player.martialCombat?.late;
    if (!key || state?.zone?.key !== key) return false;
    endEffect(state.zone.eventId);
    if (state.recast?.zone === state.zone) state.recast = null;
    state.zone = null;
    return true;
  }

  function beforeHit(player, target, kind, direct, now) {
    const passive = equipped(player);
    const state = player.martialCombat?.late;
    if (!state) return {};
    let scale = 1;
    let pierce = state.breakArmor?.targetId === target.id && state.breakArmor.expiresAt > now ? .25 : 0;
    const mark = direct && state.marks.get(target.id);
    if (passive === 'tang_kiem_ho_mach' && direct && kind !== 'basic' && state.wardCut?.expiresAt > now) {
      scale += .19;
      state.wardCut = null;
    }
    if (mark && mark.expiresAt > now) {
      scale += mark.strength;
      state.marks.delete(target.id);
      endEffect(mark.eventId);
      if (passive === 'hoi_van' && ready(player, passive, now)) {
        state.sealTrace = now + 3000;
        pass(player, passive, now, 4200);
      }
    }
    if (passive === 'nhat_tam_kiem_y' && direct && state.focus?.id === target.id && state.focus.expiresAt > now &&
        kind !== 'basic' && ready(player, passive, now)) {
      state.focus = null;
      state.lastArt = null;
      pierce = Math.max(.45, pierce);
      pass(player, passive, now, 4900, target);
    }
    if (passive === 'chuyen_kinh' && kind === 'basic' && state.absorbed?.expiresAt > now && range(player, target) <= 125 &&
        ready(player, passive, now)) {
      scale += Math.min(.33, state.absorbed.amount / 230);
      state.absorbed = null;
      pass(player, passive, now, 4800, target);
    }
    if (passive === 'trong_lenh' && direct && LATE_COMPANION.has(kind) &&
        state.focus?.id === target.id && state.focus.expiresAt > now && ready(player, passive, now)) {
      scale += .24;
      state.focus = null;
      state.lastArt = null;
      pass(player, passive, now, 4500, target);
    }
    return { scale, pierce };
  }

  function afterHit(player, target, kind, direct, now) {
    const passive = equipped(player);
    if (!passive || !kind || kind === 'heal') return;
    if (passive === 'hoi_bo_giau_kiem' && direct && kind !== 'basic' && range(player, target) <= 120 &&
        ready(player, passive, now)) {
      lateOf(player, now).closeCut = { id: target.id, from: at(player), expiresAt: now + 850 };
    }
    if (passive === 'nhat_tam_kiem_y' || passive === 'trong_lenh') {
      const state = lateOf(player, now);
      if (state.focus && state.focus.id !== target.id) state.focus = null;
      if (kind !== 'basic' && (passive === 'nhat_tam_kiem_y' || LATE_COMPANION.has(kind) || OLDER_COMPANION.has(kind))) {
        const last = state.lastArt;
        if (last?.id === target.id && last.kind !== kind && now - last.at <= 4000 && ready(player, passive, now)) {
          state.focus = { id: target.id, expiresAt: now + 2800 };
        }
        state.lastArt = { id: target.id, kind, at: now };
      }
    }
    if (passive === 'tich_loi_tang_phong' && direct) {
      const state = player.martialCombat?.late;
      if (state?.doubleDodge?.expiresAt > now && ready(player, passive, now)) {
        state.doubleDodge = null;
        restore(player, 13);
        pass(player, passive, now, 4600);
      }
    }
    if (passive === 'kim_cot_hoi_luc' && target.staggerUntil > now) {
      const state = player.martialCombat?.late;
      if (state?.caught?.id === target.id && state.caught.expiresAt > now && ready(player, passive, now)) {
        state.caught = null;
        shield(player, Math.max(14, Math.round(player.maxHp * .105)), now, 1800);
        pass(player, passive, now, 5500);
      }
    }
  }

  function warning(player, source, plan, dodged, now) {
    const passive = equipped(player);
    if (!dodged && !player.martialCombat?.late?.zone) return;
    const state = lateOf(player, now);
    if (dodged) {
      state.dodge = { origin: at(plan.targetStart ?? player), expiresAt: now + 3000 };
      if (passive === 'chuyen_mach' && ready(player, passive, now)) {
        pass(player, passive, now, 3600);
        state.mobileFocus = now + 3000;
      }
      if (passive === 'tich_loi_tang_phong' && ready(player, passive, now)) {
        const prior = state.firstDodge;
        const id = source.id + ':' + plan.resolvesAt;
        if (prior?.id !== id && prior?.expiresAt > now && !state.doubleDodge) {
          state.doubleDodge = { expiresAt: now + 3000 };
          state.firstDodge = null;
        } else state.firstDodge = { id, expiresAt: now + 5000 };
      }
      if (player.latePurity?.expiresAt > now) {
        player.hp = Math.min(player.maxHp, player.hp + Math.max(7, Math.round(player.maxHp * .045)));
        delete player.latePurity;
        show(player, { id: 'quy_tinh', shape: 'mark' }, 'impact', { ...at(player), radius: 21 }, 480, player.id);
      }
      if (passive === 'tang_ky' && state.zone && state.zone.expiresAt > now && state.zone.geometry.vertices?.some(p => range(p, player) <= 62) &&
          ready(player, passive, now)) {
        state.costCut = { expiresAt: now + 4000 };
        pass(player, passive, now, 4900);
      }
      if (passive === 'hoi_anh' && (state.returning?.until > now || player.martialCombat.beastReturnAt > now) &&
          ready(player, passive, now)) {
        const pos = at(plan.targetStart ?? player);
        const eco = { id: passive, shape:'companion' };
        const eventId = show(player, eco, 'zone', { ...track(player,pos,27), radius:27 }, 1200, ownerOf(source));
        state.dodgeShadow = { ...pos, expiresAt: now + 1200, audience: ownerOf(source), eventId };
        spend(player, passive, now, 4500);
      }
      if (passive === 'ho_menh_dong_hanh' && state.outbound?.expiresAt > now && range(player, state.outbound) >= 45 &&
          ready(player, passive, now)) {
        state.meetUntil = now + 2000;
        beginReturn(player, state, state.outbound, state.outbound.skill.id, now);
      }
    }
    const zone = state.zone;
    if (zone?.skill.id === 'dan_kiep_hoan_tran' && !zone.caught && zone.expiresAt > now &&
        zone.audience === ownerOf(source) && plan.zones.some(area => zone.geometry.vertices.some(p => inEncounterZone(area,p)))) {
      zone.caught = true;
      const entry = { ...zone, now };
      job(player, state, entry, 600, when => {
        if (state.zone !== zone || zone.expiresAt <= when) return;
        impact(player, zone);
        for (const m of within(player, zone.audience).filter(m => polyContains(zone.geometry.vertices,m))) strike(player,zone,m,1,false);
      });
    }
  }

  function guardClosed(player, heading, now) {
    if (equipped(player) !== 'thoat_tan' || !ready(player, 'thoat_tan', now)) return;
    lateOf(player, now).leaveGuard = { heading, origin: at(player), expiresAt: now + 1000 };
  }

  function held(player, source, amount, now, isGuard = false) {
    const passive = equipped(player);
    if (amount <= 0 || !source || !passive) return;
    const state = lateOf(player, now);
    if (passive === 'chuyen_kinh' && ready(player, passive, now)) state.absorbed = { amount, expiresAt: now + 2000 };
    if (isGuard && passive === 'du_kinh_tru_dia' && amount >= 9 && player.hp >= player.maxHp / 2 &&
      ready(player, passive, now)) state.stable = { start: at(player), began: now, readyAt: now + 400 };
    if (isGuard && source.intent && passive === 'kim_cot_hoi_luc' && ready(player, passive, now)) {
      state.caught = { id: source.id, expiresAt: now + 3000 };
    }
  }

  function fullShield(player, source, absorbed, incoming, now) {
    if (source && absorbed > 0 && absorbed >= incoming && player.ownWard &&
        equipped(player) === 'tang_kiem_ho_mach' && ready(player, 'tang_kiem_ho_mach', now)) {
      player.ownWard = false;
      lateOf(player, now).wardCut = { expiresAt: now + 2000 };
      pass(player, 'tang_kiem_ho_mach', now, 4750);
    }
    held(player, source, absorbed, now);
  }

  function reduceGuard(receiver, source, incoming, now) {
    if (!source || incoming <= 0) return 0;
    for (const caster of players.values()) {
      if (!live(caster) || caster.progress.mapId !== receiver.progress.mapId || range(caster, receiver) > 122 ||
          (source.owner && source.owner !== caster.id)) continue;
      const state = caster.martialCombat?.late;
      const guard = state?.guard;
      if (guard?.receiverId !== receiver.id || guard.expiresAt <= now) continue;
      const heading = direction(receiver, source, 1);
      if (dot(guard.heading, heading) < .54) continue;
      if (guard.skill.id === 'thua_loi_tran_bo' && !source.intent) continue;
      state.guard = null;
      endEffect(guard.eventId);
      const capacity = Math.min(Math.round(receiver.maxHp * .19), Math.round(incoming * .68));
      const caught = Math.max(1,Math.min(incoming,capacity));
      impact(caster, guard, { ...at(receiver), radius: 32 }, 'mark');
      held(caster, source, caught, now, true);
      record(caster, { type:'guard', amount:caught, source }, now);
      if (guard.skill.id === 'thua_loi_tran_bo') {
        job(caster, state, { ...guard, now }, 95, () => {
          const g = { ...at(caster), radius: 92 };
          impact(caster, guard,g,'circle');
          for (const m of within(caster, ownerOf(source)).filter(m => range(caster,m) <= 92)) strike(caster,guard,m,1,false,g);
        });
      }
      return caught;
    }
    const state = receiver.martialCombat?.late;
    if (equipped(receiver) === 'dong_tam_ho_chu' && incoming >= 18 && state?.companionWard?.expiresAt > now &&
        ready(receiver, 'dong_tam_ho_chu', now)) {
      state.companionWard=null;
      pass(receiver,'dong_tam_ho_chu',now,4900);
      return Math.min(Math.round(incoming * .3), Math.round(receiver.maxHp * .08));
    }
    return 0;
  }

  function lifted(caster, receiver, now) {
    const passive = equipped(caster);
    if (passive === 'giai_trien' && caster === receiver && ready(caster, passive, now)) {
      lateOf(caster, now).clearRun = { from: at(caster), expiresAt: now + 2000 };
    } else if (passive === 'quy_tinh' && receiver.lateWarningSlow > now && ready(caster, passive, now)) {
      receiver.latePurity = { expiresAt: now + 4000 };
      pass(caster, passive, now, 4800, receiver);
    }
    supportSucceeded(caster, now);
  }

  function supportSucceeded(caster, now) {
    const state = caster.martialCombat?.late;
    if (equipped(caster) !== 'hoi_van' || !(state?.sealTrace > now)) return;
    state.sealTrace = 0;
    restore(caster, 11);
    show(caster, {id:'hoi_van',shape:'mark'}, 'impact', { ...at(caster), radius: 22 }, 420, caster.id);
  }

  function resist(player, now) {
    const state = player.martialCombat?.late;
    if (!(state?.runResistance > now)) return false;
    state.runResistance = 0;
    return true;
  }

  function beastArrived(player, now) {
    if (equipped(player) === 'dong_tam_ho_chu' && ready(player, 'dong_tam_ho_chu', now)) {
      lateOf(player, now).companionWard = { expiresAt: now + 1200 };
    }
  }

  function step(player, now, cleanse, preparePurity) {
    const state = player.martialCombat?.late;
    if (!state) return;
    if (state.travel) {
      const travel = state.travel;
      const t = Math.min(1, (now - travel.began) / (travel.due - travel.began));
      Object.assign(player, place(player, {
        x: travel.from.x + t * (travel.to.x - travel.from.x),
        y: travel.from.y + t * (travel.to.y - travel.from.y),
      }));
      if (t >= 1) {
        state.travel = null;
        travel.onArrive();
      }
    }
    if (state.guard?.expiresAt <= now) {
      guardClosed(player, state.guard.heading, now);
      state.guard = null;
    }
    const passive = equipped(player);
    if (state.closeCut && state.closeCut.expiresAt > now && range(state.closeCut.from, player) >= 30) {
      const body = monsters.get(state.closeCut.id);
      if (body && range(body, player) >= 133 &&
          range(body, player) - range(body, state.closeCut.from) >= 24) {
        state.closeCut = null;
        state.costCut = { expiresAt: now + 2000 };
        pass(player, 'hoi_bo_giau_kiem', now, 3900);
      }
    }
    if (state.leaveGuard?.expiresAt > now && range(player, state.leaveGuard.origin) >= 23 &&
        dot(state.leaveGuard.heading, direction(state.leaveGuard.origin, player, 1)) < .15) {
      state.leaveGuard = null;
      state.hasteUntil = now + 750;
      pass(player, 'thoat_tan', now, 4200);
    }
    if (state.stable) {
      if (range(player, state.stable.start) > 2 || player.hp < player.maxHp / 2) state.stable = null;
      else if (state.stable.readyAt <= now) {
        state.stable = null;
        shield(player, Math.max(10, Math.round(player.maxHp * .078)), now, 1600);
        pass(player, 'du_kinh_tru_dia', now, 4900);
      }
    }
    if (state.clearRun && (state.clearRun.expiresAt <= now || range(state.clearRun.from, player) >= 40)) {
      if (state.clearRun.expiresAt > now) {
        state.runResistance = now + 2400;
        pass(player, 'giai_trien', now, 4700);
      }
      state.clearRun = null;
    }
    if (state.fragment) {
      const spark = state.fragment;
      const entrant = within(player, spark.audience).find(m => m.id !== spark.ignore && range(spark.geometry, m) <= 32);
      if (spark.expiresAt <= now || entrant) {
        state.fragment = null;
        endEffect(spark.eventId);
      }
      if (entrant && spark.expiresAt > now) {
        impact(player, spark);
        strike(player, spark, entrant, 1, false);
      }
    }
    if (state.spareSeal) {
      const spare = state.spareSeal;
      const entrant = within(player, spare.audience).find(m => m.id !== spare.primary && range(spare.geometry,m) <= 31);
      if (spare.expiresAt <= now || entrant) {
        state.spareSeal = null;
        endEffect(spare.eventId);
      }
      if (entrant && spare.expiresAt > now) markTarget(player, state, spare, entrant, now, true);
    }
    for (const [id, mark] of state.marks) {
      if (mark.expiresAt > now && monsters.has(id)) continue;
      if (passive === 'the_an' && mark.single && mark.expiresAt <= now && monsters.get(id)?.hp > 0 && ready(player, passive, now)) {
        restore(player, Math.max(3,Math.round(mark.cost * .32)));
        pass(player,passive,now,4300);
      }
      state.marks.delete(id);
      endEffect(mark.eventId);
    }
    if (state.dodgeShadow) {
      const echo=state.dodgeShadow;
      const entrant=within(player, echo.audience).filter(isNormal).find(m => range(m,echo) <= 26);
      if (entrant && echo.expiresAt > now) entrant.slowUntil = Math.max(entrant.slowUntil || 0, now + 550);
      if (entrant || echo.expiresAt <= now) {
        endEffect(echo.eventId);
        state.dodgeShadow = null;
      }
    }
    if (state.outbound?.expiresAt <= now) {
      const outgoing = state.outbound;
      state.outbound = null;
      endEffect(outgoing.eventId);
      if (state.recast?.skill.id === 'dan_lo_lenh') state.recast = null;
      if (!state.returning) beginReturn(player,state,outgoing,outgoing.skill.id,now);
    }
    if (state.returning) {
      const flight = state.returning;
      const t = Math.min(1, (now - flight.began) / (flight.until - flight.began));
      const contact = {x: flight.x + t*(flight.to.x-flight.x), y: flight.y+t*(flight.to.y-flight.y)};
      if (passive === 'ho_menh_dong_hanh' && state.meetUntil > now && range(player,contact) <= 38 &&
          ready(player,passive,now)) {
        player.martialCooldown[flight.skill] = Math.max(now,(player.martialCooldown[flight.skill] ?? now)-1000);
        state.meetUntil=0;
        state.outbound=null;
        if (state.recast?.skill.id==='dan_lo_lenh') state.recast=null;
        pass(player,passive,now,5200);
      }
      if (t >= 1) {
        if (range(contact,player) <= 84) beastArrived(player,now);
        state.returning=null;
      }
    }
    const pending = [];
    const due = [];
    for (const scheduled of state.jobs) {
      const entry = scheduled.entry;
      if (entry.interruptBefore > now && !entry.mobileFocus && range(entry.start, player) > 14) entry.cancelled = true;
      if (entry.cancelled) {
        if (scheduled.eventId) endEffect(scheduled.eventId);
        if (state.recast?.key === entry.key) state.recast = null;
      } else if (scheduled.readyAt <= now) due.push(scheduled);
      else pending.push(scheduled);
    }
    state.jobs = pending;
    due.sort((a,b) => a.readyAt - b.readyAt);
    for (const scheduled of due) scheduled.resolve(now);
    if (state.zone?.skill.id === 'giai_ach_phu') stepField(player,state,now,cleanse,preparePurity);
  }

  function stepAfterMonsters(player, now) {
    const state = player.martialCombat?.late;
    if (state?.zone && state.zone.skill.id !== 'giai_ach_phu') stepField(player,state,now);
  }

  function tookDamage(player, amount, now) {
    if (amount >= Math.max(15,player.maxHp * .18) && player.martialCombat?.late) {
      player.martialCombat.late.leaveGuard = null;
      if (player.martialCombat.late.stable?.began !== now) player.martialCombat.late.stable = null;
    }
  }

  function clear(state) {
    const late = state.late;
    if (!late) return;
    for (const entry of [late.recast,late.guard,late.zone,late.fragment,late.spareSeal,late.dodgeShadow,late.outbound,
      ...late.jobs,...late.marks.values()]) {
      if (entry?.eventId) endEffect(entry.eventId);
      if (entry?.firstEvent) endEffect(entry.firstEvent);
    }
  }

  const rooted = (player,now) => {
    const state=player.martialCombat?.late;
    return Boolean(state?.travel || (state?.guard?.expiresAt > now && state.guard.skill.id === 'thua_loi_tran_bo'));
  };
  const moveScale = (player,now) => {
    const state=player.martialCombat?.late;
    if (state?.guard?.expiresAt > now) return .52;
    return state?.hasteUntil > now ? 1.36 : 1;
  };

  function shield(player, capacity, now, duration, own = true) {
    if (player.shieldUntil > now && player.shield > capacity) return;
    player.shield = capacity;
    player.shieldUntil = now + duration;
    player.ownWard = own;
  }

  function job(player, state, entry, delay, resolve, geometry = entry.geometry, shape = entry.skill.shape) {
    const readyAt = entry.now + delay;
    const eventId = delay ? show(player, entry.skill, 'windup', { ...geometry, shape }, delay, entry.audience) : null;
    state.jobs.push({ readyAt, eventId, resolve, entry });
  }

  function impact(player, entry, geometry = entry.geometry, shape = entry.skill.shape) {
    show(player, entry.skill, 'impact', { ...geometry, shape }, 510, entry.audience);
  }

  function strike(player, entry, target, factor = 1, direct = true, center = entry.geometry) {
    if (!target || factor <= 0 || target.hp <= 0 || target.mirage || !visibleMonster(player, target)) return 0;
    return hit(player, target, entry.skill.id, entry.skill, { factor, direct, castKey: entry.key, center });
  }

  function ground(player, aim, targetId, reach) {
    if (aim !== undefined) {
      if (!aim || !Number.isFinite(aim.x) || !Number.isFinite(aim.y) || range(player, aim) > reach) return null;
      const end = place(player, aim);
      return range(aim, end) < 1 ? end : null;
    }
    if (targetId) {
      const target = findTarget(player, reach, targetId, true);
      if (target) return at(target);
    }
    return place(player, offset(player, { x: player.facing || 1, y: 0 }, reach * .55));
  }

  function audienceAt(player, p, radius) {
    const covered = real(player).filter(m => range(m, p) <= radius);
    return covered.some(m => !m.owner) ? null : covered[0]?.owner ?? player.storyEncounter?.owner ?? null;
  }

  function startTravel(player, state, to, now, span, onArrive) {
    player.destination = null;
    player.direction = { x: 0, y: 0 };
    state.travel = { from: at(player), to, began: now, due: now + span, onArrive };
  }

  function turn(player, state, entry, now) {
    const target = entity(player, entry.targetId, entry.audience);
    const { skill, start, point, geometry } = entry;
    const land = (body, multiplier = 1) => { impact(player, entry); strike(player, entry, body, multiplier); };
    if (skill.id === 'xuyen_khich_kiem' || skill.id === 'thon_bo_san_than') {
      const endpoint = skill.id === 'xuyen_khich_kiem'
        ? place(player, offset(point, direction(start, point, player.facing), 32))
        : point;
      startTravel(player, state, endpoint, now, 180, () => {
        if (skill.id === 'xuyen_khich_kiem') {
          const locked = entity(player, entry.targetId, entry.audience);
          land(locked && range(player, locked) <= 64 ? locked : null);
        } else {
          impact(player, entry, { ...track(start, endpoint, 47), shape: 'lane' });
          for (const m of within(player, entry.audience).filter(m => range(endpoint, m) <= 47)) strike(player, entry, m);
        }
      });
    } else if (skill.id === 'song_phong_hop_kiem') {
      const factor = target && range(point, target) <= 24 ? 1.26 : .60;
      land(target && range(point, target) <= skill.splash ? target : null, factor);
    } else if (skill.id === 'dan_loi_nhap_kiem') {
      const afterDodge = entry.dodge;
      land(target && range(player, target) <= skill.range + (afterDodge ? 56 : 0) ? target : null, afterDodge ? 1.3 : 1);
    } else if (skill.id === 'khai_nham_trong_quyen') {
      if (!target || range(player, target) > skill.range) return impact(player, entry);
      if (isNormal(target)) {
        player.martialCombat.late.breakArmor = { targetId: target.id, expiresAt: now + 2300 };
      }
      land(target, target.staggerUntil > now ? 1.18 : 1);
    } else if (skill.id === 'tieu_truyen_tong_phu') {
      if (range(player, point) > skill.range || !validRide(player, point)) return;
      Object.assign(player, point);
      player.destination = null;
      player.direction = { x: 0, y: 0 };
      impact(player, entry, geometry);
    }
  }

  function validRide(player, endpoint) {
    const bounds = place(player, endpoint);
    const safe = mapOf(player).sanctuary;
    return !player.trial && range(bounds, endpoint) < 1 && (!safe || range(safe, endpoint) > safe.radius);
  }

  function lights(player, state, entry) {
    const { skill, start, point, geometry } = entry;
    if (skill.id === 'liet_khong_loi') {
      const h = direction(start, point, player.facing);
      const normal = { x: -h.y, y: h.x };
      const length = Math.max(148, range(start, point) + 34);
      const lines = [-39, 39].map(span => track(place(player, offset(start, normal, span)),
        place(player, offset(offset(start, h, length), normal, span)), 24));
      for (const [index, line] of lines.entries()) job(player, state, entry, 450 + index * 400, now => {
        const bodies = within(player, entry.audience).filter(m => inLane(line, m));
        impact(player, entry, { ...line, pulse: index + 1 });
        for (const m of bodies) strike(player, entry, m, 1, false, centerOf([line, {x:line.fromX, y:line.fromY}]));
        areaAfter(player, state, entry, bodies, line, now, index > 0);
      }, { ...line, pulse: index + 1 });
      return;
    }
    const heading = direction(start, point, player.facing);
    const normal = { x: -heading.y, y: heading.x };
    const centers = skill.id === 'thien_hoa_luu_tinh'
      ? [-74, 0, 70].map(span => place(player, offset(point, heading, span)))
      : [place(player, offset(point, heading, -48)), place(player, offset(point, normal, 61)), place(player, offset(point, normal, -61))];
    const charged = skill.id === 'cuu_tieu_giang_loi';
    let held = 0;
    let broken = false;
    const permitted = entry.mobileFocus;
    const hits = new Map();
    for (const [index, center] of centers.entries()) {
      const radius = charged ? [48, 59, 71][index] : [52, 61, 70][index];
      const geom = { ...geometry, ...center, radius, pulse: index + 1 };
      if (charged) job(player, state, entry, [230, 570, 1000][index], () => {
        if (!broken && (permitted || range(player, start) <= 12)) held++;
        else broken = true;
      }, { ...geom, shape: 'circle' }, 'circle');
      job(player, state, entry, (charged ? 1030 : 600) + index * 370, now => {
        if (charged && index >= held) return;
        const pulse = within(player, entry.audience).filter(m => range(center, m) <= radius && (hits.get(m.id) ?? 0) < (charged ? 2 : 1));
        impact(player, entry, geom, 'circle');
        for (const m of pulse) {
          hits.set(m.id, (hits.get(m.id) ?? 0) + 1);
          strike(player, entry, m, hits.get(m.id) === 2 ? .63 : 1, false, center);
        }
        areaAfter(player, state, entry, pulse, geom, now, index === 2 || (charged && index + 1 === held));
      }, geom, 'circle');
    }
  }

  function finishLens(player, state, entry, second, now) {
    if (state.recast !== entry) return;
    state.recast = null;
    const centers = second ? [entry.point, second] : [entry.point];
    const radius = entry.skill.splash;
    const bodies = within(player, entry.audience).filter(m => centers.some(center => range(center, m) <= radius));
    impact(player, entry, { ...entry.geometry, radius, centers });
    for (const m of bodies) {
      const overlap = centers.length === 2 && centers.every(p => range(m, p) <= radius);
      strike(player, entry, m, overlap ? 1.39 : 1, false, entry.point);
    }
    areaAfter(player, state, entry, bodies, entry.geometry, now, Boolean(second));
  }

  function areaAfter(player, state, entry, bodies, geometry, now, final) {
    const passive = equipped(player);
    if (passive === 'hop_mach_hoi_khi' && final && bodies.length && ready(player, passive, now) &&
        dot(direction(entry.point, entry.start, 1), direction(entry.point, player, 1)) < -.25 &&
        range(player, entry.start) >= 45 && range(player, entry.point) <= entry.skill.range) {
      restore(player, 12);
      pass(player, passive, now, 4750);
    }
    if (passive === 'tan_tinh' && entry.skill.cost >= 10 && bodies.length === 1 &&
        ready(player, passive, now) && !state.fragment) {
      const p = at(geometry);
      const skill = { id: passive, shape: 'circle', damage: 18, splash: 32 };
      const eventId = show(player, skill, 'zone', { ...p, radius: 32 }, 2000, entry.audience);
      state.fragment = { ...entry, skill, geometry: { ...p, radius: 32 }, ignore: bodies[0].id, expiresAt: now + 2000, eventId };
      spend(player, passive, now, 4200);
    }
    if (passive === 'du_loi' && ready(player, passive, now)) {
      const edge = bodies.find(m => range(geometry, m) >= (geometry.radius || entry.skill.splash) * .72);
      if (!edge) return;
      const heading = direction(geometry, edge, 1);
      const side = { x: -heading.y, y: heading.x };
      const midpoint = offset(edge, heading, 15);
      const g = track(place(player, offset(midpoint, side, -32)), place(player, offset(midpoint, side, 32)), 16);
      const initial = new Set(within(player, entry.audience).filter(m => inLane(g, m)).map(m => m.id));
      const trail = { ...entry, now, skill: { id: passive, shape: 'lane', damage: 21, splash: 16 }, geometry: g };
      job(player, state, trail, 500, () => {
        impact(player, trail);
        for (const m of within(player, trail.audience)) {
          if (!initial.has(m.id) && inLane(g, m)) strike(player, trail, m, 1, false);
        }
      });
      spend(player, passive, now, 4100);
    }
  }

  return { cast, canRecast, retireFlags, step, stepAfterMonsters, beforeHit, afterHit, warning, reduceGuard,
    held, fullShield, guardClosed, beastArrived, lifted, supportSucceeded, resist, tookDamage, clear, rooted, moveScale };
}
