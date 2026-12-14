import { SCHOOL_FX } from './combat-pixelfx.mjs';

const PI = Math.PI;
const FULL = PI * 2;
const STAR_BURST_MS = 530;
const canReach = (value, low, high) => Math.max(low, Math.min(value, high));
const mix = (start, end, amount) => start + (end - start) * amount;
const pixel = value => Math.round(value / 2) * 2;

function block(ctx, x, y, width, height, color) {
  ctx.fillStyle = color;
  ctx.fillRect(pixel(x), pixel(y), width, height);
}

function path(ctx, positions, color, width, closed = false) {
  ctx.beginPath();
  positions.forEach(([x, y], index) => {
    if (index) ctx.lineTo(pixel(x), pixel(y));
    else ctx.moveTo(pixel(x), pixel(y));
  });
  if (closed) ctx.closePath();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'bevel';
  ctx.lineCap = 'square';
  ctx.stroke();
}

function diamond(ctx, x, y, length, color) {
  ctx.beginPath();
  ctx.moveTo(pixel(x), pixel(y - length));
  ctx.lineTo(pixel(x + length), pixel(y));
  ctx.lineTo(pixel(x), pixel(y + length));
  ctx.lineTo(pixel(x - length), pixel(y));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function polygon(count, radius, angle = 0, flatten = 1) {
  return Array.from({ length: count }, (_, index) => {
    const offset = angle + FULL * index / count;
    return [Math.cos(offset) * radius, Math.sin(offset) * radius * flatten];
  });
}

function ring(ctx, radius, color, lineWidth, stretch = .58, count = 24) {
  path(ctx, polygon(count, radius, 0, stretch), color, lineWidth, true);
}

function chips(ctx, elapsed, radius, color, seed, amount) {
  const expansion = 1 - (1 - elapsed) ** 2;
  for (let index = 0; index < amount; index++) {
    const angle = seed * .37 + index * 2.39996;
    const offset = radius * expansion * (.28 + (index % 5) * .14);
    const x = Math.cos(angle) * offset;
    const y = Math.sin(angle) * offset * .58 - (index % 3) * 9 * elapsed;
    const size = index % 3 === 0 ? 4 : 2;
    block(ctx, x, y, size, size, index % 4 === 0 ? '#fff9d2' : color);
  }
}

function bladeArc(ctx, radius, start, angle, color) {
  const points = Array.from({ length: 14 }, (_, i) => {
    const t = start + angle * i / 13;
    return [Math.cos(t) * radius, Math.sin(t) * radius * .64];
  });
  path(ctx, points, '#12382c', 13);
  path(ctx, points, color, 8);
  path(ctx, points.slice(2, -1), '#e6ffe1', 3);
  path(ctx, points.slice(6, 10), '#fffceb', 2);
}

function sword(ctx, alpha, size, color) {
  const swing = alpha * PI * 1.26;
  bladeArc(ctx, size * (.67 + alpha * .27), -.98 + swing, 1.4, color);
}

function lightning(ctx, x0, y0, x1, y1, color, pulse, tick) {
  const angle = Math.atan2(y1 - y0, x1 - x0);
  const bends = pulse ? 8 : 6;
  const nodes = [[x0, y0]];
  for (let i = 1; i < bends; i++) {
    const t = i / bends;
    const jitter = Math.sin((i + tick % 4) * 4.17) * (pulse ? 16 : 9);
    nodes.push([mix(x0, x1, t) + Math.sin(angle) * jitter, mix(y0, y1, t) - Math.cos(angle) * jitter]);
  }
  nodes.push([x1, y1]);
  path(ctx, nodes, '#254f8d', pulse ? 13 : 8);
  path(ctx, nodes, color, pulse ? 7 : 4);
  path(ctx, nodes, '#e3ffff', pulse ? 3 : 2);
  if (pulse) {
    for (const index of [2, 5, 7]) {
      const [x, y] = nodes[index];
      path(ctx, [[x, y], [x + 9, y - 12], [x + 23, y - 16]], color, 2);
    }
  }
}

function thunder(ctx, progress, size, color, pulse, tick) {
  ring(ctx, size * (.33 + progress * .6), color, 3);
  const bars = pulse ? 3 : 1;
  for (let index = 0; index < bars; index++) {
    const position = bars === 1 ? 0 : (index - 1) * size * .59;
    const reach = pulse ? 108 - 12 * index : 68;
    lightning(ctx, position + 14, -reach, position, 6 + index * 9, color, index === 1, tick + index);
    diamond(ctx, position, 9 + index * 9, pulse ? 8 : 5, '#f4ffff');
  }
}

function fist(ctx, progress, size, color, pulse) {
  const radius = size * (.29 + progress * .77);
  ring(ctx, radius, '#513832', pulse ? 11 : 7, .56, 12);
  ring(ctx, radius, color, pulse ? 5 : 3, .56, 12);
  if (!pulse) return;
  for (let index = 0; index < 8; index++) {
    const angle = index * PI / 4 + .18;
    const start = radius * .47;
    const end = radius + index % 2 * 10;
    const x = Math.cos(angle);
    const y = Math.sin(angle) * .54;
    path(ctx, [[x * start, y * start], [x * radius * .72 + 6, y * radius * .72 - 7],
      [x * end, y * end]], '#ffc789', 3);
    block(ctx, x * end - 3, y * end - 15 - progress * 11, 6 + index % 3 * 2, 6, color);
  }
}

function paper(ctx, x, y, angle, color, large = false) {
  ctx.save();
  ctx.translate(pixel(x), pixel(y));
  ctx.rotate(angle);
  const width = large ? 20 : 12;
  const height = large ? 38 : 24;
  block(ctx, -width / 2 - 2, -height / 2 - 2, width + 4, height + 4, '#78383a');
  block(ctx, -width / 2, -height / 2, width, height, '#fff1ac');
  block(ctx, width / 2 - 4, -height / 2 + 2, 4, height - 5, '#d2915e');
  path(ctx, [[-width / 4,-height / 4],[width / 4,-height / 4],[0,0],[width / 4,0],
    [-width / 4,height / 4],[width / 4,height / 4]], color, 2);
  ctx.restore();
}

function outlined(ctx, points, color, shadow, width = 3, closed = false) {
  path(ctx, points, shadow, width + 4, closed);
  path(ctx, points, color, width, closed);
}

function silhouette(ctx, points, color) {
  ctx.beginPath();
  points.forEach(([x, y], index) => {
    if (index) ctx.lineTo(pixel(x), pixel(y));
    else ctx.moveTo(pixel(x), pixel(y));
  });
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function flyingSword(ctx, x, y, angle, color, size = 1) {
  ctx.save();
  ctx.translate(pixel(x), pixel(y));
  ctx.rotate(angle);
  ctx.scale(size, size);
  silhouette(ctx, [[-28,-5],[-18,-5],[-18,-10],[-11,-9],[-10,-5],[16,-6],[27,0],[16,6],
    [-10,5],[-11,9],[-18,10],[-18,5],[-28,5]], '#153e37');
  silhouette(ctx, [[-10,-2],[15,-3],[23,0],[15,3],[-10,3]], color);
  block(ctx, -17, -7, 4, 14, '#e9bf76');
  block(ctx, -24, -1, 8, 3, '#eddaac');
  block(ctx, -7, -1, 20, 2, '#ecfff1');
  ctx.restore();
}

function sparkStar(ctx, x, y, size, color) {
  diamond(ctx, x, y, size, '#263951');
  diamond(ctx, x, y, size * .66, color);
  block(ctx, x - 1, y - Math.ceil(size * .85), 2, Math.ceil(size * 1.7), '#efffff');
  block(ctx, x - Math.ceil(size * .65), y - 1, Math.ceil(size * 1.3), 2, '#efffff');
}

function gauntlet(ctx, x, y, angle, color) {
  ctx.save();
  ctx.translate(pixel(x), pixel(y));
  ctx.rotate(angle);
  silhouette(ctx, [[-31,-12],[-13,-12],[-7,-20],[20,-20],[28,-12],[28,13],[19,21],
    [-8,18],[-13,11],[-31,11]], '#4e2c2b');
  silhouette(ctx, [[-25,-7],[-10,-7],[-4,-16],[17,-16],[23,-9],[23,8],[16,15],[-3,13],
    [-9,7],[-25,7]], color);
  for (let i = -1; i <= 1; i++) block(ctx, 6, i * 9 - 3, 10, 4, '#fff1c2');
  block(ctx, -21, -9, 4, 18, '#8b5346');
  ctx.restore();
}

function flag(ctx, x, y, color, rise = 1) {
  const tip = y - 36 * rise;
  outlined(ctx, [[x, y], [x, tip]], '#e6c084', '#47354f', 3);
  silhouette(ctx, [[x,tip],[x+23,tip+4],[x+16,tip+14],[x,tip+14]], '#432750');
  silhouette(ctx, [[x+2,tip+3],[x+19,tip+6],[x+14,tip+11],[x+2,tip+12]], color);
  diamond(ctx, x, y, 4, '#f6e5ff');
}

function marten(ctx, x, y, angle, color, size = 1) {
  ctx.save();
  ctx.translate(pixel(x), pixel(y));
  ctx.rotate(angle);
  ctx.scale(size, size);
  silhouette(ctx, [[-42,12],[-36,2],[-26,-3],[-21,-11],[1,-13],[9,-16],[13,-24],
    [19,-17],[24,-20],[28,-13],[42,-6],[33,2],[21,4],[19,13],[9,13],[5,6],[-10,7],
    [-18,16],[-28,15],[-22,5],[-30,4]], '#344830');
  silhouette(ctx, [[-35,9],[-28,0],[-20,-2],[-15,-8],[4,-9],[16,-15],[25,-12],[36,-6],
    [26,0],[17,0],[13,10],[10,6],[8,3],[-12,5],[-22,13],[-24,11],[-19,3],[-28,3]], color);
  path(ctx, [[-31,4],[-18,-3],[-8,-6],[8,-7],[23,-11],[33,-6]], '#f6ffd2', 2);
  block(ctx, 25, -8, 3, 2, '#302c3d');
  ctx.restore();
}

function linkTrail(ctx, ax, ay, bx, by, color, shadow) {
  outlined(ctx, [[ax, ay], [mix(ax, bx, .7), mix(ay, by, .7) - 4], [bx, by]], color, shadow, 2);
}

function drawSchoolSprite(drawSprite, { clip, scale, offsetY = 0, directed }, progress, x, y,
    size = 1, angle = 0, opacity = .9) {
  if (drawSprite && progress >= 0 && progress < 1) {
    drawSprite(clip, progress, x, y + offsetY, size * scale, directed ? angle : 0, opacity);
  }
}

function strikeClass(ctx, school, color, point, drawSprite) {
  const { x, y, tailX, tailY, aim, travel, impact, age } = point;
  if (travel < 1) {
    if (school === 'kiem_tu') {
      linkTrail(ctx, tailX, tailY, x, y, color, '#1d493b');
      flyingSword(ctx, x, y, aim, color, .82);
    } else if (school === 'phap_tu') {
      linkTrail(ctx, tailX, tailY, x, y, '#8ecaff', '#254b83');
      if (drawSprite) drawSprite('frostLance', travel, x, y, .62, aim, .88);
      else sparkStar(ctx, x, y, 13, color);
    } else if (school === 'the_tu') {
      linkTrail(ctx, tailX, tailY, x, y, color, '#4e2c2b');
      gauntlet(ctx, x, y, aim, color);
    } else if (school === 'phu_tu') {
      linkTrail(ctx, tailX, tailY, x, y, '#f9a46e', '#6f2941');
      block(ctx, mix(tailX, x, .35), mix(tailY, y, .35) - 6, 5, 4, '#e8704c');
      block(ctx, mix(tailX, x, .55), mix(tailY, y, .55) + 4, 4, 3, '#ffca80');
      paper(ctx, x, y, aim + PI / 2, '#a8373c');
    } else if (school === 'tran_tu') {
      linkTrail(ctx, tailX, tailY, x, y, color, '#513461');
      flag(ctx, x, y + 8, color, .57);
    } else if (school === 'ngu_thu') {
      marten(ctx, x, y, aim, color, .7);
    }
  } else if (impact < .7) {
    ctx.save();
    ctx.translate(x, y + 10);
    ctx.globalAlpha *= 1 - impact * .7;
    drawSchoolSprite(drawSprite, SCHOOL_FX[school].strike, impact / .7, x, y, 1, aim);
    if (school === 'kiem_tu') {
      if (!drawSprite) {
        ctx.rotate(aim);
        bladeArc(ctx, 32 + 28 * impact, -1 + impact, 1.28, color);
      }
    } else if (school === 'phap_tu') {
      sparkStar(ctx, 3, -9, 20 + impact * 17, color);
      path(ctx, [[-28,4],[-14,4],[-8,-3]], '#e7feff', 2);
    } else if (school === 'the_tu') {
      fist(ctx, impact, 44, color, false);
      block(ctx, -4, -25 - impact * 12, 8, 8, '#ffdfad');
    } else if (school === 'phu_tu') {
      diamond(ctx, 0, -5, 22 + impact * 12, '#a44c50');
      paper(ctx, 1, -7, -.17, '#bb554b');
    } else if (school === 'tran_tu') {
      ring(ctx, 32 + impact * 20, '#c1abff', 3, .72, 12);
      flag(ctx, 0, 0, color, Math.min(1, .35 + impact * 4));
    } else if (school === 'ngu_thu') {
      ctx.rotate(aim);
      for (const offset of [-11, 0, 11]) {
        outlined(ctx, [[-17, offset+8], [-3, offset], [23, offset-4]], color, '#3e4e30', 2);
      }
    }
    if (!drawSprite) chips(ctx, impact, 46, color, age > 180 ? 2 : 1, 4);
    ctx.restore();
  }
}

function swordConstellation(ctx, angle, radius, wind, color, lowMotion) {
  const count = lowMotion ? 4 : 8;
  for (let i = 0; i < count; i++) {
    const offset = angle + i * FULL / count;
    const delay = lowMotion ? 0 : (i % 2) * .19;
    const flight = canReach((wind - delay) / (1 - delay), 0, 1);
    const reach = radius * mix(1.06, .12, flight ** 2);
    const turn = offset - .53 * (1 - flight);
    const x = Math.cos(turn) * reach;
    const y = Math.sin(turn) * reach * .76 - mix(36, 14, flight);
    const aim = Math.atan2(-16 - y, -x);
    if (!lowMotion && flight > .14) {
      const tail = turn - .32;
      path(ctx, [[Math.cos(tail) * (reach + 28), Math.sin(tail) * (reach + 28) * .76 - 34],
        [x - Math.cos(aim) * 19, y - Math.sin(aim) * 19 - 5], [x, y]], color, 2);
    }
    flyingSword(ctx, x, y, aim, lowMotion ? .76 : i % 2 ? .66 : .9);
  }
}

function swordPulse(ctx, fx, color, age, life, lowMotion, contact, radius) {
  const wind = canReach(age / contact, 0, 1);
  const elapsed = Math.max(0, age - contact);
  const impact = canReach(elapsed / (life - contact), 0, 1);
  const ringSize = radius * (wind === 1 ? mix(.84, .98, Math.min(1, 3 * impact)) : mix(.62, .84, wind));
  const aim = Math.atan2(fx.y - fx.fromY, fx.x - fx.fromX);
  const light = '#efffe7';
  const ink = '#17483b';
  ctx.save();
  ctx.translate(pixel(fx.x), pixel(fx.y));
  ctx.globalAlpha *= wind === 1 ? (1 - impact) ** 1.6 : .42 + .44 * wind;

  // Keep the ground marks hollow so enemies and boss warnings remain visible.
  outlined(ctx, polygon(12, ringSize, 0, .82), color, ink, 2, true);
  const points = polygon(4, ringSize * .7, PI / 4, .86);
  path(ctx, points, '#b9e8b5', 2, true);
  for (const [x, y] of points) diamond(ctx, x, y, 3, '#dfbd78');

  if (wind < 1) {
    swordConstellation(ctx, aim, radius, wind, color, lowMotion);
  } else {
    const flash = 1 - canReach(elapsed / 190, 0, 1);
    if (flash > 0) {
      ctx.save();
      ctx.globalAlpha *= flash;
      if (!lowMotion) {
        const spread = mix(.45, .75, flash);
        for (const [x, y] of polygon(8, radius * spread, aim, .82)) {
          path(ctx, [[x * .22, y * .22 - 14], [x * .72, y * .72 - 20], [x, y - 16]], light, 2);
        }
      }
      const height = lowMotion ? 67 : 86;
      flyingSword(ctx, 0, -height + 49 * (1 - flash), PI / 2, light, lowMotion ? 1.55 : 2.2);
      sparkStar(ctx, 0, -8, (lowMotion ? 12 : 19) * flash + 5, color);
      ctx.restore();
    }
    if (!lowMotion) chips(ctx, impact, radius, '#b0f4cd', fx.id || 1, 10);
  }
  ctx.restore();
}

function pulseClass(ctx, fx, school, color, age, life, lowMotion, drawSprite) {
  const contact = 210;
  const radius = canReach(Number(fx.radius) || 88, 45, 150);
  const spriteAge = (age - contact) / STAR_BURST_MS;
  drawSchoolSprite(drawSprite, SCHOOL_FX[school].pulse, spriteAge, fx.x, fx.y, radius / 95, 0,
    Math.min(.83, (1 - spriteAge) * 2.8));
  if (school === 'kiem_tu') {
    swordPulse(ctx, fx, color, age, life, lowMotion, contact, radius);
    return;
  }
  const wind = canReach(age / contact, 0, 1);
  const impact = canReach((age - contact) / (life - contact), 0, 1);
  const settled = wind === 1;
  const x = fx.x, y = fx.y;

  ctx.save();
  ctx.translate(pixel(x), pixel(y));
  ctx.globalAlpha *= settled ? (1 - impact) * .8 : .38 + wind * .45;
  const motif = radius * (settled ? .78 + impact * .18 : .65 + wind * .2);
  if (school === 'phap_tu') {
    const stars = polygon(lowMotion ? 3 : 5, motif * .69, 0, .85);
    ring(ctx, motif, '#68b7f7', 3, .89, 18);
    for (const [px, py] of stars) sparkStar(ctx, px, py - 6, settled ? 8 : 6 + wind * 5, color);
    if (settled) {
      thunder(ctx, impact, motif, color, !lowMotion && !drawSprite, 1);
    } else sparkStar(ctx, 0, -44, 10 + wind * 12, color);
  } else if (school === 'the_tu') {
    if (settled) {
      fist(ctx, impact, motif, color, true);
      outlined(ctx, polygon(8, motif * .96, PI / 8, .82), '#ffd491', '#663c34', 3, true);
    } else {
      gauntlet(ctx, 0, -60 + wind * 19, PI / 2, color);
      ring(ctx, motif * .74, color, 3, .8, 8);
    }
  } else if (school === 'phu_tu') {
    const points = polygon(4, motif, 0, .78);
    outlined(ctx, points, color, '#733849', 4, true);
    for (let i = 0; i < points.length; i++) {
      const [px, py] = points[i];
      paper(ctx, px, py - (settled ? 7 : 13), i % 2 ? .28 : -.28, '#ae363a', settled);
    }
    if (settled) {
      outlined(ctx, [[-23,-14],[-23,15],[24,15],[24,-14]], '#fff1ae', '#9d4853', 4);
      diamond(ctx, 0, -14, 8, '#ffd495');
    }
  } else if (school === 'tran_tu') {
    const nodes = polygon(3, motif, -PI / 2, .9);
    outlined(ctx, nodes, color, '#46305e', 5, true);
    for (const [px, py] of nodes) flag(ctx, px, py, color, settled ? 1 : .4 + wind * .58);
    if (settled) {
      outlined(ctx, polygon(3, motif * .65, PI / 2, .9), '#eedcff', '#674a8b', 2, true);
      sparkStar(ctx, 0, -8, 10, '#eedcff');
    }
  } else if (school === 'ngu_thu') {
    ring(ctx, motif, color, 3, .86, 14);
    const destinations = [[0, 0]];
    for (const target of fx.targets?.slice(0, 3) ?? []) {
      if (!target || !Number.isFinite(target.x) || !Number.isFinite(target.y)) continue;
      if (Math.hypot(target.x - x, target.y - y) > 10) destinations.push([target.x - x, target.y - y]);
      if (destinations.length === 3) break;
    }
    for (let i = 0; i < destinations.length; i++) {
      const [px, py] = destinations[i];
      const angle = Math.atan2(py - (fx.fromY - y), px - (fx.fromX - x));
      marten(ctx, px - Math.cos(angle) * (1 - wind) * 82, py - 17 - Math.sin(angle) * (1 - wind) * 82,
        angle, color, i ? .78 : 1);
      if (settled) sparkStar(ctx, px, py - 15, 14 * (1 - impact) + 4, '#f2fac9');
    }
  }
  if (settled && !lowMotion && !drawSprite) chips(ctx, impact, motif * 1.12, color, fx.id || 1, 9);
  ctx.restore();
}

function wardClass(ctx, fx, school, color, age, life, lowMotion) {
  const progress = canReach(age / life, 0, 1);
  const opening = Math.min(1, age / 210);
  const height = 29 + opening * 13;
  const radius = 31 + opening * 19;
  ctx.save();
  ctx.translate(pixel(fx.x), pixel(fx.y));
  ctx.globalAlpha *= .3 + opening * .63;
  if (school === 'kiem_tu') {
    ring(ctx, radius, color, 3, .63, 16);
    const count = lowMotion ? 3 : 4;
    const offset = lowMotion ? 0 : progress * .7;
    for (const [x, y] of polygon(count, radius * .91, offset, .57)) {
      flyingSword(ctx, x, y - height, -PI / 2, color, .69);
    }
  } else if (school === 'phap_tu') {
    for (const side of [-1, 1]) {
      const points = polygon(6, radius * (side > 0 ? .66 : .89), PI / 6, .65)
        .map(([x, y]) => [x, y - height * (side > 0 ? 1.25 : .52)]);
      outlined(ctx, points, color, '#31558a', 2, true);
      sparkStar(ctx, side * radius * .56, -height - opening * 11, 8, '#ddffff');
    }
  } else if (school === 'the_tu') {
    outlined(ctx, [[-radius, 10], [-radius + 4, -height], [-21, -height - 18], [21, -height - 18],
      [radius - 4, -height], [radius, 10]], color, '#634134', 5);
    for (const side of [-1, 1]) {
      gauntlet(ctx, side * radius * .79, -height * .51, side === 1 ? -PI / 2 : PI / 2, '#ffca7d');
    }
  } else if (school === 'phu_tu') {
    const paperColor = '#af6750';
    for (const side of [-1, 1]) {
      const x = radius * .7 * side;
      paper(ctx, x, -height + 18, side * .14, paperColor);
      outlined(ctx, [[x, -height], [x * .75, -height - 15], [0, -height - 19]], '#ffe5a1', '#823f4b', 2);
    }
    paper(ctx, 0, -height - 21, 0, paperColor, true);
  } else if (school === 'tran_tu') {
    const nodes = polygon(4, radius * .95, PI / 4, .62);
    outlined(ctx, nodes, color, '#534164', 4, true);
    for (const [x, y] of nodes) flag(ctx, x, y, color, .62 + opening * .31);
    path(ctx, [nodes[0], nodes[2]], '#fff0ff', 2);
    path(ctx, [nodes[1], nodes[3]], '#fff0ff', 2);
  } else if (school === 'ngu_thu') {
    ring(ctx, radius, '#d5ee9b', 3, .62, 16);
    outlined(ctx, [[-radius, 10],[-radius,-18],[-radius*.64,-height],[radius*.64,-height],[radius,-18],
      [radius,10]], color, '#394d33', 3);
    marten(ctx, 0, -height - 9, 0, color, .72);
    for (const x of [-18, -6, 6, 18]) diamond(ctx, x, -height - 28 + Math.abs(x) * .3, 3, '#fffbc9');
  }
  if (!lowMotion) chips(ctx, progress, radius * 1.2, color, fx.id || 1, 5);
  ctx.restore();
}

export function isClassSchool(school) {
  return Object.hasOwn(SCHOOL_FX, school);
}

export function drawPixelSkill(ctx, fx, age, life, school, color, lowMotion, drawSprite) {
  const isClass = isClassSchool(school);
  if (isClass && fx.kind === 'heal') {
    const progress = age / life;
    const opacity = Math.min(.84, .35 + progress * 3, (1 - progress) * 3.4);
    drawSchoolSprite(drawSprite, SCHOOL_FX[school].heal, progress, fx.x, fx.y, 1, fx.facing < 0 ? PI : 0, opacity);
    wardClass(ctx, fx, school, color, age, life, lowMotion);
    return;
  }
  if (!Number.isFinite(fx.fromX) || !Number.isFinite(fx.fromY)) return;
  if (isClass && fx.kind === 'pulse') {
    pulseClass(ctx, fx, school, color, age, life, lowMotion, drawSprite);
    return;
  }
  const pulse = fx.kind === 'pulse';
  const progress = canReach(age / life, 0, 1);
  const contact = isClass ? 60 : pulse ? 195 : 115;
  const travel = Math.min(1, age / contact);
  const originX = fx.fromX, originY = fx.fromY - 35;
  const targetX = fx.x, targetY = fx.y - 17;
  const aim = Math.atan2(targetY - originY, targetX - originX);
  const x = mix(originX, targetX, travel);
  const y = mix(originY, targetY, travel);
  const strength = pulse ? 109 : 62;
  const tail = Math.max(0, travel - .28);
  const tailX = mix(originX, targetX, tail), tailY = mix(originY, targetY, tail);
  if (isClass) {
    strikeClass(ctx, school, color, { x, y, aim, travel, tailX, tailY, age,
      impact: canReach((age - contact) / (life - contact), 0, 1) }, drawSprite);
    return;
  }

  if (travel < 1) {
    if (pulse && drawSprite) drawSprite('orb', travel, x, y, .62);
    else diamond(ctx, x, y, pulse ? 8 : 4, color);
    if (pulse) diamond(ctx, tailX, tailY, 5, '#fff4bc');
  }

  if (age < 55) return;
  const bloom = canReach((progress - .07) / .93, 0, 1);
  if (pulse) {
    const radius = Number(fx.radius) || 84;
    ctx.save();
    ctx.translate(pixel(fx.x), pixel(fx.y));
    ctx.globalAlpha *= travel < 1 ? .32 + travel * .3 : .74 * (1 - bloom);
    ring(ctx, radius, color, 2, 1, 24);
    ctx.restore();
    if (age < contact) return;
    if (drawSprite) {
      drawSprite('pulse', (age - contact) / STAR_BURST_MS, fx.x, fx.y, radius / 84);
      return;
    }
  } else if (drawSprite) {
    drawSprite('slash', (age - 55) / 350, targetX, targetY + 4, .9, aim);
    return;
  }

  ctx.save();
  ctx.translate(pixel(targetX), pixel(targetY + 8));
  ctx.globalAlpha *= Math.min(1, (age - 55) / 90);
  if (pulse) {
    diamond(ctx, 0, -2, 10 * (1 - bloom) + 4, '#fff3be');
  } else {
    ctx.rotate(aim * .48);
    sword(ctx, bloom, 46, color);
  }
  chips(ctx, bloom, strength, color, fx.id || 1, lowMotion ? 3 : pulse ? 8 : 5);
  ctx.restore();
}
