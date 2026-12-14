const COVE = 'coc-lam-vu';

function pixel(ctx, color, x, y, width, height) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), width, height);
}

function ring(ctx, x, y, radius, { fill, stroke, width = 2, dash = [] }) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawEcho(ctx, echo, time, lowMotion, label) {
  const { x, y, toX, toY, stage } = echo;
  if (stage === 'reported') return;
  for (let i = 0; i < 3; i++) {
    const radius = 12 + i * 10 + (lowMotion ? 0 : (time % 840) / 140);
    ring(ctx, x, y + 6, radius, { stroke: i === 0 ? '#d9fff1' : '#8ae5d297', width: i === 0 ? 2 : 1 });
  }
  if (stage === 'measured' && Number.isFinite(toX) && Number.isFinite(toY)) {
    const angle = Math.atan2(toY - y, toX - x);
    for (let i = 1; i <= 5; i++) {
      const dotX = x + Math.cos(angle) * (17 + 10 * i);
      const dotY = y + Math.sin(angle) * (17 + 10 * i);
      const color = lowMotion || Math.floor(time / 150) % 5 === i - 1 ? '#efffce' : '#73dbc8';
      pixel(ctx, color, dotX - 2, dotY - 2, 4, 4);
    }
    label('Tiếng vọng về bờ lau', x, y - 29, '#d5fff2', 13, 4);
  } else {
    label('Ba tiếng gõ', x, y - 24, '#d5fff2', 12, 3);
  }
}

function drawHerbBed(ctx, bed, restored, time, lowMotion, label) {
  const { x, y } = bed;
  pixel(ctx, restored ? '#46573b' : '#564530', x - 20, y - 6, 42, 16);
  pixel(ctx, restored ? '#547844' : '#766044', x - 23, y + 2, 46, 5);
  for (let i = 0; i < 5; i++) {
    const offset = 8 * i - 17;
    const height = 6 + (i * 2) % 5;
    pixel(ctx, restored ? '#307b4d' : '#785f40', x + offset, y - height, 3, height + 6);
    pixel(ctx, restored ? '#a7da58' : '#ae8b58', x + offset - 3, y - height + 1, 6, 3);
    if (restored) pixel(ctx, '#d0f68b', x + offset + 1, y - height - 2, 4, 3);
  }
  if (restored) {
    pixel(ctx, '#2e6b77', x - 24, y + 12, 50, 6);
    const flow = lowMotion ? 11 : Math.floor(time / 70) % 34;
    pixel(ctx, '#a8f6db', x - 21 + flow, y + 13, 8, 2);
  }
  label(restored ? 'Nước đã tới luống' : 'Luống úa', x, y + 31, restored ? '#dcffc1' : '#f0d5aa', 12, 3);
}

function drawTablet(ctx, tablet, inView, label) {
  const { x, y } = tablet;
  for (let i = 0; i < 12; i++) {
    const lamp = { x: x + 37 + (i % 6) * 14, y: y - 34 - Math.floor(i / 6) * 14 };
    if (!inView(lamp, 8)) continue;
    pixel(ctx, '#745430', lamp.x - 3, lamp.y + 1, 6, 5);
    pixel(ctx, '#c98938', lamp.x - 2, lamp.y - 4, 4, 6);
    pixel(ctx, '#fff0a5', lamp.x - 1, lamp.y - 3, 2, 3);
  }
  pixel(ctx, '#433123', x - 13, y - 25, 26, 22);
  pixel(ctx, '#986744', x - 10, y - 23, 20, 18);
  pixel(ctx, '#e9b965', x - 8, y - 25, 16, 2);
  pixel(ctx, '#3b2d1f', x - 5, y - 20, 2, 11);
  pixel(ctx, '#3b2d1f', x - 5, y - 14, 11, 2);
  pixel(ctx, '#3b2d1f', x + 4, y - 18, 2, 9);
  label('12 nhà còn sáng đèn', x + 72, y - 62, '#ffeab0', 13, 5);
  label('Cư dân: 0', x, y - 37, '#fff0c3', 15, 6);
}

function drawWater(ctx, water, inView, label) {
  const { x, y, radius, safeX, safeY, phase, beat } = water;
  if (inView(water, radius)) {
    const rising = phase === 'warning';
    ring(ctx, x, y, radius, {
      fill: rising ? '#e59a4a2e' : '#aa512d62',
      stroke: rising ? '#ffda8d' : '#ffb17b',
      width: rising ? 2 : 3,
      dash: rising ? [7, 4] : [],
    });
    label('Gợn ngược ' + beat + '/2', x, y - radius - 8, '#ffe0ac', 13, 4);
  }
  const safe = { x: safeX, y: safeY };
  if (Number.isFinite(safeX) && Number.isFinite(safeY) && inView(safe, 20)) {
    ring(ctx, safeX, safeY, 16, { stroke: '#d5ffbb', fill: '#58995c35', dash: [3, 3] });
    label('Bờ khô', safeX, safeY + 23, '#e0ffc4', 12, 4);
  }
}

export function drawActOneGround(ctx, mapId, story, { time, lowMotion, inView, label }) {
  if (!story || mapId !== COVE) return;
  const { echo, herbs, tablet, water, pressure, escort } = story;
  const valid = point => Number.isFinite(point?.x) && Number.isFinite(point.y);
  ctx.save();
  if (valid(echo) && inView(echo, 78)) drawEcho(ctx, echo, time, lowMotion, label);
  for (const [index, bed] of (herbs?.beds ?? []).entries()) {
    if (valid(bed) && inView(bed, 45)) drawHerbBed(ctx, bed, index < herbs.restored, time, lowMotion, label);
  }
  if (tablet?.visible && valid(tablet) && inView(tablet, 118)) drawTablet(ctx, tablet, inView, label);
  if (valid(water) && Number.isFinite(water.radius) && water.radius > 0 &&
      (water.phase === 'warning' || water.phase === 'active')) {
    drawWater(ctx, water, inView, label);
  }
  if (escort?.returned && inView({ x: 762, y: 540 }, 22)) {
    pixel(ctx, '#6e482c', 749, 551, 23, 5);
    pixel(ctx, '#dcac69', 754, 552, 15, 2);
    pixel(ctx, '#b6c4b9', 766, 548, 5, 7);
  }
  if ((pressure?.open || pressure?.released) && valid(pressure) && inView(pressure, 42)) {
    ring(ctx, pressure.x, pressure.y, 25, { stroke: '#b8ffe3', fill: '#85e6be3e' });
    label(pressure.released ? 'Van đã giảm áp' : 'Mở van lúc vòng đồng vướng',
      pressure.x, pressure.y + 27, '#d7ffeb', 13, 4);
  }
  ctx.restore();
}
