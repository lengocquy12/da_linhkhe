import { drawMartialEffect } from './act-two-scene.mjs';
import { ENDGAME_SKILL_GLYPHS } from './skill-art.mjs';

const REGIONS = {
  'an-vu-linh-khe': { name: 'Ẩn Vụ Linh Khê', trial: 'Luyện Hư', light: '#c9e2e3', deep: '#536481' },
  'vo-khich-son': { name: 'Vô Khích Sơn', trial: 'Hợp Thể', light: '#eed2a4', deep: '#856654' },
  'hop-luu-son': { name: 'Hợp Lưu Sơn', trial: 'Đại Thừa', light: '#d8f0ac', deep: '#5e754d' },
  'thien-mon-dai': { name: 'Thiên Môn Đài', trial: 'Độ Kiếp', light: '#fae3a3', deep: '#9d7959' },
  'loi-te-phong': { name: 'Lôi Tế Phong', trial: 'Phi Thăng', light: '#e4d4f5', deep: '#626087' },
};
const SCHOOL = {
  kiem_tu: ['#e0fff7', '#6cd1be', '#25575c'],
  phap_tu: ['#ece7ff', '#b39bf7', '#514280'],
  the_tu: ['#fff1c6', '#dd9c59', '#884330'],
  phu_tu: ['#fff2ca', '#ffab8d', '#8b4b55'],
  tran_tu: ['#e6ffca', '#9bd899', '#3c7058'],
  ngu_thu: ['#fff3c9', '#e9c56e', '#666745'],
};
const onGround = point => Number.isFinite(point?.x) && Number.isFinite(point?.y);
const MISSING_EPILOGUE = 'Sau màn sét, tên Phi Thăng Điện hiện lên. Cổ giản còn lưu ba chữ Thần Phần Vực.';

export function endgameLedger(campaign) {
  if (!campaign?.finished || campaign.realm !== 8) return undefined;
  return {
    title: campaign.endgame?.ending?.title || 'Phàm giới viên mãn',
    epilogue: campaign.endgame?.ending?.passage || campaign.epilogue || MISSING_EPILOGUE,
    milestones: Object.values(REGIONS).map(({ name, trial }) => ({ name, trial })),
  };
}

function pixel(ctx, color, x, y, width, height) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), width, height);
}

function line(ctx, points, color, width = 2, dash = []) {
  if (points.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (const point of points.slice(1)) ctx.lineTo(point.x, point.y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.stroke();
  ctx.setLineDash([]);
}

function ring(ctx, at, radius, color, fill, dash = []) {
  ctx.beginPath();
  ctx.arc(at.x, at.y, radius, 0, Math.PI * 2);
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

function drawNode(ctx, node, theme, options) {
  const { x, y, kind, lit, open } = node;
  const falseTrace = lit && kind === 'false';
  const accent = falseTrace || open === false ? '#c5b1e2' : lit ? theme.light : '#ffe2a3';
  const beat = !options.lowMotion && node.active && open !== false ? Math.floor(options.time / 225) % 4 : 0;
  ring(ctx, node, 20 + beat, accent, theme.deep + '48', falseTrace || open === false ? [4, 6] : []);
  if (!lit) {
    for (const side of [-1, 1]) {
      line(ctx, [{ x: x + side * 13, y: y - 5 }, { x: x + side * 10, y: y - 10 },
        { x: x + side * 6, y: y - 10 }], accent, 2);
    }
    if (open === false) pixel(ctx, accent, x - 6, y - 2, 12, 3);
  } else if (falseTrace) {
    line(ctx, [{ x: x - 9, y: y + 1 }, { x: x - 3, y: y - 5 }], accent, 3);
    line(ctx, [{ x: x + 3, y: y + 4 }, { x: x + 9, y: y - 3 }], accent, 3);
  } else if (kind === 'ward' || kind === 'lock') {
    pixel(ctx, theme.deep, x - 9, y - 20, 18, 17);
    pixel(ctx, accent, x - 6, y - 21, 12, 5);
    pixel(ctx, accent, x - 2, y - 14, 4, 12);
    if (kind === 'ward') pixel(ctx, '#fff4cc', x - 2, y - 26, 4, 4);
  } else {
    line(ctx, [{ x: x - 8, y }, { x: x - 2, y: y + 5 }, { x: x + 8, y: y - 6 }], accent, 3);
  }
}

export function drawEndgameGround(ctx, mapId, progress, options) {
  const theme = REGIONS[mapId];
  if (!theme || progress?.mapId !== mapId) return;
  ctx.save();
  for (const node of progress.nodes ?? []) {
    if ((node.active || node.lit) && onGround(node) && options.inView(node, 50)) drawNode(ctx, node, theme, options);
  }
  ctx.restore();
}

export function drawEndgameHazard(ctx, mapId, hazard) {
  const theme = REGIONS[mapId];
  if (!theme || !hazard || !onGround(hazard)) return false;
  const { x, y, radius } = hazard;
  if (!(radius > 0)) return false;
  ctx.save();
  if (hazard.illusion) {
    ring(ctx, hazard, radius, '#c6bbdf', '#58466831', [5, 8]);
    line(ctx, [{ x: x - 9, y: y - 3 }, { x: x - 2, y: y + 4 }], '#e2cef3', 2);
    line(ctx, [{ x: x + 1, y: y - 4 }, { x: x + 8, y: y + 3 }], '#e2cef3', 2);
  } else {
    ring(ctx, hazard, radius * .7, theme.light, theme.deep + '3e', [2, 7]);
  }
  ctx.restore();
  return Boolean(hazard.illusion);
}

const BOSS_ART = {
  'hu-trieu-anh': { height: 89, colors: ['#242637', '#495a76', '#829fbe', '#d1e8ed', '#9d6cb5', '#f2c4ff'], draw: echo },
  'khich-mon-ve': { height: 88, colors: ['#281f25', '#55414b', '#8f776c', '#c9b693', '#b35243', '#ffbd86'], draw: gate },
  'tich-ap-linh-khoi': { height: 86, colors: ['#242830', '#48524c', '#83916e', '#c7d197', '#ad7040', '#f3ca83'], draw: pressure },
  'thien-dai-thu': { height: 99, colors: ['#382e2b', '#685b48', '#9f9271', '#e8d9a8', '#ad7853', '#f9ebae'], draw: plinth },
  'phong-dinh-loi-ve': { height: 97, colors: ['#231f37', '#454364', '#7371a0', '#c4c1ec', '#7869c8', '#f0c7ff'], draw: storm },
};

export const endgameBossHeight = kind => BOSS_ART[kind]?.height;

function echo(p, colors, pose) {
  const [ink, shade, body, white, ember, spark] = colors;
  const { stride, reach, phase, rise } = pose;
  p(ink, -33, -27, 66, 10);
  p(shade, -29 - stride, -24, 29, 7);
  p(body, 5 + stride, -19, 25, 6);
  p(ink, -25, -58 - rise, 52, 32);
  p(shade, -21, -55 - rise, 44, 25);
  p(body, -16, -50 - rise, 34, 15);
  p(ink, -17, -68 - rise, 36, 22);
  p(body, -13, -67 - rise, 28, 12);
  p(white, -10, -62 - rise, 22, 4);
  p(shade, 0, -64 - rise, 3, 14);
  p(ember, -8, -54 - rise, 5, 3);
  p(spark, 5, -54 - rise, 5, 3);
  for (const side of [-1, 1]) {
    const arm = side > 0 ? 25 + reach : -40;
    p(ink, arm, -48 - rise, 17, 23);
    p(body, arm + 3, -45 - rise, 11, 7);
    p(ember, arm + 5, -42 - rise, 7, 10);
    p(white, arm + 3, -30 - rise, 13, 3);
    if (phase) p(spark, side * 18 - 2, -75 - rise, 4, 11);
  }
  if (phase) p(spark, -2, -46 - rise, 5, 15);
}

function gate(p, colors, { stride, reach, phase, rise }) {
  const [ink, shade, body, white, ember, spark] = colors;
  for (const side of [-1, 1]) {
    const x = side > 0 ? 31 : -57;
    p(ink, x, -72 - rise, 28, 65);
    p(shade, x + 4, -68 - rise, 20, 57);
    p(ember, x + 9, -64 - rise, 10, 45);
    p(ink, x + 2, -9 + stride * side, 26, 8);
    p(white, x + 7, -60 - rise, 4, 11);
    if (phase) p(spark, x + 14, -38 - rise, 3, 17);
  }
  p(ink, -37, -78 - rise, 77, 17);
  p(body, -30, -73 - rise, 63, 14);
  p(ink, -26, -58 - rise, 50, 18);
  p(shade, -19, -56 - rise, 36, 20);
  p(white, -12, -51 - rise, 24, 4);
  p(ink, -8, -54 - rise, 5, 11);
  p(ink, -22, -36 - rise, 47, 18);
  p(body, -17, -34 - rise, 36, 10);
  p(spark, -7, -33 - rise, 15, 4);
  if (reach) p(ember, 40, -43 - rise, reach + 9, 7);
}

function pressure(p, colors, { stride, reach, phase, rise }) {
  const [ink, shade, body, white, ember, spark] = colors;
  p(ink, -31, -23, 24, 22);
  p(ink, 10, -23, 25, 22);
  p(body, -28 + stride, -13, 17, 9);
  p(body, 14 - stride, -13, 17, 9);
  p(ink, -39, -57 - rise, 79, 35);
  p(shade, -35, -52 - rise, 71, 27);
  p(body, -27, -49 - rise, 54, 20);
  p(ember, -13, -46 - rise, 26, 13);
  p(white, -10, -46 - rise, 19, 5);
  p(ink, -17, -69 - rise, 33, 14);
  p(body, -13, -67 - rise, 25, 10);
  p(spark, -10, -62 - rise, phase ? 20 : 7, 4);
  for (const x of [-53, 34 + reach]) {
    p(ink, x, -58 - rise, 24, 27);
    p(body, x + 2, -56 - rise, 19, 20);
    p(ember, x + 5, -47 - rise, 13, 7);
  }
  for (const x of [-26, 0, 24]) {
    p(ink, x - 5, -74 - rise, 10, 21);
    p(phase ? spark : ember, x - 2, -72 - rise, 5, 12);
  }
}

function plinth(p, colors, { stride, reach, phase, rise }) {
  const [ink, shade, body, white, ember, spark] = colors;
  p(ink, -28, -13, 55, 12);
  p(shade, -25 + stride, -10, 49, 7);
  p(ink, -17, -62 - rise, 36, 46);
  p(body, -13, -56 - rise, 28, 33);
  p(white, -8, -44 - rise, 16, 15);
  p(ink, -22, -75 - rise, 44, 12);
  p(white, -17, -72 - rise, 34, 4);
  p(ink, -28, -84 - rise, 55, 12);
  p(ember, -23, -81 - rise, 45, 5);
  p(ink, -38, -63 - rise, 20, 27);
  p(shade, -35, -62 - rise, 11, 23);
  p(ink, 21 + reach, -63 - rise, 16, 43);
  p(white, 24 + reach, -61 - rise, 8, 29);
  p(ink, -9, -79 - rise, 18, 13);
  p(spark, -7, -75 - rise, 14, 3);
  if (phase) {
    p(spark, -13, -86 - rise, 27, 2);
    p(ember, -21, -30 - rise, 42, 3);
  }
}

function storm(p, colors, { stride, reach, phase, rise }) {
  const [ink, shade, body, white, ember, spark] = colors;
  p(ink, -22 + stride, -23, 20, 22);
  p(ink, 5 - stride, -23, 21, 22);
  p(white, -17 + stride, -5, 11, 4);
  p(white, 10 - stride, -5, 11, 4);
  p(ink, -25, -72 - rise, 50, 46);
  p(shade, -21, -68 - rise, 40, 38);
  p(body, -19, -61 - rise, 37, 21);
  p(ember, -21, -50 - rise, 41, 5);
  p(spark, -10, -49 - rise, 18, 3);
  p(ink, -14, -80 - rise, 29, 21);
  p(body, -11, -77 - rise, 23, 14);
  p(spark, -7, -70 - rise, 15, 4);
  for (const [side, width] of [[-1, 19], [1, 24]]) {
    const arm = side > 0 ? 22 + reach : -41;
    p(ink, arm, -58 - rise, width, 26);
    p(ember, arm + 4, -54 - rise, width - 9, 15);
    p(white, arm + 4, -51 - rise, width - 7, 4);
  }
  if (phase) {
    p(spark, -12, -87 - rise, 4, 11);
    p(spark, 8, -88 - rise, 4, 11);
    p(white, -3, -92 - rise, 6, 8);
  }
  if (reach || phase) p(spark, 34 + reach, -69 - rise, 4, 26);
}

export function drawEndgameCreature(ctx, actor, motion) {
  const art = BOSS_ART[actor.kind];
  if (!art) return false;
  const { x, y, moving, frame, lowMotion, windup, release } = motion;
  const stride = moving && !lowMotion ? (frame % 2 ? 3 : -3) : 0;
  const phase = actor.phase >= 2;
  const rise = windup ? 3 : release ? -3 : 0;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (actor.facing < 0) ctx.scale(-1, 1);
  art.draw((color, left, top, width, height) => pixel(ctx, color, left, top, width, height),
    art.colors, { stride, phase, rise, reach: release ? 12 : windup ? 5 : 0 });
  ctx.restore();
  return true;
}

function drawGlyph(ctx, id, point, theme, age, lowMotion) {
  const [light, accent, deep] = theme;
  const moving = lowMotion ? 0 : Math.min(6, Math.floor(age / 74));
  const place = { x: point.x - 10, y: point.y - 28 - moving };
  pixel(ctx, deep + 'b0', place.x + 2, place.y + 3, 19, 19);
  ctx.beginPath();
  for (const [x, y, endX, endY] of ENDGAME_SKILL_GLYPHS[id]) {
    ctx.moveTo(place.x + x * 1.6, place.y + y * 1.6);
    ctx.lineTo(place.x + endX * 1.6, place.y + endY * 1.6);
  }
  ctx.strokeStyle = light;
  ctx.lineWidth = 2;
  ctx.stroke();
  pixel(ctx, accent, place.x + 3, place.y + 21, 4, 2);
}

function drawFence(ctx, vertices, holes, theme, warning) {
  const [light, accent, deep] = theme;
  const gaps = new Set(holes ?? []);
  for (const [i, point] of vertices.entries()) {
    const next = vertices[(i + 1) % vertices.length];
    if (!gaps.has(i)) line(ctx, [point, next], accent, warning ? 2 : 3, warning ? [6, 6] : []);
    else {
      for (const [a, b] of [[point, next], [next, point]]) {
        line(ctx, [a, { x: a.x + (b.x - a.x) * .16, y: a.y + (b.y - a.y) * .16 }], light, 2, [3, 2]);
      }
    }
    pixel(ctx, deep, point.x - 4, point.y - 11, 8, 11);
    pixel(ctx, light, point.x - 2, point.y - 12, 4, 4);
  }
}

function drawRadial(ctx, fx, theme, windup) {
  const [light, accent, deep] = theme;
  for (const [i, center] of (fx.centers ?? [fx]).entries()) {
    if (!onGround(center)) continue;
    const radius = center.radius ?? fx.radius ?? 18;
    const ward = center.guard || (fx.skillId === 'am_duong_ho_tran' && fx.centers?.length === 2 && i === 0);
    ring(ctx, center, radius, ward ? '#b6eadf' : accent, (ward ? '#287669' : deep) + (windup ? '42' : '51'),
      ward ? [2, 4] : windup ? [5, 6] : []);
    const marks = center.beat ?? fx.pulse ?? (fx.centers ? i + 1 : 0);
    for (let step = 0; step < Math.min(marks, 5); step++) {
      pixel(ctx, light, center.x + step * 5 - 6, center.y + 6, 3, 4);
    }
  }
}

function drawVariantMarks(ctx, id, fx, theme) {
  const origin = { x: fx.fromX, y: fx.fromY };
  if ((id === 'song_phong_hop_kiem' || id === 'song_tuyen_hop_vay') && fx.centers?.length === 2) {
    for (const center of fx.centers.filter(onGround)) {
      line(ctx, [center, fx], theme[0], 3, fx.stage === 'windup' ? [6, 5] : []);
      pixel(ctx, theme[1], center.x - 3, center.y - 3, 6, 6);
    }
  } else if (id === 'hau_tho_tran_mach' && onGround(origin)) {
    const angle = Math.atan2(fx.y - origin.y, fx.x - origin.x);
    for (const side of [-1, 1]) {
      const edge = angle + side * (fx.spread ?? .55) / 2;
      const x = origin.x + fx.radius * Math.cos(edge), y = origin.y + fx.radius * Math.sin(edge);
      pixel(ctx, theme[2], x - 7, y - 15, 14, 15);
      pixel(ctx, theme[1], x - 5, y - 17, 10, 4);
      pixel(ctx, theme[0], x - 2, y - 11, 4, 9);
    }
  } else if (id === 'giai_ach_phu' && fx.shape === 'lane' && onGround(origin)) {
    for (const fraction of [.23, .50, .77]) {
      const x = origin.x + (fx.x - origin.x) * fraction;
      const y = origin.y + (fx.y - origin.y) * fraction;
      pixel(ctx, '#b0dfbd', x - 3, y - 7, 7, 12);
      pixel(ctx, '#345c4a', x - 1, y - 4, 2, 6);
    }
  }
}

export function drawEndgameMartial(ctx, fx, age, lowMotion) {
  const id = fx.skillId?.split(':').at(-1);
  if (!Object.hasOwn(ENDGAME_SKILL_GLYPHS, id) || !onGround(fx)) return false;
  const theme = SCHOOL[fx.path] ?? ['#fff4d9', '#ead19a', '#645838'];
  const windup = fx.stage === 'windup';
  ctx.save();
  if (fx.stage === 'false') {
    line(ctx, [{ x: fx.x - 9, y: fx.y - 9 }, { x: fx.x - 3, y: fx.y - 15 }], theme[1], 3);
    line(ctx, [{ x: fx.x + 3, y: fx.y - 9 }, { x: fx.x + 9, y: fx.y - 15 }], theme[1], 3);
  } else if (fx.vertices?.length >= 3 && fx.vertices.every(onGround)) {
    if (fx.oldVertices?.length >= 3 && fx.oldVertices.every(onGround)) {
      line(ctx, [...fx.oldVertices, fx.oldVertices[0]], theme[2], 2, [4, 7]);
    }
    drawFence(ctx, fx.vertices, fx.holes, theme, windup);
  } else if (fx.shape === 'circle') {
    drawRadial(ctx, fx, theme, windup);
  } else if (fx.starts?.length) {
    for (const [index, start] of fx.starts.entries()) {
      if (!onGround(start)) continue;
      const at = fx.centers?.[index] ?? fx;
      drawMartialEffect(ctx, { ...fx, ...at, fromX: start.x, fromY: start.y, shape: 'lane' }, age, lowMotion);
    }
  } else {
    drawMartialEffect(ctx, fx, age, lowMotion);
  }
  if (fx.stage !== 'false') {
    drawVariantMarks(ctx, id, fx, theme);
    drawGlyph(ctx, id, fx, theme, age, lowMotion);
  }
  ctx.restore();
  return true;
}
