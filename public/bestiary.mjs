const ranks = new Map([
  ['normal', 'Quái thường'],
  ['elite', 'Tinh anh'],
  ['boss', 'Boss'],
  ['regional-boss', 'Boss vùng'],
  ['world-boss', 'Boss thế giới'],
]);

const itemKinds = new Map([
  ['gear', 'Trang bị'], ['material', 'Nguyên liệu'], ['consumable', 'Vật phẩm tiêu hao'],
  ['equipment', 'Trang bị'], ['currency', 'Tiền'],
]);

const rarities = new Map([
  ['common', 'Thường'], ['uncommon', 'Khá'], ['rare', 'Hiếm'],
  ['epic', 'Quý hiếm'], ['legendary', 'Truyền kỳ'],
]);

const bossRanks = new Set(['boss', 'regional-boss', 'world-boss']);
const currentMap = '@current';
const numbers = new Intl.NumberFormat('vi-VN');
const percentages = new Intl.NumberFormat('vi-VN', { style: 'percent', maximumFractionDigits: 6 });
let controlId = 0;

function fold(value) {
  return String(value ?? '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
}

export function filterBestiary(monsters, { search = '', rank = '', region = '' } = {}) {
  const words = fold(search).trim().split(/\s+/u).filter(Boolean);
  return monsters.filter(monster => {
    if (rank && (rank === 'boss' ? !bossRanks.has(monster.rank) : monster.rank !== rank)) return false;
    if (region && !monster.regions.some(location => location.id === region)) return false;
    if (!words.length) return true;
    const fields = [monster.name, ...monster.regions.map(location => location.name), ...monster.drops.map(drop => drop.name)];
    const index = fold(fields.join(' '));
    return words.every(word => index.includes(word));
  });
}

export function formatDropChance(chance) {
  if (!Number.isFinite(chance) || chance < 0 || chance > 1) return 'Chưa rõ';
  if (chance > 0 && chance < 0.00000001) return '<0,000001%';
  return percentages.format(chance);
}

export function formatDropQuantity({ min, max }) {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return '—';
  return min === max ? numbers.format(min) : numbers.format(min) + '–' + numbers.format(max);
}

function node(doc, tag, className = '', content) {
  const element = doc.createElement(tag);
  if (className) element.className = className;
  if (content !== undefined) element.textContent = content;
  return element;
}

function labelControl(doc, caption, control) {
  const field = node(doc, 'div', 'bestiary-field');
  const label = node(doc, 'label', '', caption);
  control.id = 'bestiary-control-' + (++controlId);
  label.htmlFor = control.id;
  field.append(label, control);
  return field;
}

function option(doc, value, content) {
  const element = node(doc, 'option', '', content);
  element.value = value;
  return element;
}

function button(doc, content, className) {
  const element = node(doc, 'button', className, content);
  element.type = 'button';
  return element;
}

function stat(doc, title, value) {
  const entry = node(doc, 'div');
  entry.append(node(doc, 'dt', '', title), node(doc, 'dd', '', value));
  return entry;
}

function rulesText(monster, rules) {
  const details = ['Tỉ lệ là xác suất nhận ít nhất một đơn vị của món trong một lượt săn đủ điều kiện. Các lượt tính được thực hiện độc lập.'];
  const contribution = monster.rank === 'world-boss' ? rules.worldBossContributionPercent
    : monster.rank === 'regional-boss' ? rules.regionalBossContributionPercent : null;
  if (Number.isFinite(contribution) && contribution > 0) {
    const share = numbers.format(contribution) + '% sinh lực gốc của boss';
    if (Number.isFinite(monster.lootMinimumDamage)) {
      details.push('Gây ít nhất ' + numbers.format(monster.lootMinimumDamage) +
        ' sát thương để nhận đồ. Mốc này tính theo ' + share + ' và làm tròn lên.');
    } else {
      details.push('Mốc nhận đồ tính theo ' + share + ' và làm tròn lên.');
    }
  }
  if (Number.isFinite(rules.expirySeconds) && rules.expirySeconds > 0) {
    details.push('Đồ rơi dành riêng cho người có công và biến mất sau ' + numbers.format(rules.expirySeconds) + ' giây.');
  }
  return details.join(' ');
}

export function mountBestiary(root, {
  currentRegion = '',
  onLocate,
  isRegionOpen = regionId => regionId === currentRegion,
} = {}) {
  const doc = root.ownerDocument;
  const surface = node(doc, 'section', 'bestiary');
  surface.setAttribute('aria-label', 'Bách khoa Quái');
  const filters = node(doc, 'div', 'bestiary-filters');
  const search = node(doc, 'input');
  search.type = 'search';
  search.placeholder = 'Tên quái hoặc vật phẩm';
  search.autocomplete = 'off';
  const rank = node(doc, 'select');
  for (const [key, title] of [['', 'Mọi cấp bậc'], ['normal', 'Quái thường'], ['elite', 'Tinh anh'], ['boss', 'Boss']]) {
    rank.append(option(doc, key, title));
  }
  const map = node(doc, 'select');
  const clear = button(doc, 'Xóa bộ lọc', 'bestiary-button bestiary-clear');
  filters.append(labelControl(doc, 'Tìm kiếm', search), labelControl(doc, 'Cấp bậc', rank),
    labelControl(doc, 'Vùng', map), clear);

  const status = node(doc, 'p', 'bestiary-status');
  status.setAttribute('role', 'status');
  const retry = button(doc, 'Thử lại', 'bestiary-button');
  retry.hidden = true;
  const resultNote = node(doc, 'div', 'bestiary-result-note');
  resultNote.append(status, retry);

  const body = node(doc, 'div', 'bestiary-body');
  const list = node(doc, 'ul', 'bestiary-list');
  list.setAttribute('aria-label', 'Danh sách quái');
  const detail = node(doc, 'article', 'bestiary-detail');
  detail.setAttribute('aria-label', 'Chi tiết quái và đồ rơi');
  body.append(list, detail);
  surface.append(filters, resultNote, body);
  root.replaceChildren(surface);

  let data;
  let selected;
  let controller;
  let destroyed = false;
  let entryButtons = new Map();
  let locations = [];
  let mapOptions = new Map();

  function configureMapOptions() {
    const previous = map.value;
    mapOptions = new Map([
      ['', option(doc, '', 'Tất cả các vùng')],
      [currentMap, option(doc, currentMap, 'Vùng hiện tại')],
      ...(data?.regions ?? []).map(region => [region.id, option(doc, region.id, region.name)]),
    ]);
    map.replaceChildren(...mapOptions.values());
    if (mapOptions.has(previous)) map.value = previous;
  }

  function refresh() {
    const here = mapOptions.get(currentMap);
    if (here) {
      here.disabled = !currentRegion;
      const regionName = data?.regions.find(region => region.id === currentRegion)?.name;
      const title = regionName ? 'Vùng hiện tại · ' + regionName : 'Vùng hiện tại';
      if (here.textContent !== title) here.textContent = title;
    }
    for (const { location, action, unavailable } of locations) {
      const ready = Boolean(onLocate && isRegionOpen(location.id));
      action.disabled = !ready;
      unavailable.hidden = ready;
    }
  }

  function showLocations(monster) {
    if (!monster.regions.length) return;
    detail.append(node(doc, 'h4', 'bestiary-subhead', 'Nơi xuất hiện'));
    const items = node(doc, 'ul', 'bestiary-locations');
    for (const location of monster.regions) {
      const row = node(doc, 'li');
      const place = location.locationName ? location.locationName + ' · ' + location.name : location.name;
      row.append(node(doc, 'span', '', place));
      if (typeof onLocate === 'function' && Number.isFinite(location.x) && Number.isFinite(location.y)) {
        const action = button(doc, 'Đi tới', 'bestiary-button');
        action.setAttribute('aria-label', 'Đi tới ' + place + ' gặp ' + monster.name);
        action.addEventListener('click', () => onLocate({
          regionId: location.id, x: location.x, y: location.y, name: monster.name,
          bossId: bossRanks.has(monster.rank) ? monster.id : undefined,
        }));
        const unavailable = node(doc, 'small', 'bestiary-location-note', 'Vùng chưa mở');
        const controls = node(doc, 'span', 'bestiary-location-actions');
        controls.append(unavailable, action);
        row.append(controls);
        locations.push({ location, action, unavailable });
      }
      items.append(row);
    }
    detail.append(items);
  }

  function showDrops(monster) {
    detail.append(node(doc, 'h4', 'bestiary-subhead', 'Đồ rơi'));
    if (!monster.drops.length) {
      detail.append(node(doc, 'p', 'bestiary-empty', 'Loài này chưa có vật phẩm rơi.'));
      return;
    }

    const table = node(doc, 'table', 'bestiary-drops');
    const head = node(doc, 'thead');
    const titles = node(doc, 'tr');
    for (const name of ['Vật phẩm', 'Tỉ lệ rơi', 'Số lượng khi rơi']) {
      const cell = node(doc, 'th', '', name);
      cell.scope = 'col';
      titles.append(cell);
    }
    head.append(titles);
    const rows = node(doc, 'tbody');
    for (const drop of monster.drops) {
      const row = node(doc, 'tr');
      const name = node(doc, 'th', 'bestiary-drop-name');
      name.scope = 'row';
      const meta = [itemKinds.get(drop.kind), rarities.get(drop.rarity)].filter(Boolean).join(' · ');
      name.append(node(doc, 'strong', '', drop.name));
      if (meta) name.append(node(doc, 'small', '', meta));
      const chance = node(doc, 'td', 'bestiary-chance');
      chance.append(node(doc, 'span', '', formatDropChance(drop.chance)));
      if (drop.chance === 1) chance.append(node(doc, 'small', 'bestiary-guaranteed', 'Bảo đảm'));
      if (drop.rolls?.length > 1) {
        const rolls = node(doc, 'details', 'bestiary-rolls');
        rolls.append(node(doc, 'summary', '', 'Các lượt tính'));
        const sources = node(doc, 'ul');
        for (const roll of drop.rolls) {
          sources.append(node(doc, 'li', '', numbers.format(roll.count) + ' món · ' + formatDropChance(roll.chance)));
        }
        rolls.append(sources);
        name.append(rolls);
      }
      row.append(name, chance, node(doc, 'td', 'bestiary-quantity', formatDropQuantity(drop)));
      rows.append(row);
    }
    table.append(head, rows);
    detail.append(table, node(doc, 'p', 'bestiary-rules', rulesText(monster, data.rules ?? {})));
  }

  function display(monster) {
    locations = [];
    detail.replaceChildren();
    if (!monster) return;
    const header = node(doc, 'header', 'bestiary-detail-head');
    header.append(node(doc, 'h3', '', monster.name), node(doc, 'span', 'bestiary-rank', ranks.get(monster.rank) ?? 'Quái'));
    header.dataset.rank = monster.rank;
    detail.append(header);
    const attributes = node(doc, 'dl', 'bestiary-stats');
    const realm = monster.realmName ?? monster.regions.find(location => location.realmName)?.realmName;
    if (realm) attributes.append(stat(doc, 'Cảnh giới đề xuất', realm));
    const healthLabel = Number.isFinite(monster.lootMinimumDamage) ? 'Sinh lực gốc' : 'HP tối đa';
    if (Number.isFinite(monster.hp)) attributes.append(stat(doc, healthLabel, numbers.format(monster.hp)));
    if (Number.isFinite(monster.attack)) attributes.append(stat(doc, 'Công cơ bản', numbers.format(monster.attack)));
    const phases = Array.isArray(monster.phases) ? monster.phases.length : monster.phases;
    if (Number.isFinite(phases) && phases > 1) attributes.append(stat(doc, 'Số pha', numbers.format(phases)));
    if (attributes.children.length) detail.append(attributes);
    if (monster.mechanic || monster.hint) {
      const guide = node(doc, 'div', 'bestiary-mechanics');
      guide.append(node(doc, 'h4', 'bestiary-subhead', 'Cơ chế giao tranh'));
      if (monster.mechanic) guide.append(node(doc, 'p', '', monster.mechanic));
      if (monster.hint && monster.hint !== monster.mechanic) guide.append(node(doc, 'p', '', monster.hint));
      detail.append(guide);
    }
    showLocations(monster);
    showDrops(monster);
    refresh();
  }

  function select(monster) {
    if (selected === monster.id) return;
    entryButtons.get(selected)?.setAttribute('aria-pressed', 'false');
    selected = monster.id;
    entryButtons.get(selected)?.setAttribute('aria-pressed', 'true');
    display(monster);
  }

  function render() {
    if (!data) return;
    const field = map.value === currentMap ? currentRegion : map.value;
    const visible = filterBestiary(data.monsters, { search: search.value, rank: rank.value, region: field });
    const chosen = visible.find(monster => monster.id === selected) ?? visible[0];
    selected = chosen?.id;
    clear.disabled = !search.value && !rank.value && !map.value;
    status.textContent = visible.length ? numbers.format(visible.length) + ' loài quái' : 'Không tìm thấy quái phù hợp.';
    entryButtons = new Map();
    const entries = visible.map(monster => {
      const entry = node(doc, 'li');
      const action = button(doc, '', 'bestiary-entry');
      action.setAttribute('aria-pressed', String(monster.id === selected));
      action.dataset.rank = monster.rank;
      action.append(node(doc, 'strong', '', monster.name), node(doc, 'small', '', ranks.get(monster.rank) ?? 'Quái'));
      action.addEventListener('click', () => select(monster));
      entryButtons.set(monster.id, action);
      entry.append(action);
      return entry;
    });
    list.replaceChildren(...entries);
    body.hidden = !visible.length;
    display(chosen);
  }

  async function load() {
    controller?.abort();
    const request = new AbortController();
    controller = request;
    status.textContent = 'Đang tải Bách khoa Quái…';
    body.hidden = true;
    retry.hidden = true;
    for (const control of [search, rank, map, clear]) control.disabled = true;
    try {
      const response = await fetch('/api/bestiary', { signal: request.signal });
      if (!response.ok) throw new Error('Bestiary request failed');
      const result = await response.json();
      if (!Array.isArray(result.regions) || !Array.isArray(result.monsters)) throw new Error('Invalid bestiary response');
      if (destroyed || controller !== request) return;
      data = result;
      configureMapOptions();
      search.disabled = rank.disabled = map.disabled = false;
      refresh();
      render();
    } catch (error) {
      if (destroyed || controller !== request || error.name === 'AbortError') return;
      status.textContent = 'Chưa tải được Bách khoa Quái.';
      retry.hidden = false;
    }
  }

  search.addEventListener('input', render);
  rank.addEventListener('change', render);
  map.addEventListener('change', render);
  clear.addEventListener('click', () => {
    search.value = rank.value = map.value = '';
    render();
    search.focus();
  });
  retry.addEventListener('click', load);
  load();

  return {
    setRegion(regionId) {
      if (regionId === currentRegion) return refresh();
      currentRegion = regionId ?? '';
      if (map.value === currentMap) {
        if (!currentRegion) map.value = '';
        render();
      }
      refresh();
    },
    refresh,
    destroy() {
      destroyed = true;
      controller?.abort();
      surface.remove();
    },
  };
}
