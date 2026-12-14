import { MAPS, MONSTERS } from './campaign-data.mjs';

const VILLAGE = 'thon-pham-dang';
const STELE = 'bia-truyen-thua';
const PRACTICE = 'transmission';
const WIN_MS = 6400;
const REALM_NAMES = { 4: 'Hóa Thần', 5: 'Luyện Hư', 6: 'Hợp Thể', 7: 'Đại Thừa' };
const SPEC = {
  kiem_tu: {
    id: 'nhat_kiem_doan_khong', name: 'Nhất Kiếm Đoạn Không', shape: 'lane', range: 251, splash: 23, cost: 24, windup: 470, cooldown: 15000, damage: 130,
    condition: 'Hai lượt kiếm trúng cùng một địch trong 3 giây. Lượt thứ hai phải trúng lúc địch hở thế.',
    description: 'Khóa một đường kiếm vào mục tiêu đã lấy thế. Giữ tầm và đường chém đến khi kiếm phát lực.',
  },
  phap_tu: {
    id: 'loi_vong_truy_tinh', name: 'Lôi Võng Trụy Tinh', shape: 'lane', range: 360, splash: 44, cost: 27, windup: 610, cooldown: 16000, damage: 100,
    condition: 'Dùng hai pháp thuật khác nhau đánh trúng ở hai tinh điểm cách nhau ít nhất 24 bước.',
    description: 'Nối hai tinh điểm bằng lưới lôi. Phần giao chỉ gây sát thương một lần mỗi địch.',
  },
  the_tu: {
    id: 'kim_cang_phan_chan', name: 'Kim Cang Phản Chấn', shape: 'cone', range: 164, splash: 52, cost: 19, windup: 390, cooldown: 14500, damage: 120,
    condition: 'Dùng thế thủ chuẩn của phái để thực sự hấp thụ một đòn.',
    description: 'Trả đòn thành ba cung trước mặt, hướng về nguồn vừa bị đỡ.',
  },
  phu_tu: {
    id: 'tinh_hon_giai_an', name: 'Tịnh Hồn Giải Ấn', shape: 'circle', range: 166, splash: 104, cost: 21, windup: 440, cooldown: 14800, damage: 0,
    condition: 'Thực sự gỡ một hiệu ứng làm chậm có thể thanh tẩy.',
    description: 'Gỡ chậm trong vùng nhỏ và ghim ấn lên một địch. Đòn trực tiếp kế tiếp của người đặt ấn mạnh hơn.',
  },
  tran_tu: {
    id: 'tam_ky_dinh_nhac', name: 'Tam Kỳ Định Nhạc', shape: 'triangle', range: 280, splash: 66, cost: 24, windup: 530, cooldown: 15700, damage: 86,
    condition: 'Giữ ba kỳ Tam Tài ở ba điểm đang hoạt động rồi kích hoạt trước khi kỳ thu về.',
    description: 'Khép ba cạnh thành trận làm chậm quái thường. Boss chỉ nhận nhịp sát thương nếu đứng trong trận.',
  },
  ngu_thu: {
    id: 'dieu_linh_truc_anh', name: 'Điêu Linh Trục Ảnh', shape: 'companion', range: 258, splash: 72, cost: 23, windup: 580, cooldown: 15300, damage: 108,
    condition: 'Hoàn tất hai lệnh linh điêu khác nhau lên cùng mồi trong 6 giây.',
    description: 'Linh điêu bổ vào đúng mồi đã khóa rồi lướt qua tối đa hai địch gần với uy lực giảm.',
  },
};
const VARIANTS = {
  phan_anh_kiem: {
    id: 'phan_anh_kiem', path: 'kiem_tu', name: 'Phản Ảnh Kiếm', realm: 4, shape: 'mark',
    range: 257, splash: 30, cost: 20, windup: 330, cooldown: 15000, damage: 58,
    condition: 'Lách một đòn ảnh giả thật sự nhắm vào mình, sau đó bắt mạch của thân thật.',
    description: 'Ghim kiếm ấn lên thân thật. Đòn trực tiếp kế tiếp vào mục tiêu đó tăng uy lực, đổi lại nhát đầu nhẹ hơn.',
    source: 'Nhận đúng thân thật và vượt bài riêng ở Huyễn Ảnh Đài.',
    sourcePoint: { mapId: 'an-vu-linh-khe', id: 'huyen-anh-dai' },
  },
  lac_loi_phan_gioi: {
    id: 'lac_loi_phan_gioi', path: 'phap_tu', name: 'Lạc Lôi Phân Giới', realm: 4, earnRealm: 3, shape: 'circle',
    range: 350, splash: 60, cost: 27, windup: 480, cooldown: 16000, damage: 86,
    condition: 'Đánh trúng bằng hai lượt thi triển riêng, cách nhau từ 0,75 đến dưới 6,2 giây. Hai tinh điểm phải cách nhau 24–360 đơn vị. Đứng cách mỗi điểm tối đa 350 đơn vị rồi dùng ô 5.',
    description: 'Sét đánh lần lượt vào hai tinh điểm. Kẻ địch trúng cả hai đợt sẽ chịu ít sát thương hơn ở đợt sau.',
    source: 'Giữ hai lối vào cảng trong bài Hộ Đăng nâng cao ở Hải Trạm.',
    sourcePoint: { mapId: 'hai-tram', id: 'ban-ho-dang-hai-tram' },
  },
  hau_tho_tran_mach: {
    id: 'hau_tho_tran_mach', path: 'the_tu', name: 'Hậu Thổ Trấn Mạch', realm: 5, shape: 'cone',
    range: 152, splash: 102, cost: 22, windup: 460, cooldown: 14500, damage: 0,
    condition: 'Thực sự hấp thụ sát thương bằng một cửa sổ thủ chuẩn.',
    description: 'Đóng trụ trước hướng đòn vừa đỡ. Trụ che một người ở phía sau một lần rồi vỡ. Có thể che chính mình.',
    source: 'Vượt bài bảo hộ và giữ lối ở bia Vô Khích Sơn.',
    sourcePoint: { mapId: 'vo-khich-son', id: 'bia-ho-mach-vo-khich' },
  },
  hoi_quang_phu_an: {
    id: 'hoi_quang_phu_an', path: 'phu_tu', name: 'Hồi Quang Phù Ấn', realm: 5, shape: 'mark', aim: 'ally',
    range: 192, splash: 28, cost: 20, windup: 350, cooldown: 14800, damage: 0,
    condition: 'Chọn mình hoặc một đạo hữu trong tầm trước khi hiệu ứng xấu tới.',
    description: 'Giữ một lá phù chờ. Khi người giữ phù thật sự bị làm chậm, phù nổ thanh tẩy rồi tắt.',
    source: 'Giải ba bia và giúp người chịu độc ở bài Khích Sơn Giải Ách.',
    sourcePoint: { mapId: 'vo-khich-son', id: 'bia-giai-ach' },
  },
  luong_nghi_hoan_vi: {
    id: 'luong_nghi_hoan_vi', path: 'tran_tu', name: 'Lưỡng Nghi Hoán Vị', realm: 6, shape: 'triangle',
    range: 276, splash: 62, cost: 22, windup: 530, cooldown: 15700, damage: 68,
    condition: 'Giữ ba kỳ đang hoạt động. Kích khi cả ba còn trên đất.',
    description: 'Sau nhịp báo, thu trận cũ và dời kỳ thứ ba sang phía đối diện trục hai kỳ kia. Trận mới giữ vùng ngắn hơn.',
    source: 'Hoàn tất cơ quan và bài phối hai trục tại Hợp Kỳ Trận.',
    sourcePoint: { mapId: 'hop-luu-son', id: 'bia-hop-ky' },
  },
  thien_phong_hoi_dieu: {
    id: 'thien_phong_hoi_dieu', path: 'ngu_thu', name: 'Thiên Phong Hồi Điêu', realm: 7, shape: 'companion',
    range: 280, splash: 25, cost: 23, windup: 610, cooldown: 15300, damage: 130,
    condition: 'Hoàn tất hai lệnh khác nhau trên cùng mồi trước khi gọi linh điêu về.',
    description: 'Thu linh điêu theo hành lang về vị trí đã chốt. Nó chém đúng mồi trên đường về và bỏ đòn lan.',
    source: 'Lần theo luồng gió Thiên Môn Đài và gọi về sau đòn Lật Vân.',
    sourcePoint: { mapId: 'thien-mon-dai', id: 'moc-goi-dieu' },
  },
};
for (const [path, skill] of Object.entries(SPEC)) {
  skill.icon = path + ':' + skill.id;
  skill.advanced = true;
  skill.splashRadius = skill.splash;
  skill.aim ??= 'target';
  Object.freeze(skill);
}
for (const skill of Object.values(VARIANTS)) {
  skill.icon = skill.path + ':' + skill.id;
  skill.advanced = true;
  skill.splashRadius = skill.splash;
  skill.aim ??= 'target';
  Object.freeze(skill);
}
const point = ({ x, y }) => ({ x, y });
const span = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const finite = p => p && Number.isFinite(p.x) && Number.isFinite(p.y);
const COMMANDS = new Set(['strike', 'pulse', 'bon_tap_lenh', 'toan_hau_lenh', 'phan_lo_lenh', 'tam_tung_lenh',
  'dan_lo_lenh', 'song_tuyen_hop_vay', 'tam_diem_truy_kich', 'dap_loi_hoi_nha']);
const SWORDS = new Set(['strike', 'pulse', 'liem_phong_kiem', 'quan_tam_kiem', 'hoi_anh_kiem', 'chieu_anh_kiem',
  'xuyen_khich_kiem', 'song_phong_hop_kiem', 'tam_phong_doan_mach', 'dan_loi_nhap_kiem']);
const SPELLS = new Set(['strike', 'pulse', 'lac_tinh_an', 'tu_loi_vong', 'han_tinh_vu', 'chieu_mach_tinh_do',
  'liet_khong_loi', 'tinh_hoa_giao_lien', 'thien_hoa_luu_tinh', 'cuu_tieu_giang_loi']);
const skillId = skill => typeof skill === 'string' ? skill.split(':').at(-1) : '';
const practiceNear = player => player.progress.mapId === VILLAGE && player.transmissionPractice &&
  span(player, player.transmissionPractice.origin) < 435;
const skillState = player => player.divineState ??= { previousHits: new Map() };

function baseDivineSpec(state) {
  return Object.hasOwn(SPEC, state.path) ? SPEC[state.path] : undefined;
}

function variantFor(state) {
  return Object.values(VARIANTS).find(variant => variant.path === state.path);
}

function ownsVariant(state, id) {
  return Array.isArray(state.divineVariants) && state.divineVariants.includes(id);
}

export function divineSpec(state) {
  const variant = variantFor(state);
  if (variant && state.realm >= variant.realm && state.transmission === state.path &&
      state.divineVariant === variant.id && ownsVariant(state, variant.id)) return variant;
  return baseDivineSpec(state);
}

export function inheritanceUnlocked(state) {
  return state.realm >= 3 && Boolean(divineSpec(state)) && state.transmission === state.path;
}

export function awardInheritance(state) {
  if (state.realm < 3 || !divineSpec(state) || inheritanceUnlocked(state)) return false;
  state.transmission = state.path;
  return true;
}

export function awardDivineVariant(state, id) {
  const variant = variantFor(state);
  if (!variant || state.realm < (variant.earnRealm ?? variant.realm) || variant.id !== id || ownsVariant(state, id)) return false;
  state.divineVariants = [...(Array.isArray(state.divineVariants) ? state.divineVariants : []), id];
  return true;
}

function canChooseVariant(player, now) {
  const { progress } = player;
  const sanctuary = MAPS[progress.mapId]?.sanctuary;
  const variant = variantFor(progress);
  return Boolean(sanctuary && variant && progress.realm >= variant.realm && inheritanceUnlocked(progress) &&
    !player.trial && !player.pathPreview && !(player.deadUntil > now) && !(player.battleUntil > now) &&
    span(player, sanctuary) <= sanctuary.radius);
}

export function chooseDivineVariant(player, target, ctx) {
  const { progress } = player;
  const variant = variantFor(progress);
  if (!canChooseVariant(player, ctx.now)) {
    const realm = REALM_NAMES[variant?.realm];
    ctx.note(realm ? 'Học truyền thừa rồi về vòng nghỉ ở ' + realm + ' để đổi Thần thông.' : 'Phái này đang dùng bản truyền thừa.');
    return false;
  }
  if (target !== 'base' && (variant?.id !== target || !ownsVariant(progress, target))) {
    ctx.note('Chưa có bản Thần thông này.');
    return false;
  }
  const selected = target === 'base' ? null : target;
  if ((progress.divineVariant ?? null) === selected) return false;
  progress.divineVariant = selected;
  clearDivine(player);
  ctx.commit();
  ctx.note('Đang vận dụng ' + divineSpec(progress).name + '.');
  return true;
}

export function divineReadiness(player, now) {
  const unlocked = inheritanceUnlocked(player.progress);
  const practice = !unlocked && Boolean(practiceNear(player));
  const available = unlocked || practice;
  const spec = divineSpec(player.progress);
  const base = baseDivineSpec(player.progress);
  const variant = variantFor(player.progress);
  const cooldowns = player.martialCooldown;
  const cooldown = Math.max(0, (cooldowns?.[base?.id] ?? 0) - now, (cooldowns?.[variant?.id] ?? 0) - now);
  const forewarn = spec?.id === 'hoi_quang_phu_an';
  const remaining = available ? Math.max(0, (player.divineState?.window?.expires ?? 0) - now) : 0;
  const ready = available && (remaining > 0 || forewarn) && cooldown === 0 && !player.divineState?.pending && !player.trial && !(player.deadUntil > now);
  return { available, unlocked, practice, ready, remaining, cooldown, condition: spec?.condition };
}

export function transmissionView(player, now) {
  const spec = divineSpec(player.progress);
  if (!spec || player.progress.realm < 3) return null;
  const readiness = divineReadiness(player, now);
  const variant = variantFor(player.progress);
  const canChoose = canChooseVariant(player, now);
  const owned = variant ? ownsVariant(player.progress, variant.id) : false;
  const currentVariant = spec === variant ? variant.id : null;
  return {
    ...readiness, id: spec.id, name: spec.name, description: spec.description, icon: spec.icon,
    lesson: LESSONS[player.progress.path],
    phase: readiness.unlocked ? 'learned' : readiness.practice ? 'practice' : 'available',
    sourcePoint: { mapId: VILLAGE, id: STELE },
    currentVariant, canChoose,
    variants: variant ? [{ ...variant, owned, eligible: player.progress.realm >= variant.realm && readiness.unlocked,
      canEquip: owned && canChoose, active: currentVariant === variant.id }] : [],
  };
}

const LESSONS = {
  kiem_tu: 'Dùng hai lần tung kiếm trúng Ảnh Truyền Thừa. Lách dấu báo, để lần thứ hai trúng khi ảnh hở, rồi nhấn 5.',
  phap_tu: 'Đánh Ảnh Truyền Thừa bằng hai phép khác nhau. Gán Lạc Tinh Ấn để đặt một tâm lệch khỏi ảnh và vẫn trúng. Khi đủ hai tinh điểm, nhấn 5.',
  the_tu: 'Dùng Hoành Oản Thức hoặc Tọa Mã Phản Quyền đúng lúc ảnh đánh tới, rồi nhấn 5 hướng về ảnh.',
  phu_tu: 'Để Ảnh Truyền Thừa làm chậm, dùng Thanh Tâm Phù hoặc Tịnh Mạch Phù để tự gỡ. Còn gần ảnh thì nhấn 5.',
  tran_tu: 'Dùng Tam Tài Trấn Mạch sao cho ảnh nằm gần tâm ba kỳ. Khi kỳ còn trên đất, nhấn 5.',
  ngu_thu: 'Đổi hai lệnh khác nhau đã gán để đánh trúng cùng một ảnh, rồi nhấn 5 trước khi dấu mồi tắt.',
};

export function interactTransmission(player, location, ctx) {
  if (location.id !== STELE || player.progress.mapId !== VILLAGE) return false;
  if (player.progress.realm < 3 || !divineSpec(player.progress)) {
    ctx.note('Bia Truyền Thừa mở sau khi kết Nguyên Anh và đã chọn phái.');
    return true;
  }
  if (inheritanceUnlocked(player.progress)) {
    ctx.note('Ngươi đã nhận ' + divineSpec(player.progress).name + '. Xem điều kiện phát động ở ô phím 5.');
    return true;
  }
  if (!practiceNear(player)) {
    player.transmissionPractice = { origin: point(location) };
    clearDivine(player);
  }
  ctx.note(LESSONS[player.progress.path]);
  return true;
}

export function transmissionEncounterFor(player) {
  if (!practiceNear(player) || inheritanceUnlocked(player.progress)) return null;
  const origin = player.transmissionPractice.origin;
  return { kind: 'anh-truyen-thua', story: PRACTICE, x: origin.x - 124, y: origin.y + 38 };
}

function keepTarget(record, now, delta) {
  return record && now - record.at < delta ? record : undefined;
}

function activeWindow(state, event, now, condition) {
  if (!condition) return;
  state.window = { ...event, expires: now + WIN_MS };
}

function practiceTarget(player, actor, now) {
  const phase = divineReadiness(player, now);
  return phase.available && (!phase.practice || (actor?.story === PRACTICE && actor.owner === player.id));
}

function collectHit(player, state, event, now) {
  const { target } = event;
  if (!target || target.mirage || !practiceTarget(player, target, now)) return;
  const skill = skillId(event.skill);
  const path = player.progress.path;
  const equipped = divineSpec(player.progress)?.id;
  const cast = event.castKey ?? skill + '@' + now;
  if (state.previousHits.size >= 32 && !state.previousHits.has(target.id)) {
    state.previousHits.delete(state.previousHits.keys().next().value);
  }
  const entry = { at: now, cast, skill, targetId: target.id, owner: target.owner ?? null };
  if (path === 'kiem_tu' && equipped !== 'phan_anh_kiem' && SWORDS.has(skill)) {
    const prior = keepTarget(state.previousHits.get(target.id), now, 3000);
    if (prior?.cast === cast) return;
    activeWindow(state, { targetId: target.id }, now, prior && event.exposed);
    state.previousHits.set(target.id, entry);
  } else if (path === 'phap_tu' && SPELLS.has(skill)) {
    const castKeys = state.spellCasts ??= new Map();
    for (const [key, expiry] of castKeys) if (expiry <= now) castKeys.delete(key);
    if (castKeys.has(cast)) return;
    castKeys.set(cast, now + 6400);
    const center = finite(event.center) ? point(event.center) : point(target);
    const prior = keepTarget(state.spell, now, 6200);
    const separation = prior ? span(prior.center, center) : 0;
    const enoughTime = equipped === 'lac_loi_phan_gioi' ? prior && now - prior.at >= 750 : prior && prior.skill !== skill;
    activeWindow(state, { centers: [prior?.center, center], targetId: target.id, owner: entry.owner }, now,
      enoughTime && prior.owner === entry.owner && separation >= 24 && separation <= SPEC.phap_tu.range);
    state.spell = { ...entry, center };
  } else if (path === 'ngu_thu' && COMMANDS.has(skill)) {
    const prior = keepTarget(state.previousHits.get(target.id), now, 6000);
    if (prior?.cast === cast) return;
    activeWindow(state, { targetId: target.id }, now, prior && prior.skill !== skill);
    state.previousHits.set(target.id, entry);
  }
}

const cross = (a, b, x) => (b.x - a.x) * (x.y - a.y) - (b.y - a.y) * (x.x - a.x);
function validTriangle(points) {
  return points?.length === 3 && points.every(finite) && Math.abs(cross(points[0], points[1], points[2])) >= 120;
}
function inTriangle([a, b, c], at) {
  const v = [cross(a,b,at), cross(b,c,at), cross(c,a,at)];
  return v.every(side => side >= 0) || v.every(side => side <= 0);
}
function inLane(origin, to, at, radius) {
  const extent = span(origin, to);
  if (!extent) return span(origin, at) <= radius;
  const along = ((at.x - origin.x) * (to.x - origin.x) + (at.y - origin.y) * (to.y - origin.y)) / extent;
  return along >= -radius * .25 && along <= extent + radius * .25 && Math.abs(cross(origin, to, at) / extent) <= radius;
}

export function recordDivine(player, event, now) {
  if (!divineReadiness(player, now).available || player.trial || player.deadUntil > now) return;
  const state = skillState(player);
  if (state.pending) return;
  const path = player.progress.path;
  if (event.type === 'hit') {
    collectHit(player, state, event, now);
  } else if (event.type === 'evadeMirage' && divineSpec(player.progress)?.id === 'phan_anh_kiem' &&
      event.source?.id && !event.source.mirage && finite(event.at)) {
    state.window = { targetId: event.source.id, falseAt: point(event.at), expires: now + 3500 };
  } else if (path === 'the_tu' && event.type === 'guard' && event.amount > 0 && practiceTarget(player, event.source, now)) {
    activeWindow(state, { mark: finite(event.source) ? point(event.source) : undefined, targetId: event.source?.id,
      owner: event.source?.owner }, now, true);
  } else if (path === 'phu_tu' && event.type === 'cleanse' && event.receiver) {
    activeWindow(state, {}, now, true);
  } else if (path === 'tran_tu' && event.type === 'flags') {
    if (!validTriangle(event.points) || !(event.expires > now)) {
      state.window = null;
      return;
    }
    state.window = { vertices: event.points.map(point), flagKey: event.key, flagEffectId: event.effectId, flagEndsAt: event.expires,
      expires: Math.min(event.expires, now + WIN_MS) };
  }
}

export function takeDivine(player, now) {
  if (!divineReadiness(player, now).ready) return undefined;
  const state = skillState(player);
  const window = state.window;
  state.window = null;
  state.previousHits.clear();
  state.spell = null;
  return window;
}

export function consumeDivineMark(player, monster, direct, now) {
  const mark = player.divineState?.mark;
  if (!direct || mark?.targetId !== monster.id || mark.expires <= now) return 1;
  mark.expires = now;
  return 1.16;
}

export function clearDivine(player) {
  player.divineState = null;
}

function angleInside(from, forward, target, limit) {
  const reach = span(from, target);
  const axis = span(from, forward);
  if (!reach || !axis) return true;
  const cosine = ((forward.x - from.x) * (target.x - from.x) + (forward.y - from.y) * (target.y - from.y)) / (axis * reach);
  return cosine >= Math.cos(limit);
}

function reflectedPole([a, b, pole]) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const fraction = ((pole.x - a.x) * dx + (pole.y - a.y) * dy) / (dx * dx + dy * dy);
  return { x: 2 * (a.x + dx * fraction) - pole.x, y: 2 * (a.y + dy * fraction) - pole.y };
}

function offsetOnLine(start, toward, distance) {
  const span = Math.hypot(toward.x - start.x, toward.y - start.y) || 1;
  return { x: start.x + (toward.x - start.x) * distance / span, y: start.y + (toward.y - start.y) * distance / span };
}

export function createDivineCombat({ monsters, visibleMonster, findTarget, mapOf, bounded, inSanctuary, hit,
  note, effect, changed, players = new Map(), supportTarget = player => player, retireFlags = () => false,
  allies = player => [player], endEffect = () => {} }) {
  function candidates(player, practice, audience) {
    return [...monsters.values()].filter(m => !m.mirage && visibleMonster(player, m) &&
      (!practice || m.story === PRACTICE) && (audience ? m.owner === player.id : !m.owner));
  }

  function geometryFor(player, spec, window, target) {
    const origin = point(player);
    const shape = spec.shape;
    let at = point(target || player);
    let from = origin;
    let extra = {};
    if (window.centers) {
      [from, at] = window.centers;
      extra = { centers: window.centers };
    } else if (window.vertices) {
      const vertices = spec.id === 'luong_nghi_hoan_vi'
        ? [...window.vertices.slice(0, 2), reflectedPole(window.vertices)] : window.vertices;
      at = { x: vertices.reduce((sum, p) => sum + p.x, 0) / 3, y: vertices.reduce((sum, p) => sum + p.y, 0) / 3 };
      extra = spec.id === 'luong_nghi_hoan_vi' ? { vertices, oldVertices: window.vertices } : { vertices };
    } else if (shape === 'cone') {
      const toward = window.mark || target || { x: player.x + player.facing, y: player.y };
      const distance = span(from, toward) || 1;
      at = bounded({ x: from.x + (toward.x - from.x) * spec.range / distance,
        y: from.y + (toward.y - from.y) * spec.range / distance }, mapOf(player));
      extra = { spread: 1.5 };
    } else if (spec.id === 'thien_phong_hoi_dieu' && target) {
      from = bounded(offsetOnLine(target, origin, -62), mapOf(player));
      at = origin;
      extra = { toX: origin.x, toY: origin.y };
    } else if (shape === 'circle') {
      at = origin;
    }
    return { x: at.x, y: at.y, fromX: from.x, fromY: from.y, radius: spec.splash, targetId: target?.id, ...extra };
  }

  function visual(player, pending, stage, duration) {
    return effect(player.progress.mapId, 'martial', {
      ...pending.geometry, skillId: pending.spec.id, path: player.progress.path, actorId: player.id,
      shape: pending.spec.shape, stage, duration,
    }, pending.audience, duration);
  }

  function cast(player, targetId, _aim, now) {
    const spec = divineSpec(player.progress);
    const ready = divineReadiness(player, now);
    if (!spec || !ready.available || !ready.ready || player.energy < spec.cost || player.martialCombat?.pending || player.martialCombat?.guard ||
        inSanctuary(player)) return false;
    const window = skillState(player).window ?? {};
    if (window.targetId && targetId && targetId !== window.targetId &&
        (player.progress.path === 'kiem_tu' || player.progress.path === 'ngu_thu')) return false;
    const isAllyWard = spec.id === 'hoi_quang_phu_an';
    const receiver = isAllyWard ? supportTarget(player, targetId, spec.range) : undefined;
    if (isAllyWard && (!receiver || receiver.deadUntil > now || (targetId && receiver.id !== targetId))) return false;
    const primary = isAllyWard ? receiver : window.targetId
      ? findTarget(player, spec.range + 24, window.targetId, true)
      : findTarget(player, spec.range, targetId, true);
    if ((player.progress.path === 'kiem_tu' || player.progress.path === 'ngu_thu') && (!primary || primary.mirage)) {
      note('Giữ mục tiêu đã lấy thế trong tầm Thần thông.', player.id);
      return false;
    }
    if (ready.practice && primary && (primary.story !== PRACTICE || primary.owner !== player.id) &&
        (spec.shape === 'lane' || spec.shape === 'companion')) return false;
    const audience = ready.practice || primary?.owner === player.id || window.owner === player.id ||
      (isAllyWard && receiver === player && player.storyEncounter?.owner === player.id) ? player.id : null;
    const geometry = geometryFor(player, spec, window, primary);
    if (spec.id === 'luong_nghi_hoan_vi' && (!validTriangle(geometry.vertices) ||
        window.flagEndsAt <= now + spec.windup || span(player, geometry.vertices[2]) > spec.range)) {
      note('Cần một trục đang giữ đủ ba kỳ và kỳ đối diện trong tầm.', player.id);
      return false;
    }
    if (window.vertices && span(player, geometry) > spec.range) return false;
    if (window.centers && window.centers.some(at => span(player, at) > spec.range)) {
      note('Đứng trong tầm của cả hai tinh điểm.', player.id);
      return false;
    }
    takeDivine(player, now);
    player.energy -= spec.cost;
    const cooldowns = player.martialCooldown ??= {};
    cooldowns[baseDivineSpec(player.progress).id] = now + spec.cooldown;
    const variant = variantFor(player.progress);
    if (variant) cooldowns[variant.id] = now + spec.cooldown;
    player.battleUntil = Math.max(player.battleUntil || 0, now + 2300);
    const pending = { spec, geometry, practice: ready.practice, audience, mapId: player.progress.mapId, readyAt: now + spec.windup,
      receiver, flagKey: window.flagKey, flagEffectId: window.flagEffectId };
    skillState(player).pending = pending;
    if (spec.id === 'lac_loi_phan_gioi') {
      pending.waves = window.centers.map(({ x, y }, index) => ({
        ...pending, geometry: { x, y, fromX: player.x, fromY: player.y, radius: spec.splash, wave: index + 1 },
        readyAt: pending.readyAt + index * 480,
      }));
      pending.struck = new Set();
      for (const wave of pending.waves) wave.eventId = visual(player, wave, 'windup', wave.readyAt - now + 60);
    } else {
      if (window.falseAt) pending.geometry.falseAt = window.falseAt;
      pending.eventId = visual(player, pending, 'windup', spec.windup + 60);
    }
    return true;
  }

  function complete(player, pending, valid) {
    if (!pending.practice || !valid || !awardInheritance(player.progress)) return;
    player.transmissionPractice = null;
    changed?.(player);
    note('Đã nhập truyền thừa ' + pending.spec.name + '. Ô Thần thông mở ở phím 5.', player.id);
  }

  function blockAffliction(receiver, effectKind, now) {
    const ward = receiver.divineAffliction;
    if (!ward || effectKind !== 'slow') return false;
    if (!ward.owner.active || ward.expires <= now || receiver.deadUntil > now || ward.owner.deadUntil > now ||
        receiver.trial || ward.owner.trial || ward.mapId !== receiver.progress.mapId || ward.mapId !== ward.owner.progress.mapId) return false;
    receiver.divineAffliction = null;
    if (ward.owner.divineState?.affliction === ward) ward.owner.divineState.affliction = null;
    endEffect(ward.eventId);
    const geometry = { ...ward.pending.geometry, ...point(receiver) };
    visual(ward.owner, { ...ward.pending, geometry }, 'impact', 580);
    return true;
  }

  function reduceIncoming(receiver, source, damage, now) {
    if (!(damage > 0) || !finite(source) || receiver.trial || receiver.deadUntil > now) return 0;
    const possible = [receiver, ...[...players.values()].filter(player => player !== receiver)];
    for (const caster of possible) {
      const ward = caster.divineState?.ward;
      if (!ward || !caster.active || ward.expires <= now || caster.trial || caster.deadUntil > now ||
          caster.progress.mapId !== receiver.progress.mapId || ward.pending.mapId !== receiver.progress.mapId ||
          (ward.pending.audience && caster !== receiver) || (source.owner && source.owner !== caster.id)) continue;
      const { origin, forward, pending } = ward;
      const ahead = (receiver.x - origin.x) * (forward.x - origin.x) + (receiver.y - origin.y) * (forward.y - origin.y);
      if (ahead > span(origin, forward) * 15 || span(origin, receiver) > pending.spec.splash ||
          !angleInside(origin, forward, source, pending.geometry.spread / 2)) continue;
      caster.divineState.ward = null;
      endEffect(ward.eventId);
      visual(caster, pending, 'impact', 650);
      return Math.min(damage, 88, Math.ceil(damage * .66));
    }
    return 0;
  }

  function step(player, now) {
    const state = player.divineState;
    if (!state) return;
    if (state.ward?.expires <= now) state.ward = null;
    if (state.affliction?.expires <= now) {
      if (state.affliction.receiver.divineAffliction === state.affliction) state.affliction.receiver.divineAffliction = null;
      state.affliction = null;
    }
    if (state.mark?.expires <= now) {
      if (state.mark.eventId) endEffect(state.mark.eventId);
      state.mark = null;
    }
    const zone = state.zone;
    if (zone && zone.expires <= now) state.zone = null;
    else if (zone && zone.next <= now) {
      zone.next = now + 410;
      for (const m of candidates(player, false, zone.audience)) {
        if (MONSTERS[m.kind]?.rank === 'normal' && inTriangle(zone.vertices, m)) m.slowUntil = Math.max(m.slowUntil || 0, now + 560);
      }
    }
    const pending = state.pending;
    if (!pending || pending.readyAt > now) return;
    if (pending.mapId !== player.progress.mapId || player.deadUntil > now || inSanctuary(player)) {
      clear(player);
      return;
    }
    const { spec, geometry } = pending;
    const origin = { x: geometry.fromX, y: geometry.fromY };
    const all = candidates(player, pending.practice, pending.audience);
    const primary = all.find(m => m.id === geometry.targetId);
    if (pending.waves) {
      while (pending.waves.length && pending.waves[0].readyAt <= now) {
        const wave = pending.waves.shift();
        visual(player, wave, 'impact', 640);
        for (const m of all) {
          if (m.hp <= 0 || span(wave.geometry, m) > wave.geometry.radius) continue;
          hit(player, m, spec.id, spec, { direct: false, factor: pending.struck.has(m.id) ? .45 : 1 });
          pending.struck.add(m.id);
        }
      }
      if (pending.waves.length) pending.readyAt = pending.waves[0].readyAt;
      else state.pending = null;
      return;
    }
    state.pending = null;
    if (spec.id === 'hau_tho_tran_mach') {
      const forward = point(geometry);
      const eventId = visual(player, pending, 'zone', 2800);
      state.ward = { pending, eventId, origin, forward, expires: now + 2800 };
      return;
    }
    if (spec.id === 'hoi_quang_phu_an') {
      const receiver = pending.receiver;
      if (!receiver?.active || receiver.deadUntil > now || receiver.trial || receiver.progress.mapId !== pending.mapId ||
          span(player, receiver) > spec.range) return;
      geometry.x = receiver.x;
      geometry.y = receiver.y;
      if (receiver.divineAffliction) endEffect(receiver.divineAffliction.eventId);
      const eventId = visual(player, pending, 'zone', 3600);
      const ward = { owner: player, receiver, pending, eventId, expires: now + 3600, mapId: pending.mapId };
      receiver.divineAffliction = state.affliction = ward;
      return;
    }
    if (spec.id === 'phan_anh_kiem' && primary && span(player, primary) <= spec.range + 24) {
      geometry.x = primary.x;
      geometry.y = primary.y;
      hit(player, primary, spec.id, spec, { direct: true, factor: 1 });
      if (primary.hp > 0) {
        state.mark = { targetId: primary.id, expires: now + 4200 };
        const reveals = primary.revealBy ??= new Map();
        reveals.set(player.id, Math.max(reveals.get(player.id) ?? 0, state.mark.expires));
        const eventId = visual(player, pending, 'zone', 4200);
        state.mark.eventId = eventId;
      }
      visual(player, pending, 'impact', 640);
      return;
    }
    let hits = [];
    if (spec.id === 'nhat_kiem_doan_khong') {
      if (primary && inLane(origin, geometry, primary, geometry.radius) && span(player, primary) <= spec.range + 30) hits = [primary];
    } else if (spec.id === 'loi_vong_truy_tinh') {
      hits = all.filter(m => inLane(origin, geometry, m, geometry.radius) || geometry.centers.some(c => span(c, m) <= geometry.radius));
    } else if (spec.shape === 'cone') {
      hits = all.filter(m => span(origin, m) <= spec.range && angleInside(origin, geometry, m, geometry.spread / 2));
    } else if (spec.shape === 'triangle') {
      if (spec.id === 'luong_nghi_hoan_vi' && !retireFlags(player, pending.flagKey)) {
        if (!pending.flagEffectId) return;
        endEffect(pending.flagEffectId);
      }
      hits = all.filter(m => inTriangle(geometry.vertices, m));
      const duration = spec.id === 'luong_nghi_hoan_vi' ? 1680 : 2300;
      state.zone = { vertices: geometry.vertices, audience: pending.audience, expires: now + duration, next: now };
      state.zone.eventId = visual(player, pending, 'zone', duration);
    } else if (spec.id === 'thien_phong_hoi_dieu') {
      if (primary && inLane(origin, geometry, primary, geometry.radius) && span(geometry, primary) <= spec.range + 30) hits = [primary];
    } else if (spec.shape === 'companion' && primary && span(geometry, primary) <= 60 && span(player, primary) <= spec.range + 30) {
      hits = [primary, ...all.filter(m => m !== primary && span(primary, m) <= geometry.radius)
        .sort((a, b) => span(primary, a) - span(primary, b)).slice(0, 2)];
    }
    let passed = false;
    for (const [index, m] of hits.entries()) {
      const factor = spec.shape === 'companion' && index > 0 ? .54 : 1;
      const damage = hit(player, m, spec.id, spec, { direct: spec.shape !== 'triangle', factor });
      if (damage > 0 && m.story === PRACTICE) passed = true;
    }
    if (spec.shape === 'circle') {
      for (const ally of allies(player)) if (span(geometry, ally) <= geometry.radius && ally.slowUntil > now) ally.slowUntil = now;
      const target = primary && span(primary, geometry) <= spec.range ? primary : all
        .filter(m => span(geometry, m) <= spec.range).sort((a, b) => span(geometry, a) - span(geometry, b))[0];
      state.mark = target ? { targetId: target.id, expires: now + 4400 } : null;
      geometry.targetId = target?.id;
      passed = target?.story === PRACTICE;
    }
    visual(player, pending, 'impact', 640);
    complete(player, pending, passed);
  }

  function clear(player) {
    const state = player.divineState;
    if (!state) return;
    if (state.affliction && state.affliction.receiver.divineAffliction === state.affliction) {
      state.affliction.receiver.divineAffliction = null;
    }
    for (const entry of [state.pending, ...(state.pending?.waves ?? []), state.zone, state.mark, state.ward, state.affliction]) {
      if (entry?.eventId) endEffect(entry.eventId);
    }
    clearDivine(player);
  }

  return { cast, step, clear, reduceIncoming, blockAffliction };
}
