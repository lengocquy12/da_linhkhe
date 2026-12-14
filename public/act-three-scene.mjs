import { drawMartialEffect } from './act-two-scene.mjs';

const VILLAGE = 'thon-pham-dang';
const MEASUREMENT_NAMES = {
  'gieng-lang': 'Mẫu ở giếng',
  'nha-benh': 'Mẫu nhà bệnh',
  'ben-xom': 'Mẫu trên thuyền',
};
const SCHOOL = {
  kiem_tu: ['#e5fff7', '#79bcb2', '#255253'],
  phap_tu: ['#f2e9ff', '#bd8df8', '#52346e'],
  the_tu: ['#fff0c2', '#e7a264', '#784138'],
  phu_tu: ['#f5ffe1', '#b5e78a', '#416655'],
  tran_tu: ['#dfffc9', '#91e5ac', '#245541'],
  ngu_thu: ['#fff7cb', '#e9cf7b', '#685647'],
};
const ACT_THREE_SPELLS = new Set([
  'hoi_anh_kiem', 'truy_phong_kiem_y', 'nhat_kiem_doan_khong',
  'han_tinh_vu', 'tan_khi_ho_mach', 'loi_vong_truy_tinh',
  'chan_bo_khai_lo', 'hoan_tuc', 'kim_cang_phan_chan',
  'tinh_mach_phu', 'ho_tuc_phu_y', 'tinh_hon_giai_an',
  'luu_ky_tran', 'lien_mach', 'tam_ky_dinh_nhac',
  'phan_lo_lenh', 'dong_tuc', 'dieu_linh_truc_anh',
  'thanh_tam_phu_luc', 'di_ky_tran_do', 'tam_tuc_thu_quyen',
]);
const INHERITED = new Set([
  'nhat_kiem_doan_khong', 'loi_vong_truy_tinh', 'kim_cang_phan_chan',
  'tinh_hon_giai_an', 'tam_ky_dinh_nhac', 'dieu_linh_truc_anh',
]);

const onGround = point => Number.isFinite(point?.x) && Number.isFinite(point.y);

function rect(ctx, color, x, y, width, height) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), width, height);
}

function drawOutline(ctx, x, y, radius, stroke, fill) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 2 * Math.PI);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

function sampleSign(ctx, point, color) {
  const { x, y, id } = point;
  if (id === 'gieng-lang') {
    rect(ctx, color, x - 6, y - 28, 12, 3);
    rect(ctx, color, x - 3, y - 24, 6, 3);
  } else if (id === 'nha-benh') {
    rect(ctx, color, x - 6, y - 25, 12, 3);
    rect(ctx, color, x - 2, y - 29, 4, 11);
  } else {
    rect(ctx, color, x - 7, y - 24, 14, 3);
    rect(ctx, color, x - 4, y - 20, 8, 3);
    rect(ctx, color, x, y - 32, 2, 7);
    rect(ctx, color, x + 2, y - 30, 4, 3);
  }
}

function post(ctx, point, color) {
  rect(ctx, '#273937', point.x - 7, point.y - 18, 14, 20);
  rect(ctx, '#797059', point.x - 4, point.y - 18, 8, 17);
  rect(ctx, color, point.x - 4, point.y - 19, 8, 5);
  rect(ctx, color, point.x - 9, point.y - 7, 18, 2);
}

export function drawActThreeGround(ctx, mapId, story, { lowMotion, time, inView, label }) {
  if (mapId !== VILLAGE || !story || story.stage === 'complete') return;
  ctx.save();
  for (const point of story.samples ?? []) {
    if (!onGround(point) || (!point.read && !point.active) || !inView(point, 55)) continue;
    const color = point.read ? '#c0f0db' : '#ffe3a3';
    const pulse = lowMotion || !point.active ? 0 : Math.floor(time / 155) % 4;
    drawOutline(ctx, point.x, point.y, 17 + pulse, color, point.read ? '#39726346' : '#c6974243');
    sampleSign(ctx, point, color);
    if (point.active) label(MEASUREMENT_NAMES[point.id] ?? 'Mẫu đo', point.x, point.y + 26, color, 13, 5);
  }

  const discharge = story.discharge;
  if (onGround(discharge) && discharge.phase !== 'locked' && inView(discharge, 75)) {
    const color = discharge.phase === 'done' ? '#bce8ce' : '#ffd8a1';
    for (const offset of [-20, 20]) post(ctx, { x: discharge.x + offset, y: discharge.y }, color);
    if (discharge.phase === 'active') {
      rect(ctx, '#607c74', discharge.x - 11, discharge.y - 12, 22, 11);
      rect(ctx, color, discharge.x - 3, discharge.y - 12, 6, 10);
      label('Giữ tín hiệu thử xả', discharge.x, discharge.y + 22, color, 13, 5);
    }
  }
  for (const node of discharge?.nodes ?? []) {
    if (!onGround(node) || !inView(node, 46)) continue;
    const color = node.lit ? '#bce8ce' : node.active ? '#ffdb9e' : '#8f9583';
    post(ctx, node, color);
    if (node.active) drawOutline(ctx, node.x, node.y, 13, color, '#b3834d42');
  }

  const book = story.register;
  if (onGround(book) && (book.entered || story.stage === 'register') && inView(book, 46)) {
    const { x, y } = book;
    rect(ctx, '#3d352b', x - 14, y - 17, 28, 14);
    rect(ctx, '#d5b487', x - 11, y - 19, 10, 12);
    rect(ctx, '#f4d9a9', x + 1, y - 19, 10, 12);
    if (book.entered) {
      rect(ctx, '#407469', x + 3, y - 13, 7, 3);
      rect(ctx, '#f2f9d1', x + 5, y - 14, 2, 4);
    } else label('Mộc Tầm · Ghi danh', x, y + 21, '#f7dfad', 13, 5);
  }
  ctx.restore();
}

function crest(ctx, path, point, colors, scale, rise) {
  const { x, y } = point;
  const [light, mid, dark] = colors;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y - rise));
  ctx.scale(scale, scale);
  const swatch = (color, [dx, dy, w, h]) => rect(ctx, color, dx, dy, w, h);
  if (path === 'kiem_tu') {
    [[-2, -18, 4, 34], [-12, 9, 24, 4], [-7, -10, 14, 4]].forEach(part => swatch(mid, part));
    [[0, -19, 2, 30], [-7, -12, 3, 6], [4, 3, 3, 6]].forEach(part => swatch(light, part));
  } else if (path === 'phap_tu') {
    [[-2, -18, 4, 19], [-8, -11, 16, 4], [-12, 4, 5, 6], [7, 4, 5, 6]].forEach(part => swatch(mid, part));
    [[0, -14, 2, 13], [-5, -10, 11, 2], [-10, 5, 2, 2], [8, 5, 2, 2]].forEach(part => swatch(light, part));
  } else if (path === 'the_tu') {
    [[-12, -7, 24, 9], [-10, -10, 20, 4], [-8, 2, 16, 7]].forEach(part => swatch(dark, part));
    [[-10, -10, 5, 17], [5, -10, 5, 17], [-5, -8, 10, 3]].forEach(part => swatch(mid, part));
    [[-2, -5, 4, 9], [-9, -9, 3, 6], [6, -9, 3, 6]].forEach(part => swatch(light, part));
  } else if (path === 'phu_tu') {
    [[-9, -16, 7, 23], [3, -14, 6, 20]].forEach(part => swatch(dark, part));
    [[-8, -17, 5, 23], [4, -14, 4, 19]].forEach(part => swatch(mid, part));
    [[-7, -15, 2, 7], [5, -10, 2, 5], [-2, -2, 6, 3]].forEach(part => swatch(light, part));
  } else if (path === 'tran_tu') {
    post(ctx, { x: 0, y: 0 }, mid);
    [[-3, -20, 6, 5], [5, -14, 6, 3], [9, -13, 3, 4]].forEach(part => swatch(light, part));
  } else if (path === 'ngu_thu') {
    [[-15, -12, 10, 4], [-10, -8, 8, 4], [-6, -4, 8, 4],
      [5, -12, 10, 4], [2, -8, 8, 4], [0, -4, 6, 4]].forEach(part => swatch(mid, part));
    [[-13, -11, 5, 2], [8, -11, 5, 2], [-2, -4, 4, 9]].forEach(part => swatch(light, part));
  }
  ctx.restore();
}

function drawFormation(ctx, vertices, colors, windup) {
  const [light, accent, shade] = colors;
  ctx.beginPath();
  ctx.moveTo(vertices[0].x, vertices[0].y);
  for (const node of vertices.slice(1)) ctx.lineTo(node.x, node.y);
  ctx.closePath();
  ctx.fillStyle = shade + (windup ? '5c' : '75');
  ctx.fill();
  ctx.setLineDash(windup ? [7, 6] : []);
  ctx.strokeStyle = accent;
  ctx.lineWidth = windup ? 2 : 4;
  ctx.stroke();
  ctx.setLineDash([]);
  for (const [index, node] of vertices.entries()) {
    crest(ctx, 'tran_tu', node, colors, 1, 0);
    for (let i = 0; i <= index; i++) rect(ctx, light, node.x - index * 2 + i * 4 - 1, node.y + 3, 3, 3);
  }
}

export function drawActThreeMartial(ctx, effect, age, lowMotion) {
  const id = effect.skillId?.split(':').pop();
  if (!onGround(effect) || (!ACT_THREE_SPELLS.has(id) && effect.shape !== 'triangle')) return false;
  const windup = effect.stage === 'windup';
  const colors = SCHOOL[effect.path];
  if (!colors) return false;

  const vertices = effect.vertices?.filter(onGround);
  if (effect.shape === 'triangle' && vertices?.length === 3) {
    ctx.save();
    drawFormation(ctx, vertices, colors, windup);
    ctx.restore();
    return true;
  }

  drawMartialEffect(ctx, effect, age, lowMotion);
  const scale = INHERITED.has(id) ? (windup ? 1.22 : 1.65) : 1;
  const rise = lowMotion ? 13 : Math.min(24, 12 + Math.floor(age / 52) * 2);
  const centers = effect.centers?.filter(onGround);
  ctx.save();
  ctx.globalAlpha *= windup ? .83 : .96;
  for (const point of centers?.length ? centers : [effect]) crest(ctx, effect.path, point, colors, scale, rise);
  if (effect.path === 'kiem_tu' && id !== 'truy_phong_kiem_y') {
    const origin = { x: effect.fromX, y: effect.fromY };
    if (onGround(origin)) crest(ctx, effect.path, origin, colors, scale * .7, 4);
  }
  ctx.restore();
  return true;
}
