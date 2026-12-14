
export const HERO_PATHS = ['kiem_tu', 'phap_tu', 'the_tu', 'phu_tu', 'tran_tu', 'ngu_thu'];

const HERO = {
  kiem_tu: { outline: '#252b36', shadow: '#304655', middle: '#56767a', light: '#8aa79d', accent: '#d7a96b', skin: '#e0b48a', height: 56 },
  phap_tu: { outline: '#203b49', shadow: '#285862', middle: '#568d89', light: '#a4c1b0', accent: '#a9e8de', skin: '#bdaa84', height: 64 },
  the_tu: { outline: '#303038', shadow: '#493c46', middle: '#865e50', light: '#bc8b66', accent: '#e0a75b', skin: '#b18367', height: 49 },
  phu_tu: { outline: '#402c38', shadow: '#743f48', middle: '#a95c58', light: '#d48e72', accent: '#eed393', skin: '#e5b48e', height: 52 },
  tran_tu: { outline: '#29263d', shadow: '#463f61', middle: '#665e80', light: '#a397aa', accent: '#dabd9b', skin: '#b59378', height: 55 },
  ngu_thu: { outline: '#332c24', shadow: '#5b5234', middle: '#888054', light: '#b5ad78', accent: '#e2c294', skin: '#c99278', height: 53 },
};

const CREATURE = {
  'lang-suong': { height: 56, ink: '#222f32', dark: '#34464a', base: '#5c6b6a', light: '#a89d80', gold: '#c59b68', energy: '#a8dfbf' },
  'moc-anh': { height: 64, ink: '#362e25', dark: '#563f31', base: '#73513f', light: '#b4855b', gold: '#bd935b', energy: '#d2d894' },
  'ban-can': { height: 67, ink: '#332d29', dark: '#524234', base: '#755c43', light: '#ba9367', gold: '#b78550', energy: '#95d4aa' },
  'ham-toa': { height: 68, ink: '#292b2b', dark: '#4d4941', base: '#746d53', light: '#c1b186', gold: '#b4754b', energy: '#e1ad73' },
  stone: { height: 69, ink: '#303143', dark: '#504c5e', base: '#777581', light: '#a9a198', gold: '#c39a6b', energy: '#ecd58e' },
  shoal: { height: 60, ink: '#243747', dark: '#38535a', base: '#5e7779', light: '#a6aa8b', gold: '#bd9972', energy: '#b9d4ba' },
  tide: { height: 67, ink: '#233644', dark: '#34515f', base: '#587785', light: '#90aab2', gold: '#c0a077', energy: '#9ce0dd' },
  mist: { height: 65, ink: '#333249', dark: '#4c536e', base: '#737887', light: '#ada5b0', gold: '#bc9e86', energy: '#ddd6ca' },
  rift: { height: 67, ink: '#362c42', dark: '#574758', base: '#805f74', light: '#bd92aa', gold: '#ba9870', energy: '#e8adbf' },
  storm: { height: 69, ink: '#252b43', dark: '#425374', base: '#66849f', light: '#9faec1', gold: '#c3aa77', energy: '#d7efa7' },
};

const FAMILIES = {
  wolf: 'lang-suong',
  spirit: 'moc-anh',
  'ban-can-moc-anh': 'ban-can',
  'ham-toa-suong-lang': 'ham-toa',
  'dinh-nham-thu': 'stone',
  'thuy-luc-khoi': 'stone',
  'thu-luc-thach-khoi': 'stone',
  'ruong-linh-thu': 'shoal',
  'dang-tam-anh': 'moc-anh',
  'thach-tru-thu': 'stone',
  'nghich-luu-khoi': 'tide',
  'giam-trieu': 'tide',
  'loa-xac-thu': 'shoal',
  'phu-mieu-hai-anh': 'tide',
  'doan-mieu-trieu-kinh': 'tide',
  'ngu-ung': 'shoal',
  'thach-than-hai-ve': 'stone',
  'an-vu-thu': 'mist',
  'phan-anh': 'mist',
  'hu-trieu-anh': 'mist',
  'khich-nham-thu': 'rift',
  'song-anh-khoi': 'rift',
  'khich-mon-ve': 'rift',
  'hop-luu-thu': 'shoal',
  'ho-ky-thach-linh': 'stone',
  'tich-ap-linh-khoi': 'rift',
  'thien-mon-thu': 'storm',
  'ho-tran-linh': 'mist',
  'thien-dai-thu': 'storm',
  'loi-te-thu': 'storm',
  'loi-anh-linh': 'storm',
  'phong-dinh-loi-ve': 'storm',
};

export function creatureFamily(kind, fallback) {
  return FAMILIES[kind] ?? (fallback === 'wolf' ? 'lang-suong' : 'stone');
}

export function creatureHeight(family) {
  return CREATURE[family].height;
}

const cache = new Map();

function pixelSurface(key, width, height, draw) {
  if (cache.has(key)) return cache.get(key);
  const image = document.createElement('canvas');
  image.width = width;
  image.height = height;
  const ctx = image.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  cache.set(key, image);
  return image;
}

function polygon(ctx, color, points) {
  ctx.beginPath();
  ctx.moveTo(Math.round(points[0]), Math.round(points[1]));
  for (let idx = 2; idx < points.length; idx += 2) {
    ctx.lineTo(Math.round(points[idx]), Math.round(points[idx + 1]));
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function block(ctx, color, x, y, width, height) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), width, height);
}

function limb(ctx, color, width, points) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'square';
  ctx.lineJoin = 'bevel';
  ctx.beginPath();
  ctx.moveTo(Math.round(points[0]), Math.round(points[1]));
  for (let idx = 2; idx < points.length; idx += 2) {
    ctx.lineTo(Math.round(points[idx]), Math.round(points[idx + 1]));
  }
  ctx.stroke();
}

function mineral(ctx, x, y, size, palette) {
  polygon(ctx, palette.ink, [x, y - size, x + size, y - size / 3, x + size / 2, y + size, x - size, y + size / 2, x - size, y - size / 2]);
  polygon(ctx, palette.light, [x, y - size + 2, x + size - 2, y - size / 3, x, y + size - 2, x - size + 2, y + size / 2, x - size + 2, y - size / 2]);
  polygon(ctx, palette.base, [x, y + size - 2, x + size - 2, y - size / 3, x - 1, y, x - size + 2, y + size / 2]);
}

function fabric(ctx, p, points) {
  polygon(ctx, p.outline, points);
  const inside = points.map((value, index) => value + (index % 2 ? (value < -24 ? 2 : -2) : value > 0 ? -2 : 2));
  polygon(ctx, p.middle, inside);
}

function weapon(ctx, path, p, x, y, angle, power) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (path === 'kiem_tu') {
    polygon(ctx, p.outline, [-8,-3, 22,-4, 36,-8, 30,2, 20,6, -8,4]);
    polygon(ctx, '#779f91', [3,-2, 23,-3, 34,-7, 28,1, 19,4, 3,3]);
    polygon(ctx, '#c6e7c6', [7,-2, 26,-4, 32,-6, 26,0, 8,2]);
    block(ctx, '#335d55', 22, -2, 5, 2);
    block(ctx, p.accent, 1, -6, 3, 12);
    block(ctx, '#687465', -7, -2, 7, 4);
  } else if (path === 'phap_tu') {
    block(ctx, p.outline, -16, -3, 45, 6);
    block(ctx, '#927050', -14, -2, 38, 3);
    polygon(ctx, '#7ca3a0', [21,-3, 27,-10, 36,-8, 39,0, 36,8, 27,10, 21,3]);
    polygon(ctx, '#2f5a64', [25,-3, 28,-7, 34,-6, 36,0, 34,5, 28,6]);
    block(ctx, power ? '#e1f5cf' : p.accent, 30, -3, 3, 6);
  } else if (path === 'the_tu') {
    polygon(ctx, p.outline, [-6,-8, 9,-10, 15,-7, 18,0, 15,8, 3,11, -6,9]);
    polygon(ctx, p.shadow, [-4,-7, 9,-8, 14,-4, 15,3, 10,8, -4,8]);
    polygon(ctx, p.accent, [1,-8, 12,-8, 15,-3, 10,2, 1,1]);
    block(ctx, '#efd094', 2, -6, 7, 2);
    block(ctx, '#6d5247', 1, 2, 10, 6);
  } else if (path === 'phu_tu') {
    block(ctx, '#473743', -8, -2, 25, 4);
    polygon(ctx, '#bc9b7c', [13,-4, 25,-3, 30,0, 22,3, 13,4]);
    polygon(ctx, p.accent, [3,3, 15,2, 17,18, 10,16, 6,20]);
    block(ctx, '#ab5f4e', 10, 6, 2, 8);
    block(ctx, '#ab5f4e', 8, 10, 5, 2);
  } else if (path === 'tran_tu') {
    block(ctx, p.outline, -7, -2, 32, 4);
    polygon(ctx, p.light, [9,-2, 11,-13, 24,-12, 29,-6, 16,-5, 13,0]);
    block(ctx, '#ead0a1', 14, -11, 2, 6);
    block(ctx, p.accent, 23, -4, 5, 7);
  } else if (path === 'ngu_thu') {
    block(ctx, p.outline, -7, -1, 26, 3);
    polygon(ctx, p.accent, [11,-5, 18,-7, 24,-2, 25,5, 16,7, 11,3]);
    block(ctx, '#67563d', 16, 1, 6, 2);
    block(ctx, '#f1d0a1', 18, -4, 4, 2);
  }
  ctx.restore();
}

function headwear(ctx, path, p, head, lean) {
  ctx.save();
  ctx.translate(lean, head);
  polygon(ctx, p.outline, [-12,-11, 7,-13, 14,-7, 14,-2, 17,1, 11,9, 0,11, -13,3]);
  polygon(ctx, p.skin, [-10,-8, 6,-10, 11,-5, 12,0, 14,1, 10,7, 0,9, -8,2]);
  block(ctx, '#563f3c', 8, -2, 3, 2);
  block(ctx, '#efd0a4', 7, 0, 4, 2);
  if (path === 'kiem_tu') {
    polygon(ctx, p.outline, [-21,-8, -10,-19, 13,-28, 7,-14, 24,-9, 11,-5, -11,-5]);
    polygon(ctx, '#779385', [-18,-9, -8,-17, 10,-24, 5,-14, 18,-10, 10,-7, -11,-7]);
    block(ctx, p.accent, -8, -10, 12, 2);
  } else if (path === 'phap_tu') {
    polygon(ctx, p.outline, [-20,-2, -14,-21, -8,-24, -4,-30, 8,-28, 14,-17, 16,-7, 6,-9, -5,-2, -4,11, -14,16]);
    polygon(ctx, p.shadow, [-17,-3, -11,-20, -2,-26, 7,-25, 12,-17, 13,-10, 6,-11, -8,-4, -8,8, -12,12]);
    polygon(ctx, p.light, [-8,-5, 4,-4, 12,0, 11,9, -1,12, -8,7]);
    block(ctx, p.accent, 1, -15, 5, 4);
  } else if (path === 'the_tu') {
    polygon(ctx, '#47373a', [-10,-7, -11,-15, -3,-19, 9,-15, 12,-5, 4,-7]);
    polygon(ctx, p.accent, [-9,-10, 8,-10, 11,-6, 5,-5, -8,-7]);
    block(ctx, p.shadow, -10, -8, 5, 5);
  } else if (path === 'phu_tu') {
    polygon(ctx, p.outline, [-14,1, -13,-13, -9,-17, -10,-22, -1,-25, 5,-20, 4,-15, 16,-9, 10,-5, 0,-6, -6,0]);
    polygon(ctx, p.accent, [-9,-18, 4,-18, 10,-13, 10,-11, -9,-12]);
    polygon(ctx, p.light, [-11,-11, -9,-7, -3,-6, -7,4, -13,2]);
  } else if (path === 'tran_tu') {
    polygon(ctx, p.outline, [-26,-9, -18,-15, -12,-16, -10,-25, 5,-24, 14,-16, 25,-13, 28,-8, 12,-5, -10,-4]);
    polygon(ctx, '#847783', [-23,-9, -13,-13, -9,-14, -7,-22, 3,-22, 11,-15, 24,-11, 23,-8, 12,-7]);
    block(ctx, p.accent, -8, -13, 16, 2);
    block(ctx, p.light, 2, -20, 3, 5);
  } else {
    polygon(ctx, p.outline, [-17,8, -18,-8, -10,-24, -3,-18, 4,-20, 12,-23, 14,-12, 17,-9, 9,-6, -4,-2, -7,8]);
    polygon(ctx, p.light, [-14,5, -16,-8, -9,-21, -3,-16, 4,-18, 11,-19, 11,-12, 14,-10, 7,-8, -5,-4]);
    block(ctx, p.accent, -12, -11, 8, 2);
  }
  ctx.restore();
}

function drawMarten(ctx, p, step, strike) {
  ctx.save();
  ctx.translate(strike ? 27 : -25, strike ? -9 : -3);
  polygon(ctx, p.outline, [-15,-5, -9,-10, -2,-11, 1,-17, 8,-16, 12,-18, 13,-13, 17,-9, 14,-5, 4,-4, -1,2, -3,-1, -8,-1, -12,1]);
  polygon(ctx, '#a98c69', [-13,-6, -10,-9, -1,-10, 3,-15, 8,-14, 12,-15, 12,-12, 15,-9, 13,-7, 3,-6, -3,-3, -10,-3]);
  block(ctx, '#d4ae88', 8,-13, 5,3);
  block(ctx, '#eee1bd', 11,-11, 2,2);
  block(ctx, '#725b50', 3, -2 - step, 3, 3);
  block(ctx, '#725b50', -8,-2 + step, 4,3);
  limb(ctx, '#784f48', 4, [-11,-6, -17,-9, -20,-9 - step * 2]);
  ctx.restore();
}

const RIG = {
  kiem_tu: { shoulder: 15, hem: 16, reach: [19, 13, 33, 24], palm: [-35,-45,-40,-29], arc: [.70,-2.17,-.24,.90], spell: [-1.03,-1.19,-.37,.22] },
  phap_tu: { shoulder: 13, hem: 21, reach: [21, 15, 27, 24], palm: [-39,-48,-52,-34], arc: [-1.15,-1.9,-.20,-1.15], spell: [-1.38,-1.47,-.16,-1.20] },
  the_tu: { shoulder: 22, hem: 8, reach: [18, 10, 35, 22], palm: [-31,-37,-29,-33], arc: [-.25,-1.01,-.18,.19], spell: [-1.25,-1.22,.42,.65] },
  phu_tu: { shoulder: 12, hem: 14, reach: [20, 17, 31, 24], palm: [-36,-47,-41,-31], arc: [.25,-1.12,-.20,.33], spell: [-.58,-1.25,-.18,.61] },
  tran_tu: { shoulder: 15, hem: 19, reach: [18, 12, 29, 22], palm: [-32,-41,-31,-35], arc: [.55,-1.18,-.25,.45], spell: [-1.26,-1.35,.31,.83] },
  ngu_thu: { shoulder: 17, hem: 13, reach: [20, 16, 30, 22], palm: [-35,-42,-36,-30], arc: [.36,-1.36,-.43,.42], spell: [-.84,-1.46,-.35,.20] },
};

export function martenSprite(frame) {
  return pixelSurface('marten:' + frame, 128, 62, ctx => {
    ctx.translate(64, 54);
    const row = Math.floor(frame / 4);
    const phase = frame % 4;
    const pace = row === 1 ? [1, 3, 1, 3][phase] : 1;
    drawMarten(ctx, HERO.ngu_thu, pace, row >= 2 && phase === 2);
  });
}

function stance(ctx, path, frame) {
  const p = HERO[path];
  const rig = RIG[path];
  const row = Math.floor(frame / 4);
  const phase = frame % 4;
  const moving = row === 1;
  const attack = row >= 2;
  const hit = attack && phase === 2;
  const lean = moving ? 3 : attack ? [0,-4,8,3][phase] : 0;
  const bob = moving ? [0,2,0,2][phase] : attack && phase === 1 ? 2 : phase === 2 ? 1 : 0;
  const step = moving ? [-6,-1,6,1][phase] : hit ? 7 : -1;
  const shoulder = p.height - 13;
  const hips = -24 - bob;

  const backFoot = -6 - step;
  const frontFoot = 9 + step;
  limb(ctx, p.outline, 11, [lean-7,hips, -9-step*.4,-11, backFoot,-3]);
  limb(ctx, p.shadow, 8, [lean-7,hips, -9-step*.4,-11, backFoot,-3]);
  block(ctx, p.outline, backFoot-5,-4,13,4);
  block(ctx, p.light, backFoot-4,-5,10,2);
  limb(ctx, p.outline, 12, [lean+4,hips, 8+step*.4,-12, frontFoot,-4]);
  limb(ctx, p.middle, 9, [lean+4,hips, 8+step*.4,-12, frontFoot,-4]);
  block(ctx, p.outline, frontFoot-4,-5,13,5);
  block(ctx, p.light, frontFoot-3,-5,9,2);

  const shoulders = rig.shoulder;
  const skirt = rig.hem;
  if (path === 'tran_tu') {
    limb(ctx, '#453746', 3, [-29,-14, -12,-61]);
    limb(ctx, '#493f50', 3, [-27,-17, -32,-61]);
    polygon(ctx, p.outline, [-33,-65,-17,-63,-15,-49,-34,-50]);
    polygon(ctx, p.middle, [-31,-63,-18,-62,-17,-51,-32,-52]);
    block(ctx, p.accent, -31,-60,10,2);
    polygon(ctx, p.light, [-13,-62,-5,-58,-8,-48,-18,-49]);
  } else if (path === 'phu_tu') {
    for (let idx = 0; idx < 3; idx++) {
      const offset = moving ? -phase + idx : idx;
      polygon(ctx, p.outline, [-13-idx*4,-41+idx*5, -17-idx*5,-36+idx*7,-22-offset*3,-19+idx*3,-13-idx*4,-20+idx*4]);
      polygon(ctx, p.accent, [-13-idx*4,-38+idx*5, -17-idx*5,-34+idx*7,-21-offset*3,-21+idx*3,-14-idx*4,-22+idx*4]);
      block(ctx, '#ad604f', -17-offset*3,-27+idx*4,2,7);
    }
  } else if (path === 'kiem_tu') {
    fabric(ctx, p, [-12,-46,-5,-31,-23-step*.5,-12,-32-step*.4,-10,-27,-30]);
    polygon(ctx, p.light, [-18,-29,-23,-19,-26,-14,-29,-13,-26,-22]);
  }

  if (path === 'phap_tu') {
    fabric(ctx, p, [lean-8,-shoulder-3, lean+13,-shoulder+3, lean+13,hips+5,
      skirt+5,-2, -skirt-6-step*.9,-3, -13,-32, -19,-shoulder+8]);
    polygon(ctx, p.light, [-15,-shoulder+8, -8,-shoulder+1, 3,-shoulder+12, -3,hips, -9,-9, -20,-5, -10,hips]);
    block(ctx, p.outline, -8,hips-2,17,4);
    block(ctx, p.accent, 5,hips-1,6,2);
  } else {
    fabric(ctx, p, [lean-shoulders,-shoulder, lean-6,-shoulder-4, lean+11,-shoulder-2,
      lean+shoulders,-shoulder+8, lean+13,hips, skirt+3,-12, lean+3,-10,
      lean-2,hips, -skirt-step*.4,-8, -skirt-5,-15, -14,hips, -shoulders,-shoulder+10]);
    polygon(ctx, p.shadow, [-shoulders,-shoulder+6, -7,-shoulder+10, 1,hips+5,-7,hips-1,-15,-14,-skirt-1,-13,-14,hips-2]);
    polygon(ctx, p.light, [lean-8,-shoulder-3, lean-4,-shoulder+2, lean+4,hips,
      lean+1,hips+6, lean-1,hips+1, lean-7,-shoulder+13]);
    block(ctx, p.outline, lean-12,hips-5,24,5);
    block(ctx, p.accent, lean-10,hips-4,20,2);
    block(ctx, p.light, lean+3,hips-5,5,6);

    if (path === 'the_tu') {
      polygon(ctx, p.accent, [lean-20,-shoulder+2, lean-16,-shoulder-5, lean-6,-shoulder-5, lean-11,-shoulder+7, lean-21,-shoulder+11]);
      polygon(ctx, p.outline, [lean+12,-shoulder+1, lean+21,-shoulder+4, lean+25,-shoulder+9, lean+21,-shoulder+16, lean+13,-shoulder+14]);
      polygon(ctx, p.accent, [lean+14,-shoulder+2, lean+21,-shoulder+5, lean+22,-shoulder+11, lean+14,-shoulder+12]);
      block(ctx, p.light, lean-6,hips+4,16,4);
    } else if (path === 'ngu_thu') {
      polygon(ctx, p.light, [lean-21,-shoulder, lean-13,-shoulder-8, lean-3,-shoulder-6, lean+5,-shoulder-2,
        lean+16,-shoulder+4, lean+13,-shoulder+9, lean+1,-shoulder+6, lean-12,-shoulder+10]);
      block(ctx, p.outline, lean-15,hips-7,13,14);
      block(ctx, '#927953', lean-13,hips-6,9,11);
      block(ctx, p.accent, lean-12,hips-7,8,2);
    }
  }

  const handX = lean + (attack ? rig.reach[phase] : 18 + step*.45);
  const handY = (attack ? rig.palm[phase] : -31 + bob) + (row === 3 ? -6 : 0);
  limb(ctx, p.outline, path === 'the_tu' ? 13 : 10, [lean + 9, -shoulder+8, 17 + lean*.45,-36, handX,handY]);
  limb(ctx, p.middle, path === 'the_tu' ? 10 : 7, [lean + 9,-shoulder+8, 17+lean*.45,-36, handX,handY]);
  block(ctx, p.skin, handX-3,handY-3,7,6);
  const angle = row === 3 ? rig.spell[phase] : attack ? rig.arc[phase] : path === 'phap_tu' ? -1.18 : .63 + step*.021;
  weapon(ctx, path, p, handX, handY, angle, hit);
  headwear(ctx, path, p, -p.height-bob, lean+3);
  if (path === 'ngu_thu') drawMarten(ctx, p, Math.abs(step), hit);
}

export function heroSprite(path, frame) {
  const classId = Object.hasOwn(HERO, path) ? path : 'kiem_tu';
  return pixelSurface(classId + ':' + frame, 154, 104, ctx => {
    ctx.translate(73, 98);
    stance(ctx, classId, frame);
  });
}

function reedBeast(ctx, p, step, jaw, guardian) {
  const body = guardian ? -37 : -31;
  const hump = guardian ? 12 : 5;
  const mask = guardian ? 33 : 27;
  const muzzle = guardian ? 58 : 51;
  for (const [x, y] of [[-29,body+4],[-10,body+8],[15,body+2],[30,body+7]]) {
    const pace = (x < 0 ? -step : step) * (x % 2 ? 1 : -1);
    limb(ctx, p.ink, guardian ? 11 : 8, [x,y, x + pace*.9,-13, x+pace,-4, x+pace+5,-4]);
    limb(ctx, p.base, guardian ? 7 : 5, [x,y, x+pace*.9,-13, x+pace,-5]);
    block(ctx, p.gold, x+pace-4,-5,10,3);
  }
  limb(ctx, p.ink, 6, [-34,body,-49,body-7,-55,body-17,-60,body-13]);
  limb(ctx, p.light, 3, [-36,body-2,-49,body-8,-55,body-15]);
  polygon(ctx, p.ink, [-42,body-5,-31,body-14,-13,body-10,10,body-17-hump,30,body-15,44,body,35,body+13,
    16,body+12,2,body+5,-25,body+12,-42,body+7]);
  polygon(ctx, p.base, [-39,body-4,-30,body-11,-13,body-8,10,body-14-hump,29,body-12,38,body,
    31,body+8,16,body+8,1,body+3,-23,body+8]);
  for (let rib = 0; rib < 5; rib++) {
    const x = -27 + rib*8;
    const y = body - 8 - Math.max(0, rib - 2) * 3;
    polygon(ctx, rib > 2 ? p.light : p.gold, [x,y,x+4,y-4,x+8,y,x+5,y+16,x+2,y+14]);
    block(ctx, p.dark, x+3,y+4,2,4);
  }
  for (let blade = 0; blade < (guardian ? 4 : 3); blade++) {
    const x = 8 + blade*6;
    const y = body - 19 - (guardian ? 10 : 2);
    polygon(ctx, p.ink, [x-4,y+14,x-11+blade*2,y-12+blade*3,x+3,y-4,x+7,y+14]);
    polygon(ctx, p.light, [x-4,y+9,x-8+blade*2,y-9+blade*3,x+1,y-4,x+4,y+8]);
    block(ctx, p.gold, x-1,y+1,3,6);
  }
  polygon(ctx, p.ink, [mask-8,body-15,mask+14,body-21,mask+19,body-14,muzzle,body-6,muzzle+2,body+3,
    muzzle-5,body+11+jaw,mask-6,body+12]);
  polygon(ctx, p.light, [mask-6,body-13,mask+13,body-18,mask+16,body-13,muzzle-1,body-5,muzzle-1,body+1,
    mask+5,body+3,mask-4,body+9]);
  polygon(ctx, p.dark, [mask+3,body+4,muzzle,body+3,muzzle-5,body+8+jaw,mask+2,body+8]);
  polygon(ctx, p.energy, [mask+7,body-12,mask+13,body-14,mask+11,body-9,mask+6,body-8]);
  if (guardian) {
    block(ctx, p.gold,muzzle-10,body-7,6,16+jaw);
    block(ctx, p.ink,muzzle-8,body-3,2,6);
    block(ctx, '#e2b380',muzzle-10,body+7+jaw,8,3);
  } else {
    polygon(ctx, '#566b5d', [mask-7,body-7,mask-5,body-24,mask+2,body-15,mask-1,body-4]);
    block(ctx, p.dark,muzzle-4,body-3,5,4);
  }
}

function seedPod(ctx, p, x, y, size) {
  polygon(ctx, p.ink, [x-size,y-size/2,x-size/2,y-size,x+size/2,y-size,x+size,y-size/3,x+size*.77,y+size*.7,
    x,y+size,x-size*.74,y+size*.57]);
  polygon(ctx, p.gold, [x-size+2,y-size/3,x-size/3,y-size+2,x+size/2-1,y-size+2,x+size-2,y-size/5,x+size*.65,y+size*.65,
    x,y+size-2,x-size*.58,y+size*.44]);
  block(ctx, p.ink, x-3,y-3,6,7);
  block(ctx, p.energy, x-2,y-2,4,5);
}

function roots(ctx, p, step, jaw, ancient) {
  const center = ancient ? -39 : -33;
  const fan = ancient ? 1.55 : 1;
  for (let branch = 0; branch < 5; branch++) {
    const side = branch < 2 ? -1 : 1;
    const x = (branch - 2) * 12 * fan;
    const alt = (branch % 2 ? 1 : -1) * step;
    limb(ctx, p.ink, ancient ? 10 : 7, [x*.38,center, x + alt*.6,-22-alt, x*1.07,-10+alt,x+side*13,-5]);
    limb(ctx, p.base, ancient ? 5 : 4, [x*.38,center, x+alt*.6,-22-alt,x*1.07,-10+alt,x+side*10,-6]);
    block(ctx, p.light,x*1.07,-12+alt,3,4);
    if (branch % 2 === 0) {
      limb(ctx, p.ink, 4, [x,center+2,x+side*10,center-14,x+side*26,center-9]);
      seedPod(ctx, p, x+side*26, center-5 + alt, ancient ? 9 : 6);
    }
  }
  if (ancient) {
    mineral(ctx, 1, center, 21, p);
    mineral(ctx, 16, center+5, 14, p);
    mineral(ctx, -18, center+3, 15, p);
    polygon(ctx, p.gold, [-19,center+2,-12,center-14,1,center-20,15,center-11,18,center+3,5,center+15,-9,center+14]);
    mineral(ctx, 2, center, 14, p);
    block(ctx, p.ink,-4,center-4,12,10);
    block(ctx, p.energy,-2,center-4,8,6+jaw/2);
    for (const pos of [-9,0,9]) block(ctx, p.dark,pos,center+16,4,7);
  } else {
    polygon(ctx, p.ink, [-12,center+9,-17,center-8,-6,center-25,16,center-19,24,center-6,14,center+14]);
    polygon(ctx, p.base, [-10,center+7,-14,center-9,-5,center-22,15,center-17,20,center-7,12,center+11]);
    seedPod(ctx, p, 10, center-5, 9);
    polygon(ctx, '#8d8c55', [-12,center-10,-24,center-18,-23,center-26,-12,center-24,-6,center-16]);
    polygon(ctx, '#a49f59', [-12,center-17,-21,center-24,-19,center-26,-8,center-19]);
  }
}

function golem(ctx, p, step, jaw) {
  for (const [x, offset] of [[-17,-step],[16,step]]) {
    mineral(ctx, x + offset/2,-18-offset/2,10,p);
    mineral(ctx, x+offset,-9,8,p);
  }
  mineral(ctx, -20,-43,15,p);
  mineral(ctx, 21+jaw,-31,14,p);
  mineral(ctx, 2,-34,25,p);
  polygon(ctx, p.dark, [-21,-36,-11,-58,6,-62,15,-52,20,-35,8,-20,-9,-24]);
  polygon(ctx, p.light, [-16,-45,-7,-57,7,-58,10,-51,-8,-46]);
  mineral(ctx, 0,-56,12,p);
  block(ctx, p.ink, -4,-53,10,14);
  block(ctx, p.gold, -4,-53,10,3);
  block(ctx, p.energy, -1,-49,5,8);
  for (let rune = 0; rune < 3; rune++) {
    block(ctx, p.gold, -15 + rune*10,-25-rune*3,5,2);
  }
}

function fins(ctx, p, step, jaw, ray) {
  const center = -39 + step*.5;
  const height = ray ? 30 : 19;
  const width = ray ? 54 : 40;
  const hand = ray ? 24 : 10;
  polygon(ctx, p.ink, [-width,center-8,-width+13,center-height,-8,center-18,11,center-20,32,center-12,
    46,center+jaw*.7,41,center+9,12,center+12,0,center+21,-width+14,center+13]);
  polygon(ctx, p.base, [-width+4,center-8,-width+15,center-height+3,-7,center-15,11,center-17,
    31,center-9,43,center+jaw*.7,37,center+7,13,center+9,0,center+18,-width+15,center+9]);
  polygon(ctx, p.dark, [-width+6,center-7,-10,center-5,16,center-9,35,center,13,center+9,0,center+17,-width+15,center+8]);
  polygon(ctx, p.light, [-width+12,center-8,-width+16,center-height+5,-6,center-12,2,center-7,-12,center-3]);
  polygon(ctx, p.light, [-3,center-15,11,center-15,28,center-8,35,center,17,center-4,4,center-5]);
  for (const [x, y] of [[-13,center+1],[8,center+2],[25,center-5]]) block(ctx, p.energy,x,y,5,2);
  limb(ctx, p.ink, 5, [-23,center+5,-32,center+18,-45,center+22,-60,center+14+step]);
  limb(ctx, p.base, 2, [-23,center+5,-33,center+17,-45,center+20,-60,center+14+step]);
  if (ray) {
    limb(ctx, p.ink, 5, [13,center+5,17,center+hand,27,center+hand+2,35,center+hand+jaw*.2]);
    limb(ctx, p.gold, 2, [13,center+6,17,center+hand,27,center+hand]);
  } else {
    for (const x of [-15,5,23]) {
      limb(ctx, p.ink, 6, [x,center+6,x+5,-14,x+11+step,-4,x+18+step,-4]);
      limb(ctx, p.light, 3, [x,center+6,x+5,-14,x+11+step,-4]);
    }
  }
}

function lantern(ctx, p, step, jaw) {
  const center = -38 + step*.5;
  polygon(ctx, p.ink, [-37,center-9,-23,center-17,-8,center-9,8,center-21,20,center-18,39,center-10,46,center-2,
    34,center+11,17,center+10,8,center+21,-7,center+13,-25,center+15,-35,center+2]);
  polygon(ctx, p.base, [-33,center-7,-22,center-14,-9,center-7,8,center-18,20,center-15,36,center-8,
    42,center-1,32,center+8,17,center+7,8,center+17,-7,center+10,-24,center+12]);
  polygon(ctx, p.light, [-33,center-6,-20,center-11,-9,center-5,8,center-15,23,center-12,36,center-7,25,center-5,
    8,center-6,-7,center+1,-21,center-2]);
  seedPod(ctx, p, 15, center, 10);
  for (const x of [-21,-3,30]) {
    limb(ctx, p.ink, 4, [x,center+5,x-jaw/3,center+22,x+7-step,center+34]);
    block(ctx, p.energy, x+6-step,center+32,3,2);
  }
  block(ctx, p.energy, 35,center-3,3,2);
}

function riftCrab(ctx, p, step, jaw) {
  for (const x of [-28,-15,14,29]) {
    limb(ctx, p.ink, 8,[x*.4,-30,x,-18,x+step,-6,x+step+7,-5]);
    limb(ctx, p.base, 4,[x*.4,-30,x,-18,x+step,-6]);
  }
  mineral(ctx,-16,-35,18,p);
  mineral(ctx,8,-37,21,p);
  mineral(ctx,24,-34,15,p);
  polygon(ctx,p.energy, [0,-54,5,-47,2,-37,8,-34,3,-27,-3,-36,2,-44]);
  const reach = jaw * 1.4;
  limb(ctx,p.ink,11,[18,-36,31,-30,40+reach,-21]);
  limb(ctx,p.base,7,[18,-36,31,-30,40+reach,-21]);
  polygon(ctx,p.ink,[32+reach,-21,47+reach,-28,57+reach,-24,49+reach,-18,53+reach,-13,45+reach,-6,36+reach,-10]);
  polygon(ctx,p.light,[34+reach,-21,47+reach,-26,54+reach,-23,47+reach,-19,50+reach,-13,44+reach,-8,37+reach,-12]);
  block(ctx,p.energy,24,-41,5,3);
}

function stormKite(ctx, p, step, jaw) {
  const upper = -40 + step*.5;
  polygon(ctx,p.ink,[-47,upper+1,-19,upper-11,-24,upper-31,3,upper-18,18,upper-22,37,upper-6,44,upper+7,
    27,upper+11,12,upper+26,2,upper+11,-26,upper+22,-21,upper+10,-51,upper+15]);
  polygon(ctx,p.base,[-45,upper+3,-16,upper-9,-21,upper-27,3,upper-15,18,upper-19,35,upper-4,40,upper+6,
    26,upper+8,13,upper+22,2,upper+8,-24,upper+19,-18,upper+8,-45,upper+12]);
  polygon(ctx,p.light,[-15,upper-8,-19,upper-24,1,upper-14,11,upper-13,5,upper-7,-10,upper+3,-34,upper+11,-18,upper+1]);
  polygon(ctx,p.gold,[11,upper-15,17,upper-18,32,upper-5,34,upper+1,20,upper+4,13,upper-1]);
  polygon(ctx,p.energy,[19,upper-12,28,upper-6,22,upper-4,17,upper-7]);
  for (const [x,dir] of [[-24,-1],[10,1],[30,1]]) {
    limb(ctx,p.dark,4,[x,upper+7,x+dir*5,upper+21,x+dir*12+step,upper+31+dir*jaw*.35]);
    block(ctx,p.energy,x+dir*12+step,upper+30+dir*jaw*.35,3,2);
  }
}

export function creatureSprite(family, frame, kind) {
  const p = CREATURE[family];
  return pixelSurface(family + ':' + kind + ':' + frame, 144, 100, ctx => {
    ctx.translate(70, 94);
    const row = Math.floor(frame / 4);
    const phase = frame % 4;
    const step = row === 1 ? [-5,-1,5,1][phase] : phase === 1 ? -2 : phase === 3 ? 1 : 0;
    const jaw = row === 2 ? [0,3,9,4][phase] : 0;
    if (family === 'lang-suong' || family === 'ham-toa') reedBeast(ctx,p,step,jaw,family === 'ham-toa');
    else if (family === 'moc-anh' || family === 'ban-can') roots(ctx,p,step,jaw,family === 'ban-can');
    else if (family === 'stone') golem(ctx,p,step,jaw);
    else if (family === 'shoal' || family === 'tide') fins(ctx,p,step,jaw,family === 'tide');
    else if (family === 'mist') lantern(ctx,p,step,jaw);
    else if (family === 'rift') riftCrab(ctx,p,step,jaw);
    else stormKite(ctx,p,step,jaw);

    // Stamping keeps related species readable without duplicating the rig.
    if (!['wolf','spirit','ban-can-moc-anh','ham-toa-suong-lang'].includes(kind)) {
      const sigil = Array.from(kind).reduce((n, letter) => n + letter.charCodeAt(0), 0);
      for (let bit = 0; bit < 4; bit++) if (sigil & (1 << bit)) {
        block(ctx, p.dark, -12 + bit * 5, -33, 4, 5);
        block(ctx, p.energy, -11 + bit * 5, -32, 2, 3);
      }
    }
  });
}

export const NPC_ATLAS = '/art/npc-linh-khe.png';

const COLUMNS = 3;
const ROWS = 3;
const CELL_WIDTH = 96;
const CELL_HEIGHT = 112;
const CENTER_X = 48;
const GROUND_Y = 108;
const DRAW_SCALE = 1.1;

const NPC_CELLS = new Map([
  ['moc-tam', 0],
  ['moc-tam-pham-dang', 0],
  ['tho-nem', 1],
  ['tho-nem-vong-nghi', 1],
  ['tho-nem-di-cung', 1],
  ['ba-lien', 2],
  ['tan-thuong-coc', 3],
  ['lam-do', 4],
  ['te-an-vong-tinh', 5],
  ['tinh-thuong-vong-tinh', 6],
  ['nguoi-trong-ben', 7],
  ['ta-vong-pham-dang', 8],
  ['ta-vong-hai-tram', 8],
]);

export function npcFrameFor(marker, frames) {
  if (marker.kind !== 'npc') return;
  return frames[NPC_CELLS.get(marker.id)];
}

export function measureNpcFrames(pixels, width, height) {
  if (width !== COLUMNS * CELL_WIDTH || height !== ROWS * CELL_HEIGHT || pixels.length !== width * height * 4) return [];

  return Array.from({ length: COLUMNS * ROWS }, (_, index) => {
    const cellLeft = index % COLUMNS * CELL_WIDTH;
    const cellTop = Math.floor(index / COLUMNS) * CELL_HEIGHT;
    let left = CELL_WIDTH, top = CELL_HEIGHT, right = -1, bottom = -1;
    for (let y = 0; y < CELL_HEIGHT; y++) {
      for (let x = 0; x < CELL_WIDTH; x++) {
        const alpha = pixels[((cellTop + y) * width + cellLeft + x) * 4 + 3];
        if (alpha < 50) continue;
        left = Math.min(left, x);
        top = Math.min(top, y);
        right = Math.max(right, x);
        bottom = Math.max(bottom, y);
      }
    }
    if (right < 0) return;
    const frameWidth = right - left + 1;
    const frameHeight = bottom - top + 1;
    return {
      left: cellLeft + left,
      top: cellTop + top,
      width: frameWidth,
      height: frameHeight,
      anchorX: Math.round((CENTER_X - left) * DRAW_SCALE),
      anchorY: Math.round((GROUND_Y - top) * DRAW_SCALE),
      drawWidth: Math.round(frameWidth * DRAW_SCALE),
      drawHeight: Math.round(frameHeight * DRAW_SCALE),
      idlePhase: index * 477,
    };
  });
}

export function readNpcAtlas(image) {
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  if (width !== COLUMNS * CELL_WIDTH || height !== ROWS * CELL_HEIGHT) return [];
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0);
  return measureNpcFrames(context.getImageData(0, 0, width, height).data, width, height);
}

export function npcSpriteContains(frame, marker, point) {
  if (!frame || marker.nonInteractive) return false;
  const left = Math.round(marker.x) - frame.anchorX;
  const top = Math.round(marker.y) - frame.anchorY;
  return point.x >= left && point.x < left + frame.drawWidth &&
    point.y >= top - 1 && point.y < top + frame.drawHeight;
}
