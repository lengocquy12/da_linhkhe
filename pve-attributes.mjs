// PvE rates are percentage points. No roll state or derived stats are stored in saves.
export const COUNTERS = Object.freeze({ Kim: 'Mộc', Mộc: 'Thổ', Thổ: 'Thủy', Thủy: 'Hỏa', Hỏa: 'Kim' });
const roots = {
  kiem_tu: 'Kim', phap_tu: 'Thủy', the_tu: 'Thổ', phu_tu: 'Hỏa', tran_tu: 'Thổ', ngu_thu: 'Mộc',
};

const families = {
  Kim: [
    'tinh-sa-linh-mieu', 'thiet-lan-giap-thu', 'tu-trieu-kim-khoi', 'thiet-mieu-hai-ve',
    'kim-dai-thach-giap', 'thien-mon-van-lang', 'thien-mon-thu', 'thien-dai-thu',
    'khich-mon-ve', 'anh-truyen-thua', 'hinh-nhan-can-nhip', 'loi-te-thu', 'phong-dinh-loi-ve',
  ],
  Mộc: [
    'spirit', 'ban-can-moc-anh', 'duoc-thuyen-moc-anh', 'huyet-mieu-duoc-moc', 'ruong-linh-thu',
    'kien-tam-duoc-trung', 'vu-quang-moc-linh', 'van-tru-ho-phap', 'loi-mach-linh-loc',
    'tich-loi-cot-loc', 'ngu-sac-vu-dieu', 'huyen-khich-trung', 'ho-tran-linh',
  ],
  Thổ: [
    'dinh-nham-thu', 'thu-luc-thach-khoi', 'thien-tinh-thach-ve', 'thach-tru-thu', 'huyen-san-thach-giap',
    'huyen-san-thach-khoi', 'hoang-san-ha', 'khich-nham-thu', 'khich-anh-thach-ve', 'ho-ky-thach-linh',
    'thach-than-hai-ve', 'vong-tinh-kinh-khoi', 'vo-khich-hac-hat', 'tich-ap-linh-khoi', 'lam-giac-trach-thu',
  ],
  Thủy: [
    'wolf', 'ham-toa-suong-lang', 'duoc-thuyen-ap-luu-thu', 'thuy-luc-khoi', 'bach-cot-huyen-giao',
    'cuu-trieu-doan-giao', 'nghich-luu-khoi', 'giam-trieu', 'loa-xac-thu', 'phu-mieu-hai-anh',
    'doan-mieu-trieu-kinh', 'bach-giap-trieu-giai', 'ngu-ung', 'phien-vu-hai-ung', 'minh-dang-hai-tuoc',
    'an-vu-thu', 'hu-trieu-anh', 'an-vu-song-dien',
  ],
  Hỏa: [
    'dang-tam-anh', 'dang-tam-thu-xa', 'den-hoang-co-anh', 'hoa-mach-linh-tuoc', 'phan-anh', 'song-anh-khoi',
    'tam-ky-linh-khoi', 'hop-luu-thu', 'hop-luu-tam-ky-khoi', 'loi-anh-linh', 'tich-quang-loi-ve', 'tam-anh-vu-ve',
  ],
};
export const MONSTER_ELEMENT = Object.freeze(Object.fromEntries(
  Object.entries(families).flatMap(([element, ids]) => ids.map(id => [id, element])),
));

const refinementBonus = {
  weapon: { critical: 1 }, charm: { criticalDamage: 2, accuracy: 1 },
  boots: { evasion: 1 }, armor: { resistance: 1 }, artifact: { advantage: 1 },
};

export function pveBonuses(slot, level) {
  if (!Number.isInteger(level) || level <= 0 || !Object.hasOwn(refinementBonus, slot)) return;
  return Object.fromEntries(Object.entries(refinementBonus[slot]).map(([key, n]) => [key, n * Math.min(3, level)]));
}

export function pveAttributes(state) {
  const bonuses = {};
  for (const [slot, id] of Object.entries(state.equipment ?? {})) {
    Object.assign(bonuses, pveBonuses(slot, state.refinements?.[id]));
  }
  const root = state.realm > 0 && Object.hasOwn(roots, state.path) ? roots[state.path] : 'Thủy';
  const elements = Object.entries(COUNTERS).map(([name, counters]) => ({
    name, counters,
    advantage: name === root ? 15 + (bonuses.advantage ?? 0) : 0,
    resistance: (name === root ? 5 : 0) + (bonuses.resistance ?? 0),
  }));
  return {
    critical: 5 + (bonuses.critical ?? 0), criticalDamage: 150 + (bonuses.criticalDamage ?? 0),
    accuracy: 95 + (bonuses.accuracy ?? 0), evasion: 3 + (bonuses.evasion ?? 0),
    root, elements,
  };
}

export function rollImpact(stats, targetElement, basic, random) {
  if (basic && random() * 100 >= stats.accuracy) return { miss: true };
  const critical = random() * 100 < stats.critical;
  const advantage = stats.elements.find(row => row.counters === targetElement)?.advantage ?? 0;
  return {
    critical, advantage,
    factor: (critical ? stats.criticalDamage / 100 : 1) * (1 + advantage / 100),
  };
}

export function incomingImpact(stats, element, amount, canEvade, random) {
  if (canEvade && random() * 100 < stats.evasion) return { evaded: true };
  const resistance = stats.elements.find(row => row.name === element)?.resistance ?? 0;
  return { damage: Math.max(1, Math.round(amount * (1 - resistance / 100))), resistance };
}
