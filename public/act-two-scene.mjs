const THEME = {
  kiem_tu: ['#afe9da', '#346c68'],
  phap_tu: ['#c8c0ff', '#584ea6'],
  the_tu: ['#ffce98', '#956333'],
  phu_tu: ['#ffd2a3', '#a95c48'],
  tran_tu: ['#acf8a7', '#3c865a'],
  ngu_thu: ['#edf39d', '#7a8f42'],
};
const position = point => Number.isFinite(point?.x) && Number.isFinite(point.y);

function pixel(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function strokes(ctx, color, width, points, dash = []) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (const { x, y } of points.slice(1)) ctx.lineTo(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.stroke();
  ctx.setLineDash([]);
}

function ring(ctx, center, radius, color, fill) {
  ctx.beginPath();
  ctx.arc(center.x, center.y, radius, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function lantern(ctx, { x, y }, lit, color = '#a6f4dd') {
  pixel(ctx, '#2d2b27', x - 5, y + 7, 10, 5);
  pixel(ctx, '#575340', x - 2, y - 6, 4, 17);
  pixel(ctx, lit ? color : '#696654', x - 5, y - 9, 10, 7);
  if (lit) pixel(ctx, '#ffffdb', x - 2, y - 9, 4, 6);
}

export function drawActTwoGround(ctx, mapId, story, { lowMotion, inView, time, label }) {
  if (!story || mapId !== 'tram-tinh-mon') return;
  ctx.save();
  for (const point of story.survey ?? []) {
    if (!position(point) || !inView(point, 44)) continue;
    if (point.read || point.active) {
      const color = point.read ? '#9af8da' : '#fff4ad';
      ring(ctx, point, 15, color, point.read ? '#516e4c45' : '#c6952a29');
      const tick = lowMotion ? 0 : Math.floor(time / 130) % 6;
      pixel(ctx, color, point.x - 1, point.y - 17 - tick, 3, 9 + tick);
    }
  }
  const bridge = story.bridge;
  const nodes = (bridge?.nodes ?? []).filter(position);
  for (const [index, node] of nodes.entries()) {
    if (!inView(node, 70)) continue;
    const next = nodes[index + 1];
    if (next?.lit && node.lit) {
      strokes(ctx, '#163c42', 10, [node, next]);
      strokes(ctx, '#a1f5d3', 2, [node, next], [7, 6]);
    }
    lantern(ctx, node, node.lit);
  }
  const ledger = story.ledger;
  if (ledger?.visible && position(ledger) && inView(ledger, 56)) {
    pixel(ctx, '#302123', ledger.x - 16, ledger.y - 14, 32, 24);
    pixel(ctx, '#e6c487', ledger.x - 14, ledger.y - 13, 13, 19);
    pixel(ctx, '#f1d49a', ledger.x + 1, ledger.y - 13, 13, 19);
    for (const line of [-9, -5, -1]) {
      pixel(ctx, '#805537', ledger.x - 10, ledger.y + line, 6, 1);
      pixel(ctx, '#98624a', ledger.x + 5, ledger.y + line, 6, 1);
    }
    label(ledger.read ? 'Dấu xả về bến sơ tán' : 'Sổ xả Thủy Lục', ledger.x, ledger.y - 27, '#f5dcaa', 13, 5);
  }
  const evac = story.evacuation;
  for (const node of evac?.nodes ?? []) {
    if (!position(node) || !inView(node, 55)) continue;
    const beacon = evac.route === 'sendBeacon';
    const color = beacon ? '#ffd68c' : '#a8ffc8';
    lantern(ctx, node, node.lit, color);
    if (node.lit) ring(ctx, node, 21, color, '#b8f5b32b');
  }
  for (const node of story.practice?.nodes ?? []) {
    if (!position(node) || !inView(node, 35)) continue;
    lantern(ctx, node, node.lit, '#d6c2ff');
    if (node.lit) ring(ctx, node, 13, '#d6c2ff', '#a18cdb29');
  }
  ctx.restore();
}

function lane(ctx, start, end, radius, main, accent, windup) {
  const length = Math.hypot(end.x - start.x, end.y - start.y);
  if (length === 0) return;
  const x = (start.y - end.y) * radius / length, y = (end.x - start.x) * radius / length;
  const vertices = [
    { x: start.x + x, y: start.y + y }, { x: end.x + x, y: end.y + y },
    { x: end.x - x, y: end.y - y }, { x: start.x - x, y: start.y - y },
  ];
  ctx.beginPath();
  ctx.moveTo(vertices[0].x, vertices[0].y);
  for (const point of vertices.slice(1)) ctx.lineTo(point.x, point.y);
  ctx.closePath();
  ctx.fillStyle = accent + (windup ? '46' : '79');
  ctx.fill();
  strokes(ctx, main, 2, [...vertices, vertices[0]], windup ? [7, 6] : []);
  if (!windup) strokes(ctx, main, 3, [start, end], [14, 5]);
}

export function drawMartialEffect(ctx, fx, age, lowMotion) {
  if (!position(fx)) return;
  const origin = { x: fx.fromX, y: fx.fromY };
  const radius = Math.max(0, fx.radius ?? 18);
  const hasOrigin = position(origin);
  const [main, accent] = THEME[fx.path] ?? ['#f4e3bc', '#887d5b'];
  const windup = fx.stage === 'windup';
  const life = fx.duration ?? (windup ? 600 : 520);
  ctx.save();
  ctx.globalAlpha *= windup || fx.stage === 'zone' ? 0.85 : Math.max(.10, 1 - age / Math.max(220, life));
  switch (fx.shape) {
    case 'lanes':
    case 'lane':
    case 'fence':
      if (hasOrigin) {
        lane(ctx, origin, fx, radius, main, accent, windup);
        if (fx.shape === 'fence') {
          lantern(ctx, origin, true, main);
          lantern(ctx, fx, true, main);
        }
      }
      break;
    case 'cone': {
      if (!hasOrigin) break;
      const angle = Math.atan2(fx.y - origin.y, fx.x - origin.x);
      const half = (fx.spread ?? .55) / 2;
      ctx.beginPath();
      ctx.moveTo(origin.x, origin.y);
      ctx.arc(origin.x, origin.y, radius, angle - half, angle + half);
      ctx.closePath();
      ctx.fillStyle = accent + '66';
      ctx.fill();
      ctx.strokeStyle = main;
      ctx.lineWidth = 2;
      ctx.stroke();
      break;
    }
    case 'square':
      ctx.fillStyle = accent + '44';
      ctx.fillRect(fx.x - radius, fx.y - radius, radius * 2, radius * 2);
      ctx.strokeStyle = main;
      ctx.lineWidth = 2;
      ctx.strokeRect(fx.x - radius, fx.y - radius, radius * 2, radius * 2);
      for (const x of [-radius, radius]) {
        for (const y of [-radius, radius]) lantern(ctx, { x: fx.x + x, y: fx.y + y }, true, main);
      }
      break;
    case 'guard': {
      const point = hasOrigin ? origin : fx;
      const angle = hasOrigin ? Math.atan2(fx.y - origin.y, fx.x - origin.x) : 0;
      ctx.beginPath();
      ctx.arc(point.x, point.y, radius, angle - .82, angle + .82);
      ctx.strokeStyle = main;
      ctx.lineWidth = windup ? 3 : 5;
      ctx.stroke();
      break;
    }
    case 'mark':
      pixel(ctx, accent, fx.x - 7, fx.y - 23, 14, 21);
      pixel(ctx, main, fx.x - 5, fx.y - 25, 10, 19);
      pixel(ctx, accent, fx.x - 2, fx.y - 22, 4, 12);
      pixel(ctx, '#fff5df', fx.x - 3, fx.y - 16, 7, 2);
      break;
    case 'companion': {
      const points = [origin, { x: fx.toX, y: fx.toY }, fx].filter(position);
      if (points.length > 1) strokes(ctx, main, 3, points, [7, 10]);
      const rise = lowMotion ? 5 : Math.min(12, age / 45);
      pixel(ctx, accent, fx.x - 11, fx.y - 7 - rise, 22, 5);
      pixel(ctx, main, fx.x - 3, fx.y - 12 - rise, 8, 9);
      pixel(ctx, '#fff3b0', fx.x + 6, fx.y - 10 - rise, 5, 2);
      break;
    }
    default:
      for (const center of fx.centers ?? [fx]) {
        if (!position(center)) continue;
        ring(ctx, center, radius, main, accent + (windup ? '49' : '74'));
        if (!windup) {
          pixel(ctx, main, center.x - 2, center.y - 30, 4, 30);
          pixel(ctx, '#fff4e4', center.x - 7, center.y - 3, 14, 4);
        }
      }
      break;
  }
  ctx.restore();
}
