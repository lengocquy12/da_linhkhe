import { creatureFamily } from './actor-art.mjs';
import { drawPixelFx, drawPixelFxInBox } from './pixelfx.mjs';

export const SCHOOL_FX = {
  kiem_tu: {
    strike: { clip: 'slash', scale: .94, offsetY: 8, directed: true },
    pulse: { clip: 'bladeWheel', scale: 1.18 },
    heal: { clip: 'swordWard', scale: 1.04 },
  },
  phap_tu: {
    strike: { clip: 'zap', scale: .68, offsetY: 3, directed: true },
    pulse: { clip: 'thunderclap', scale: .96 },
    heal: { clip: 'charge', scale: 1.02, offsetY: -47 },
  },
  the_tu: {
    strike: { clip: 'blunt', scale: 1, offsetY: 4 },
    pulse: { clip: 'slam', scale: .86 },
    heal: { clip: 'bracer', scale: .87, offsetY: -35, directed: true },
  },
  phu_tu: {
    strike: { clip: 'sealFire', scale: .83, offsetY: 17 },
    pulse: { clip: 'seal', scale: 1.16, offsetY: -29 },
    heal: { clip: 'purify', scale: .47 },
  },
  tran_tu: {
    strike: { clip: 'flagFlash', scale: .64, offsetY: 17 },
    pulse: { clip: 'formation', scale: 1.16 },
    heal: { clip: 'rune', scale: 1.08 },
  },
  ngu_thu: {
    strike: { clip: 'claw', scale: .92, directed: true },
    pulse: { clip: 'feathers', scale: .94, offsetY: -17 },
    heal: { clip: 'bloom', scale: .91 },
  },
};

const MARTIAL_FX = {
  kiem_tu: { lane: 'thrust', lanes: 'thrust', circle: 'bladeWheel' },
  phap_tu: { lane: 'zap', lanes: 'zap', circle: 'starFall', cone: 'thunderclap' },
  the_tu: { guard: 'bracer', circle: 'slam', lane: 'slam', cone: 'slam' },
  phu_tu: { mark: 'seal', circle: 'sealFire', lane: 'seal' },
  tran_tu: { circle: 'formation', triangle: 'formation', square: 'formation', fence: 'rune', lane: 'rune' },
  ngu_thu: { companion: 'claw', circle: 'feathers', lane: 'claw', guard: 'bloom' },
};

const SKILL_FX = {
  cuu_tieu_giang_loi: 'thunderclap',
  thien_hoa_luu_tinh: 'sealFire',
  tinh_mach_phu: 'purify',
  giai_ach_phu: 'purify',
  thien_phong_hoi_dieu: 'feathers',
};

const DIRECTED = new Set(['slash', 'thrust', 'zap', 'bracer', 'claw']);
const ON_BODY = new Set(['slash', 'thrust', 'zap', 'bracer', 'claw', 'blunt', 'seal', 'feathers']);
const point = value => Number.isFinite(value?.x) && Number.isFinite(value?.y);

export function drawMartialPixelFx(fx, age, drawSprite) {
  if (!Object.hasOwn(SCHOOL_FX, fx.path) || !point(fx) || (fx.stage !== 'impact' && fx.stage !== 'zone')) return;
  const life = Math.min(540, fx.duration || 540);
  if (age < 0 || age >= life) return;

  const classFx = SCHOOL_FX[fx.path];
  const skillId = fx.skillId?.split(':').at(-1);
  const clip = SKILL_FX[skillId] ?? MARTIAL_FX[fx.path][fx.shape]
    ?? (fx.stage === 'zone' ? classFx.heal.clip : classFx.strike.clip);
  const origin = { x: fx.fromX, y: fx.fromY };
  const hasOrigin = point(origin);
  const angle = hasOrigin && DIRECTED.has(clip) ? Math.atan2(fx.y - origin.y, fx.x - origin.x) : 0;
  const scale = Math.max(.44, Math.min(1.22, (fx.radius || 45) / 67));
  const progress = age / life;
  const opacity = Math.min(.86, (1 - progress) * 2.6);

  if (fx.shape === 'guard' && hasOrigin) {
    drawSprite(clip, progress, origin.x, origin.y - 30, Math.max(.76, scale), angle, opacity);
    return;
  }
  const centers = fx.centers?.length ? fx.centers : fx.shape === 'fence' && hasOrigin ? [origin, fx] : [fx];
  for (const center of centers) {
    if (!point(center)) continue;
    const size = center.radius ? Math.max(.44, Math.min(1.22, center.radius / 67)) : scale;
    drawSprite(clip, progress, center.x, center.y - (ON_BODY.has(clip) ? 20 : 0), size, angle, opacity);
  }
}

const THEMES = {
  marsh: { circle: 'splash', ring: 'whirlpool', lane: 'spikes', cone: 'sweep' },
  stone: { circle: 'slam', ring: 'quake', lane: 'spikes', cone: 'sweep' },
  water: { circle: 'splash', ring: 'whirlpool', lane: 'waterJet', cone: 'wave' },
  roots: { circle: 'roots', ring: 'roots', lane: 'vine', cone: 'spores' },
  bloodwood: { circle: 'spores', ring: 'roots', lane: 'vine', cone: 'spores' },
  mirror: { circle: 'shards', ring: 'rune', lane: 'beam', cone: 'frostGust' },
  lamp: { circle: 'spiritFlame', ring: 'formation', lane: 'frostGust', cone: 'wave' },
  mist: { circle: 'darkBurst', ring: 'tendrils', lane: 'beam', cone: 'frostGust' },
  venom: { circle: 'acid', ring: 'tendrils', lane: 'tendrils', cone: 'acid' },
  formation: { circle: 'starFall', ring: 'formation', lane: 'beam', cone: 'sweep' },
  wind: { circle: 'gale', ring: 'gale', lane: 'frostGust', cone: 'gale' },
  storm: { circle: 'lightning', ring: 'thunderclap', lane: 'chain', cone: 'chain' },
  beast: { circle: 'rake', ring: 'quake', lane: 'crossCut', cone: 'rake' },
  guardian: { circle: 'crush', ring: 'quake', lane: 'spikes', cone: 'crush' },
  frost: { circle: 'shards', ring: 'frostRing', lane: 'frostGust', cone: 'shade' },
  rift: { circle: 'darkBurst', ring: 'tendrils', lane: 'crossCut', cone: 'shade' },
  flame: { circle: 'emberRing', ring: 'emberRing', lane: 'fireBreath', cone: 'fireBreath' },
};

const FAMILY_THEMES = {
  'lang-suong': 'beast', 'moc-anh': 'roots', 'ban-can': 'roots', 'ham-toa': 'guardian',
  stone: 'guardian', shoal: 'water', tide: 'water', mist: 'frost', rift: 'rift', storm: 'storm',
};

const SPECIES_THEMES = {
  'hoa-mach-linh-tuoc': 'flame',
  'kien-tam-duoc-trung': 'venom',
  'ngu-sac-vu-dieu': 'wind',
  'tam-ky-linh-khoi': 'formation',
  'ho-tran-linh': 'formation',
  'lam-giac-trach-thu': 'marsh',
  'vong-tinh-kinh-khoi': 'mirror',
  'huyet-mieu-duoc-moc': 'bloodwood',
  'cuu-trieu-doan-giao': 'water',
  'minh-dang-hai-tuoc': 'lamp',
  'huyen-san-thach-giap': 'stone',
  'an-vu-song-dien': 'mist',
  'vo-khich-hac-hat': 'venom',
  'hop-luu-tam-ky-khoi': 'formation',
  'thien-mon-van-lang': 'wind',
  'tich-loi-cot-loc': 'storm',
  'duoc-thuyen-ap-luu-thu': 'water',
  'duoc-thuyen-moc-anh': 'roots',
  'dang-tam-thu-xa': 'roots',
  'anh-truyen-thua': 'mirror',
  'ban-can-moc-anh': 'roots',
  'ham-toa-suong-lang': 'stone',
  'thu-luc-thach-khoi': 'stone',
  'hinh-nhan-can-nhip': 'stone',
  'giam-trieu': 'stone',
  'doan-mieu-trieu-kinh': 'water',
  'thach-than-hai-ve': 'water',
  'hu-trieu-anh': 'mist',
  'khich-mon-ve': 'mist',
  'tich-ap-linh-khoi': 'formation',
  'thien-dai-thu': 'wind',
  'phong-dinh-loi-ve': 'storm',
};

export function monsterZonePixelFx(species, zone, artFamily) {
  if (species === 'bach-cot-huyen-giao') {
    const theme = zone.color === '#65d9d0' ? 'water' : zone.color === '#b9abff' ? 'storm' : 'stone';
    return THEMES[theme][zone.shape];
  }
  const theme = SPECIES_THEMES[species] ?? FAMILY_THEMES[artFamily ?? creatureFamily(species)];
  return THEMES[theme]?.[zone.shape];
}

// The caller supplies the same path and local transform used for the encounter warning.
export function drawMonsterZonePixelFx(ctx, atlases, clip, zone, progress) {
  const { shape, radius, length, width, spread } = zone;
  let box;
  if (shape === 'lane') {
    box = { x: 0, y: -width / 2, width: length, height: width };
  } else if (shape === 'cone') {
    const halfWidth = radius * Math.sin(Math.min(Math.PI / 2, spread / 2));
    box = { x: 0, y: -halfWidth, width: radius, height: 2 * halfWidth };
  } else {
    const size = 2 * radius;
    box = { x: -radius, y: -radius, width: size, height: size };
  }
  ctx.save();
  ctx.clip('evenodd');
  ctx.globalAlpha *= .86;
  const painted = drawPixelFxInBox(ctx, atlases, clip, progress, box);
  ctx.restore();
  return painted;
}

const CONTACT_FX = {
  'lang-suong': { clip: 'rake', scale: 1 },
  'moc-anh': { clip: 'thorn', scale: .56 },
  stone: { clip: 'blunt', scale: .79 },
  shoal: { clip: 'splash', scale: .62 },
  mist: { clip: 'shade', scale: .68 },
  rift: { clip: 'crossCut', scale: .76 },
  storm: { clip: 'zap', scale: .68 },
};

export function drawContactPixelFx(ctx, atlases, fx, age) {
  if (!fx.species || !Number.isFinite(fx.fromX) || !Number.isFinite(fx.fromY) || age >= 340) return false;
  const { clip, scale } = CONTACT_FX[creatureFamily(fx.species)] ?? CONTACT_FX['lang-suong'];
  const angle = Math.atan2(fx.y - fx.fromY, fx.x - fx.fromX);
  if (clip === 'splash') return drawPixelFx(ctx, atlases, clip, age / 340, fx.x, fx.y - 12, scale);
  return drawPixelFx(ctx, atlases, clip, age / 340, fx.x, fx.y - 27, scale, angle);
}

export function drawVanishPixelFx(fx, progress, drawSprite) {
  // Let the killing blow land first. Only the particles go above the living actors.
  if (progress < .16) return;
  const normal = fx.rank === 'normal';
  const scale = normal ? 1.14 : fx.rank === 'elite' ? 1.35 : 1.85;
  drawSprite(normal ? 'poof' : 'scatter', (progress - .16) / .84, fx.x, fx.y - 10, scale, 0, .9);
}

export function drawRespawnPixelFx(ctx, atlases, fx, progress) {
  if (!fx.species) return drawPixelFx(ctx, atlases, 'revive', progress, fx.x, fx.y);
  if (fx.rank === 'normal') return drawPixelFx(ctx, atlases, 'gather', progress, fx.x, fx.y);
  return drawPixelFx(ctx, atlases, 'portal', progress, fx.x, fx.y, fx.rank === 'elite' ? 1.22 : 1.72);
}

const PICKUP_FX = {
  common: { clip: 'collect', scale: .86 },
  uncommon: { clip: 'collectJade', scale: 1.08 },
  rare: { clip: 'collectGold', scale: 1.38 },
};

export function drawPickupPixelFx(ctx, atlases, fx, progress, collector) {
  const { clip, scale } = PICKUP_FX[fx.rarity] ?? PICKUP_FX.common;
  // Keep the flash at the drop, then carry the sparks to the collector's hands.
  const travel = Math.max(0, Math.min(1, (progress - .16) / .62));
  const follow = point(collector) && Math.hypot(collector.x - fx.x, collector.y - fx.y) < 200;
  const x = follow ? fx.x + (collector.x - fx.x) * travel : fx.x;
  const y = follow ? fx.y + (collector.y - fx.y - 18) * travel - 15 * Math.sin(Math.PI * travel) : fx.y;
  return drawPixelFx(ctx, atlases, clip, progress, x, y - 12 + 30 * scale, scale);
}
