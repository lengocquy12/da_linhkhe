import { equipmentChanges, gearSummary } from './profile-panels.mjs';

const SECTIONS = [
  { id: 'dan', label: 'Luyện đan', action: 'Luyện đan', pending: 'Đang luyện' },
  { id: 'ren', label: 'Rèn pháp khí', action: 'Rèn món', pending: 'Đang rèn' },
  { id: 'nang', label: 'Cường hóa', action: 'Cường hóa', pending: 'Đang cường hóa' },
];
const STAT_NAMES = { power: 'Công kích thêm', defense: 'Phòng ngự', health: 'HP', maxHp: 'HP tối đa', heal: 'HP hồi', hp: 'HP', attack: 'Công' };
const RATE_NAMES = { critical: 'Bạo kích', criticalDamage: 'Sát thương bạo kích', evasion: 'Né tránh',
  accuracy: 'Chính xác', resistance: 'Kháng ngũ hành', advantage: 'Thuận khắc' };
const EQUIPMENT_NAMES = { weapon: 'Vũ khí', armor: 'Y', boots: 'Ngoa', charm: 'Bội', artifact: 'Pháp Ấn' };
const REALM_NAMES = ['Luyện Khí', 'Trúc Cơ', 'Kim Đan', 'Nguyên Anh', 'Hóa Thần', 'Luyện Hư', 'Hợp Thể', 'Đại Thừa', 'Độ Kiếp'];
const count = new Intl.NumberFormat('vi-VN');

function choices(lo, tab) {
  if (tab === 'nang') return lo.upgrades ?? [];
  return (lo.recipes ?? []).filter(item => (item.kind === 'consumable') === (tab === 'dan'));
}

export function linhLoSelection(lo, saved) {
  const tab = SECTIONS.some(section => section.id === saved.tab) ? saved.tab : 'dan';
  const items = choices(lo, tab);
  return { tab, itemId: items.some(item => item.id === saved.itemId) ? saved.itemId : items[0]?.id };
}

export function linhLoRequirement(lo, item, tab, coins, realm = 0) {
  if (tab === 'nang' && item.level >= 3) return 'Đã đạt +3.';
  if (item.realm > realm) return 'Mở ở ' + REALM_NAMES[item.realm] + '.';
  if (!lo.canWork) return 'Cần đến lò.';
  if (item.blockedReason ?? item.reason) return item.blockedReason ?? item.reason;
  const missing = (item.materials ?? []).find(material => material.owned < material.count);
  if (missing) return 'Cần thêm ' + count.format(missing.count - missing.owned) + ' ' + missing.name + '.';
  if (item.coins > coins) return 'Cần thêm ' + count.format(item.coins - coins) + ' linh thạch.';
  if (item.available === false) return 'Chưa đủ điều kiện chế tác.';
  return '';
}

export function linhLoCommand(pending, revision, action, target, token) {
  if (pending) return pending.action === action && pending.target === target ? pending : undefined;
  if (!Number.isSafeInteger(revision) || revision < 1 || !target) return;
  return { action, target, operationId: revision + ':' + token() };
}

export function linhLoSourceRoute(source, currentRegion, regions) {
  const mapId = source.mapId;
  if (!mapId || (mapId !== currentRegion && !(source.open ?? regions.some(region => region.id === mapId && region.open)))) return;
  const kind = source.type ?? source.kind;
  const hunt = kind === 'hunt' || kind === 'monster';
  const markerId = source.markerId ?? source.id;
  if (!hunt && markerId) return { mapId, markerId };
  if (Number.isFinite(source.x) && Number.isFinite(source.y)) {
    return { mapId, point: { x: source.x, y: source.y, name: source.name, hunt } };
  }
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function control(label, focus, click, { skin = '', disabled = false } = {}) {
  const button = el('button', 'linh-lo-button' + (skin ? ' ' + skin : ''), label);
  button.type = 'button';
  button.dataset.loFocus = focus;
  button.disabled = Boolean(disabled);
  button.addEventListener('click', click);
  return button;
}

function read(store, key) {
  try {
    return JSON.parse(window[store].getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

function write(store, key, value) {
  try {
    if (value == null) window[store].removeItem(key);
    else window[store].setItem(key, JSON.stringify(value));
  } catch {
    // The current session can still use the workshop without browser storage.
  }
}

function token() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return Array.from(globalThis.crypto.getRandomValues(new Uint32Array(4)), value => value.toString(36)).join('_');
}

function icon(item) {
  const symbol = el('span', 'profile-item-icon linh-lo-icon', item.kind === 'consumable' ? '' : '◆');
  symbol.setAttribute('aria-hidden', 'true');
  if (item.slot) symbol.dataset.slot = item.slot;
  if (item.rarity) symbol.dataset.rarity = item.rarity;
  if (item.kind === 'consumable') symbol.classList.add('linh-lo-elixir');
  return symbol;
}

function itemLabel(item) {
  return item.name + (item.level ? ' +' + item.level : '');
}

function stats(title, rows) {
  const section = el('section', 'linh-lo-stat-block');
  section.append(el('h4', '', title));
  const list = el('dl', 'linh-lo-stats');
  for (const { key, before, after } of rows ?? []) {
    if (!Number.isFinite(after)) continue;
    const format = n => count.format(n) + (RATE_NAMES[key] ? '%' : '');
    const row = el('div');
    const value = el('dd');
    if (key !== 'heal' && Number.isFinite(before)) {
      value.append(el('span', '', format(before)), el('span', 'linh-lo-arrow', '→'));
    }
    const next = el('strong', '', format(after));
    if (Number.isFinite(before) && key !== 'heal') next.dataset.delta = String(Math.sign(after - before));
    value.append(next);
    const label = key === 'resistance' && title.startsWith('Nhân vật') ? 'Kháng hệ gốc' : RATE_NAMES[key] ?? STAT_NAMES[key];
    row.append(el('dt', '', label), value);
    list.append(row);
  }
  if (list.childElementCount) section.append(list);
  return list.childElementCount ? section : null;
}

export function createLinhLoPanel(root, actions) {
  let currentScene;
  let storageKey;
  let view = {};
  let pending = null;
  let retryAt = 0;
  let retryTimer;
  let sourcesFor;
  let starterOpen;
  let focusAfter;
  const offsets = new Map();

  function paintLater() {
    clearTimeout(retryTimer);
    retryTimer = setTimeout(() => {
      if (actions.visible()) paint();
    }, Math.max(0, retryAt - Date.now()));
  }

  function scope(saveKey) {
    clearTimeout(retryTimer);
    storageKey = saveKey ? 'linh-lo:' + saveKey : '';
    view = storageKey ? read('localStorage', storageKey) ?? {} : {};
    pending = storageKey ? read('sessionStorage', storageKey + ':pending') : null;
    retryAt = 0;
    starterOpen = undefined;
    sourcesFor = undefined;
    currentScene = undefined;
    focusAfter = undefined;
    offsets.clear();
    root.replaceChildren();
  }

  function remember() {
    if (storageKey) write('localStorage', storageKey, view);
  }

  function select(tab, itemId, detail = false, focus) {
    view = { tab, itemId, detail };
    sourcesFor = undefined;
    focusAfter = focus;
    remember();
    if (currentScene && actions.visible()) paint();
  }

  function observe(scene) {
    currentScene = scene;
    const receipt = scene.campaign?.linhLo?.receipt;
    if (pending && receipt?.id === pending.operationId) {
      pending = null;
      clearTimeout(retryTimer);
      if (storageKey) write('sessionStorage', storageKey + ':pending', null);
    }
  }

  function transact(action, target) {
    const loom = currentScene.campaign.linhLo;
    const command = linhLoCommand(pending, loom.nextOperation, action, target, token);
    if (!command) return;
    pending = command;
    retryAt = Date.now() + 3000;
    if (storageKey) write('sessionStorage', storageKey + ':pending', pending);
    actions.dispatch(command);
    paint();
    paintLater();
  }

  function retryNotice() {
    const waiting = el('div', 'linh-lo-waiting');
    waiting.setAttribute('role', 'status');
    const timedOut = Date.now() >= retryAt;
    waiting.append(el('span', '', timedOut ? 'Chưa nhận xác nhận từ lò.' : 'Đang chờ xác nhận từ lò…'));
    if (timedOut) waiting.append(control('Gửi lại', 'retry', () => transact(pending.action, pending.target)));
    return waiting;
  }

  function starterPanel(loom) {
    const lesson = loom.starter;
    if (!lesson || !['available', 'active'].includes(lesson.status) || lesson.supplied) return;
    const details = el('details', 'linh-lo-starter');
    details.open = Boolean(starterOpen);
    const caption = el('summary', 'linh-lo-button', 'Khế Thử Lò · Bù nguyên liệu');
    caption.dataset.loFocus = 'starter';
    details.append(caption);
    const body = el('div', 'linh-lo-starter-body');
    body.append(el('p', '', 'Chọn bộ vật tư còn thiếu cho một món. Lò cấp một lần cho mỗi nhân vật.'));
    for (const plan of lesson.plans ?? []) {
      const row = el('div', 'linh-lo-plan');
      const button = control(plan.label, 'supply-' + plan.id, () => {
        select('ren', plan.itemId, true, 'back');
        transact('loSupply', plan.id);
      }, { disabled: !loom.canWork || pending || plan.available === false });
      row.append(button);
      if (plan.detail) row.append(el('small', '', plan.detail));
      body.append(row);
    }
    details.append(body);
    details.addEventListener('toggle', () => {
      if (details.isConnected) starterOpen = details.open;
    });
    return details;
  }

  function materialList(items, scene, sourceIndex) {
    const section = el('section', 'linh-lo-materials');
    section.append(el('h4', '', 'Nguyên liệu'));
    const list = el('ul');
    for (const material of items) {
      const key = material.id ?? material.name;
      const routes = sourceIndex?.[key] ?? [];
      const row = el('li');
      row.dataset.missing = String(material.owned < material.count);
      const summary = el('div', 'linh-lo-material');
      const name = el('span', '', material.name);
      const quantity = el('strong', '', count.format(material.owned) + ' / ' + count.format(material.count));
      quantity.setAttribute('aria-label', 'Có ' + material.owned + ' trên ' + material.count + ' cần dùng');
      summary.append(name, quantity);
      if (routes.length) {
        const find = control('Tìm nguồn', 'find-' + key, () => {
          sourcesFor = sourcesFor === key ? undefined : key;
          paint();
        }, { skin: 'linh-lo-find' });
        find.setAttribute('aria-expanded', String(sourcesFor === key));
        find.setAttribute('aria-label', 'Tìm nguồn ' + material.name);
        summary.append(find);
      }
      row.append(summary);
      if (routes.length && sourcesFor === key) {
        const sources = el('ul', 'linh-lo-sources');
        routes.forEach((source, index) => {
          const location = el('li');
          const route = linhLoSourceRoute(source, scene.map.id, scene.campaign.regions ?? []);
          const display = el('span');
          display.append(el('strong', '', source.name));
          const mapName = source.mapName ?? scene.campaign.regions?.find(region => region.id === source.mapId)?.name;
          const context = [mapName, source.label].filter(Boolean).join(' · ');
          if (context) display.append(el('small', '', context));
          location.append(display, control(route ? 'Chỉ đường' : 'Chưa mở', 'source-' + key + '-' + index,
            () => actions.source(route), { disabled: !route }));
          sources.append(location);
        });
        row.append(sources);
      }
      list.append(row);
    }
    section.append(list);
    return section;
  }

  function receiptPanel(receipt, campaign) {
    const result = el('div', 'linh-lo-receipt');
    result.dataset.success = String(receipt.ok);
    result.setAttribute('role', 'status');
    const text = el('div');
    result.append(text);
    const crafted = receipt.ok && receipt.action === 'loCraft' &&
      campaign.inventory.find(item => item.id === receipt.itemId);
    const status = actions.gearStatus();
    if (crafted?.kind === 'gear') {
      const buttons = el('div', 'linh-lo-gear-actions');
      const other = !crafted.equipped && campaign.equipment[crafted.slot];
      if (crafted.equipped) {
        const confirmed = status?.id === crafted.id && status.title;
        text.append(el('strong', '', confirmed || 'Đang dùng ' + crafted.name));
        if (confirmed && status.stats) text.append(el('span', '', status.stats));
        if (confirmed && status.skills) text.append(el('small', '', status.skills));
      } else {
        text.append(el('strong', '', receipt.message));
        const preview = gearSummary(equipmentChanges(campaign, crafted));
        if (preview) text.append(el('span', '', 'Khi mặc · ' + preview));
        if (status?.id === crafted.id && status.error) text.append(el('small', '', 'Chưa xác nhận. Kiểm tra Túi đồ trước khi thử lại.'));
        if (!other) buttons.append(control(status?.pending ? 'Đang gửi…' : 'Mặc ngay', 'equip',
          () => actions.changeGear(crafted), { skin: 'linh-lo-main', disabled: status?.pending || campaign.realm < crafted.realm }));
      }
      buttons.append(control(other ? 'So sánh trong Túi' : 'Xem trong Túi', 'show-item', () => actions.showItem(crafted)));
      result.append(buttons);
    } else if (crafted?.id === 'ho-mach-dan') {
      const self = currentScene.players.find(actor => actor.id === currentScene.self);
      const full = self?.hp >= self?.maxHp;
      text.append(el('strong', '', receipt.message + (full ? ' Sinh lực đã đầy.' : '')), el('span', '',
        'Khi bị thương, chạm bình thuốc ở góc dưới bên phải để hồi tối đa ' + crafted.heal + ' sinh lực.'));
      if (campaign.quests.some(quest => quest.id === 'clv_main_04')) {
        text.append(el('small', '', 'Gạt van phụ trên để nhận Lam Vụ Y, rồi mở Túi đồ để mặc.'));
      }
    } else {
      text.append(el('span', '', receipt.message));
    }
    return result;
  }

  function detailPanel(item, section, scene, loom) {
    const detail = el('section', 'linh-lo-detail');
    const content = el('div', 'linh-lo-scroll linh-lo-info');
    content.dataset.loScroll = 'item-' + item.id;
    const identity = el('div', 'linh-lo-identity');
    const text = el('div');
    text.append(el('h3', '', itemLabel(item)));
    if (item.slot || item.kind === 'consumable') {
      text.append(el('small', '', EQUIPMENT_NAMES[item.slot] ?? 'Đan dược'));
    }
    identity.append(icon(item), text);
    content.append(identity);
    const worn = section.id === 'ren' && item.slot && scene.campaign.equipment[item.slot]?.id === item.id;
    if (worn) {
      const current = stats('Đang trang bị', item.preview.map(({ key, after }) => ({ key, after })));
      if (current) content.append(current);
    } else {
      const preview = stats(section.id === 'nang' && item.nextLevel ? 'Chỉ số món · +' + (item.level ?? 0) + ' → +' + item.nextLevel :
        item.kind === 'consumable' ? 'Hiệu quả' : 'So với món đang dùng', item.preview);
      const character = stats(section.id === 'nang' ? 'Nhân vật sau nâng' : 'Nhân vật khi trang bị', item.characterPreview);
      if (preview) content.append(preview);
      if (section.id === 'nang' && item.slot === 'weapon' && !item.preview.some(row => row.key === 'power')) {
        content.append(el('p', '', 'Công gốc bằng 0. Tinh luyện chỉ tăng bạo kích.'));
      }
      if (character) content.append(character);
    }
    if (item.materials?.length) {
      const sourceIndex = item.realm <= scene.campaign.realm ? loom.sources : undefined;
      content.append(materialList(item.materials, scene, sourceIndex));
    }
    detail.append(content);

    const footer = el('div', 'linh-lo-commit');
    const requirement = linhLoRequirement(loom, item, section.id, scene.campaign.coins, scene.campaign.realm);
    const repeat = section.id !== 'nang' && loom.receipt?.ok &&
      loom.receipt.action === 'loCraft' && loom.receipt.itemId === item.id;
    if (requirement) footer.append(el('p', 'linh-lo-requirement', (repeat ? 'Lần chế tiếp · ' : '') + requirement));
    const controls = el('div', 'linh-lo-commit-row');
    const label = section.id === 'nang' && item.nextLevel ? 'Nâng lên +' + item.nextLevel : section.action;
    if (Number.isFinite(item.coins)) controls.append(el('strong', '', count.format(item.coins) + ' linh thạch'));
    const action = section.id === 'nang' ? 'loRefine' : 'loCraft';
    const ongoing = pending?.action === action && pending.target === item.id;
    controls.append(control(ongoing ? section.pending : label, 'commit', () => transact(action, item.id),
      { skin: 'linh-lo-main', disabled: requirement || pending || !loom.nextOperation }));
    footer.append(controls);
    detail.append(footer);
    return detail;
  }

  function paint() {
    const scene = currentScene;
    const loom = scene?.campaign.linhLo;
    if (!loom) return;
    const previous = root.contains(document.activeElement) ? document.activeElement.dataset.loFocus : undefined;
    for (const area of root.querySelectorAll('[data-lo-scroll]')) {
      if (area.clientHeight) offsets.set(area.dataset.loScroll, area.scrollTop);
    }
    const { tab, itemId } = linhLoSelection(loom, view);
    const section = SECTIONS.find(entry => entry.id === tab);
    const items = choices(loom, tab);
    const item = items.find(entry => entry.id === itemId);
    const panel = el('section', 'linh-lo');
    panel.dataset.mobileView = view.detail && item ? 'detail' : 'list';
    const top = el('header', 'linh-lo-top');
    const ready = loom.canWork ? el('span', '', 'Đang ở lò') :
      control('Đến lò', 'station', () => actions.station(loom.stationId), { skin: 'linh-lo-station' });
    top.append(ready,
      el('strong', '', count.format(scene.campaign.coins ?? 0) + ' linh thạch'));
    const nav = el('nav', 'linh-lo-tabs');
    nav.setAttribute('aria-label', 'Công việc Linh Lô');
    for (const option of SECTIONS) {
      const button = control(option.label, 'tab-' + option.id, () => select(option.id));
      button.setAttribute('aria-pressed', String(option.id === tab));
      nav.append(button);
    }
    const back = control('‹ Quay lại danh sách', 'back', () => select(tab, itemId, false, 'item-' + itemId),
      { skin: 'linh-lo-back' });
    panel.append(top, nav, back);
    if (pending) panel.append(retryNotice());
    else if (loom.receipt) panel.append(receiptPanel(loom.receipt, scene.campaign));

    const content = el('div', 'linh-lo-content');
    const list = el('ul', 'linh-lo-scroll linh-lo-list');
    list.dataset.loScroll = 'tab-' + tab;
    list.setAttribute('aria-label', section.label);
    const lesson = starterPanel(loom);
    if (lesson) {
      const row = el('li', 'linh-lo-lesson');
      row.append(lesson);
      list.append(row);
    }
    for (const option of items) {
      const row = el('li');
      const button = control('', 'item-' + option.id, () => select(tab, option.id, true, 'back'),
        { skin: 'linh-lo-choice' });
      button.setAttribute('aria-pressed', String(option.id === itemId));
      const label = el('span');
      label.append(el('strong', '', itemLabel(option)));
      if (option.realm > scene.campaign.realm) label.append(el('small', '', 'Mở ở ' + REALM_NAMES[option.realm]));
      else if (option.slot && EQUIPMENT_NAMES[option.slot]) label.append(el('small', '', EQUIPMENT_NAMES[option.slot]));
      button.append(icon(option), label);
      row.append(button);
      list.append(row);
    }
    if (!items.length) list.append(el('li', 'linh-lo-empty',
      tab === 'nang' ? 'Trang bị đã sở hữu sẽ xuất hiện ở đây.' : 'Chưa có công thức ở lò này.'));
    content.append(list);
    if (item) content.append(detailPanel(item, section, scene, loom));
    panel.append(content);
    root.replaceChildren(panel);
    for (const area of root.querySelectorAll('[data-lo-scroll]')) area.scrollTop = offsets.get(area.dataset.loScroll) ?? 0;
    if (focusAfter || previous) {
      const buttons = [...root.querySelectorAll('[data-lo-focus]')];
      const key = focusAfter ?? previous;
      const current = buttons.find(node => node.dataset.loFocus === key && !node.disabled && node.getClientRects().length);
      const fallback = buttons.find(node => node.dataset.loFocus === previous && !node.disabled && node.getClientRects().length);
      (current ?? fallback)?.focus({ preventScroll: true });
    }
    focusAfter = undefined;
  }

  return {
    scope, select, observe,
    render(scene) {
      observe(scene);
      paint();
    },
  };
}
