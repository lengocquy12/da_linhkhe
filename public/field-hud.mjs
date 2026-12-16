import { CAMERA_DEPTHS, DEFAULT_DEPTH } from './motion.mjs';
import { COMBAT_CONDITIONS, drawGlyph } from './hud-art.mjs';

const conditions = {
  rest: ['lotus', 'Vòng nghỉ', 'Hồi 40 HP mỗi giây, an toàn trước quái.'],
  shield: ['shield', 'Hộ thuẫn', 'Hấp thụ sát thương trước khi mất HP.'],
  slow: ['slow', 'Làm chậm', 'Giảm 30% tốc độ di chuyển.', true],
  root: ['root', 'Trụ thế', 'Tạm khóa di chuyển và ra chiêu.', true],
  purity: ['lotus', 'Hộ Tức Phù Ý', 'Rút ngắn lần làm chậm kế tiếp.'],
  cleanse: ['scroll', 'Tịnh Mạch Phù', 'Chặn một lần làm chậm.'],
  protection: ['scroll', 'Hồi Quang Phù Ấn', 'Thanh tẩy khi bị làm chậm.'],
  guard: ['shield', 'Thủ thế', 'Đang đỡ đòn theo hướng đã chọn.'],
  counter: ['sword', 'Phản Chấn', 'Có thể phản kích khi khiên đỡ đòn.'],
  earth: ['gate', 'Hậu Thổ Trấn Mạch', 'Trụ che chắn một đòn cho người phía sau.'],
  charge: ['sword', 'Dưỡng Phong', 'Tăng sức mạnh đòn kiếm đơn tiếp theo.'],
  breath: ['potion', 'Hoán Tức', 'Đánh thường trúng mục tiêu để hồi sinh lực.'],
  focus: ['eye', 'Minh Mạch', 'Kết ấn nhanh hơn ở chiêu pháp kế tiếp.'],
  haste: ['wing', 'Tăng tốc', 'Tốc độ di chuyển tăng.'],
  wardCut: ['sword', 'Tàng Kiếm Hộ Mạch', 'Cường hóa đòn kiếm đơn tiếp theo.'],
  armor: ['shield', 'Hộ giáp', 'Mục tiêu đang giảm sát thương nhận vào.'],
  exposed: ['sword', 'Sơ hở', 'Mục tiêu đang để lộ sơ hở. Hãy phản công.', true],
  revealed: ['eye', 'Lộ chân thân', 'Thân thật đã bị phát hiện.', true],
  chilled: ['slow', 'Làm chậm', 'Giảm 50% tốc độ di chuyển của quái.', true],
  ...Object.fromEntries(Object.entries(COMBAT_CONDITIONS)
    .map(([id, { name, detail }]) => [id, [id, name, detail, true]])),
};

export function targetConditions(target) {
  if (!target || (target.mirage || target.mirageHidden) && !(target.revealedFor > 0)) return {};
  return {
    armor: target.armored, exposed: target.exposedFor, revealed: target.revealedFor, chilled: target.slowRemaining,
    ...Object.fromEntries((target.statuses ?? []).map(status => [status.id, status])),
  };
}

export function conditionText(id, remaining, shield) {
  const [, name, info, harmful] = conditions[id];
  const current = remaining?.remainingMs ?? remaining;
  const time = current === true ? '' : current >= 1000 ? Math.ceil(current / 1000) + 's'
    : (Math.ceil(current / 100) / 10).toLocaleString('vi-VN') + 's';
  const layers = id === 'burn' || id === 'poison' ? remaining?.stacks : 0;
  const amount = id === 'shield' ? ' · ' + shield + ' HP' : layers ? ' · ' + layers + ' tầng' : '';
  return { time, layers, harmful, name, detail: name + amount + (time ? ' · ' + time : '') + ' — ' + info };
}

// Keep each button mounted while its timer changes so focus and tooltips survive incoming frames.
function conditionStrip(container) {
  const buttons = new Map();
  return (values, shield) => {
    for (const [id, button] of buttons) {
      if ((values?.[id]?.remainingMs ?? values?.[id]) > 0) continue;
      button.remove();
      buttons.delete(id);
    }
    for (const [id, remaining] of Object.entries(values ?? {})) {
      if (!Object.hasOwn(conditions, id) || !((remaining?.remainingMs ?? remaining) > 0)) continue;
      const { time, layers, name, detail, harmful } = conditionText(id, remaining, shield);
      let button = buttons.get(id);
      if (!button) {
        button = document.createElement('button');
        button.type = 'button';
        button.dataset.condition = id;
        button.className = harmful ? 'condition harmful' : 'condition';
        button.append(drawGlyph(conditions[id][0]), document.createElement('b'));
        button.addEventListener('click', () => button.focus({ preventScroll: true }));
        container.append(button);
        buttons.set(id, button);
      }
      if (button.getAttribute('aria-label') === detail) continue;
      button.setAttribute('aria-label', detail);
      button.lastChild.textContent = id === 'shield' ? shield + ' · ' + time
        : layers ? '×' + layers + ' · ' + time : time || name;
    }
    container.hidden = !buttons.size;
  };
}

const cameraNames = ['Rất rộng', 'Rộng', 'Vừa', 'Gần'];
// A wheel notch changes one level. Group small touchpad deltas into the same steps.
export function wheelZoomStep() {
  let delta = 0;
  let last = -Infinity;
  return event => {
    if (event.timeStamp - last > 180 || Math.sign(delta) !== Math.sign(event.deltaY)) delta = 0;
    last = event.timeStamp;
    delta += event.deltaMode === 0 ? event.deltaY : Math.sign(event.deltaY) * 40;
    if (Math.abs(delta) < 40) return 0;
    const direction = -Math.sign(delta);
    delta = 0;
    return direction;
  };
}

function cameraControls(renderer, canvas) {
  const out = document.getElementById('zoom-out');
  const reset = document.getElementById('zoom-default');
  const zoomIn = document.getElementById('zoom-in');
  const key = 'linh-khe-camera-depth';
  let index = CAMERA_DEPTHS.indexOf(DEFAULT_DEPTH);
  try {
    const option = CAMERA_DEPTHS.indexOf(Number(localStorage.getItem(key)));
    if (option >= 0) index = option;
  } catch { /* Preferences are optional. */ }
  const apply = (next, persist = true, focus = true) => {
    if (next < 0 || next >= CAMERA_DEPTHS.length) return;
    index = next;
    renderer.setCameraDepth(CAMERA_DEPTHS[index]);
    reset.textContent = cameraNames[index];
    reset.setAttribute('aria-label', 'Góc nhìn ' + cameraNames[index] + '. Bấm để đặt lại.');
    out.disabled = index === 0;
    zoomIn.disabled = index === CAMERA_DEPTHS.length - 1;
    if (!persist) return;
    try { localStorage.setItem(key, CAMERA_DEPTHS[index]); } catch { /* Use this tab only. */ }
    if (focus) canvas.focus({ preventScroll: true });
  };
  const step = wheelZoomStep();
  canvas.addEventListener('wheel', event => {
    if (!canvas.closest('[data-in-game]') || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    event.preventDefault();
    const direction = step(event);
    if (direction) apply(index + direction, true, false);
  }, { passive: false });
  apply(index, false);
  out.addEventListener('click', () => apply(index - 1));
  zoomIn.addEventListener('click', () => apply(index + 1));
  reset.addEventListener('click', () => apply(CAMERA_DEPTHS.indexOf(DEFAULT_DEPTH)));
}

const defaultShortcuts = ['1', '2', '3', 'potion'];
function createSideShortcuts(weaponKeys, prepareEditor) {
  const bar = document.getElementById('side-shortcuts');
  const editor = document.getElementById('shortcut-editor');
  const fields = document.getElementById('shortcut-fields');
  const sources = new Map();
  for (const [code, button] of Object.entries(weaponKeys)) sources.set(code.slice(-1), button);
  sources.set('potion', document.getElementById('quick-potion'));
  for (const button of document.querySelectorAll('button[data-glyph]:is([data-open-profile],[data-open-journey])')) {
    sources.set(button.dataset.openProfile ?? button.dataset.openJourney, button);
  }
  sources.set('map', document.getElementById('open-map'));
  const names = { potion: 'Hộ Mạch Đan', map: 'Bản đồ vùng' };
  let storageKey;
  let bindings = defaultShortcuts;
  function label(id, source) {
    if (source.dataset.skill) return 'Ô ' + id + ' · ' + source.querySelector('.skill-name').textContent;
    return names[id] ?? source.textContent.trim();
  }
  function activate(index) {
    const source = sources.get(bindings[index]);
    if (source && !source.hidden && !source.disabled) source.click();
  }
  const slots = defaultShortcuts.map((_, i) => {
    const key = 'Alt+' + (i + 1);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'quick-slot';
    button.setAttribute('aria-keyshortcuts', key);
    const face = document.createElement('span');
    const badge = document.createElement('b');
    const keycap = document.createElement('kbd');
    keycap.textContent = key;
    button.append(face, badge, keycap);
    button.addEventListener('click', () => activate(i));
    bar.append(button);
    const row = document.createElement('label');
    const select = document.createElement('select');
    row.append(key, select);
    fields.append(row);
    return { button, face, badge, select, key };
  });
  const sync = () => {
    slots.forEach(({ button, face, badge, key }, i) => {
      const id = bindings[i];
      const source = sources.get(id);
      const skill = source.querySelector('.slot-icon');
      const icon = id + '/' + (skill?.dataset.skillIcon ?? '');
      if (button.dataset.icon !== icon) {
        button.dataset.icon = icon;
        if (skill) face.replaceChildren(skill.cloneNode(true));
        else if (id === 'map') face.replaceChildren(source.querySelector('.icon-map').cloneNode(true));
        else face.replaceChildren(drawGlyph(source.dataset.glyph));
      }
      const tip = key + ' · ' + (source.title || label(id, source));
      if (button.title !== tip) {
        button.title = tip;
        button.setAttribute('aria-label', tip);
      }
      button.disabled = source.hidden || source.disabled;
      button.classList.toggle('aiming', source.getAttribute('aria-pressed') === 'true');
      button.classList.toggle('quantity', id === 'potion');
      const cooldown = source.querySelector('.cooldown:not([hidden])');
      const value = id === 'potion' ? source.querySelector('#potion-count').textContent
        : cooldown?.textContent === 'Đầy HP' ? 'Đầy' : cooldown?.textContent ?? '';
      if (badge.textContent !== value) badge.textContent = value;
    });
  };
  document.getElementById('edit-shortcuts').addEventListener('click', () => {
    prepareEditor();
    slots.forEach(({ select }, i) => {
      select.replaceChildren();
      for (const [id, source] of sources) {
        if (source.hidden && id !== bindings[i]) continue;
        select.add(new Option(label(id, source), id));
      }
      select.value = bindings[i];
    });
    editor.returnValue = '';
    editor.showModal();
  });
  document.getElementById('shortcut-defaults').addEventListener('click', () => {
    slots.forEach(({ select }, i) => { select.value = defaultShortcuts[i]; });
  });
  editor.addEventListener('close', () => {
    if (editor.returnValue !== 'save') return;
    bindings = slots.map(({ select }) => select.value);
    try { localStorage.setItem(storageKey, JSON.stringify(bindings)); } catch { /* Keep these bindings for this session. */ }
    sync();
  });
  return {
    scope(saveKey) {
      storageKey = 'linh-khe-side-keys-v1-' + saveKey;
      bindings = defaultShortcuts;
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey));
        if (Array.isArray(saved) && saved.length === slots.length && saved.every(id => sources.has(id))) bindings = saved;
      } catch { /* Invalid or unavailable storage falls back to the standard layout. */ }
    },
    reset() {
      bar.hidden = true;
      if (editor.open) editor.close('cancel');
    },
    sync(visible) {
      bar.hidden = !visible;
      if (visible) sync();
    },
    activate,
  };
}

export function createFieldHud({ renderer, canvas, sendAction, feedback, weaponKeys, prepareEditor }) {
  const field = document.getElementById('field');
  const playerStrip = conditionStrip(document.getElementById('player-conditions'));
  const targetStrip = conditionStrip(document.getElementById('target-conditions'));
  const functions = document.getElementById('field-functions');
  const menu = document.getElementById('toggle-functions');
  const full = document.getElementById('toggle-fullscreen');
  const potion = document.getElementById('quick-potion');
  const count = document.getElementById('potion-count');
  for (const control of field.querySelectorAll('[data-glyph]')) control.prepend(drawGlyph(control.dataset.glyph));
  cameraControls(renderer, canvas);
  const shortcuts = createSideShortcuts(weaponKeys, prepareEditor);

  function toggleMenu(open) {
    functions.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', () => toggleMenu(!functions.classList.contains('open')));
  functions.addEventListener('click', () => toggleMenu(false));
  field.addEventListener('pointerdown', event => {
    if (functions.classList.contains('open') && !functions.contains(event.target) && !menu.contains(event.target)) toggleMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && functions.classList.contains('open')) {
      toggleMenu(false);
      menu.focus();
      event.stopPropagation();
    }
  });
  full.hidden = !document.fullscreenEnabled;
  full.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { feedback('Trình duyệt chưa cho phép toàn màn hình.'); }
    canvas.focus({ preventScroll: true });
  });
  document.addEventListener('fullscreenchange', () => {
    full.setAttribute('aria-pressed', String(Boolean(document.fullscreenElement)));
    full.title = document.fullscreenElement ? 'Thoát toàn màn hình' : 'Toàn màn hình';
    full.setAttribute('aria-label', full.title);
  });
  potion.addEventListener('click', () => {
    if (!potion.disabled) sendAction('use', 'ho-mach-dan');
    canvas.focus({ preventScroll: true });
  });

  return {
    scope: shortcuts.scope,
    activateShortcut: shortcuts.activate,
    reset() {
      shortcuts.reset();
      toggleMenu(false);
      playerStrip();
      targetStrip();
    },
    sync(scene, self, target) {
      const statusRows = Object.fromEntries((self.statuses ?? []).map(status => [status.id, status]));
      playerStrip({ ...scene.conditions, ...statusRows }, self.shield);
      targetStrip(targetConditions(target));
      const item = scene.campaign?.inventory?.find(entry => entry.id === 'ho-mach-dan');
      const qty = String(item?.count ?? 0);
      if (count.textContent !== qty) count.textContent = qty;
      potion.disabled = !item?.count || self.hp >= self.maxHp || Boolean(self.reviveIn) || scene.campaign?.trial?.status === 'active';
      const hint = !item?.count ? 'Chưa có Hộ Mạch Đan · Mở Chế tác để luyện'
        : self.hp >= self.maxHp ? 'Hộ Mạch Đan · Đã đầy sinh lực' : 'Dùng Hộ Mạch Đan · Hồi ' +
          (scene.campaign.p0c ? Math.min(item.heal, self.maxHp - self.hp) : item.heal) + ' HP';
      if (potion.title !== hint) {
        potion.title = hint;
        potion.setAttribute('aria-label', hint);
      }
      shortcuts.sync(Boolean(scene.campaign));
    },
  };
}
