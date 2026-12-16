import { paintSkillIcon } from './skill-art.mjs';
import { drawGlyph } from './hud-art.mjs';
import { breakthroughGuide } from './quest-guide.mjs';

const SLOT_NAMES = {
  weapon: 'Binh khí',
  armor: 'Pháp y',
  boots: 'Linh hài',
  charm: 'Ngọc bội',
  artifact: 'Pháp bảo bản mệnh',
};

const KIND_NAMES = { gear: 'Trang bị', material: 'Vật liệu', consumable: 'Tiêu hao' };
const COLORS = { common: 'Thường', uncommon: 'Khá', rare: 'Hiếm', epic: 'Trân quý', legendary: 'Huyền phẩm' };
const ITEM_ICONS = { material: '◆', consumable: '✚' };
const SKILL_META = {
  basic: ['Phím cách', '〆', 'Đánh thường'], strike: ['1', '╱', 'Tấn công'], pulse: ['2', '✷', 'Đánh nhiều mục tiêu'],
  heal: ['3', '✚', 'Hồi phục'], aux: ['4', '◇', 'Kỹ năng chủ động'], passive: ['Nội tại', '◆', 'Nội tại'],
  divine: ['5', '✧', 'Thần thông'],
  slot5: ['5', '◇', 'Kỹ năng chủ động'], slot6: ['6', '◇', 'Kỹ năng chủ động'],
  slot7: ['7', '◇', 'Kỹ năng chủ động'], slot8: ['8', '◇', 'Kỹ năng chủ động'],
};
const REALM_NAMES = ['Luyện Khí', 'Trúc Cơ', 'Kim Đan', 'Nguyên Anh', 'Hóa Thần', 'Luyện Hư', 'Hợp Thể', 'Đại Thừa', 'Độ Kiếp'];
const OPTIONAL_SKILL_SLOTS = new Set(['aux', 'slot5', 'slot6', 'slot7', 'slot8', 'passive']);
const ATTRIBUTES = [
  { key: 'maxHp', itemKey: 'health', label: 'Sinh lực tối đa', description: 'Lượng sinh lực khi đầy.' },
  { key: 'power', itemKey: 'power', label: 'Công kích thêm', description: 'Cộng sát thương theo từng chiêu. Sát thương trúng còn tùy mục tiêu.' },
  { key: 'defense', itemKey: 'defense', label: 'Phòng ngự', description: 'Giảm sát thương nhận khi trúng đòn.' },
  { key: 'energyMax', label: 'Linh lực tối đa', description: 'Lượng linh lực tối đa để thi triển chiêu.' },
];
const SUPPORT_ATTRIBUTES = [
  { key: 'energyRegen', label: 'Hồi linh lực', unit: ' linh lực/giây', description: 'Linh lực tự hồi để tiếp tục thi triển chiêu.' },
  { key: 'moveSpeed', label: 'Tốc độ di chuyển', unit: ' đơn vị/giây', description: 'Tốc độ chạy bình thường trên bản đồ.' },
];
const formatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });

function number(value) {
  return Number.isFinite(value) ? formatter.format(value) : '—';
}

function el(tag, className = '', value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (value !== undefined) element.textContent = value;
  return element;
}

function button(title, onClick, { disabled = false, primary = false } = {}) {
  const element = el('button', primary ? 'action-button action-primary' : 'action-button', title);
  element.type = 'button';
  element.disabled = disabled;
  element.addEventListener('click', onClick);
  return element;
}

function fmtSearch(value) {
  return String(value ?? '').toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
}

export function filterBagItems(items, filter, search) {
  const query = fmtSearch(search?.trim());
  return items.filter(item => (filter === 'all' || item.kind === filter ||
    (item.kind === 'gear' && item.slot === filter)) && fmtSearch(item.name).includes(query));
}

export function cultivationProgress(campaign, self = {}) {
  const level = campaign?.level ?? self.level ?? 1;
  const xp = campaign?.xp ?? self.xp ?? 0;
  const cap = campaign?.cap;
  const floor = campaign?.tierFloor ?? 0;
  const ceiling = campaign?.tierCeiling ?? cap ?? level * 58;
  const atCap = Number.isFinite(cap) && xp >= cap;
  return {
    level, xp, cap, floor, ceiling, atCap,
    nextTierLabel: atCap ? 'Đã viên mãn' : 'Còn ' + number(Math.max(0, ceiling - xp)) + ' tu vi đến Tầng ' + (level + 1),
    realmLabel: (campaign?.realmName ?? 'Luyện Khí') + ' viên mãn ' + number(xp) + ' / ' + number(cap),
  };
}

function equippedItem(campaign, slot) {
  const summary = campaign.equipment?.[slot];
  return campaign.inventory?.find(item => item.id === summary?.id) ?? summary;
}

function attributeTotal(campaign, self, key) {
  const stats = campaign.attributes ?? {};
  if (Number.isFinite(stats[key])) return stats[key];
  if (Number.isFinite(stats.base?.[key]) && Number.isFinite(stats.gear?.[key])) return stats.base[key] + stats.gear[key];
  if (key === 'maxHp') return self?.maxHp;
}

export function vitalReading(current, max) {
  if (!Number.isFinite(max)) return { text: 'Chưa có dữ liệu' };
  if (!Number.isFinite(current)) return { text: 'Tối đa ' + number(max) };
  return {
    text: number(current) + ' / ' + number(max),
    fraction: max > 0 ? Math.min(1, Math.max(0, current / max)) : 0,
  };
}

const attackRateFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });

export function basicAttackReadings(basic) {
  if (!basic) return [];
  const skill = basic.technique || basic.name;
  const rows = [];
  if (Number.isFinite(basic.cooldown) && basic.cooldown > 0) {
    rows.push(['attackSpeed', 'wing', 'Tốc đánh', attackRateFormat.format(1000 / basic.cooldown) + ' lần/s',
      skill + ' · Chu kỳ ' + number(basic.cooldown) + ' ms. Tốc độ lý thuyết khi giữ đánh thường và mục tiêu còn trong tầm.']);
  }
  if (Number.isFinite(basic.hitDamage)) {
    const bonus = basic.hitDamage - basic.damage;
    const source = Number.isFinite(bonus) ? ' · Gốc ' + number(basic.damage) + ' · Cộng thêm ' + number(bonus) : '';
    rows.push(['basicDamage', 'sword', 'Đánh thường', number(basic.hitDamage),
      skill + source + '. Sát thương mỗi đòn trước giáp, sơ hở và hiệu ứng theo tình huống.']);
  }
  if (Number.isFinite(basic.range)) {
    rows.push(['basicRange', 'target', 'Tầm đánh', number(basic.range) + ' đơn vị',
      'Khoảng cách tối đa để bắt đầu ' + skill + '. Máy chủ kiểm tra lại tầm khi đòn chạm.']);
  }
  if (Number.isFinite(basic.windup)) {
    rows.push(['basicWindup', 'wing', 'Ra đòn', number(basic.windup) + ' ms',
      'Thời gian lấy đà gốc của ' + skill + '. Khoảng này nằm trong chu kỳ đánh thường.']);
  }
  return rows;
}

export function cultivationAction(campaign) {
  if (campaign.finished) return { label: 'Hoàn tất Phàm giới' };
  if (campaign.trial?.status === 'active') return { label: 'Đang độ kiếp' };
  if (campaign.pathAvailable) return { label: 'Chọn đường tu', target: 'paths' };
  if (campaign.trial?.status === 'ready') return { label: 'Đột phá', target: 'journal' };
  if (Number.isFinite(campaign.cap) && campaign.xp >= campaign.cap && campaign.trialLocked) {
    return { label: 'Xem điều kiện', target: 'journal' };
  }
  return { label: 'Xem đường tu', target: 'paths' };
}

export function equipmentChanges(campaign, item, self) {
  const worn = equippedItem(campaign, item.slot);
  const removing = worn?.id === item.id || item.equipped;
  const current = (removing ? item.effective ?? item : worn?.effective ?? worn);
  const candidate = removing ? {} : item.effective ?? item;
  const changes = ATTRIBUTES.flatMap(({ key, itemKey, label }) => {
    if (!itemKey) return [];
    const delta = (candidate[itemKey] ?? 0) - (current?.[itemKey] ?? 0);
    if (!delta) return [];
    const before = attributeTotal(campaign, self, key);
    return [{ key, label, before, after: Number.isFinite(before) ? before + delta : undefined, delta }];
  });
  const pve = campaign.attributes?.pve;
  const labels = { critical: 'Bạo kích', criticalDamage: 'Sát thương bạo kích', accuracy: 'Chính xác',
    evasion: 'Né tránh', advantage: 'Thuận khắc', resistance: 'Kháng mọi hệ' };
  for (const [key, label] of Object.entries(labels)) {
    const delta = (removing ? 0 : item.pveBonuses?.[key] ?? 0) - ((removing ? item : worn)?.pveBonuses?.[key] ?? 0);
    if (!delta) continue;
    const before = key === 'advantage' ? pve?.elements.find(row => row.name === pve.root)?.advantage : pve?.[key];
    changes.push({ key, label, before, after: Number.isFinite(before) ? before + delta : undefined, delta, percent: true });
  }
  return changes;
}

export function gearSummary(changes) {
  return changes.map(({ label, before, after, delta, percent }) => {
    const range = Number.isFinite(before) ? number(before) + ' → ' + number(after) + (percent ? '%' : '') + ' ' : '';
    return label + ' ' + range + '(' + (delta > 0 ? '+' : '') + number(delta) + (percent ? ' điểm %' : '') + ')';
  }).join('\n');
}

// Only compare confirmed snapshots. A quest can level the character in the
// same frame, so never attribute that increase to a piece of equipment.
export function gearConfirmation(before, after, item, removing) {
  const worn = after.equipment?.[item.slot]?.id;
  if (removing ? worn != null : worn !== item.id) return;
  const title = (removing ? 'Đã tháo ' : 'Đã trang bị ') + itemName(item);
  if (before.level !== after.level || before.realm !== after.realm || before.path !== after.path) return { title };
  const changes = ATTRIBUTES.flatMap(({ key, label }) => {
    const from = before.attributes?.[key];
    const to = after.attributes?.[key];
    return Number.isFinite(from) && Number.isFinite(to) && to !== from
      ? [{ label, before: from, after: to, delta: to - from }] : [];
  });
  const hits = ['basic', 'strike'].flatMap(slot => {
    const prev = before.skills?.[slot];
    const next = after.skills?.[slot];
    if (!Number.isFinite(prev?.hitDamage) || !Number.isFinite(next?.hitDamage) ||
        prev.hitDamage === next.hitDamage || prev.name !== next.name) return [];
    return [next.name + ' ' + number(prev.hitDamage) + ' → ' + number(next.hitDamage)];
  });
  return { title, stats: gearSummary(changes), skills: hits.length ? 'Dự kiến · ' + hits.join(' · ') : '' };
}

export function firstGearOffer(campaign) {
  if (campaign.realm !== 0) return;
  const quest = campaign.quests?.find(entry => !entry.side);
  if (campaign.p0c && quest?.id === 'clv_main_04' && campaign.firstCraft === 'ho-mach-dan') {
    return campaign.inventory.find(item => item.id === campaign.firstCraft && item.count > 0);
  }
  const id = quest?.id === 'clv_main_04' ? 'phan-luu-doan-kiem' : quest?.id === 'clv_main_05' ? 'lam-vu-y' : null;
  if (!id) return;
  return campaign.inventory.find(item => item.id === id && !item.equipped && !campaign.equipment[item.slot]);
}

function rarity(item) {
  return COLORS[item?.rarity] ? item.rarity : 'common';
}

function itemName(item) {
  return item.name + (item.refineLevel ? ' +' + item.refineLevel : '');
}

function itemIcon(item) {
  const icon = el('span', 'profile-item-icon', item?.slot ? '' : ITEM_ICONS[item?.kind] || '◇');
  icon.dataset.rarity = rarity(item);
  if (item?.slot) icon.dataset.slot = item.slot;
  icon.setAttribute('aria-hidden', 'true');
  return icon;
}

function labelled(parent, name, value) {
  parent.append(el('dt', '', name), el('dd', '', value));
}

function equipmentLock(scene, self) {
  if (self?.reviveIn) return 'Đang hồi sinh. Có thể đổi trang bị sau khi đứng dậy.';
  if (scene.campaign.trial?.status === 'active') return 'Đang độ kiếp. Có thể đổi trang bị sau khi rời ải.';
}

function roleOf(id, skill) {
  if (id === 'basic') return 'Đánh thường';
  if (id === 'divine') return 'Thần thông';
  if (skill.aim === 'ally') return 'Chọn người nhận';
  if (skill.healing) return 'Hồi phục';
  if (skill.shield && !skill.hitDamage && !skill.damage) return 'Hộ thân';
  if (skill.shield) return 'Tấn công · Hộ thân';
  if (skill.slow) return (skill.splashRadius ? 'Đánh nhiều mục tiêu' : 'Tấn công') + ' · Làm chậm';
  return skill.aim === 'ground' ? 'Chọn điểm thi triển' : skill.splashRadius ? 'Đánh nhiều mục tiêu' : SKILL_META[id][2];
}

function seconds(milliseconds) {
  return number(milliseconds / 1000) + ' giây';
}

export function profileSkillState(scene, self, slot) {
  const skill = scene.campaign.skills[slot];
  const cooldown = scene.cooldowns?.[slot] ?? 0;
  const restrictions = scene.skillRestrictions;
  if (self.reviveIn) return { code: 'reviving', message: 'Đang hồi sinh' };
  if ((skill.id ?? slot) !== 'heal') {
    if (scene.campaign.trial?.status === 'active') return { code: 'trial', message: 'Đang độ kiếp' };
    if (restrictions?.combat) return restrictions.combat;
  }
  if (cooldown > 0) return { code: 'cooldown', message: 'Hồi sau ' + seconds(Math.ceil(cooldown / 100) * 100) };
  if ((skill.id ?? slot) === 'heal' && restrictions?.selfHeal && !restrictions.healTargets?.length) return restrictions.selfHeal;
  if (self.energy < (skill.cost ?? 0)) return { code: 'energy', message: 'Thiếu linh lực' };
  const divine = scene.campaign.martial?.divine;
  if (slot === 'divine' && divine?.ready === false) {
    return { code: 'waiting', message: divine.condition || 'Chưa đủ thế phát động' };
  }
  return { code: 'ready', message: 'Sẵn sàng' };
}

export function profileSkillStatus(scene, self, slot) {
  return profileSkillState(scene, self, slot).message;
}

function opensAt(realm, verb = 'Mở') {
  const name = REALM_NAMES[realm] ?? realm;
  return name ? verb + ' ở ' + name : 'Chưa học';
}

function manualState(manual, canEdit) {
  if (manual.active) return {
    state: 'Đang vận dụng', label: 'Gỡ Bí tịch',
    command: canEdit ? { action: 'slotManual', target: 'none' } : undefined,
  };
  if (!manual.eligible) return { state: manual.owned ? 'Đã thu thập · ' + opensAt(manual.realm, 'Học') : opensAt(manual.realm) };
  if (!manual.owned && !manual.learned) return { state: 'Chưa tìm thấy' };
  if (!manual.learned) return {
    state: 'Đã thu thập', label: 'Học Bí tịch',
    command: canEdit ? { action: 'learnManual', target: manual.id } : undefined,
  };
  if (!manual.compatible) return { state: 'Cần mang kỹ năng tương thích' };
  return {
    state: 'Đã học', label: 'Gán Bí tịch',
    command: canEdit ? { action: 'slotManual', target: manual.id } : undefined,
  };
}

function kindForSlot(id) {
  return id === 'divine' || id === 'passive' ? id : 'active';
}

function variantState(variant, transmission) {
  if (variant.active) return { state: 'Đang dùng · Phím 5' };
  if (!variant.owned) return { state: variant.eligible ? 'Chưa thu thập' : 'Chưa thu thập · ' + opensAt(variant.realm) };
  if (!variant.eligible) return { state: !transmission.unlocked
    ? 'Đã thu thập · Cần học Thần thông truyền thừa' : 'Đã thu thập · ' + opensAt(variant.realm) };
  return {
    state: variant.canEquip ? 'Đã học' : 'Đã học · Về vòng nghỉ để đổi',
    command: variant.canEquip ? { action: 'chooseDivine', target: variant.id } : undefined,
  };
}

export function martialPanelState(campaign) {
  const martial = campaign.martial;
  if (!martial?.slots?.length) return undefined;
  const { canEdit, slots } = martial;
  const transmission = campaign.transmission;
  return {
    canEdit, slots, transmission,
    variants: (transmission?.variants ?? []).map(variant => ({ ...variant, ...variantState(variant, transmission) })),
    baseTransmission: transmission?.currentVariant && transmission.canChoose
      ? { action: 'chooseDivine', target: 'base' } : undefined,
    skills: martial.skills.map(skill => {
      const assigned = slots.find(slot => slot.skill === skill.id)?.id;
      const mandatory = assigned && !OPTIONAL_SKILL_SLOTS.has(assigned);
      const available = slots.filter(slot => kindForSlot(slot.id) === skill.kind &&
        (!OPTIONAL_SKILL_SLOTS.has(slot.id) || slot.skill || !mandatory));
      return {
        ...skill,
        state: skill.learned ? 'Đã học' : skill.kind === 'divine' ? 'Mở ở Nguyên Anh · qua bài truyền thừa' : opensAt(skill.realm),
        slots: canEdit && skill.learned ? available.map(slot => slot.id) : [],
      };
    }),
    manuals: (martial.manuals ?? []).map(manual => ({ ...manual, ...manualState(manual, canEdit) })),
  };
}

function skillIcon(kind, icon) {
  const symbol = el('span', 'profile-skill-icon', SKILL_META[kind]?.[1] ?? '◇');
  symbol.setAttribute('aria-hidden', 'true');
  paintSkillIcon(symbol, icon);
  return symbol;
}

function skillValues(skill) {
  const values = el('dl', 'profile-item-stats');
  const hit = skill.hitDamage ?? skill.damage;
  if (hit) labelled(values, 'Sát thương dự kiến', number(hit));
  if (skill.repeatDamage) labelled(values, 'Cùng đích trong ' + skill.focusMs / 1000 + ' giây', number(skill.repeatDamage));
  if (skill.echoMs) labelled(values, 'Nhịp sau khi đủ ' + skill.groupMinimum + ' đích', '+' + number(skill.groupDamage - hit) + ' sau ' + skill.echoMs + ' ms trong vòng');
  if (skill.groupDamage) labelled(values, 'Từ ' + skill.groupMinimum + ' mục tiêu', number(skill.groupDamage) + ' mỗi đích');
  if (skill.healing) {
    labelled(values, skill.aim === 'ally' ? 'Lượng hồi khi tự dùng' : 'Lượng hồi phục',
      'Tối đa ' + number(skill.healing) + ' sinh lực');
  }
  if (skill.shield) {
    const duration = skill.wardDuration ? ' trong ' + seconds(skill.wardDuration) : '';
    labelled(values, 'Hộ thuẫn', 'Hấp thụ tối đa ' + number(skill.shield) + ' sát thương' + duration);
  }
  if (skill.slow) labelled(values, 'Làm chậm', seconds(skill.slow));
  if (skill.windup) labelled(values, 'Thời gian ra đòn', seconds(skill.windup));
  if (skill.range) {
    labelled(values, skill.aim === 'ground' || skill.aim === 'ally' ? 'Tầm thi triển' : 'Tầm đánh', number(skill.range) + ' đơn vị');
  } else if (skill.selfCentered) labelled(values, 'Tâm chiêu', 'Vị trí của bạn');
  else labelled(values, 'Mục tiêu', 'Bản thân');
  if (skill.splashRadius) labelled(values, 'Bán kính ảnh hưởng', number(skill.splashRadius) + ' đơn vị');
  labelled(values, 'Tiêu hao', skill.cost ? number(skill.cost) + ' linh lực' : 'Không tốn linh lực');
  labelled(values, 'Hồi chiêu', seconds(skill.cooldown ?? 0));
  return values;
}

export function createProfilePanels(roots, actions) {
  let characterSignature;
  let skillSignature;
  const skillStates = new Map();
  let bagSignature;
  let chosenItem;
  let lastScene;
  const search = el('input', 'profile-search');
  search.type = 'search';
  search.placeholder = 'Tìm vật phẩm';
  search.setAttribute('aria-label', 'Tìm vật phẩm');
  search.autocomplete = 'off';
  const kind = el('select', 'profile-kind');
  kind.setAttribute('aria-label', 'Lọc loại vật phẩm hoặc ô trang bị');
  const all = el('option', '', 'Tất cả vật phẩm');
  all.value = 'all';
  kind.append(all);
  for (const [label, options] of [['Loại vật phẩm', KIND_NAMES], ['Ô trang bị', SLOT_NAMES]]) {
    const group = el('optgroup');
    group.label = label;
    for (const [value, name] of Object.entries(options)) {
      const option = el('option', '', name);
      option.value = value;
      group.append(option);
    }
    kind.append(group);
  }
  const balance = el('p', 'profile-bag-balance');
  const bagCount = el('span', 'profile-count');
  const controls = el('div', 'profile-bag-controls');
  controls.append(search, kind, bagCount);
  const slotContext = el('div', 'profile-slot-context');
  slotContext.hidden = true;
  const results = el('div', 'profile-bag-results');
  results.setAttribute('aria-label', 'Vật phẩm trong túi');
  const detail = el('aside', 'profile-bag-detail');
  detail.setAttribute('aria-label', 'Chi tiết vật phẩm');
  detail.tabIndex = -1;
  const bagGrid = el('div', 'profile-bag-layout');
  bagGrid.append(results, detail);
  const shop = el('details', 'profile-shop');
  const shopSummary = el('summary', '', 'Giao dịch');
  const shopRows = el('div', 'profile-shop-grid');
  shop.append(shopSummary, shopRows);
  roots.bag.append(slotContext, balance, controls, bagGrid, shop);
  search.addEventListener('input', () => { if (lastScene) renderBag(lastScene); });
  kind.addEventListener('change', () => {
    chosenItem = undefined;
    if (lastScene) renderBag(lastScene);
  });

  function openSlot(slot, id) {
    kind.value = slot;
    search.value = '';
    chosenItem = id ?? equippedItem(lastScene.campaign, slot)?.id;
    bagSignature = undefined;
    actions.showBag();
  }

  const vitals = new Map();
  let selectedGroup = 'combat';
  let detailRow;

  function closeDetail() {
    if (!detailRow) return;
    detailRow.classList.remove('is-open');
    detailRow.classList.add('is-dismissed');
    detailRow.firstElementChild.setAttribute('aria-expanded', 'false');
    detailRow = undefined;
  }

  function openDetail(row) {
    if (!row) return;
    detailRow = row;
    row.classList.remove('is-dismissed');
    row.classList.add('is-open');
    row.firstElementChild.setAttribute('aria-expanded', 'true');
  }

  function detailControl(key, title, explanation) {
    const row = el('div', 'profile-reading');
    const allowPreview = () => row.classList.remove('is-dismissed');
    row.addEventListener('pointerenter', allowPreview);
    row.addEventListener('focusin', allowPreview);
    const control = button('', () => {
      const opening = row !== detailRow;
      closeDetail();
      if (!opening) return;
      openDetail(row);
      tip.scrollIntoView({ block: 'nearest' });
    });
    control.className = 'profile-reading-button';
    control.id = 'profile-reading-' + key;
    control.dataset.reading = key;
    control.setAttribute('aria-expanded', 'false');
    const tip = el('div', 'profile-tip');
    tip.id = 'profile-tip-' + key;
    control.setAttribute('aria-controls', tip.id);
    control.setAttribute('aria-describedby', tip.id);
    const close = button('×', () => {
      control.focus({ preventScroll: true });
      closeDetail();
    });
    close.className = 'profile-dismiss';
    close.id = 'profile-dismiss-' + key;
    close.setAttribute('aria-label', 'Đóng chi tiết ' + title);
    tip.append(el('strong', '', title), el('p', '', explanation), close);
    row.append(control, tip);
    return { row, control };
  }

  roots.character.addEventListener('keydown', event => {
    if (event.key === 'Escape' && detailRow) {
      event.preventDefault();
      detailRow.firstElementChild.focus({ preventScroll: true });
      closeDetail();
    }
  });
  roots.character.addEventListener('pointerdown', event => {
    if (!detailRow?.contains(event.target)) closeDetail();
  });

  function updateVitals(self) {
    for (const [field, state] of vitals) {
      const current = self[field];
      if (state.label.textContent && current === state.current) continue;
      state.current = current;
      const reading = vitalReading(current, state.max);
      state.label.textContent = reading.text;
      state.fill.style.width = (reading.fraction ?? 0) * 100 + '%';
      state.fill.parentElement.hidden = reading.fraction === undefined;
    }
  }

  function statRow(attribute, campaign, self) {
    const { key, label, description, unit = '' } = attribute;
    const icons = { power: 'sword', defense: 'shield', energyRegen: 'lotus', moveSpeed: 'boots', maxHp: 'heart', energyMax: 'mana' };
    const field = key === 'maxHp' ? 'hp' : key === 'energyMax' ? 'energy' : undefined;
    const total = key === 'maxHp' && Number.isFinite(self.maxHp) ? self.maxHp : attributeTotal(campaign, self, key);
    const base = campaign.attributes?.base?.[key];
    const gear = campaign.attributes?.gear?.[key];
    const source = Number.isFinite(base) && Number.isFinite(gear)
      ? 'Căn cơ ' + number(base) + ' · Trang bị +' + number(gear) : '';
    const formatted = Number.isFinite(total) ? number(total) + unit : 'Chưa có dữ liệu';
    const { row, control } = detailControl(key, label + ' · ' + formatted, [description, source].filter(Boolean).join('\n'));
    const value = el('strong', 'profile-value');
    control.append(drawGlyph(icons[key]), el('span', '', field ? label.replace(' tối đa', '') : label), value);
    if (field) {
      row.classList.add('profile-vital');
      const track = el('span', 'profile-track');
      const fill = el('i');
      track.append(fill);
      control.append(track);
      vitals.set(field, { label: value, fill, max: total });
    } else {
      value.textContent = formatted;
    }
    return row;
  }

  function attributePanel(campaign, self, pathName, progress, action) {
    const panel = el('section', 'profile-attributes');
    const stats = el('div', 'profile-readings');
    const training = el('div', 'profile-readings');
    const elements = el('div', 'profile-readings profile-elements');
    const groups = { combat: stats, training, elements };
    const tabs = el('div', 'profile-groups');
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', 'Nhóm thuộc tính');
    panel.append(el('h3', 'profile-heading', 'Thuộc tính'));
    for (const attr of ATTRIBUTES) {
      const vital = attr.key === 'maxHp' || attr.key === 'energyMax';
      (vital ? panel : stats).append(statRow(attr, campaign, self));
    }

    const addReading = (parent, key, icon, label, value, description) => {
      const { row, control } = detailControl(key, label, description);
      const output = el('strong', 'profile-value', value ?? 'Chưa áp dụng');
      if (value == null) output.classList.add('profile-unavailable');
      control.append(drawGlyph(icon), el('span', '', label), output);
      parent.append(row);
    };
    const pve = campaign.attributes?.pve;
    const percent = value => Number.isFinite(value) ? number(value) + '%' : undefined;
    addReading(stats, 'critical', 'burst', 'Bạo kích', percent(pve?.critical),
      'Đánh thường và va chạm trực tiếp của hai chiêu tấn công gốc. Mỗi đích tính một lần.\nCăn cơ 5% · Binh khí +1 điểm % mỗi cấp nâng.');
    addReading(stats, 'criticalDamage', 'flare', 'Sát thương bạo kích', percent(pve?.criticalDamage),
      'Tổng sát thương khi bạo kích. Phần độc và thiêu đốt theo thời gian giữ nguyên.\nCăn cơ 150% · Ngọc bội +2 điểm % mỗi cấp nâng.');
    addReading(stats, 'accuracy', 'target', 'Chính xác', percent(pve?.accuracy),
      'Tỷ lệ trúng khi đánh thường còn trong tầm, trừ trận riêng theo kịch bản.\nCăn cơ 95% · Ngọc bội +1 điểm % mỗi cấp nâng.');
    addReading(stats, 'evasion', 'swirl', 'Né tránh', percent(pve?.evasion),
      'Tự né đòn tiếp xúc của quái thường ngoài trận riêng. Vẫn cần rời vùng báo đòn.\nCăn cơ 3% · Linh hài +1 điểm % mỗi cấp nâng.');
    const attacks = basicAttackReadings(campaign.skills?.basic);
    for (const entry of attacks) {
      if (entry[0] === 'attackSpeed') addReading(stats, ...entry);
    }
    for (const attr of SUPPORT_ATTRIBUTES) stats.append(statRow(attr, campaign, self));
    const breakdown = el('details', 'profile-combat-details');
    breakdown.open = Boolean(roots.character.querySelector('.profile-combat-details[open]'));
    const breakdownLabel = el('summary', '', 'Thông số chiến đấu khác');
    breakdownLabel.id = 'profile-combat-summary';
    breakdown.append(breakdownLabel);
    for (const entry of attacks) {
      if (entry[0] !== 'attackSpeed') addReading(breakdown, ...entry);
    }
    const heal = Object.values(campaign.skills ?? {}).find(skill => skill.id === 'heal');
    if (Number.isFinite(heal?.healing)) {
      addReading(breakdown, 'recovery', 'heart', 'Hồi sinh lực', number(heal.healing) + ' HP',
        heal.name + ' · Lượng hồi cho bản thân mỗi lần dùng, tối đa bằng lượng sinh lực đã mất.');
    }
    if (Number.isFinite(heal?.shield)) {
      addReading(breakdown, 'ward', 'shield', 'Hộ thuẫn', number(heal.shield),
        heal.name + ' · Lượng sát thương có thể hấp thụ trong ' + number(heal.wardDuration / 1000) + ' giây.');
    }
    addReading(breakdown, 'pierce', 'sword', 'Xuyên giáp', 'Theo chiêu',
      'Khả năng xuyên giáp phụ thuộc chiêu và dấu trên mục tiêu. Ví dụ, Khuyết Giáp Phù tác động lên mục tiêu được đánh dấu.');
    addReading(breakdown, 'criticalResist', 'shield', 'Kháng bạo', null, 'Chưa có thuộc tính kháng bạo kích.');
    addReading(breakdown, 'lifesteal', 'heart', 'Hút máu', null, 'Chưa có tỷ lệ chuyển sát thương của nhân vật thành sinh lực.');
    stats.append(breakdown);
    const addInfo = (...entry) => addReading(training, ...entry);
    const missing = campaign.trialLocked?.xpMissing ?? progress.cap - progress.xp;
    const trial = campaign.trial ?? campaign.trialLocked;
    addInfo('realm', 'gate', 'Cảnh giới', campaign.realmName || '—', 'Tầng ' + number(progress.level) + ' · ' + progress.nextTierLabel);
    addInfo('path', 'book', 'Đường tu', pathName, campaign.pathAvailable ? 'Đã mở chọn đường tu.' :
      (campaign.path ? 'Đường tu đã chọn cho nhân vật này.' : 'Chọn đường tu sau khi vượt Thử Mạch.'));
    const manual = campaign.martial?.manuals?.find(item => item.active);
    const passive = campaign.martial?.skills?.find(item => item.id === campaign.martial.passive);
    addInfo('manual', 'scroll', 'Công pháp', manual?.name ?? 'Chưa vận hành',
      manual?.description ?? 'Xem các bí tịch của đường tu trong Kỹ năng. Mỗi bí tịch có điều kiện lĩnh ngộ riêng.');
    if (campaign.martial?.slots?.some(slot => slot.id === 'passive')) {
      addInfo('passive', 'seal', 'Nội tại', passive?.name ?? 'Chưa gán',
        passive?.description ?? 'Chọn nội tại ở bảng Kỹ năng.');
    }
    addInfo('remaining', 'lotus', 'Tu vi còn thiếu', number(Math.max(0, missing)), progress.realmLabel);
    if (!progress.atCap && Number.isFinite(campaign.tierCeiling)) {
      addInfo('level', 'wing', 'Đến tầng kế', number(Math.max(0, progress.ceiling - progress.xp)) + ' tu vi', progress.nextTierLabel);
    }
    if (trial) {
      const requirement = [campaign.trialLocked?.questTitle && 'Hoàn thành ' + trial.questTitle + '.',
        missing > 0 && 'Cần thêm ' + number(missing) + ' tu vi.', campaign.pathAvailable && 'Chọn đường tu trước khi vào ải.'];
      addInfo('trial', 'scroll', 'Thử thách', trial.name, trial.status === 'active'
        ? 'Đang độ kiếp · Đợt ' + trial.round + '/' + trial.rounds
        : action.details || requirement.filter(Boolean).join(' ') || 'Xem chỉ đường trong Nhiệm vụ. Tương tác tại điểm đột phá để vào ải.');
    }
    addInfo('cultivationSpeed', 'wing', 'Tốc độ tu luyện', 'Theo hoạt động',
      'Tu vi nhận từ phần thưởng của các hoạt động, không tăng đều theo thời gian.');
    addInfo('insight', 'eye', 'Ngộ tính', null, 'Chưa có điểm ngộ tính để thay đổi tốc độ học kỹ năng và công pháp.');
    addInfo('meditation', 'lotus', 'Hiệu quả tọa thiền', null, 'Vòng nghỉ hồi sinh lực. Tọa thiền chưa có hệ số tăng tu vi.');
    const showPath = action.target !== 'paths';
    const route = button(showPath ? 'Xem đường tu' : 'Xem nhiệm vụ',
      showPath ? actions.showPaths : actions.showRequirements, { disabled: !showPath && !actions.canOpenJournal() });
    route.className = 'profile-route';
    route.id = 'profile-route';
    training.append(route);

    addReading(elements, 'root', 'seal', 'Linh căn chính', pve?.root,
      'Nhập Môn khởi đầu hệ Thủy. Sau khi chọn phái, linh căn theo đường tu. Pháp bảo tăng sát thương thuận khắc và Pháp y tăng kháng theo cấp nâng.');
    const table = el('table', 'profile-element-table');
    const head = table.createTHead().insertRow();
    for (const title of ['Hệ', 'Sát thương khi khắc', 'Kháng']) {
      const th = el('th', '', title);
      th.scope = 'col';
      head.append(th);
    }
    const body = table.createTBody();
    const glyphs = { Kim: 'sword', Mộc: 'lotus', Thủy: 'mana', Hỏa: 'burn', Thổ: 'gate' };
    for (const { name, counters, advantage, resistance } of pve?.elements ?? []) {
      const tr = body.insertRow();
      const title = el('th');
      title.scope = 'row';
      if (name === pve.root) tr.className = 'profile-affinity';
      title.append(drawGlyph(glyphs[name]), name);
      tr.append(title, el('td', '', '+' + percent(advantage) + ' với ' + counters), el('td', '', percent(resistance)));
    }
    elements.append(table, el('p', 'profile-element-note',
      'Linh căn tăng sát thương đánh thường và hai chiêu tấn công gốc lên hệ bị khắc. Kháng giảm sát thương trực tiếp của quái cùng hệ sau khi tính phòng ngự.'));
    function chooseGroup(key) {
      closeDetail();
      selectedGroup = key;
      for (const tab of tabs.children) tab.setAttribute('aria-pressed', String(tab.dataset.group === key));
      for (const [id, group] of Object.entries(groups)) group.hidden = id !== key;
    }
    for (const [key, label] of [['combat', 'Chiến đấu'], ['training', 'Tu luyện'], ['elements', 'Ngũ hành']]) {
      const tab = button(label, () => chooseGroup(key));
      tab.className = 'profile-group';
      tab.id = 'profile-group-' + key;
      tab.dataset.group = key;
      tabs.append(tab);
    }
    chooseGroup(selectedGroup);
    panel.append(tabs, ...Object.values(groups));
    return panel;
  }

  function equipmentColumn(campaign, slots) {
    const column = el('div', 'profile-gear-column');
    const icons = { weapon: 'sword', armor: 'armor', boots: 'boots', charm: 'charm', artifact: 'seal' };
    for (const [slot, item] of slots) {
      const locked = slot === 'artifact' && campaign.realm < 2;
      const card = button('', () => openSlot(slot), { disabled: locked });
      card.className = 'profile-equip';
      card.id = 'profile-slot-' + slot;
      card.dataset.equipmentSlot = slot;
      card.dataset.occupied = String(Boolean(item));
      card.dataset.rarity = rarity(item);
      card.title = SLOT_NAMES[slot] + ' · ' + (locked ? 'Mở ở Kim Đan' : item ? itemName(item) : 'Xem đồ phù hợp');
      card.setAttribute('aria-label', card.title);
      const frame = el('span', 'profile-icon-frame');
      frame.append(drawGlyph(locked ? 'lock' : icons[slot]));
      if (item?.refineLevel) frame.append(el('b', '', '+' + item.refineLevel));
      card.append(frame, el('span', 'profile-equip-label', slot === 'artifact' ? 'Pháp bảo' : SLOT_NAMES[slot]));
      if (locked) card.append(el('small', '', 'Mở ở Kim Đan'));
      column.append(card);
    }
    return column;
  }

  function characterStage(campaign, self, pathId, slots, progress, action) {
    const summary = el('article', 'profile-summary');
    const stage = el('div', 'profile-stage');
    const identity = el('div', 'profile-identity');
    identity.style.setProperty('--name-length', String(Math.max(1, self.name.length)));
    identity.append(el('h3', '', self.name), el('p', 'profile-realm', (campaign.realmName || '—') + ' · Tầng ' + number(progress.level)));
    const portrait = el('div', 'profile-figure');
    portrait.setAttribute('aria-hidden', 'true');
    if (pathId && actions.paintPortrait) {
      const canvas = el('canvas');
      canvas.width = canvas.height = 256;
      actions.paintPortrait(canvas, pathId);
      portrait.append(canvas);
    }
    stage.append(identity, portrait, equipmentColumn(campaign, slots.slice(0, 3)), equipmentColumn(campaign, slots.slice(3)));

    const training = el('div', 'profile-training');
    const caption = el('div', 'profile-xp');
    caption.append(el('span', '', 'Tu vi'), el('strong', '', number(progress.xp) + ' / ' + number(progress.cap)));
    const meter = el('progress');
    meter.max = Math.max(1, progress.cap);
    meter.value = progress.xp;
    meter.setAttribute('aria-label', 'Tu vi');
    const blocked = action.target === 'journal' && !actions.canOpenJournal();
    const next = button(action.label, () => actions.guideBreakthrough(action.plan),
      { disabled: blocked || !action.target });
    next.className = 'profile-advance';
    next.id = 'profile-advance';
    const status = blocked ? 'Rời nguy hiểm để xem nhiệm vụ' : action.status ?? progress.nextTierLabel;
    training.append(caption, meter, el('p', 'profile-next-tier', status), next);
    summary.append(stage, training);
    return summary;
  }

  function renderCharacter(scene, self) {
    const campaign = scene.campaign;
    const pathId = self.path || campaign.path;
    const pathName = campaign.paths?.find(entry => entry.id === pathId)?.name ??
      (campaign.pathAvailable ? 'Chưa chọn' : 'Nhập Môn');
    const progress = cultivationProgress(campaign, self);
    const slots = Object.keys(SLOT_NAMES).map(slot => [slot, equippedItem(campaign, slot)]);
    const trial = campaign.trial;
    const signature = JSON.stringify([self.id, self.name, self.maxHp, pathId, pathName, campaign.realm,
      campaign.pathAvailable, campaign.finished, progress, slots, campaign.attributes, campaign.trialLocked,
      trial?.status, trial?.name, trial?.round, campaign.breakthrough, actions.trialAction?.()?.label, actions.canOpenJournal(),
      campaign.skills?.basic, Object.values(campaign.skills ?? {}).find(skill => skill.id === 'heal'),
      campaign.martial?.passive, campaign.martial?.manual]);
    if (signature !== characterSignature) {
      const focusId = roots.character.contains(document.activeElement) && document.activeElement.id;
      const reading = detailRow?.firstElementChild.dataset.reading;
      closeDetail();
      vitals.clear();
      const action = actions.trialAction?.() ?? breakthroughGuide(campaign) ?? cultivationAction(campaign);
      const summary = characterStage(campaign, self, pathId, slots, progress, action);
      const attributes = attributePanel(campaign, self, pathName, progress, action);
      roots.character.replaceChildren(summary, attributes);
      characterSignature = signature;
      if (reading) openDetail(roots.character.querySelector('[data-reading="' + reading + '"]')?.parentElement);
      if (focusId) document.getElementById(focusId)?.focus({ preventScroll: true });
    }
    updateVitals(self);
  }

  function renderBag(scene) {
    const campaign = scene.campaign;
    const self = scene.players.find(player => player.id === scene.self);
    const items = campaign.inventory ?? [];
    const slot = Object.hasOwn(SLOT_NAMES, kind.value) ? kind.value : undefined;
    const matchingRecipe = slot && campaign.recipes?.some(recipe => recipe.slot === slot && recipe.realm <= campaign.realm);
    const lock = equipmentLock(scene, self);
    const feedback = actions.gearStatus();
    const pendingEquipment = feedback?.pending;
    const poisoned = self?.statuses?.some(status => status.id === 'poison') ?? false;
    const signature = JSON.stringify([items, campaign.equipment, campaign.merchant, campaign.canTrade, campaign.realm,
      campaign.attributes, campaign.coins, self?.essence, self?.maxHp, campaign.p0c ? self?.hp : self?.hp >= self?.maxHp, poisoned,
      search.value, kind.value, chosenItem, matchingRecipe, lock, feedback, actions.canOpenJournal()]);
    if (signature === bagSignature) return;
    bagSignature = signature;
    balance.textContent = number(campaign.coins) + ' linh thạch · ' + number(self?.essence) + ' tinh phách';
    const matched = filterBagItems(items, kind.value, search.value);
    bagCount.textContent = number(matched.length) + ' / ' + number(items.length) + ' loại';
    const wornInSlot = slot && equippedItem(campaign, slot);
    const choice = matched.find(item => item.id === chosenItem) ??
      (slot ? matched.find(item => item.id !== wornInSlot?.id) ?? matched[0] : matched[0]);

    slotContext.hidden = !slot;
    bagGrid.dataset.filtered = String(Boolean(slot));
    if (slot) {
      const text = el('div');
      text.append(el('h3', '', 'Chọn ' + SLOT_NAMES[slot].toLocaleLowerCase('vi')),
        el('p', '', 'Đang dùng · ' + (wornInSlot ? itemName(wornInSlot) : 'Ô trống')));
      const current = el('div', 'profile-worn-slot');
      current.append(itemIcon({ ...wornInSlot, slot }), text);
      slotContext.replaceChildren(current);
      if (actions.showCharacter) slotContext.append(button('Về Nhân vật', actions.showCharacter));
    }

    const tiles = matched.map(item => {
      const tile = el('button', 'profile-bag-item');
      tile.type = 'button';
      tile.dataset.rarity = rarity(item);
      tile.setAttribute('aria-pressed', String(item === choice));
      tile.append(itemIcon(item), el('strong', '', itemName(item)),
        el('span', '', (item.equipped ? 'Đang dùng · ' : '') + '×' + number(item.count)));
      tile.addEventListener('click', () => {
        chosenItem = item.id;
        renderBag(lastScene ?? scene);
        results.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
      });
      return tile;
    });
    if (!tiles.length) {
      const empty = el('div', 'profile-empty');
      const message = slot && !search.value.trim() ? 'Chưa có ' + SLOT_NAMES[slot].toLocaleLowerCase('vi') + ' trong túi.'
        : items.length ? 'Không tìm thấy vật phẩm phù hợp.' : 'Túi đồ đang trống.';
      empty.append(el('p', '', message));
      if (matchingRecipe && !search.value.trim() && actions.showWorkshop) {
        empty.append(button('Xem công thức chế tác', actions.showWorkshop));
      }
      tiles.push(empty);
    }
    results.replaceChildren(...tiles);
    const restoreDetailFocus = detail.contains(document.activeElement);
    detail.replaceChildren();
    detail.hidden = !choice;
    if (choice) {
      const title = el('div', 'profile-item-detail-title');
      const words = el('div');
      words.append(el('h3', '', itemName(choice)), el('p', '', [
        SLOT_NAMES[choice.slot] ?? KIND_NAMES[choice.kind],
        choice.rarity ? COLORS[rarity(choice)] : undefined,
        '×' + number(choice.count),
      ].filter(Boolean).join(' · ')));
      title.append(itemIcon(choice), words);
      detail.append(title);
      if (choice.description) detail.append(el('p', 'profile-item-description', choice.description));
      const available = (choice.realm ?? 0) <= campaign.realm;
      const group = el('div', 'profile-item-actions');
      if (choice.kind === 'gear') {
        const worn = equippedItem(campaign, choice.slot);
        const removing = worn?.id === choice.id || choice.equipped;
        if (!slot) detail.append(el('p', 'profile-item-description', 'Đang dùng · ' + (worn ? itemName(worn) : 'Ô trống')));
        const forecast = el(removing ? 'details' : 'div', 'profile-gear-preview');
        forecast.append(el(removing ? 'summary' : 'h4', '', removing ? 'Xem trước khi tháo' : 'Xem trước khi trang bị'));
        const preview = el('dl', 'profile-item-stats');
        for (const { label, before, after, delta, percent } of equipmentChanges(campaign, choice, self)) {
          const unit = percent ? '%' : '';
          const sign = (delta > 0 ? '+' : '') + number(delta) + (percent ? ' điểm %' : '');
          const total = Number.isFinite(before) ? number(before) + unit + ' → ' + number(after) + unit + ' ' : '';
          const result = el('dd', delta > 0 ? 'profile-delta-up' : 'profile-delta-down', total + '(' + sign + ')');
          preview.append(el('dt', '', label), result);
        }
        if (preview.childElementCount) forecast.append(preview);
        else forecast.append(el('p', '', 'Các chỉ số giữ nguyên.'));
        if (feedback?.id === choice.id && feedback.title) {
          const notice = el('div', 'profile-gear-confirmation');
          notice.setAttribute('role', 'status');
          notice.append(el('strong', '', feedback.title));
          if (feedback.stats) notice.append(el('span', '', feedback.stats));
          if (feedback.skills) notice.append(el('small', '', feedback.skills));
          detail.append(notice);
        }
        detail.append(forecast);
        const reason = lock ?? (!removing && !available ? (choice.slot === 'artifact' && campaign.realm < 2
          ? 'Mở ô Pháp bảo bản mệnh ở Kim Đan.' : 'Chưa đủ cảnh giới để trang bị món này.') : undefined);
        if (reason) detail.append(el('p', 'profile-equipment-lock', reason));
        if (feedback?.id === choice.id && feedback.error) {
          const notice = el('p', 'profile-equipment-lock', 'Chưa nhận được phản hồi. Kiểm tra món đang mặc trước khi thử lại.');
          notice.setAttribute('role', 'status');
          detail.append(notice);
        }
        group.append(button(pendingEquipment ? 'Đang gửi…' : removing ? 'Tháo' : 'Trang bị', () => {
          chosenItem = choice.id;
          actions.changeGear(choice, removing);
        }, { disabled: Boolean(reason) || pendingEquipment, primary: !removing }));
        if (removing && campaign.linhLo && actions.showUpgrade) {
          group.append(button('Nâng món này', () => actions.showUpgrade(choice.id),
            { disabled: Boolean(lock) || pendingEquipment || !actions.canOpenJournal() }));
        }
        if (actions.showSkills) group.append(button('Xem kỹ năng', actions.showSkills));
      }
      if (choice.kind === 'consumable') {
        if (choice.heal) {
          const value = el('dl', 'profile-item-stats');
          const heal = campaign.p0c ? Math.min(choice.heal, self.maxHp - self.hp) : choice.heal;
          labelled(value, 'Hồi sinh lực', '+' + number(heal));
          detail.append(value);
        }
        if (!available) detail.append(el('p', 'profile-item-description', 'Chưa đủ cảnh giới để sử dụng.'));
        const full = Boolean(choice.heal && self?.hp >= self?.maxHp);
        if (campaign.p0c && full) detail.append(el('p', 'profile-item-description', 'Đã đầy sinh lực · Giữ đan để dùng sau'));
        const noPoison = choice.poisonCleanse && !poisoned;
        const label = noPoison ? 'Chưa bị Trúng Độc' : full ? 'Sinh lực đã đầy' : 'Dùng';
        group.append(button(label, () => actions.sendAction('use', choice.id),
          { disabled: Boolean(lock) || !available || full || noPoison, primary: true }));
      }
      if (choice.sellPrice > 0) {
        group.append(button('Bán · ' + number(choice.sellPrice) + ' linh thạch',
          () => actions.sendAction('sell', choice.id), { disabled: Boolean(lock) || !campaign.canTrade }));
      }
      detail.append(group);
      if (restoreDetailFocus) detail.focus({ preventScroll: true });
    }
    const offers = campaign.merchant ?? [];
    shop.hidden = !offers.length;
    const merchant = actions.getVendor(scene);
    const merchantCards = [];
    if (!campaign.canTrade) {
      const near = el('div', 'profile-shop-status');
      near.append(el('p', '', 'Đến gần ' + (merchant?.name || 'thương nhân') + ' để mua hoặc bán.'));
      if (merchant) near.append(button('Đi tới', () => actions.gotoVendor(merchant)));
      merchantCards.push(near);
    }
    for (const offer of offers) {
      const card = el('article', 'profile-shop-item');
      card.append(el('strong', '', offer.name), el('span', '', number(offer.price) + ' linh thạch'),
        button('Mua', () => actions.sendAction('buy', offer.id), { disabled: Boolean(lock) || !campaign.canTrade || !offer.canBuy, primary: true }));
      merchantCards.push(card);
    }
    shopRows.replaceChildren(...merchantCards);
  }

  function skillUse(id, skill) {
    const footer = el('footer', 'profile-skill-footer');
    const ready = el('span');
    const verb = id === 'basic' ? 'Đánh thường'
      : skill.aim === 'ground' ? 'Chọn vị trí' : skill.aim === 'ally' ? 'Chọn mục tiêu' : 'Dùng chiêu';
    const use = button(verb, () => actions.useSkill(id), { primary: true });
    footer.append(ready, use);
    skillStates.set(id, { ready, use });
    return footer;
  }

  function classicSkillCards(skills, realm, keyboard) {
    const grid = el('div', 'profile-skill-grid');
    for (const [id, [hotkey]] of Object.entries(SKILL_META)) {
      const skill = skills[id];
      if (!skill?.name || id === 'passive') continue;
      const card = el('article', 'profile-skill-card');
      card.dataset.skillKind = id;
      const title = el('header', 'profile-skill-title');
      const words = el('div');
      words.append(el('h3', '', id === 'basic' && skill.technique ? skill.technique : skill.name), el('p', '', roleOf(id, skill)));
      title.append(skillIcon(id, skill.icon), words);
      if (id !== 'basic' || keyboard) title.append(el('kbd', '', hotkey));
      card.append(title);
      const description = id === 'basic'
        ? (keyboard ? 'Giữ phím cách để đánh liên tục.' : 'Chạm ô đánh thường để ra đòn.')
        : skill.description;
      if (description) card.append(el('p', 'profile-skill-description', description));
      card.append(skillValues(skill), skillUse(id, skill));
      grid.append(card);
    }
    if (skills.heal?.icon === 'novice:heal') {
      const choose = realm < 1 ? 'Khi đạt Trúc Cơ, mở Đường tu để chọn phái.' : 'Mở Đường tu để chọn phái.';
      const keys = keyboard ? 'các phím 1–8' : 'các ô 1–8';
      grid.append(el('p', 'martial-rule', choose + ' Tại vòng nghỉ, bạn có thể gán tối đa 8 chiêu đã học vào ' + keys + '.'));
    }
    return grid;
  }

  function equipControl(label, skillId, slot, current, accessibilityLabel) {
    const control = button(label, () => actions.sendAction('equipMartial', slot + '|' + skillId), { disabled: current });
    control.dataset.martialControl = 'equip:' + slot + ':' + skillId;
    if (accessibilityLabel) control.setAttribute('aria-label', accessibilityLabel);
    return control;
  }

  function variantCards(martial, carriedHeading) {
    const section = el('section', 'martial-section martial-variants');
    const title = el('h3', '', 'Dị bản Thần thông');
    title.tabIndex = -1;
    const jump = button('Dị bản', () => {
      title.focus({ preventScroll: true });
      title.scrollIntoView({ block: 'start' });
    });
    jump.classList.add('martial-jump');
    carriedHeading.append(jump);
    section.append(title);
    const shelf = el('div', 'martial-list');
    for (const variant of martial.variants) {
      const card = el('article', 'martial-entry');
      card.dataset.variantState = variant.active ? 'active' : variant.owned ? 'owned' : 'missing';
      const head = el('header', 'martial-entry-head');
      const words = el('div');
      words.append(el('h4', '', variant.name), el('span', 'martial-status', variant.state));
      head.append(skillIcon('divine', variant.icon), words);
      card.append(head);
      if (variant.description) card.append(el('p', 'martial-description', variant.description));
      if (variant.condition) card.append(el('p', 'martial-source', 'Phát động · ' + variant.condition));
      if (variant.source) card.append(el('p', 'martial-source', 'Nguồn · ' + variant.source));
      if (!variant.owned && variant.sourcePoint && actions.gotoSource) {
        const control = button('Đến nguồn', () => actions.gotoSource(variant.sourcePoint));
        control.dataset.martialControl = 'source:' + variant.id;
        card.append(control);
      }
      if (variant.command || (variant.active && martial.baseTransmission)) {
        const { action, target } = variant.command ?? martial.baseTransmission;
        const control = button(variant.active ? 'Về bản truyền thừa' : 'Chọn dị bản',
          () => actions.sendAction(action, target), { primary: !variant.active });
        control.dataset.martialControl = 'transmission:' + target;
        card.append(control);
      }
      shelf.append(card);
    }
    section.append(shelf);
    return section;
  }

  function martialCards(martial, skills, openDetails, keyboard) {
    const panel = el('div', 'martial-panel');
    const carried = el('section', 'martial-section martial-equipped');
    const carriedHeading = el('header', 'martial-heading');
    const equipped = Object.keys(skills).filter(id => id !== 'basic').length;
    const learnedActive = martial.skills.filter(skill => skill.kind === 'active' && skill.learned).length;
    carriedHeading.append(el('h3', '', 'Đã gán ' + equipped + '/8 ô'),
      el('span', 'martial-status', 'Đã học ' + learnedActive + ' chiêu chủ động'));
    const tray = el('div', 'martial-tray');
    for (const { id, skill: skillId } of martial.slots) {
      const active = id === 'slot5' && skills.divine ? skills.divine : skills[id];
      const definition = martial.skills.find(skill => skill.id === skillId);
      const slot = el('div', 'martial-slot');
      slot.dataset.martialSlot = active && active === skills.divine ? 'divine' : id;
      const label = el('div', 'martial-slot-label');
      label.append(skillIcon(id, active?.icon ?? definition?.icon),
        el(id === 'passive' ? 'span' : 'kbd', '', SKILL_META[id][0]));
      slot.append(label, el('strong', '', active?.name ?? definition?.name ?? 'Ô trống'));
      if (martial.canEdit && definition && OPTIONAL_SKILL_SLOTS.has(id)) {
        const remove = id === 'slot5' && martial.transmission?.unlocked ? 'Dùng Thần thông' : 'Gỡ';
        slot.append(equipControl(remove, '', id, false, remove + ' · ' + definition.name));
      }
      tray.append(slot);
    }
    carried.append(carriedHeading, tray, el('p', 'martial-rule', martial.canEdit
      ? 'Chọn số dưới mỗi chiêu để gán vào ' + (keyboard ? 'phím' : 'ô') + ' 1–8. Hai chiêu đang mang sẽ đổi chỗ cho nhau.'
      : 'Về vòng nghỉ và rời giao tranh để đổi kỹ năng.'));
    const { transmission } = martial;
    if (transmission?.phase === 'available') {
      const source = el('div', 'martial-transmission');
      source.append(el('p', 'martial-description', 'Vượt bài tại Bia Truyền Thừa để học ' + transmission.name + '. Khi diễn tập, phím 5 tạm dùng Thần thông.'));
      if (transmission.sourcePoint && actions.gotoSource) source.append(button('Đến Bia Truyền Thừa', () => actions.gotoSource(transmission.sourcePoint)));
      carried.append(source);
    }
    if (transmission?.phase === 'practice' && transmission.lesson) {
      carried.append(el('p', 'martial-rule', 'Phím 5 tạm dùng Thần thông khi diễn tập. ' + transmission.lesson));
    }
    if (transmission?.unlocked) {
      carried.append(el('p', 'martial-rule', 'Để trống ô 5 để dùng Thần thông ' + transmission.name + '.'));
    }
    panel.append(carried);
    if (martial.variants.length) panel.append(variantCards(martial, carriedHeading));

    const learned = el('section', 'martial-section');
    const list = el('div', 'martial-list');
    for (const skill of martial.skills) {
      const assigned = martial.slots.find(slot => slot.skill === skill.id)?.id;
      const isPassive = skill.kind === 'passive';
      const isDivine = skill.kind === 'divine';
      const card = el('article', 'martial-entry');
      card.dataset.learned = String(skill.learned);
      const title = el('header', 'martial-entry-head');
      const words = el('div');
      const status = assigned ? (isPassive ? 'Nội tại đang mang' : 'Đang mang · Phím ' + SKILL_META[assigned][0]) :
        [skill.state, isPassive ? 'Nội tại' : isDivine ? 'Thần thông' : null].filter(Boolean).join(' · ');
      words.append(el('h4', '', skill.name), el('span', 'martial-status', status));
      title.append(skillIcon(assigned ?? (isPassive ? 'passive' : isDivine ? 'divine' : 'aux'), skills[assigned]?.icon ?? skill.icon), words);
      card.append(title);
      if (skill.description) card.append(el('p', 'martial-description', skill.description));
      if (isDivine && skill.condition) card.append(el('p', 'martial-source', 'Phát động · ' + skill.condition));
      if (skill.slots.length) {
        const controls = el('div', 'martial-actions');
        for (const id of skill.slots) {
          const key = SKILL_META[id][0];
          controls.append(equipControl(isPassive ? (id === assigned ? 'Đang mang' : 'Gán nội tại') : key,
            skill.id, id, id === assigned, isPassive ? 'Gán nội tại ' + skill.name : 'Gán ' + skill.name + ' vào phím ' + key));
        }
        card.append(controls);
      }
      if (assigned && !isPassive && skills[assigned]) {
        card.append(details(skill.id, skills[assigned], assigned, openDetails));
      }
      list.append(card);
    }
    if (skills.basic) {
      const basic = el('article', 'martial-entry');
      const title = el('header', 'martial-entry-head');
      const label = el('div');
      label.append(el('h4', '', skills.basic.technique ?? skills.basic.name),
        el('span', 'martial-status', keyboard ? 'Đánh thường · Phím cách' : 'Đánh thường'));
      title.append(skillIcon('basic', skills.basic.icon), label);
      basic.append(title, el('p', 'martial-description', keyboard
        ? 'Giữ phím cách để đánh liên tục.' : 'Chạm ô đánh thường để ra đòn.'), details('basic', skills.basic, 'basic', openDetails));
      list.append(basic);
    }
    learned.append(el('h3', '', 'Võ học phái'), list);
    panel.append(learned);

    if (martial.manuals.length) {
      const manuals = el('section', 'martial-section martial-manuals');
      const name = el('h3', '', 'Bí tịch');
      name.tabIndex = -1;
      const jump = button('Bí tịch', () => {
        name.focus({ preventScroll: true });
        name.scrollIntoView({ block: 'start' });
      });
      jump.classList.add('martial-jump');
      carriedHeading.append(jump);
      const shelf = el('div', 'martial-list');
      for (const manual of martial.manuals) {
        const card = el('article', 'martial-entry');
        card.dataset.manualState = manual.active ? 'active' : manual.learned ? 'learned' : manual.owned ? 'owned' : 'missing';
        card.append(el('h4', '', manual.name), el('span', 'martial-status', manual.state));
        if (manual.description) card.append(el('p', 'martial-description', manual.description));
        if (manual.source) card.append(el('p', 'martial-source', 'Nguồn · ' + manual.source));
        if (!manual.owned && !manual.learned && manual.sourcePoint && actions.gotoSource) {
          card.append(button('Đến nguồn', () => actions.gotoSource(manual.sourcePoint)));
        }
        if (manual.command) {
          const { action, target } = manual.command;
          const control = button(manual.label, () => actions.sendAction(action, target), { primary: !manual.active });
          control.dataset.martialControl = 'manual:' + manual.id;
          card.append(control);
        }
        shelf.append(card);
      }
      manuals.append(name, el('p', 'martial-rule', 'Vận dụng một Bí tịch với kỹ năng tương thích đang mang.'), shelf);
      panel.append(manuals);
    }
    return panel;
  }

  function details(key, skill, slot, openDetails) {
    const panel = el('details', 'martial-detail');
    panel.dataset.martialDetails = key;
    panel.open = openDetails.has(key);
    panel.append(el('summary', '', 'Chỉ số và cách dùng'), skillValues(skill), skillUse(slot, skill));
    return panel;
  }

  function renderSkills(scene, self) {
    const skills = scene.campaign.skills ?? {};
    const martial = scene.campaign.martial;
    const transmission = scene.campaign.transmission;
    const stableMartial = martial && { ...martial, divine: undefined };
    const keyboard = window.matchMedia('(any-pointer: fine)').matches;
    const signature = JSON.stringify([skills, stableMartial, scene.campaign.realm, keyboard, transmission?.phase, transmission?.currentVariant,
      transmission?.canChoose, transmission?.variants]);
    if (signature !== skillSignature) {
      skillSignature = signature;
      skillStates.clear();
      const root = roots.skills;
      const previous = root.contains(document.activeElement) && document.activeElement.dataset.martialControl;
      const openDetails = new Set([...root.querySelectorAll('details[data-martial-details][open]')].map(panel => panel.dataset.martialDetails));
      const model = martialPanelState(scene.campaign);
      root.replaceChildren(model ? martialCards(model, skills, openDetails, keyboard) : classicSkillCards(skills, scene.campaign.realm, keyboard));
      if (previous) [...root.querySelectorAll('button[data-martial-control]:enabled')]
        .find(control => control.dataset.martialControl === previous)?.focus({ preventScroll: true });
    }
    for (const [id, elements] of skillStates) {
      const state = profileSkillState(scene, self, id);
      if (elements.ready.textContent !== state.message) elements.ready.textContent = state.message;
      elements.use.disabled = state.code !== 'ready';
    }
  }

  function render(tab, scene) {
    const self = scene?.players?.find(player => player.id === scene.self);
    if (tab === 'character' && (!self || !scene.campaign || !Number.isFinite(scene.campaign.xp) ||
        !Number.isFinite(scene.campaign.cap) || !Number.isFinite(scene.campaign.level))) {
      characterSignature = undefined;
      roots.character.textContent = scene ? 'Chưa đủ dữ liệu nhân vật.' : 'Đang tải nhân vật…';
      return;
    }
    if (!self || !scene.campaign) return;
    lastScene = scene;
    if (tab === 'character') renderCharacter(scene, self);
    if (tab === 'bag') renderBag(scene);
    if (tab === 'skills') renderSkills(scene, self);
  }

  function reset() {
    closeDetail();
    vitals.clear();
    selectedGroup = 'combat';
    characterSignature = undefined;
    skillSignature = undefined;
    bagSignature = undefined;
    lastScene = undefined;
    chosenItem = undefined;
    kind.value = 'all';
    search.value = '';
    shop.open = false;
  }
  function openTrade() {
    if (shop.hidden) return;
    shop.open = true;
    shopSummary.focus({ preventScroll: true });
    shopSummary.scrollIntoView({ block: 'start' });
  }
  return { render, reset, openTrade, closeDetail, openSlot };
}
