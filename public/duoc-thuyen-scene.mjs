const COVE = 'coc-lam-vu';
const BOSS = 'duoc-thuyen-ap-luu-thu';
const WARD = 'duoc-thuyen-moc-anh';
const OUTLINE = '#1b2930';
const COPPER = '#9c6245';
const COPPER_LIGHT = '#edb375';
const WOOD = '#573e35';
const REED = '#62846a';
const FLOW = '#81edcb';
const REVERSE = '#b6adff';

const MARKER_ART = {
  'duoc-thuyen-lenh': 'ledger',
  'duoc-thuyen-ban-phan': 'ledger',
  'duoc-thuyen-ben-dong': 'dock',
  'duoc-thuyen-nha-benh': 'dock',
  'duoc-thuyen-kho': 'dock',
  'duoc-thuyen-dung-cu': 'supplies',
  'duoc-thuyen-cua': 'sluice',
  'duoc-thuyen-nga-re': 'sluice',
  'duoc-thuyen-bo-trai': 'sluice',
  'duoc-thuyen-bo-phai': 'sluice',
  'duoc-thuyen-chot-thuong': 'stake',
  'duoc-thuyen-chot-ha': 'stake',
  'duoc-thuyen-mau-bun': 'gauge',
  'duoc-thuyen-day-keo': 'stake',
  'duoc-thuyen-neo-ghe': 'boat',
  'duoc-thuyen-tram': 'apothecary',
  'duoc-thuyen-tap-thuong': 'stake',
  'duoc-thuyen-tap-ha': 'stake',
  'duoc-thuyen-tap-trung': 'stake',
};

function pixel(ctx, color, x, y, width, height) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), width, height);
}

function plate(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  ctx.fill();
}

function drawArmor(ctx, color, glint, x, y, width, foreground) {
  plate(ctx, OUTLINE, [[x - 3, y + 8], [x + 4, y - 3], [x + width - 7, y - 3],
    [x + width + 3, y + 6], [x + width, y + 20], [x + width - 10, y + 27], [x + 3, y + 23]]);
  plate(ctx, color, [[x, y + 8], [x + 5, y], [x + width - 8, y],
    [x + width, y + 7], [x + width - 3, y + 18], [x + width - 11, y + 24], [x + 5, y + 20]]);
  pixel(ctx, glint, x + 5, y, width - 13, 3);
  pixel(ctx, glint, x + 3, y + 5, 8, 2);
  pixel(ctx, glint, x + width - 8, y + 6, 6, 2);
  pixel(ctx, OUTLINE, x + 8, y + 19, width - 19, 2);
  if (foreground) {
    pixel(ctx, COPPER_LIGHT, x + 4, y + 8, 4, 4);
    pixel(ctx, COPPER_LIGHT, x + width - 12, y + 6, 4, 4);
  }
}

function drawClaw(ctx, x, y, open, light, foreground) {
  const edge = x + open;
  const metal = foreground ? '#4f6468' : '#374854';
  plate(ctx, OUTLINE, [[x - 21, y], [x - 7, y - 6], [edge + 3, y - 6],
    [edge + 12, y - 15], [edge + 32, y - 11], [edge + 37, y - 2],
    [edge + 20, y - 3], [edge + 13, y + 4], [edge + 25, y + 6], [edge + 35, y + 2],
    [edge + 34, y + 9], [edge + 18, y + 15], [edge + 3, y + 13], [x - 8, y + 8], [x - 21, y + 10]]);
  plate(ctx, metal, [[x - 18, y + 2], [x - 7, y - 3], [edge + 4, y - 2],
    [edge + 12, y - 11], [edge + 30, y - 8], [edge + 31, y - 5], [edge + 18, y - 6],
    [edge + 8, y + 4], [edge + 20, y + 10], [edge + 32, y + 6], [edge + 30, y + 8],
    [edge + 17, y + 12], [edge + 4, y + 10], [x - 8, y + 5], [x - 18, y + 7]]);
  pixel(ctx, light, edge + 12, y - 10, 14, 2);
  pixel(ctx, COPPER, edge + 6, y + 2, 4, 5);
}

function drawPressureBeast(ctx, actor, motion) {
  const phaseTwo = actor.phase >= 2;
  const material = phaseTwo ? '#445579' : '#465b58';
  const glint = phaseTwo ? '#8185ae' : '#7f9b7b';
  const light = phaseTwo ? REVERSE : FLOW;
  const stride = motion.moving && !motion.lowMotion ? [-3, 1, 3, 0][motion.frame % 4] : 0;
  const reach = motion.release ? 13 : motion.windup ? -7 : 0;
  const lift = motion.windup ? 5 : motion.release ? -3 : motion.lowMotion ? 0 : stride;
  const flare = phaseTwo ? -18 : -4;
  const tailTip = -59 + stride;

  // Tail and far pincers establish the silhouette before the foreground armor.
  plate(ctx, OUTLINE, [[-26, -51 - lift], [-42, -44], [-56, -47], [tailTip, -61 + flare],
    [-48, -74 + flare], [-29, -72 + flare], [-29, -63 + flare], [-45, -62 + flare], [-43, -56], [-28, -60 - lift]]);
  plate(ctx, material, [[-31, -51 - lift], [-44, -47], [-54, -50], [tailTip + 3, -61 + flare],
    [-47, -71 + flare], [-33, -69 + flare], [-33, -66 + flare], [-48, -65 + flare], [-45, -55], [-30, -57 - lift]]);
  pixel(ctx, light, -44, -70 + flare, 10, 3);
  drawClaw(ctx, 16, -30 - lift, Math.ceil(reach / 2), glint, false);

  const legs = [
    { x: -35, y: 0, step: -stride }, { x: -22, y: 2, step: stride },
    { x: 0, y: 3, step: -stride }, { x: 17, y: 1, step: stride },
  ];
  for (const leg of legs) {
    const foot = leg.x + leg.step;
    plate(ctx, OUTLINE, [[leg.x + 8, -38], [leg.x + 13, -25], [foot + 4, -13],
      [foot + 6, leg.y], [foot - 6, leg.y], [foot - 10, -11], [leg.x - 3, -27]]);
    plate(ctx, material, [[leg.x + 8, -35], [leg.x + 9, -26], [foot, -13],
      [foot + 2, leg.y - 3], [foot - 4, leg.y - 3], [foot - 6, -11], [leg.x + 1, -26]]);
    pixel(ctx, COPPER, foot - 6, -13, 9, 4);
  }

  drawArmor(ctx, material, glint, -41, -63 - lift, 29, false);
  drawArmor(ctx, material, glint, -25, -76 - lift, 33, false);
  drawArmor(ctx, material, glint, -11, -68 - lift, 43, true);
  drawArmor(ctx, material, glint, -34, -48 - lift, 29, true);
  drawArmor(ctx, material, glint, -12, -47 - lift, 35, true);

  // The jaw is a sluice shutter. The second phase opens both glowing spillways.
  plate(ctx, OUTLINE, [[12, -60 - lift], [27, -65 - lift], [42, -58 - lift], [53, -47 - lift],
    [49, -32 - lift], [32, -21 - lift], [14, -26 - lift], [5, -40 - lift]]);
  plate(ctx, material, [[15, -57 - lift], [28, -61 - lift], [40, -55 - lift], [48, -46 - lift],
    [46, -35 - lift], [31, -24 - lift], [16, -30 - lift], [9, -40 - lift]]);
  pixel(ctx, COPPER, 20, -56 - lift, 21, 7);
  pixel(ctx, COPPER_LIGHT, 24, -56 - lift, 13, 2);
  pixel(ctx, '#202f3a', 21, -45 - lift, 25, 9);
  pixel(ctx, light, 28, -45 - lift, 7, 4);
  pixel(ctx, light, 40, -44 - lift, 5, 3);
  pixel(ctx, '#eceec4', 29, -45 - lift, 2, 2);

  if (phaseTwo || motion.windup || motion.release) {
    for (const x of [-26, -9, 7]) {
      const raised = x === -9 ? 8 : 0;
      const y = -74 - lift - raised;
      pixel(ctx, OUTLINE, x, y - 10 - (phaseTwo ? 7 : 0), 9, phaseTwo ? 25 : 17);
      pixel(ctx, light, x + 2, y - (phaseTwo ? 13 : 7), 5, phaseTwo ? 19 : 11);
      pixel(ctx, '#e4f9ff', x + 3, y - (phaseTwo ? 13 : 7), 3, 5);
    }
  }
  drawClaw(ctx, 12, -15 - lift, reach, light, true);
}

function drawWard(ctx, motion) {
  const height = motion.windup ? 4 : motion.moving && !motion.lowMotion ? motion.frame % 3 : 0;
  plate(ctx, WOOD, [[-16, -20], [-32, -6], [-21, -6], [-7, -19], [5, -20], [16, -6], [27, -6], [15, -23]]);
  plate(ctx, OUTLINE, [[-25, -39], [-15, -53 - height], [4, -60 - height], [22, -48 - height], [28, -26], [17, -16], [-18, -17]]);
  plate(ctx, REED, [[-20, -39], [-13, -51 - height], [4, -55 - height], [19, -46 - height], [23, -29], [15, -20], [-15, -21]]);
  plate(ctx, '#a3ab6a', [[-12, -48 - height], [3, -53 - height], [16, -47 - height], [12, -42 - height], [-9, -42 - height]]);
  pixel(ctx, WOOD, -16, -31 - height, 36, 8);
  pixel(ctx, COPPER_LIGHT, -5, -32 - height, 4, 7);
  pixel(ctx, COPPER_LIGHT, 10, -32 - height, 4, 7);
  pixel(ctx, OUTLINE, -7, -27 - height, 22, 3);
}

export function duocThuyenCreatureHeight(kind) {
  if (kind === BOSS) return 102;
  if (kind === WARD) return 62;
  return undefined;
}

export function drawDuocThuyenCreature(ctx, actor, motion) {
  const kind = actor.kind ?? actor.species;
  if (kind !== BOSS && kind !== WARD) return false;
  ctx.save();
  ctx.translate(Math.round(motion.x), Math.round(motion.y));
  if (actor.facing < 0) ctx.scale(-1, 1);
  if (kind === BOSS) drawPressureBeast(ctx, actor, motion);
  else drawWard(ctx, motion);
  ctx.restore();
  return true;
}

function drawLedger(ctx) {
  pixel(ctx, OUTLINE, -19, -30, 38, 31);
  pixel(ctx, WOOD, -16, -28, 32, 24);
  pixel(ctx, '#d4ad76', -12, -25, 24, 17);
  for (const y of [-22, -17, -12]) pixel(ctx, WOOD, -8, y, 12, 2);
  pixel(ctx, COPPER, 7, -14, 4, 4);
  for (const x of [-16, 11]) pixel(ctx, '#a5754c', x, -8, 5, 10);
}

function drawDock(ctx, id, complete) {
  const medical = id === 'duoc-thuyen-nha-benh';
  const light = medical ? '#feefc2' : COPPER_LIGHT;
  pixel(ctx, '#386b65', -25, -8, 51, 12);
  pixel(ctx, '#75b9a3', -20, 2, 37, 2);
  pixel(ctx, OUTLINE, -25, -13, 50, 9);
  for (let x = -23; x < 21; x += 8) pixel(ctx, '#987457', x, -13, 7, 7);
  for (const x of [-19, 16]) pixel(ctx, WOOD, x, -19, 5, 24);
  pixel(ctx, OUTLINE, 17, -36, 3, 17);
  pixel(ctx, WOOD, 7, -37, 13, 3);
  pixel(ctx, WOOD, 5, -34, 9, 12);
  pixel(ctx, light, 7, -32, 5, 7);
  if (complete) {
    pixel(ctx, '#335b55', -24, -32, 18, 15);
    pixel(ctx, medical ? '#fcf6d3' : '#ffdc9d', -22, -31, 14, 8);
    pixel(ctx, '#759872', -22, -22, 12, 4);
  }
}

function drawSupplies(ctx) {
  pixel(ctx, OUTLINE, -18, -19, 39, 19);
  pixel(ctx, '#936d50', -16, -17, 34, 15);
  pixel(ctx, '#c59668', -15, -20, 33, 5);
  pixel(ctx, WOOD, -16, -13, 34, 3);
  pixel(ctx, COPPER_LIGHT, -2, -14, 6, 7);
  for (const x of [-13, 12]) pixel(ctx, WOOD, x, -10, 4, 8);
}

function drawGauge(ctx) {
  pixel(ctx, '#345b58', -21, -5, 45, 8);
  pixel(ctx, '#657467', -16, -13, 33, 9);
  pixel(ctx, '#85978b', -14, -15, 28, 5);
  pixel(ctx, '#e4d7aa', -9, -14, 14, 2);
  pixel(ctx, OUTLINE, -3, -25, 7, 15);
  pixel(ctx, COPPER_LIGHT, -2, -24, 4, 9);
}

function drawSluice(ctx, opened, time, lowMotion) {
  pixel(ctx, '#253f49', -29, -8, 58, 14);
  pixel(ctx, '#397c7c', -24, -7, 48, 9);
  pixel(ctx, '#9fe0c9', -21 + (lowMotion ? 0 : Math.floor(time / 130) % 5), -5, 10, 2);
  for (const x of [-29, 17]) {
    pixel(ctx, OUTLINE, x, -35, 12, 36);
    pixel(ctx, '#6a7773', x + 2, -33, 8, 31);
    pixel(ctx, '#a6aca0', x + 1, -37, 10, 4);
    pixel(ctx, '#949486', x + 3, -13, 7, 2);
  }
  pixel(ctx, WOOD, -22, -32, 44, 7);
  pixel(ctx, COPPER_LIGHT, -20, -32, 40, 2);
  pixel(ctx, COPPER, -16, -25, 32, opened ? 6 : 19);
  for (const x of [-12, 0, 11]) pixel(ctx, WOOD, x, -24, 3, opened ? 4 : 16);
}

function drawStake(ctx, wedged) {
  pixel(ctx, OUTLINE, -13, -6, 26, 10);
  pixel(ctx, '#788a7d', -11, -6, 22, 6);
  pixel(ctx, WOOD, -5, -29, 10, 26);
  pixel(ctx, COPPER_LIGHT, -4, -29, 8, 4);
  pixel(ctx, '#a47f57', -3, -24, 3, 18);
  pixel(ctx, COPPER, -7, -13, 14, 4);
  if (wedged) {
    plate(ctx, '#f1c186', [[-2, -4], [11, -11], [12, -3], [6, 0], [-4, 0]]);
    pixel(ctx, FLOW, 4, -21, 7, 5);
    pixel(ctx, '#d3ffe0', 10, -21, 3, 3);
  }
}

function drawBoat(ctx, secured) {
  pixel(ctx, '#326262', -28, -3, 56, 6);
  pixel(ctx, '#79bfa7', -23, 2, 34, 2);
  plate(ctx, OUTLINE, [[-30, -17], [-18, -19], [17, -19], [32, -16], [21, -4], [-19, -4]]);
  plate(ctx, '#9c684c', [[-27, -16], [-17, -17], [17, -17], [27, -15], [19, -7], [-17, -7]]);
  pixel(ctx, COPPER_LIGHT, -23, -18, 46, 2);
  pixel(ctx, WOOD, -19, -14, 38, 3);
  pixel(ctx, '#bfa072', -11, -23, 10, 9);
  pixel(ctx, '#d9be84', 2, -23, 9, 8);
  pixel(ctx, '#6d7856', -8, -23, 3, 8);
  pixel(ctx, '#6d7856', 6, -23, 2, 8);
  if (secured) {
    plate(ctx, '#f1d49b', [[20, -12], [23, -14], [34, 1], [32, 2]]);
    pixel(ctx, '#bde4ac', 27, -19, 8, 4);
  }
}

function drawApothecary(ctx, route) {
  const cloth = route === 'supplies' ? COPPER_LIGHT : '#98cda1';
  pixel(ctx, OUTLINE, -23, -15, 46, 16);
  pixel(ctx, WOOD, -20, -12, 41, 9);
  for (const x of [-20, 18]) pixel(ctx, '#9d7550', x, -25, 4, 26);
  plate(ctx, OUTLINE, [[-25, -22], [-17, -36], [19, -36], [26, -22]]);
  plate(ctx, '#566f57', [[-21, -23], [-15, -33], [17, -33], [22, -23]]);
  pixel(ctx, cloth, -22, -24, 44, 3);
  for (const x of [-12, 1, 10]) {
    pixel(ctx, '#b58664', x, -20, 7, 8);
    pixel(ctx, cloth, x + 1, -20, 5, 3);
  }
}

export function drawDuocThuyenMarker(ctx, marker, scene = {}, { time, lowMotion } = {}) {
  const art = MARKER_ART[marker.id];
  if (!art) return false;
  ctx.save();
  ctx.translate(Math.round(marker.x), Math.round(marker.y));
  if (art === 'ledger') drawLedger(ctx);
  else if (art === 'dock') drawDock(ctx, marker.id, scene?.complete);
  else if (art === 'supplies') drawSupplies(ctx);
  else if (art === 'gauge') drawGauge(ctx);
  else if (art === 'sluice') drawSluice(ctx, marker.duocState === 'opened' || scene?.secured, time, lowMotion);
  else if (art === 'stake') {
    const steps = { 'duoc-thuyen-tap-thuong': 2, 'duoc-thuyen-tap-ha': 3, 'duoc-thuyen-tap-trung': 4 };
    const wedged = marker.id === 'duoc-thuyen-chot-thuong' && scene?.stakes?.upper ||
      marker.id === 'duoc-thuyen-chot-ha' && scene?.stakes?.lower ||
      marker.id === 'duoc-thuyen-day-keo' && scene?.secured ||
      scene?.practice >= steps[marker.id];
    drawStake(ctx, marker.duocState === 'wedged' || wedged);
  } else if (art === 'boat') drawBoat(ctx, scene?.secured);
  else drawApothecary(ctx, scene?.route);
  ctx.restore();
  return true;
}

export function drawDuocThuyenWave(ctx, mapId, wave, { time, lowMotion, inView, label }) {
  if (mapId !== COVE || !wave || !(wave.remainingMs > 0) || !(wave.width > 0 && wave.height > 0)) return;
  const { x, y, width, height, remainingMs } = wave;
  if (!inView(wave, Math.max(width, height) / 2 + 21)) return;
  const left = x - width / 2;
  const top = y - height / 2;
  const urgent = remainingMs < 360;
  ctx.save();
  ctx.fillStyle = urgent ? '#50c5cf7f' : '#2e949b68';
  ctx.fillRect(left, top, width, height);
  ctx.strokeStyle = '#b4fcff';
  ctx.lineWidth = urgent ? 4 : 3;
  ctx.setLineDash(urgent ? [] : [9, 5]);
  ctx.strokeRect(left, top, width, height);
  const shift = lowMotion ? 0 : Math.floor(time / 100) % 8;
  for (let offset = 13 + shift; offset + 14 < width; offset += 23) {
    pixel(ctx, '#b4fcff', left + offset, y - 1, 10, 2);
    pixel(ctx, '#b4fcff', left + offset + 10, y - 3, 3, 6);
  }
  ctx.restore();
  label('Nước dội · Rời vệt sáng', x, top - 9, '#d8fffa', 13, 5);
}
