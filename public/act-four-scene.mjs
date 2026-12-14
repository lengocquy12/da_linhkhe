import { drawMartialEffect } from './act-two-scene.mjs';

const COAST = 'ngoai-hai-thach-than';
const SCHOOL = {
  kiem_tu: ['#e6fffa', '#8ad0c5', '#386f77'],
  phap_tu: ['#f2e4ff', '#c5a5fd', '#6c4d9b'],
  the_tu: ['#fff1ce', '#edb274', '#9d5d43'],
  phu_tu: ['#fff8db', '#efb488', '#9e6051'],
  tran_tu: ['#e6ffce', '#a6d392', '#437255'],
  ngu_thu: ['#fff3cc', '#dec478', '#6c744f'],
};
const COAST_COLORS = {
  anchor: '#beece4', active: '#ffe0a7', falseTrace: '#bdafda', quiet: '#8ba3a6',
};
const SPELLS = new Set([
  'chieu_anh_kiem', 'thinh_kiem', 'phan_anh_kiem',
  'chieu_mach_tinh_do', 'minh_mach', 'lac_loi_phan_gioi',
  'thua_the_song_chuong', 'quan_tuc', 'hien_hinh_phu', 'trien_minh',
  'dinh_anh_tran', 'vong_mach', 'tam_tung_lenh', 'bien_tung',
]);
const onGround = point => Number.isFinite(point?.x) && Number.isFinite(point.y);

function pixel(ctx, color, x, y, width, height) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), width, height);
}

function path(ctx, points, color, width, dashed = []) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (const point of points.slice(1)) ctx.lineTo(point.x, point.y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dashed);
  ctx.stroke();
  ctx.setLineDash([]);
}

function ring(ctx, { x, y }, radius, color, fill, dash = []) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.setLineDash(dash);
  ctx.stroke();
  ctx.setLineDash([]);
}

function frameBracket(ctx, { x, y }, radius, color) {
  for (const side of [-1, 1]) {
    const end = x + side * radius;
    path(ctx, [{ x: end - side * 6, y: y - 8 }, { x: end, y: y - 8 },
      { x: end, y: y + 8 }, { x: end - side * 6, y: y + 8 }], color, 2);
  }
}

function drawAnchor(ctx, anchor, signals, options) {
  const { x, y, lit } = anchor;
  const color = lit ? COAST_COLORS.anchor : COAST_COLORS.active;
  const drift = options.lowMotion || !lit ? 0 : (Math.floor(options.time / 165) % 4);
  ring(ctx, anchor, 24 + drift, color, lit ? '#5aa7a03d' : '#98824640', lit ? [] : [4, 5]);
  pixel(ctx, '#243840', x - 10, y - 19, 20, 22);
  pixel(ctx, '#6f9290', x - 7, y - 19, 14, 18);
  pixel(ctx, '#394f54', x - 7, y - 8, 14, 5);
  pixel(ctx, color, x - 4, y - 25, 8, 7);
  if (lit) {
    pixel(ctx, '#e7fff4', x - 2, y - 38 - drift, 4, 10);
    pixel(ctx, '#9cddd4', x - 8, y - 34 - drift, 16, 3);
    const total = Math.min(8, signals?.total ?? 0);
    for (let i = 0; i < total; i++) {
      pixel(ctx, i < signals.count ? color : '#557777', x - total * 4 + 8 * i, y + 8, 4, 3);
    }
  }
  options.label(lit ? 'Neo Nguyên Anh' : 'Đặt neo Nguyên Anh', x, y + 31, color, 13, 5);
}

function drawTrace(ctx, trace, label) {
  const { x, y, real, lit, active } = trace;
  const color = lit ? (real ? COAST_COLORS.anchor : COAST_COLORS.falseTrace)
    : active ? COAST_COLORS.active : COAST_COLORS.quiet;
  ring(ctx, trace, lit ? 16 : 13, color, real && lit ? '#75c3ab42' : '#39495a40', lit && !real ? [4, 4] : []);
  if (lit && !real) {
    path(ctx, [{ x: x - 7, y: y + 3 }, { x: x - 2, y: y - 4 }], color, 3);
    path(ctx, [{ x: x + 2, y: y + 4 }, { x: x + 8, y: y - 3 }], color, 3);
  } else {
    pixel(ctx, color, x - 6, y - 4, 4, 8);
    pixel(ctx, color, x + 2, y - 9, 4, 9);
    if (lit) pixel(ctx, '#effff4', x - 1, y + 4, 3, 4);
  }
  if (active) label(lit ? (real ? 'Dấu nhịp thật' : 'Âm vang tản') : 'Đối chiếu dấu nhịp', x, y + 23, color, 12, 5);
}

export function drawActFourGround(ctx, mapId, story, options) {
  if (mapId !== COAST || !story) return;
  ctx.save();
  const { anchor, signals, traces, evidence } = story;
  if (onGround(anchor) && options.inView(anchor, 60)) drawAnchor(ctx, anchor, signals, options);
  for (const trace of traces ?? []) {
    if (onGround(trace) && (trace.active || trace.lit) && options.inView(trace, 54)) drawTrace(ctx, trace, options.label);
  }
  if (onGround(evidence) && evidence.visible && options.inView(evidence, 45)) {
    pixel(ctx, '#302e34', evidence.x - 12, evidence.y - 15, 24, 14);
    pixel(ctx, '#d6ae77', evidence.x - 10, evidence.y - 13, 20, 9);
    pixel(ctx, '#ffe4ae', evidence.x - 11, evidence.y - 16, 7, 13);
    pixel(ctx, '#5e827b', evidence.x + 2, evidence.y - 13, 3, 9);
    options.label('Bằng chứng ngoài rạn', evidence.x, evidence.y + 18, '#ffe4ae', 12, 5);
  }
  ctx.restore();
}

const ARMOR = {
  tide: ['#1c3040', '#355564', '#6d9d9d', '#b7d7c2', '#ce805a', '#ffbe75'],
  glass: ['#202d45', '#454e70', '#8a8abb', '#d3dcf1', '#8a7fca', '#d8c9ff'],
};

export function drawActFourCreature(ctx, actor, motion) {
  if (actor.kind !== 'thach-than-hai-ve') return false;
  const { x, y, moving, frame, lowMotion, windup, release } = motion;
  const phaseTwo = actor.phase === 2 || actor.hp / actor.maxHp <= .56;
  const [ink, deep, main, light, coral, shine] = phaseTwo ? ARMOR.glass : ARMOR.tide;
  const pace = moving && !lowMotion ? (frame % 2 ? 3 : -3) : 0;
  const reach = windup ? 0 : release ? 16 : 4;
  const arm = windup ? -66 : release ? -36 : -46;
  const piece = (color, x, y, w, h) => pixel(ctx, color, x, y, w, h);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (actor.facing < 0) ctx.scale(-1, 1);
  // The same shell and amber eyes appear on a false body until an action verifies it.
  piece(ink, -32 + pace, -25, 26, 27);
  piece(ink, 6 - pace, -25, 27, 27);
  piece(deep, -28 + pace, -20, 17, 17);
  piece(deep, 10 - pace, -19, 17, 16);
  piece(main, -26 + pace, -5, 12, 3);
  piece(main, 12 - pace, -4, 13, 3);
  piece(ink, -29, -65, 57, 46);
  piece(deep, -25, -61, 47, 38);
  piece(main, -20, -57, 37, 27);
  piece(light, -18, -55, 24, 3);
  piece(deep, -17, -48, 28, 13);
  piece(ink, -13, -46, 22, 8);
  piece(shine, -10, -45, 5, 3);
  piece(shine, 1, -45, 5, 3);
  piece(coral, -6, -34, 14, 5);
  piece(light, -3, -32, 8, 2);
  for (const [side, shift] of [[-1, 0], [1, reach]]) {
    const shoulder = side < 0 ? -43 : 24 + shift;
    piece(ink, shoulder, arm, 20, 31);
    piece(deep, shoulder + 3, arm + 3, 14, 24);
    piece(main, shoulder + 4, arm + 3, 12, 5);
    piece(coral, shoulder + 4, arm + 18, 13, 5);
    piece(shine, shoulder + 7, arm + 19, 7, 3);
  }
  const crowns = phaseTwo ? [-23, -5, 15] : [-21, 13];
  for (const [i, ridge] of crowns.entries()) {
    const height = i === 1 ? 18 : 12;
    piece(ink, ridge, -60 - height, 13, height);
    piece(coral, ridge + 3, -60 - height, 7, height);
    piece(shine, ridge + 5, -61 - height, 4, 4);
  }
  if (windup || release) {
    const edge = 49 + reach;
    piece(shine, edge, arm + 16, 7, 4);
    piece(light, edge + 8, arm + 18, release ? 13 : 4, 2);
  }
  ctx.restore();
  return true;
}

export function drawActFourIdentity(ctx, actor, x, y) {
  if (!(actor.revealedFor > 0)) return;
  ctx.save();
  lockedSeal(ctx, { x, y: y - 9 }, '#ebfff5', '#7ddfbb');
  ctx.restore();
}

export function drawActFourHazard(ctx, hazard) {
  if (!hazard?.illusion || !onGround(hazard)) return false;
  ctx.save();
  const color = '#c4b5e7';
  ring(ctx, hazard, hazard.radius, color, '#71608a39', [8, 9]);
  const { x, y } = hazard;
  path(ctx, [{ x: x - 9, y: y + 4 }, { x: x - 2, y: y - 3 }], color, 3);
  path(ctx, [{ x: x + 2, y: y + 4 }, { x: x + 9, y: y - 3 }], color, 3);
  ctx.restore();
  return true;
}

function lockedSeal(ctx, { x, y }, light, accent) {
  frameBracket(ctx, { x, y: y - 16 }, 13, accent);
  path(ctx, [{ x, y: y - 25 }, { x: x + 6, y: y - 16 }, { x, y: y - 7 },
    { x: x - 6, y: y - 16 }, { x, y: y - 25 }], light, 2);
  pixel(ctx, light, x - 1, y - 17, 3, 3);
}

function brokenSeal(ctx, { x, y }, color) {
  const v = y - 15;
  path(ctx, [{ x: x - 13, y: v + 4 }, { x: x - 5, y: v - 4 }], color, 3);
  path(ctx, [{ x: x + 3, y: v + 4 }, { x: x + 11, y: v - 4 }], color, 3);
  pixel(ctx, '#ddd4ed', x - 1, v + 5, 3, 3);
}

function drawFormation(ctx, vertices, colors, windup) {
  const [light, accent, shade] = colors;
  ctx.beginPath();
  ctx.moveTo(vertices[0].x, vertices[0].y);
  for (const vertex of vertices.slice(1)) ctx.lineTo(vertex.x, vertex.y);
  ctx.closePath();
  ctx.fillStyle = shade + '60';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = windup ? 2 : 3;
  ctx.setLineDash(windup ? [6, 6] : []);
  ctx.stroke();
  ctx.setLineDash([]);
  for (const [i, { x, y }] of vertices.entries()) {
    pixel(ctx, shade, x - 4, y - 14, 8, 16);
    pixel(ctx, accent, x - 2, y - 13, 4, 12);
    pixel(ctx, light, x - 2, y - 18, 4, 5);
    for (let dot = 0; dot <= i; dot++) pixel(ctx, light, x - i * 2 + dot * 4 - 1, y + 4, 2, 2);
  }
}

function motif(ctx, skill, { x, y }, colors, impact, age) {
  const [light, accent, deep] = colors;
  const rise = 11 + Math.min(6, Math.floor(age / 80));
  const top = y - rise;
  if (skill === 'lac_loi_phan_gioi') {
    path(ctx, [{ x: x + 8, y: top - 21 }, { x: x - 5, y: top - 10 },
      { x: x + 2, y: top - 4 }, { x: x - 9, y: y + 5 }], impact ? light : accent, impact ? 4 : 2);
    pixel(ctx, accent, x - 5, y + 1, 10, 3);
  } else if (skill === 'phan_anh_kiem' || skill === 'chieu_anh_kiem' || skill === 'thinh_kiem') {
    path(ctx, [{ x: x - 12, y: top + 8 }, { x: x + 13, y: top - 8 }], impact ? light : accent, 3);
    if (skill === 'phan_anh_kiem') {
      path(ctx, [{ x: x - 10, y: top - 7 }, { x: x - 3, y: top - 1 }], deep, 2);
      path(ctx, [{ x: x + 3, y: top + 2 }, { x: x + 10, y: top + 8 }], accent, 2);
    } else frameBracket(ctx, { x, y: top }, 14, deep);
  } else if (skill === 'chieu_mach_tinh_do' || skill === 'minh_mach') {
    for (const dx of [-10, 0, 10]) {
      pixel(ctx, dx ? accent : light, x + dx - 2, top + Math.abs(dx / 2) - 2, 5, 5);
    }
    if (impact) pixel(ctx, light, x - 1, top - 5, 3, 12);
  } else if (skill === 'thua_the_song_chuong' || skill === 'quan_tuc') {
    pixel(ctx, deep, x - 15, top - 2, 11, 11);
    pixel(ctx, impact ? light : accent, x - 12, top - 2, 8, 7);
    frameBracket(ctx, { x: x + 9, y: top + 3 }, 5, accent);
  } else if (skill === 'hien_hinh_phu' || skill === 'trien_minh') {
    pixel(ctx, accent, x - 7, y - 6, 14, 9);
    pixel(ctx, light, x - 5, y - 8, 11, 9);
    pixel(ctx, deep, x - 1, y - 6, 3, 6);
  } else if (skill === 'tam_tung_lenh' || skill === 'bien_tung') {
    for (const i of [-1, 0, 1]) pixel(ctx, i === 0 ? light : accent, x + i * 5 - 1, top - 7 + Math.abs(i) * 2, 3, 7);
    pixel(ctx, light, x - 3, top + 1, 7, 5);
  } else {
    pixel(ctx, accent, x - 4, top - 4, 8, 8);
    pixel(ctx, light, x - 1, top - 1, 3, 3);
  }
}

export function drawActFourMartial(ctx, effect, age, lowMotion) {
  const id = effect.skillId?.split(':').pop();
  if (!onGround(effect) || !SPELLS.has(id)) return false;
  const colors = SCHOOL[effect.path];
  if (!colors) return false;
  const [light, accent] = colors;
  ctx.save();
  if (effect.stage === 'false') {
    brokenSeal(ctx, effect, '#bfb0df');
  } else if (effect.stage === 'reveal') {
    lockedSeal(ctx, effect, light, accent);
  } else if (effect.shape === 'triangle' && (effect.vertices ?? effect.centers)?.length === 3 &&
      (effect.vertices ?? effect.centers).every(onGround)) {
    drawFormation(ctx, effect.vertices ?? effect.centers, colors, effect.stage === 'windup');
  } else {
    drawMartialEffect(ctx, effect, age, lowMotion);
    const points = effect.centers?.filter(onGround);
    for (const point of points?.length ? points : [effect]) {
      motif(ctx, id, point, colors, effect.stage === 'impact', lowMotion ? 0 : age);
      if (id === 'lac_loi_phan_gioi' && Number.isInteger(effect.wave)) {
        for (let beat = 0; beat < Math.min(2, effect.wave); beat++) {
          pixel(ctx, light, point.x - effect.wave * 3 + beat * 6, point.y + 10, 3, 3);
        }
      }
    }
    if (id === 'phan_anh_kiem' && onGround(effect.falseAt)) brokenSeal(ctx, effect.falseAt, '#bfb0df');
  }
  ctx.restore();
  return true;
}
