import { COMBAT_CONDITIONS } from './hud-art.mjs';
import { drawActOneGround } from './act-one-scene.mjs';
import { drawActTwoGround, drawMartialEffect } from './act-two-scene.mjs';
import { drawActThreeGround, drawActThreeMartial } from './act-three-scene.mjs';
import { drawActFourCreature, drawActFourGround, drawActFourHazard, drawActFourIdentity, drawActFourMartial } from './act-four-scene.mjs';
import { drawEndgameCreature, drawEndgameGround, drawEndgameHazard, drawEndgameMartial, endgameBossHeight } from './final-realms-scene.mjs';
import { drawDuocThuyenCreature, drawDuocThuyenMarker, drawDuocThuyenWave, duocThuyenCreatureHeight } from './duoc-thuyen-scene.mjs';
import {
  animationFor, actorFrame, cameraFor, CAMERA_DEPTHS, DEFAULT_DEPTH, creatureAnimationFor, isWalkGate, mapInteractionAt, screenToWorld,
} from './motion.mjs';
import {
  creatureFamily, creatureHeight, creatureSprite, HERO_PATHS, heroSprite, martenSprite,
  NPC_ATLAS, npcFrameFor, npcSpriteContains, readNpcAtlas,
} from './actor-art.mjs';
import { createTerrain } from './terrain.mjs';
import { drawPixelSkill, isClassSchool } from './pixel-effects.mjs';
import { PIXELFX_ATLASES, drawPixelFx, pixelFxReady } from './pixelfx.mjs';
import {
  drawContactPixelFx, drawMartialPixelFx, drawMonsterZonePixelFx, drawPickupPixelFx, drawRespawnPixelFx,
  drawVanishPixelFx, monsterZonePixelFx,
} from './combat-pixelfx.mjs';
import {
  BOSS_ATLAS, BOSS_CELL, BOSS_PHASE_MS, BOSS_RELEASE_MS,
  REGIONAL_BOSS_SPRITES, regionalBossAnimation, regionalBossFrame,
} from './regional-boss-art.mjs';
import { drawRegionalBossAccent } from './regional-boss-effects.mjs';

const FALLBACK_MAP = { width: 1440, height: 960 };
const COLORS = ['#edbc70', '#9df4c2', '#b9dcff', '#ffd2df'];
const NUMBER_LANES = [0, -33, 33, -58, 58];
const LIFE = { basic: 640, strike: 480, pulse: 900, heal: 1080, respawn: 1060, vanish: 600, damage: 1020, hurt: 880, miss: 800, evade: 800, telegraph: 940, monsterCast: BOSS_RELEASE_MS, pickup: 640, loot: 640, phase: 950, status: 650 };
const MARKER_COLOR = { npc: '#ecc299', resource: '#b1e29b', station: '#f8ae73',
  shrine: '#c4c2fc', gate: '#a9e1e8', teleport: '#a5f1d1' };
const NPC_COATS = [
  ['#334b54', '#597d82', '#88a7a0'], ['#544631', '#87633f', '#bb9358'],
  ['#39394f', '#5b597d', '#9590ad'], ['#52404b', '#875765', '#ba8089'],
  ['#354a3e', '#527957', '#93aa69'], ['#534438', '#886e56', '#b5a383'],
];
const MONSTER_RANK = {
  elite: { scale: 1.18, color: '#f9b67c', filter: 'contrast(1.03) saturate(1.08)' },
  boss: { scale: 1.52, color: '#ff9c8f', filter: 'contrast(1.10) saturate(1.08)' },
  'regional-boss': { scale: 1.72, color: '#ffcb8e', filter: 'contrast(1.08) saturate(1.25)' },
  'world-boss': { scale: 2.65, color: '#aee9dc', filter: 'contrast(1.12) saturate(1.08)' },
};
const WORLD_BOSS = 'bach-cot-huyen-giao';
const CREATURE_ATLASES = new Set(['lang-suong', 'moc-anh', 'ban-can', 'ham-toa',
  'stone', 'shoal', 'tide', 'mist', 'rift', 'storm']);
const LOOT_COLORS = { common: '#f3dba2', uncommon: '#9ee1d8', rare: '#ffbc63' };
const PIXEL_QUALITY = { economy: .82, balanced: 1.25, sharp: 2 };
const PATH_COLORS = {
  kiem_tu: '#94ddbd', phap_tu: '#70ddf4', the_tu: '#f5ac62',
  phu_tu: '#ff8d79', tran_tu: '#c4a3ff', ngu_thu: '#d7ee87',
};
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
const lerp = (a, b, ratio) => a + (b - a) * ratio;

const hasSkillTrail = fx => fx.kind === 'strike' || fx.kind === 'pulse' ||
  (fx.kind === 'heal' && isClassSchool(fx.path));
const hasGroundEffect = fx => fx.kind === 'monsterCast' || fx.kind === 'martial' || hasSkillTrail(fx) ||
  fx.kind === 'vanish' || (fx.kind === 'respawn' && fx.rank !== 'normal');

function monsterVisual(actor) {
  const kind = actor.kind || actor.species;
  const giant = kind === WORLD_BOSS || actor.rank === 'world-boss';
  const regionalArt = REGIONAL_BOSS_SPRITES[kind];
  const family = CREATURE_ATLASES.has(actor.artFamily) ? actor.artFamily
    : giant ? 'tide' : creatureFamily(kind, actor.sprite);
  const rank = MONSTER_RANK[giant ? 'world-boss' : regionalArt ? 'regional-boss' : actor.rank];
  return {
    family, giant, rank, regionalArt,
    atlas: kind === WORLD_BOSS ? WORLD_BOSS : family,
    height: regionalArt ? Math.round(BOSS_CELL.anchorY * regionalArt.scale)
      : duocThuyenCreatureHeight(kind) ?? endgameBossHeight(kind) ?? creatureHeight(family) * (rank?.scale ?? 1),
  };
}

function loadImage(url) {
  const image = new Image();
  image.src = url;
  return image;
}

function cutFrames(image, rows, first, count) {
  const buffer = document.createElement('canvas');
  buffer.width = image.naturalWidth;
  buffer.height = image.naturalHeight;
  const context = buffer.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0);
  const width = Math.floor(buffer.width / 4);
  const height = Math.floor(buffer.height / rows);
  return Array.from({ length: count }, (_, offset) => {
    const index = first + offset;
    const left = index % 4 * width;
    const top = Math.floor(index / 4) * height;
    const data = context.getImageData(left, top, width, height).data;
    let x0 = width, y0 = height, x1 = -1, y1 = -1;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (data[(y * width + x) * 4 + 3] < 50) continue;
        x0 = Math.min(x, x0); y0 = Math.min(y, y0);
        x1 = Math.max(x, x1); y1 = Math.max(y, y1);
      }
    }
    if (x1 < 0) return null;
    return {
      x: left + x0, y: top + y0, w: x1 - x0 + 1, h: y1 - y0 + 1,
      anchorX: width / 2 - x0, top: y0, bottom: y1 + 1,
    };
  });
}

function loadAtlas(url, rows, count, alignFeet = false) {
  const image = loadImage(url);
  const atlas = { image, frames: [], height: 1, floor: 0 };
  const decode = () => {
    atlas.frames = cutFrames(image, rows, 0, count);
    const idle = atlas.frames.slice(0, 4).filter(Boolean);
    atlas.height = Math.max(1, ...idle.map(frame => frame.h));
    atlas.floor = alignFeet && idle.length
      ? idle.map(frame => frame.bottom).sort((a, b) => a - b)[Math.floor(idle.length / 2)] : 0;
  };
  if (image.complete && image.naturalWidth) decode();
  else image.addEventListener('load', decode, { once: true });
  return atlas;
}

function atlasFrame(ctx, atlas, index, x, y, height, facing) {
  const frame = atlas.frames[index];
  if (!frame) return false;
  const scale = height / atlas.height;
  const baseline = atlas.floor ? atlas.floor - frame.top : frame.h;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (facing < 0) ctx.scale(-1, 1);
  ctx.drawImage(atlas.image, frame.x, frame.y, frame.w, frame.h,
    -Math.round(frame.anchorX * scale), -Math.round(baseline * scale),
    Math.round(frame.w * scale), Math.round(frame.h * scale));
  ctx.restore();
  return true;
}

function paintedFrame(ctx, frame, x, y, scale, facing, anchorX, anchorY) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (facing < 0) ctx.scale(-1, 1);
  ctx.drawImage(frame, -Math.round(anchorX * scale), -Math.round(anchorY * scale),
    Math.round(frame.width * scale), Math.round(frame.height * scale));
  ctx.restore();
}

export function createRenderer(canvas, minimap) {
  const ctx = canvas.getContext('2d');
  const radar = minimap.getContext('2d');
  const mapImage = loadImage('/valley-pixel.png');
  const noviceAtlas = loadAtlas('/hero-van-trieu.png', 3, 12);
  const npcAtlas = loadImage(NPC_ATLAS);
  const pixelfxAtlases = {};
  let npcFrames = [];
  const decodeNpcAtlas = () => {
    npcFrames = readNpcAtlas(npcAtlas);
  };
  if (npcAtlas.complete && npcAtlas.naturalWidth) decodeNpcAtlas();
  else npcAtlas.addEventListener('load', decodeNpcAtlas, { once: true });
  const heroAtlases = new Map();
  const creatureAtlases = new Map();
  const regionalAtlases = new Map();
  const portraits = new WeakMap();
  const actors = new Map();
  const effects = new Map();
  const spellSprites = [];
  const terrainCache = new Map();
  let pixelQuality = 'balanced';
  let world = FALLBACK_MAP;
  let mapKey = '';
  let markers = [];
  let trial, waterTrial;
  let story;
  let duocThuyen;
  let duocWaveEnds = 0;
  let actTwo;
  let actThree;
  let actFour;
  let endgame;
  let holdZone;
  let view = { width: 1, height: 1, depth: DEFAULT_DEPTH };
  let focus = { x: 728, y: 530 };
  let camera = cameraFor(world, view, focus);
  let selfId, selectedId, selectedMarker, groundMark, guide;
  let lastFrame = performance.now();
  let shakeAt = -2000;
  let shakeOffset = 0;
  let lastRadar = 0;
  let labels = [];
  let markerLabels = [];
  let graphics = 'base', layer, generation = 0, onMode, suspended = false;
  let owned;

  function releaseLayer() {
    generation++;
    owned = undefined;
    layer?.dispose();
    layer = undefined;
  }

  function fallback() {
    releaseLayer();
    graphics = 'base';
    loadPixelFx();
    onMode?.(graphics, 'Đã trở về đồ họa gốc · Không thể dùng WebGL.');
  }

  async function loadLayer() {
    if (suspended || !selfId || world.id !== 'coc-lam-vu' || reducedMotion ||
        pixelQuality === 'economy' || !['b', 'c'].includes(graphics)) return;
    const ticket = ++generation;
    try {
      const { createGfx } = await import('./gfx-01.mjs');
      if (ticket !== generation) return;
      layer = createGfx(graphics, pixelfxAtlases, () => {
        if (ticket === generation) fallback();
      });
    } catch {
      if (ticket === generation) fallback();
    }
  }

  function setGraphics(mode, notify) {
    if (!['base','low','b','c'].includes(mode)) return;
    onMode = notify;
    if (mode === graphics) return;
    releaseLayer();
    graphics = mode;
    resize();
    loadPixelFx();
    loadLayer();
    onMode?.(mode, ['b','c'].includes(mode) && (reducedMotion || pixelQuality === 'economy')
      ? 'Đang giảm chuyển động hoặc dùng Tiết kiệm · Giữ Canvas.' : undefined);
  }

  function loadPixelFx() {
    if (reducedMotion || pixelQuality === 'economy') return;
    pixelfxAtlases.player ??= loadImage(PIXELFX_ATLASES.player);
    if (world.settlement) return;
    pixelfxAtlases.hunt ??= loadImage(PIXELFX_ATLASES.hunt);
    pixelfxAtlases.terrain ??= loadImage(PIXELFX_ATLASES.terrain);
    pixelfxAtlases.energy ??= loadImage(PIXELFX_ATLASES.energy);
  }

  function heroAtlas(path) {
    if (!heroAtlases.has(path)) heroAtlases.set(path, loadAtlas('/art/' + path + '.png', 4, 16, true));
    return heroAtlases.get(path);
  }

  function creatureAtlas(family) {
    if (!creatureAtlases.has(family)) creatureAtlases.set(family, loadAtlas('/art/' + family + '.png', 3, 12, true));
    return creatureAtlases.get(family);
  }

  function paintPortrait(target, path) {
    if (!target || !HERO_PATHS.includes(path)) return false;
    const context = target.getContext('2d');
    if (!context) return false;
    const atlas = heroAtlas(path);
    context.clearRect(0, 0, target.width, target.height);
    context.imageSmoothingEnabled = false;
    const ready = atlasFrame(context, atlas, 0, target.width / 2, target.height - 3, target.height * .85, 1);
    if (!ready) {
      const scale = Math.min(target.width / 63, target.height / 87);
      paintedFrame(context, heroSprite(path, 0), target.width / 2, target.height - 3, scale, 1, 73, 98);
      if (portraits.get(target) !== path) {
        portraits.set(target, path);
        atlas.image.addEventListener('load', () => {
          if (portraits.get(target) === path) paintPortrait(target, path);
        }, { once: true });
      }
    }
    return ready;
  }

  function terrainImage() {
    if (!world.id) return mapImage;
    const original = world.id === 'coc-lam-vu' && mapImage.complete && mapImage.naturalWidth ? mapImage : undefined;
    const key = mapKey + (original ? ':with-core' : '');
    let terrain = terrainCache.get(key);
    if (!terrain) {
      terrain = createTerrain(world, markers, original);
      if (terrainCache.size >= 3) terrainCache.delete(terrainCache.keys().next().value);
    } else {
      terrainCache.delete(key);
    }
    terrainCache.set(key, terrain);
    return terrain;
  }

  function drawTerrainViewport() {
    const image = terrainImage();
    const sourceWidth = image.naturalWidth ?? image.width;
    const sourceHeight = image.naturalHeight ?? image.height;
    if (image.complete === false || !sourceWidth || !sourceHeight) return;
    const sx = sourceWidth / world.width, sy = sourceHeight / world.height;
    const left = Math.max(0, Math.floor(camera.x * sx) - 2);
    const top = Math.max(0, Math.floor(camera.y * sy) - 2);
    const right = Math.min(sourceWidth, Math.ceil((camera.x + camera.width) * sx) + 2);
    const bottom = Math.min(sourceHeight, Math.ceil((camera.y + camera.height) * sy) + 2);
    const width = right - left, height = bottom - top;
    if (width > 0 && height > 0) {
      ctx.drawImage(image, left, top, width, height, left / sx, top / sy, width / sx, height / sy);
    }
  }

  function inView(point, margin) {
    return point.x >= camera.x - margin && point.x <= camera.x + camera.width + margin &&
      point.y >= camera.y - margin && point.y <= camera.y + camera.height + margin;
  }

  function clearScene() {
    releaseLayer();
    spellSprites.length = 0;
    actors.clear();
    effects.clear();
    selectedId = undefined;
    selectedMarker = guide = undefined;
    groundMark = undefined;
    markers = [];
    markerLabels = [];
    trial = undefined;
    story = undefined;
    duocThuyen = undefined;
    duocWaveEnds = 0;
    actTwo = undefined;
    actThree = undefined;
    actFour = undefined;
    endgame = undefined;
    holdZone = undefined;
    shakeAt = -2000;
    shakeOffset = 0;
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, PIXEL_QUALITY[pixelQuality], graphics === 'low' ? 1 : 2);
    view = { ...view, width: Math.max(1, bounds.width), height: Math.max(1, bounds.height), pixelRatio };
    canvas.width = Math.max(1, Math.round(view.width * pixelRatio));
    canvas.height = Math.max(1, Math.round(view.height * pixelRatio));
    camera = cameraFor(world, view, focus);
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  function sync(scene) {
    world = scene.map;
    const incomingMap = [world.id || world.name, world.theme, world.width, world.height].join(':');
    const first = selfId !== scene.self || mapKey !== incomingMap;
    if (first) {
      clearScene();
      loadPixelFx();
    }
    mapKey = incomingMap;
    selfId = scene.self;
    if (first || suspended) {
      suspended = false;
      loadLayer();
    }
    markers = scene.campaign?.markers ?? [];
    trial = scene.campaign?.trial;
    waterTrial = scene.campaign?.p0c && scene.campaign.realm === 0 && trial?.status === 'active';
    story = scene.campaign?.story;
    duocThuyen = scene.campaign?.duocThuyen;
    actTwo = scene.campaign?.actTwo;
    actThree = scene.campaign?.actThree;
    actFour = scene.campaign?.actFour;
    endgame = scene.campaign?.endgame;
    const now = performance.now();
    duocWaveEnds = now + (duocThuyen?.wave?.remainingMs ?? 0);
    const holding = scene.campaign?.holdZone ?? duocThuyen?.hold;
    if (holding && holding.remainingMs > 0) {
      const same = holdZone?.x === holding.x && holdZone?.y === holding.y && holdZone?.name === holding.name;
      holdZone = {
        ...holding, endsAt: now + holding.remainingMs,
        duration: same ? holdZone.duration : holding.remainingMs,
      };
    } else holdZone = undefined;
    const ids = new Set();
    for (const actor of [...scene.monsters, ...scene.players]) {
      ids.add(actor.id);
      let pose = actors.get(actor.id);
      if (!pose) {
        pose = { x: actor.x, y: actor.y, movingUntil: 0, moveAt: now, actor };
        actors.set(actor.id, pose);
      }
      const delta = Math.hypot(pose.actor.x - actor.x, pose.actor.y - actor.y);
      if ((actor.moving || delta > 1) && now >= pose.movingUntil && !pose.actor.moving) pose.moveAt = now;
      if (delta > 1) pose.movingUntil = now + 120;
      if (delta > 205) { pose.x = actor.x; pose.y = actor.y; }
      if (actor.intent?.remainingMs > 0) {
        if (pose.intentName !== actor.intent.name || !pose.intentEnds) {
          pose.intentLength = actor.intent.durationMs || actor.intent.windup || actor.intent.remainingMs;
        }
        pose.intentEnds = now + actor.intent.remainingMs;
        pose.intentName = actor.intent.name;
      } else {
        pose.intentEnds = 0;
        pose.intentName = undefined;
      }
      if (Number.isFinite(actor.attackAge)) pose.monsterAttackAt = now - actor.attackAge;
      pose.actor = actor;
    }
    for (const id of actors.keys()) if (!ids.has(id)) actors.delete(id);
    const self = actors.get(selfId);
    if (first && self) {
      focus = { x: self.x, y: self.y };
      camera = cameraFor(world, view, focus);
    }

    const idsFx = new Set(scene.effects.map(effect => effect.id));
    for (const id of effects.keys()) if (!idsFx.has(id)) effects.delete(id);
    for (const effect of scene.effects) {
      if (effects.has(effect.id)) continue;
      const nowFx = now - Math.max(0, Number(effect.age) || 0);
      let lane = 0;
      const floating = ['damage', 'hurt', 'miss', 'evade'].includes(effect.kind);
      if (floating) {
        const occupied = new Set();
        for (const previous of effects.values()) {
          if (previous.lane === undefined || nowFx - previous.start > 440) continue;
          if (Math.hypot(effect.x - previous.x, effect.y - previous.y) < 88) occupied.add(previous.lane);
        }
        while (occupied.has(lane)) lane++;
      }
      effects.set(effect.id, { ...effect, start: nowFx, lane: floating ? lane : undefined });
      const pose = actors.get(effect.actorId);
      if (pose && effect.kind === 'martial' && (effect.stage === 'windup' || effect.stage === 'impact')) {
        pose.actionAt = nowFx;
        pose.action = effect.shape === 'guard' ? 'heal' : 'pulse';
        pose.windupMs = effect.duration;
      }
      if (pose && ['basic', 'pulse', 'strike', 'heal'].includes(effect.kind)) {
        pose.actionAt = nowFx;
        pose.action = effect.kind;
        pose.windupMs = effect.windup;
      }
      if (pose && !effect.statusId && (effect.kind === 'damage' || effect.kind === 'hurt')) {
        pose.hitAt = nowFx + (effect.echo ? 0 : effect.skill === 'pulse' ? 210 : effect.skill === 'basic' ? 0 : 50);
      }
      if (pose && effect.kind === 'phase') pose.phaseAt = nowFx;
      if (pose && effect.kind === 'monsterCast') pose.monsterCastAt = nowFx;
      if (effect.actorId === selfId && !effect.statusId && ['pulse', 'strike', 'hurt'].includes(effect.kind)) shakeAt = nowFx;
    }
  }

  function pointer(clientX, clientY, mode) {
    const bounds = canvas.getBoundingClientRect();
    const point = screenToWorld({ x: clientX - bounds.left - shakeOffset, y: clientY - bounds.top }, camera);
    if (mode === 'ally') {
      let ally;
      let closest = Math.max(37, 23 / camera.zoom);
      for (const pose of actors.values()) {
        if (pose.actor.kind || pose.actor.reviveIn || !inView(pose, 55)) continue;
        const gap = Math.hypot(point.x - pose.x, point.y - (pose.y - 19));
        if (gap < closest) { closest = gap; ally = pose.actor.id; }
      }
      return { point, ally };
    }
    const marker = mapInteractionAt(point, markers, markerLabels);
    if (marker) return { point, marker };
    // A cropped sprite can extend beyond the standard NPC hit area.
    const sprite = markers.find(item => npcSpriteContains(npcFrameFor(item, npcFrames), item, point));
    if (sprite) return { point, marker: sprite.id };
    let target;
    let closest = 49;
    for (const pose of actors.values()) {
      if (!pose.actor.kind) continue;
      if (!inView(pose, 300)) continue;
      const { rank, height, giant } = monsterVisual(pose.actor);
      const scale = rank?.scale ?? 1;
      const depth = point.y - (pose.y - height * .44);
      const span = point.x - pose.x;
      const distance = Math.hypot(span / (scale * (giant ? 1.22 : 1)), depth * 89 / height);
      if (distance < closest) { closest = distance; target = pose.actor.id; }
    }
    return { point, target };
  }

  function ellipse(x, y, rx, ry, { fill, stroke, width = 2 }) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = width; ctx.strokeStyle = stroke; ctx.stroke(); }
  }

  function label(text, x, y, color, size = 15, weight = 700) {
    ctx.font = weight + ' ' + size + 'px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#142017';
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  function nameplate(text, x, y, color, size, priority, markerId, aboveSprite = false) {
    labels.push({ text, x, y, color, size, priority, markerId, aboveSprite });
  }

  function drawNameplates() {
    const rows = [];
    const hero = actors.get(selfId);
    if (hero) rows.push({ left: hero.x - 23, right: hero.x + 23, top: hero.y - 83, bottom: hero.y + 3 });
    markerLabels = [];
    for (const item of labels.sort((a, b) => b.priority - a.priority || a.y - b.y)) {
      const { text, x, y, color, priority } = item;
      const size = Math.max(item.size, Math.ceil((priority >= 4 ? 12 : 10) / camera.zoom));
      ctx.font = '700 ' + size + 'px "Segoe UI", sans-serif';
      const half = ctx.measureText(text).width / 2 + 3;
      if (x + half < camera.x || x - half > camera.x + camera.width ||
        y < camera.y + 12 || y > camera.y + camera.height) continue;
      const line = Math.max(16, size + 3);
      const offsets = priority >= 3 ? [0, -line, -2 * line, line, -3 * line] : [0, -line, line];
      for (const offset of offsets) {
        if (item.aboveSprite && offset > 0) continue;
        const top = y + offset - size;
        const bottom = y + offset + 3;
        if (rows.some(row => x + half > row.left && x - half < row.right && bottom > row.top && top < row.bottom)) continue;
        rows.push({ left: x - half, right: x + half, top, bottom });
        if (item.markerId) {
          markerLabels.push({ id: item.markerId, left: x - half - 4, right: x + half + 4,
            top: top - 3, bottom: bottom + 3 });
        }
        label(text, x, y + offset, color, size);
        break;
      }
    }
  }

  function pixelProps(rects) {
    for (const [color, left, top, width, height] of rects) {
      ctx.fillStyle = color;
      ctx.fillRect(left, top, width, height);
    }
  }

  function drawHero(actor, animation, time, x, y, height, facing) {
    if (HERO_PATHS.includes(actor.path)) {
      if (atlasFrame(ctx, heroAtlas(actor.path), animation.index, x, y, height, facing)) {
        if (actor.path === 'ngu_thu') {
          paintedFrame(ctx, martenSprite(animation.index), x, y + 2, height / 87, facing, 64, 54);
        }
        return;
      }
    } else {
      const index = actorFrame({
        moving: animation.state === 'walk',
        castAt: ['basic', 'ability'].includes(animation.state) ? time - animation.progress * 380 : undefined,
      }, time);
      if (atlasFrame(ctx, noviceAtlas, index, x, y, height, facing)) return;
    }
    paintedFrame(ctx, heroSprite(actor.path, animation.index), x, y, height / 87, facing, 73, 98);
  }

  function drawCreature(actor, visual, index, x, y) {
    if (actor.kind === 'anh-truyen-thua') {
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.scale(actor.facing < 0 ? -1 : 1, 1);
      const hover = Math.round(index / 2) % 4;
      const hands = actor.intent ? '#ffcc91' : '#adecda';
      pixelProps([
        ['#2c4f49', -16, -16, 32, 8], ['#659e8a', -12, -16, 24, 2],
        ['#263a49', -10, -53 - hover, 20, 38], ['#3c6670', -7, -49 - hover, 14, 28],
        ['#365b5e', -17, -52 - hover, 34, 12], ['#9ddfd2', -13, -50 - hover, 26, 3],
        ['#355460', -9, -72 - hover, 18, 19], ['#8abfac', -7, -68 - hover, 14, 10],
        ['#e7f4ca', -3, -66 - hover, 9, 3], ['#739a92', -18, -45 - hover, 5, 23],
        [hands, -19, -28 - hover, 7, 8], [hands, 13, -28 - hover, 7, 8],
        ['#bbc99d', -3, -45 - hover, 6, 12], ['#e8f2c5', -1, -42 - hover, 5, 5],
      ]);
      ctx.restore();
      return;
    }
    if (actor.kind === 'dang-tam-thu-xa') {
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.scale(actor.facing < 0 ? -1 : 1, 1);
      const lift = actor.intent ? 13 : Math.round(index / 2) % 4;
      const lamp = actor.intent ? '#fff2b2' : '#88d6bc';
      pixelProps([
        ['#24332f', -23, -2, 44, 4], ['#33493b', -15, -20, 7, 20], ['#314439', 7, -17, 8, 17],
        ['#4c4c39', -15, -46, 28, 27], ['#776452', -12, -44, 21, 24], ['#a18d6b', -8, -40, 12, 5],
        ['#2a443f', -19, -58, 34, 13], ['#685844', -16, -55, 28, 9], ['#b4a377', -9, -51, 14, 5],
        ['#263d36', -10, -75, 18, 20], ['#668a75', -8, -73, 14, 15], [lamp, -4, -68, 8, 5],
        ['#2f4f3c', -26, -44, 12, 25], ['#537350', -24, -43, 6, 18], ['#3a5242', 11, -45 - lift, 15, 26],
        ['#82715d', 24, -58 - lift, 5, 31], ['#31473e', 20, -62 - lift, 14, 16],
        ['#9f8c64', 21, -60 - lift, 12, 13], [lamp, 24, -58 - lift, 7, 9], ['#fcf5d4', 27, -54 - lift, 3, 5],
      ]);
      ctx.restore();
      return;
    }
    if (actor.kind === 'hinh-nhan-can-nhip') {
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.scale(actor.facing < 0 ? -1 : 1, 1);
      const arm = actor.intent ? -53 : -31;
      pixelProps([
        ['#292629', -20, -8, 40, 10], ['#61523e', -16, -13, 32, 8],
        ['#554132', -8, -52, 16, 42], ['#946849', -6, -48, 7, 32],
        ['#362e2b', -18, -53, 36, 20], ['#b58653', -16, -52, 32, 15],
        ['#627772', -11, -48, 22, 6], ['#9cae8d', -5, -47, 10, 3],
        ['#362e2b', -12, -71, 24, 18], ['#9a7350', -10, -68, 20, 14],
        ['#e6bc7a', 3, -64, 6, 3], ['#603b37', -16, -35, 31, 6],
        ['#4c342a', 12, arm, 24, 9], ['#bc8b51', 16, arm, 20, 5],
        ['#efcf8a', 32, arm - 1, 6, 9],
      ]);
      ctx.restore();
      return;
    }
    const { atlas, family, height } = visual;
    if (atlasFrame(ctx, creatureAtlas(atlas), index, x, y, height, actor.facing)) return;
    paintedFrame(ctx, creatureSprite(family, index, actor.kind), x, y,
      height / (creatureHeight(family) + 5), actor.facing, 70, 94);
  }

  function drawRegionalBoss(art, pose, x, y, facing = 1) {
    if (!regionalAtlases.has(art.url)) regionalAtlases.set(art.url, loadImage(art.url));
    const image = regionalAtlases.get(art.url);
    ctx.save();
    ctx.translate(Math.round(x + pose.x * facing), Math.round(y + pose.y));
    if (facing < 0) ctx.scale(-1, 1);
    if (pose.angle) ctx.rotate(pose.angle);
    if (image.naturalWidth === BOSS_ATLAS.width && image.naturalHeight === BOSS_ATLAS.height) {
      const frame = regionalBossFrame(pose.index);
      ctx.drawImage(image, frame.x, frame.y, frame.width, frame.height,
        -Math.round(frame.anchorX * art.scale), -Math.round(frame.anchorY * art.scale),
        Math.round(frame.width * art.scale), Math.round(frame.height * art.scale));
    } else {
      // The ground marker stays usable while the area's unique atlas is loading.
      ctx.fillStyle = '#25222b';
      ctx.fillRect(-26, -27, 52, 27);
      ctx.fillStyle = art.color;
      ctx.fillRect(-22, -33, 9, 22);
      ctx.fillRect(13, -33, 9, 22);
      ctx.fillRect(-12, -24, 24, 10);
    }
    ctx.restore();
  }

  function drawActor(pose, time) {
    const { actor, x, y, actionAt, action, windupMs, hitAt } = pose;
    const monster = Boolean(actor.kind);
    const self = actor.id === selfId;
    const target = actor.id === selectedId;
    const frozen = actor.statuses?.some(status => status.id === 'freeze');
    const moving = !frozen && (time < pose.movingUntil || Boolean(actor.moving));
    const tint = COLORS[(actor.number || 0) % COLORS.length];
    const visual = monster ? monsterVisual(actor) : null;
    const family = visual?.family;
    const rank = visual?.rank;
    const regionalArt = visual?.regionalArt;
    const spriteHeight = visual?.height ?? 85;
    const hurt = time - hitAt;
    const flashing = hurt >= 0 && hurt < 195;
    const exposed = actor.exposedFor > 0;
    const uncertainIdentity = (actor.mirage || actor.mirageHidden) && !(actor.revealedFor > 0);

    ctx.save();
    ctx.globalAlpha = actor.hp > 0 ? 1 : .28;
    const footing = regionalArt ? 40 * regionalArt.scale : monster ? 24 * (rank?.scale ?? 1) : 22;
    const groundDepth = visual?.giant ? 27 : regionalArt ? 15 : 9;
    ellipse(x, y + 2, footing, groundDepth, { fill: '#131c17a6' });
    if (rank) {
      ctx.setLineDash(visual?.giant ? [13, 7] : regionalArt ? [8, 4] : [4, 5]);
      ellipse(x, y + 2, footing + 7, groundDepth + 4, {
        stroke: regionalArt && actor.phase === 2 ? regionalArt.color : rank.color, width: visual?.giant || regionalArt ? 3 : 2,
      });
      ctx.setLineDash([]);
    }
    if (actor.armored && !uncertainIdentity) {
      ellipse(x, y + 2, footing + 15, groundDepth + 10, { stroke: '#a1e6dd', width: 2 });
    }
    if (target || self) ellipse(x, y + 2, target ? footing + 6 : 23, 10, { stroke: target ? '#ffd480' : '#cae9a6', width: 2 });
    if (moving && !reducedMotion && Math.floor(time / 105) % 4 === 1) {
      ellipse(x - actor.facing * 12, y + 2, 10, 3, { fill: '#eed3a55c' });
    }
    ctx.save();
    if (flashing && pixelQuality !== 'economy') {
      ctx.shadowBlur = 10;
      ctx.shadowColor = monster ? '#fff1a9' : '#ffa38e';
      ctx.filter = 'brightness(1.4)';
    } else if (rank && !regionalArt && pixelQuality === 'sharp') {
      ctx.filter = rank.filter;
    }
    const hover = ['moc-anh', 'mist', 'tide', 'storm'].includes(family) && !reducedMotion
      ? Math.sin((time + pose.actor.x * 9) / 240) * 4 : 0;
    const push = flashing && !reducedMotion ? (1 - hurt / 195) * 7 * -actor.facing : 0;
    let bossMotion, bossPhaseAge;
    if (regionalArt) {
      bossPhaseAge = time - pose.phaseAt;
      bossMotion = regionalBossAnimation(regionalArt, {
        phase: actor.phase,
        remainingMs: actor.intent ? Math.max(0, pose.intentEnds - time) : undefined,
        windupMs: pose.intentLength,
        castAge: time - (pose.monsterCastAt ?? pose.monsterAttackAt),
        phaseAge: bossPhaseAge,
        moving,
        moveAge: time - (pose.moveAt ?? time),
        lowMotion: reducedMotion,
      }, time);
      drawRegionalBoss(regionalArt, bossMotion, x + push, y, actor.facing);
    } else if (family) {
      const intent = actor.intent ? {
        ...actor.intent, remainingMs: Math.max(0, pose.intentEnds - time), durationMs: pose.intentLength,
      } : undefined;
      const attackAge = time - (pose.monsterCastAt ?? pose.monsterAttackAt);
      const frame = creatureAnimationFor({ family, moving, intent, attackAge: time - pose.monsterAttackAt }, time);
      const motion = { x: x + push, y, frame, moving,
        lowMotion: reducedMotion || pixelQuality === 'economy', windup: Boolean(intent?.remainingMs > 0),
        release: attackAge >= 0 && attackAge < 240 };
      if (!drawDuocThuyenCreature(ctx, actor, motion) &&
          !drawEndgameCreature(ctx, actor, motion) && !drawActFourCreature(ctx, actor, motion)) {
        drawCreature(actor, visual, frame, x + push, y - hover);
      }
    } else {
      const animation = animationFor({ path: actor.path, moving, actionAt, action, windupMs }, time);
      drawHero(actor, animation, time, x + push, y, spriteHeight, actor.facing);
    }
    ctx.restore();
    if (bossMotion) {
      const accents = {
        species: actor.kind, x, y,
        width: BOSS_CELL.width * regionalArt.scale, height: spriteHeight * .86,
        facing: actor.facing, phase: actor.phase, lowMotion: reducedMotion || pixelQuality === 'economy',
      };
      if (actor.phase === 2 && bossPhaseAge >= 0 && bossPhaseAge < BOSS_PHASE_MS) {
        drawRegionalBossAccent(ctx, { ...accents, state: 'phase', progress: bossPhaseAge / BOSS_PHASE_MS });
      }
      if (bossMotion.state === 'windup' || bossMotion.state === 'release') {
        drawRegionalBossAccent(ctx, { ...accents, state: bossMotion.state, progress: bossMotion.progress });
      }
    }
    if (!monster && actor.shield > 0) {
      const shieldColor = PATH_COLORS[actor.path] || '#94ddbd';
      ellipse(x, y - 36, 34, 45, { stroke: shieldColor, width: 2 });
      ellipse(x, y + 2, 32, 10, { stroke: shieldColor, width: 2 });
    }

    if (!uncertainIdentity && actor.hp > 0 && actor.statuses?.length) {
      const gap = 15;
      const start = x - gap * (actor.statuses.length - 1) / 2;
      actor.statuses.forEach((status, index) => drawStatusGlyph(status.id, start + index * gap, y - 14));
    }
    if (monster) drawActFourIdentity(ctx, actor, x, y);
    if (monster && !uncertainIdentity && (target || rank || actor.hp < actor.maxHp)) {
      const barWidth = rank ? Math.round(51 * rank.scale) : 54;
      const left = x - barWidth / 2, top = y - spriteHeight - 11;
      ctx.fillStyle = '#171911'; ctx.fillRect(left - 1, top - 1, barWidth + 2, 7);
      ctx.fillStyle = exposed ? '#78d0bd' : visual.giant ? '#4a9f95' : rank ? '#b35042' : '#9a392d';
      ctx.fillRect(left, top, barWidth * actor.hp / actor.maxHp, 5);
      if (visual.giant) {
        ctx.fillStyle = '#cee8d6';
        for (const threshold of [.35, .70]) ctx.fillRect(left + barWidth * threshold, top - 2, 2, 9);
      }
      nameplate(actor.name, x, top - 5, target ? '#ffda99' : rank ? rank.color : '#ffcdba',
        visual.giant ? 19 : rank ? 15 : 13, target || visual.giant ? 5 : 3);
      if (exposed) nameplate('Lộ sơ hở', x, top - 27, '#b6eddb', 12, 4);
      else if (visual.giant || actor.rank === 'regional-boss' || actor.kind === 'duoc-thuyen-ap-luu-thu') {
        const phase = actor.phase ?? (actor.hp / actor.maxHp <= .35 ? 3 : actor.hp / actor.maxHp <= .7 ? 2 : 1);
        const title = actor.intent?.phaseName || actor.phaseName;
        nameplate(title ? 'Pha ' + phase + ' · ' + title : (visual.giant ? 'Boss thế giới' : 'Boss vùng') + ' · Pha ' + phase,
          x, top - 29, '#bce9d8', 13, 4);
      }
    } else if (!monster) {
      nameplate(actor.name, x, y - spriteHeight - (self ? 14 : 5), self ? '#f9d495' : tint, 15, self ? 4 : 2);
    }
    ctx.restore();
  }

  function silhouette(color, points) {
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let index = 2; index < points.length; index += 2) ctx.lineTo(points[index], points[index + 1]);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  const statusSilhouettes = {
    burn: [-5, 4, -6,-1, -3,-3, -1,-8, 3,-4, 6,-1, 5,4, 2,6, -2,6],
    poison: [0,-8, 3,-3, 6,0, 5,4, 2,6, -3,5, -6,2, -4,-2],
    chill: [0,-7, 6,-1, 4,4, 0,7, -5,3, -6,-2],
    freeze: [-6,5, -5,-2, -2,-6, 1,-2, 4,-7, 7,1, 7,5],
  };

  function drawStatusGlyph(id, x, y, scale = 1) {
    const shape = statusSilhouettes[id];
    if (!shape) return;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(scale, scale);
    const color = COMBAT_CONDITIONS[id].color;
    ctx.fillStyle = '#131d1ced';
    ctx.fillRect(-8, -9, 16, 17);
    silhouette(color, shape);
    ctx.fillStyle = id === 'burn' ? '#fff3a3' : '#f4ffff';
    ctx.fillRect(-1, id === 'burn' ? 0 : -1, 2, 3);
    ctx.restore();
  }

  function drawStatusImpact(fx, progress, lowMotion) {
    const actor = actors.get(fx.targetId);
    const x = actor?.x ?? fx.x;
    const y = actor?.y ?? fx.y;
    const color = COMBAT_CONDITIONS[fx.statusId]?.color;
    if (!color) return;
    if (fx.stage === 'resist') {
      label('Kháng Băng Phong', x, y - 57 - (lowMotion ? 0 : 9 * progress), color, 13, 800);
      return;
    }
    if (fx.stage === 'apply') drawStatusGlyph(fx.statusId, x, y - 27 - (lowMotion ? 0 : 11 * progress), 1.15);
    else if (fx.stage === 'cleanse') label('Giải Độc', x, y - 48, '#e5f8ba', 13, 800);
    if (lowMotion) return;
    const radius = 8 + 18 * progress;
    for (const [dx, dy] of [[-1,-.25],[1,-.25],[.6,.54],[-.6,.54]]) {
      const span = fx.statusId === 'freeze' || fx.statusId === 'chill' ? 4 : 2;
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x + dx * radius), Math.round(y - 13 + dy * radius), span, span);
    }
  }

  function drawNpcSprite(marker, sprite, time, lowMotion) {
    const { x, y } = marker;
    const breath = !lowMotion && Math.sin((time + sprite.idlePhase) / 460) > .55 ? 1 : 0;
    ellipse(x, y + 2, 20, 6, { fill: '#222a1e98' });
    ctx.drawImage(npcAtlas, sprite.left, sprite.top, sprite.width, sprite.height,
      Math.round(x) - sprite.anchorX, Math.round(y) - sprite.anchorY - breath,
      sprite.drawWidth, sprite.drawHeight + breath);
  }

  function drawNpc(marker) {
    const { x, y } = marker;
    const keeper = marker.id.startsWith('moc-tam');
    const maker = marker.id.startsWith('tho-nem');
    const herbalist = marker.id.startsWith('ba-lien');
    let colorIndex = 0;
    for (const character of marker.id) colorIndex = (colorIndex * 17 + character.codePointAt(0)) % NPC_COATS.length;
    const [shade, cloth, trim] = keeper ? ['#334b4d', '#5f8c83', '#b7b087']
      : maker ? ['#4c3b36', '#896348', '#c5976e']
        : herbalist ? ['#463549', '#796277', '#ab8394'] : NPC_COATS[colorIndex];
    const height = keeper ? 50 : herbalist ? 42 : 46;
    const width = maker ? 18 : herbalist ? 12 : 14;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ellipse(0, 2, width + 5, 6, { fill: '#222a1e98' });
    pixelProps([['#2c2c29',-13,-7,11,7], ['#2c2c29',5,-7,11,7], [shade,-9,-7,7,3], [shade,7,-7,8,3]]);
    silhouette('#27302f', [-width,-height+13,-7,-height+7,11,-height+9,width+1,-height+16,width+2,-13,
      width-2,-7,2,-5,-11,-8,-width-3,-14]);
    silhouette(cloth, [-width+2,-height+14,-7,-height+9,10,-height+11,width-1,-height+16,width,-14,
      width-3,-9,2,-7,-10,-10,-width,-15]);
    silhouette(shade, [-width+2,-height+14,-7,-height+13,-1,-20,-5,-8,-13,-11,-width,-16]);
    silhouette(trim, [-8,-height+10,5,-height+12,9,-height+19,7,-17,2,-16,6,-height+24,1,-height+18]);
    pixelProps([['#4a3931',-width+2,-17,width*2-3,4], ['#c6a477',3,-18,5,6], [shade,width-4,-height+17,7,18],
      ['#bf9274',width-2,-height+31,6,5]]);
    silhouette('#5b4138', [-11,-height-12,7,-height-12,13,-height-7,12,-height+5,5,-height+11,-10,-height+6]);
    silhouette('#d1a184', [-8,-height-10,7,-height-10,11,-height-6,10,-height+5,4,-height+8,-8,-height+5]);
    pixelProps([['#4b3c35',5,-height-4,3,2], ['#e5b998',5,-height,6,3]]);
    if (maker) {
      silhouette('#362d2b', [-13,-height-13,-5,-height-22,8,-height-20,14,-height-14,10,-height-9,-12,-height-8]);
      silhouette('#795b4b', [-11,-height-14,-4,-height-20,8,-height-18,12,-height-14,8,-height-12,-10,-height-11]);
      pixelProps([['#674b40',4,-height+4,8,3], ['#614538',width+7,-38,4,34], ['#44392f',width+1,-42,17,9],
        ['#897e69',width+2,-42,12,5], ['#c7ab79',width+7,-35,4,5], ['#a27957',-7,-17,13,10]]);
    } else if (herbalist) {
      silhouette('#4d3d4b', [-14,-height+4,-14,-height-14,-9,-height-19,-7,-height-25,0,-height-26,
        7,-height-21,9,-height-17,13,-height-11,8,-height-8,0,-height-11,-8,-height-6,-9,-height+1]);
      silhouette('#a8a099', [-11,-height-7,-11,-height-14,-5,-height-18,-5,-height-23,0,-height-24,5,-height-21,
        7,-height-16,11,-height-12,7,-height-10,-3,-height-12,-8,-height-7]);
      silhouette('#422f2a', [9,-20,26,-20,24,-10,13,-8]);
      silhouette('#8b6950', [11,-19,24,-18,22,-11,14,-10]);
      silhouette('#71946b', [11,-20,11,-26,15,-27,19,-21,24,-27,29,-23,21,-20]);
      pixelProps([['#c1bc83',14,-23,4,2], ['#c29872',14,-16,8,2], ['#c29872',15,-13,7,1]]);
    } else {
      silhouette('#3a493d', [-17,-height-9,-9,-height-17,0,-height-20,9,-height-18,17,-height-12,12,-height-8,-11,-height-7]);
      silhouette(keeper ? '#a8a477' : shade, [-15,-height-10,-8,-height-16,0,-height-18,8,-height-16,15,-height-12,
        10,-height-10,-10,-height-9]);
      if (keeper) {
        pixelProps([['#403d31',22,-47,4,49], ['#85876a',23,-47,2,47],
          ['#916b47',18,-49,11,6], ['#5a4933',19,-43,8,12], ['#c39e6b',20,-42,5,10],
          ['#bde0b5',21,-41,3,5], ['#c6a477',-12,-16,5,11]]);
      } else {
        pixelProps([['#483d38',width-1,-15,10,8], ['#b7916a',width,-14,7,4]]);
      }
    }
    ctx.restore();
  }

  function stoneStele(rite) {
    if (rite) {
      silhouette('#333a35', [-24,-2,-22,-10,-11,-13,-10,-17,-14,-21,-11,-27,11,-28,16,-19,10,-15,12,-12,23,-8,25,0,2,4]);
      silhouette('#757b69', [-22,-3,-20,-8,-10,-10,-10,-15,-13,-19,13,-20,9,-15,11,-10,21,-7,22,-1,2,2]);
      silhouette('#8d876c', [-13,-19,-11,-25,9,-26,13,-20,5,-16,-6,-17]);
      silhouette('#b38c53', [-11,-22,-8,-26,8,-27,11,-23,6,-20,-7,-20]);
      pixelProps([['#d7c78a',-5,-29,10,4], ['#a2b084',-4,-8,8,2], ['#5b5d48',-14,-6,28,2]]);
    } else {
      silhouette('#343d36', [-22,0,-19,-8,-11,-10,-10,-32,-7,-39,8,-40,15,-35,14,-11,20,-9,23,-2,14,3,-6,4]);
      silhouette('#788571', [-11,-10,-8,-33,-5,-37,8,-38,12,-34,11,-10,5,-7,-10,-8]);
      silhouette('#506459', [1,-36,10,-35,12,-33,11,-11,6,-8,5,-19]);
      silhouette('#68765f', [-20,-2,-17,-8,-6,-9,11,-8,20,-7,20,-2,13,1,-7,2]);
      pixelProps([['#a0a382',-7,-36,9,2], ['#4a5a4e',-3,-29,7,2], ['#4a5a4e',-1,-28,2,10],
        ['#b2a982',-2,-25,2,2], ['#4a5a4e',-6,-20,9,2], ['#a0a382',-12,-9,9,2]]);
    }
  }

  function gateProp(id) {
    if (id.includes('van') || id.includes('cua') || id.includes('cong')) {
      silhouette('#3d4035', [-18,1,-17,-7,-12,-10,-10,-30,9,-33,15,-23,14,-11,22,-7,19,0,5,4]);
      silhouette('#657765', [-16,0,-16,-6,-10,-8,-8,-27,7,-29,12,-22,11,-9,19,-6,17,-2,5,2]);
      ellipse(2,-21,10,10,{ stroke:'#3e382c',width:4 });
      ellipse(2,-21,9,9,{ stroke:'#ad8b55',width:2.5 });
      pixelProps([['#bd9c61',1,-29,2,16], ['#bd9c61',-6,-22,16,2], ['#64523c',0,-22,4,4],
        ['#b0a879',-14,-7,8,2], ['#b0a879',8,-8,7,2]]);
    } else if (id.includes('thuyen') || id.includes('ben') || id.includes('coc')) {
      silhouette('#443e31', [-18,0,-14,-7,-9,-9,-7,-31,1,-36,8,-31,7,-10,15,-9,19,-3,10,3,0,4]);
      silhouette('#817051', [-16,-1,-13,-6,-7,-7,-5,-29,0,-33,5,-30,5,-8,13,-7,17,-3,9,1]);
      silhouette('#a4926a', [-7,-27,-4,-32,0,-33,5,-29,2,-27,-4,-26]);
      pixelProps([['#b9a57b',-5,-22,12,3], ['#795e44',0,-26,2,19], ['#b9a57b',-4,-20,11,3],
        ['#474a3b',5,-9,9,5], ['#73947a',-14,-4,5,2]]);
    } else {
      silhouette('#423d32', [-20,0,-17,-9,-9,-10,-10,-26,-14,-28,-9,-34,4,-33,13,-28,10,-24,8,-24,8,-10,17,-8,20,0]);
      silhouette('#785f44', [-18,-1,-15,-7,-7,-9,-8,-26,-11,-28,-8,-32,3,-31,10,-28,9,-26,6,-25,6,-9,16,-6,18,-1]);
      silhouette('#a18860', [-8,-32,2,-32,10,-28,7,-25,-9,-27]);
      pixelProps([['#554737',-3,-24,2,16], ['#ac905a',-7,-25,14,2], ['#a6a279',-12,-6,8,2], ['#6e8660',6,-5,7,3]]);
    }
  }

  function walkGateProp() {
    ellipse(0, 1, 26, 9, { fill: '#304a4780', stroke: '#93c5ba', width: 1.5 });
    silhouette('#2e3734', [-27,-34,-21,-37,-17,-43,17,-43,21,-37,27,-34,25,-29,-25,-29]);
    silhouette('#718278', [-24,-34,-18,-37,-15,-41,15,-41,18,-37,24,-34,22,-32,-22,-32]);
    pixelProps([
      ['#2e3734', -23,-30,9,31], ['#2e3734', 14,-30,9,31],
      ['#516d63', -21,-29,5,28], ['#516d63', 15,-29,5,28],
      ['#b69f6a', -21,-26,5,3], ['#b69f6a', 15,-26,5,3],
      ['#798d76', -25,-3,13,5], ['#798d76', 12,-3,13,5],
      ['#20322f', -6,-36,12,8], ['#bce0cc', -3,-34,6,3],
    ]);
  }

  function returnArrayProp(time, lowMotion) {
    const ink = MARKER_COLOR.teleport;
    ellipse(0, 6, 30, 8, { fill: '#202c2c99' });
    silhouette('#263637', [-29,-5,-21,-14,21,-14,29,-5,29,1,21,9,-21,9,-29,1]);
    silhouette('#576d67', [-27,-5,-20,-13,20,-13,27,-5,20,4,-20,4]);
    silhouette('#364d49', [-23,-5,-17,-11,17,-11,23,-5,17,1,-17,1]);
    silhouette('#78b29e', [0,-15,19,-5,0,4,-19,-5]);
    silhouette('#405c55', [0,-13,15,-5,0,2,-15,-5]);
    silhouette(ink, [0,-10,6,-5,0,0,-6,-5]);
    pixelProps([
      ['#344a47', -22,-19,7,12], ['#344a47', 15,-19,7,12],
      ['#76ab99', -21,-20,5,5], ['#76ab99', 16,-20,5,5],
      [ink, -20,-18,3,2], [ink, 17,-18,3,2],
      ['#bac7a7', -11,3,4,2], ['#bac7a7', 7,3,4,2],
    ]);
    if (!lowMotion) {
      const rise = Math.floor(time / 145) % 6;
      pixelProps([[ink, -6,-17 - rise * 2,2,2], ['#daf8d3', 5,-11 - (rise + 3) % 6 * 2,2,2]]);
    }
  }

  function drawQuestBadge(marker) {
    const left = Math.max(camera.x + 3, Math.min(marker.x - 9, camera.x + camera.width - 21));
    const sprite = npcFrameFor(marker, npcFrames);
    const plate = sprite ? markerLabels.find(box => box.id === marker.id) : undefined;
    const aboveSprite = sprite ? Math.round(marker.y) - sprite.anchorY - 45 : marker.y - 108;
    const ceiling = camera.y + 6;
    let top = Math.max(ceiling, Math.min(aboveSprite, plate ? plate.top - 23 : Infinity));
    const nearbyPlates = markerLabels
      .filter(box => box.id !== marker.id && left < box.right && left + 18 > box.left)
      .sort((a, b) => b.top - a.top);
    for (const box of nearbyPlates) {
      if (top < box.bottom && top + 20 > box.top) top = Math.max(ceiling, box.top - 22);
    }
    if (top + 20 > camera.y + camera.height) return;
    const canTurnIn = marker.questCue === 'turnIn';
    ctx.save();
    ctx.translate(Math.round(left), Math.round(top));
    const ink = canTurnIn ? '#b6f0d3' : '#ffdb83';
    pixelProps([
      ['#192623', 3, 0, 12, 20], ['#192623', 0, 3, 18, 14],
      [ink, 3, 1, 12, 2], [ink, 1, 3, 2, 14],
      [ink, 15, 3, 2, 14], [ink, 3, 17, 12, 2],
    ]);
    if (canTurnIn) {
      pixelProps([[ink, 5, 5, 7, 2], [ink, 11, 6, 2, 4], [ink, 8, 9, 5, 2],
        [ink, 7, 10, 3, 3], [ink, 7, 14, 3, 2]]);
    } else {
      pixelProps([[ink, 7, 5, 4, 7], [ink, 7, 14, 4, 2]]);
    }
    ctx.restore();
    if (!marker.nonInteractive) {
      markerLabels.push({ id: marker.id, left: left - 2, right: left + 20, top: top - 2, bottom: top + 22 });
    }
  }

  function drawLoot(marker, time) {
    const { x, y, rarity } = marker;
    const selected = marker.id === selectedMarker;
    const color = LOOT_COLORS[rarity] || LOOT_COLORS.common;
    const raised = !reducedMotion && pixelQuality !== 'economy' && Math.floor(time / 140) % 2 ? 2 : 0;
    ellipse(x, y + 2, selected ? 19 : 12, selected ? 8 : 4, {
      fill: '#19262496', stroke: selected ? color : undefined,
    });
    if (rarity !== 'common' || selected) {
      ctx.fillStyle = rarity === 'rare' ? '#ffc77b45' : '#a3e9c64c';
      ctx.fillRect(Math.round(x) - 3, Math.round(y) - 33, 6, 31);
      if (pixelQuality !== 'economy') spark(x + 10, y - 24 + raised, 3, color);
    }
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y - raised));
    pixelProps([
      ['#253335', -10,-13,20,14], ['#815f48',-7,-12,14,11],
      ['#bf9863',-8,-15,16,6], [color,-8,-14,16,3],
      ['#e5d2a8',-2,-13,4,10], ['#fdf1ce',-2,-11,4,2],
    ]);
    ctx.restore();
    if (selected || Math.hypot(x - focus.x, y - focus.y) < 145) {
      nameplate(marker.name, x, y - 34, color, 12, selected ? 5 : 2, marker.id);
    }
  }

  function drawPoint(marker, time) {
    const { x, y, kind } = marker;
    const color = marker.merchant ? '#ffca8e' : MARKER_COLOR[kind] || '#d8d2a0';
    const walkGate = isWalkGate(marker);
    const highlighted = marker.highlight || marker.id === selectedMarker;
    const nearby = Math.hypot(x - focus.x, y - focus.y) < 190;
    if (highlighted && marker.id !== guide?.id) {
      ellipse(x, y, 24, 11, { fill: '#ffe2a130', stroke: '#ffd37e', width: 2.4 });
    }
    const lowMotion = reducedMotion || pixelQuality === 'economy';
    const customProp = drawDuocThuyenMarker(ctx, marker, duocThuyen, { time, lowMotion });
    const sprite = customProp ? undefined : npcFrameFor(marker, npcFrames);
    if (sprite) {
      drawNpcSprite(marker, sprite, time, lowMotion);
    } else if (!customProp && kind === 'npc') {
      drawNpc(marker);
    } else if (!customProp) {
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ellipse(0, 1, 18, 6, { fill: '#121e21a0' });
      if (kind === 'resource') {
        ctx.fillStyle = '#263f32'; ctx.fillRect(-12, -4, 24, 7);
        ctx.fillStyle = '#557e51'; ctx.fillRect(-10, -13, 7, 13); ctx.fillRect(4, -9, 8, 7);
        ctx.fillStyle = color; ctx.fillRect(-2, -19, 7, 17); ctx.fillRect(5, -12, 10, 5);
        ctx.fillStyle = '#d6ed9b'; ctx.fillRect(-6, -13, 7, 4);
      } else if (kind === 'station') {
        ctx.fillStyle = '#303131'; ctx.fillRect(-18, -6, 36, 8); ctx.fillRect(-13, -24, 26, 16);
        ctx.fillStyle = '#745349'; ctx.fillRect(-15, -13, 30, 8); ctx.fillRect(-11, -22, 21, 9);
        ctx.fillStyle = color; ctx.fillRect(-7, -20, 13, 3);
        ctx.fillStyle = '#f9d185'; ctx.fillRect(-4, -22, 6, 3);
      } else if (kind === 'shrine') {
        stoneStele(marker.id.startsWith('dai') || marker.id.includes('tran'));
      } else if (kind === 'teleport') {
        returnArrayProp(time, lowMotion);
      } else if (walkGate) {
        walkGateProp();
      } else {
        gateProp(marker.id);
      }
      ctx.restore();
    }

    const top = sprite ? Math.round(y) - sprite.anchorY - 9
      : y - (customProp ? 44 : kind === 'npc' ? 74 : walkGate ? 52 : kind === 'shrine' ? 47 : 41);
    if (highlighted && !marker.questCue && marker.id !== guide?.id) {
      ctx.save();
      ctx.translate(x, top - 24);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#ffdc8b'; ctx.fillRect(-4, -4, 8, 8);
      ctx.strokeStyle = '#442e24'; ctx.lineWidth = 1.5; ctx.strokeRect(-4, -4, 8, 8);
      ctx.restore();
    }
    const settlementGate = kind === 'gate' && (world.settlement || marker.travelTo);
    const travelMarker = settlementGate || kind === 'teleport';
    if (highlighted || nearby || marker.questCue || travelMarker) {
      nameplate(marker.name, x, top, highlighted ? '#ffdf92' : color, 13,
        marker.id === selectedMarker ? 5 : marker.questCue ? 4 : highlighted || marker.merchant || travelMarker ? 3 : 1,
        marker.nonInteractive ? undefined : marker.id, Boolean(sprite));
    }
  }

  // World units keep the outside edge on the server radius at every zoom.
  function waterBoundary({ x, y, radius, remainingMs }) {
    ctx.save();
    ctx.translate(x, y);
    const urgent = remainingMs < 450;
    const rim = urgent ? '#fff3a2' : '#fff8dc';
    const ink = '#451923';
    const unit = Math.min(1.5, 1 / camera.zoom);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = urgent ? '#f44d324f' : '#d7453933';
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5 * unit;
    ctx.stroke();
    ctx.setLineDash([Math.PI * radius / 12, Math.PI * radius / 36]);
    ctx.strokeStyle = rim;
    ctx.lineWidth = 2.5 * unit;
    ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(radius - 3 * unit, -5 * unit);
      ctx.lineTo(radius - 12 * unit, 0);
      ctx.lineTo(radius - 3 * unit, 5 * unit);
      ctx.closePath();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3 * unit;
      ctx.stroke();
      ctx.fillStyle = urgent ? rim : '#ffa46a';
      ctx.fill();
    }
    ctx.restore();
  }

  function warning(x, y, radius, urgent = false) {
    ctx.save();
    ctx.setLineDash(urgent ? [] : [5, 5]);
    ellipse(x, y, radius, radius, { fill: urgent ? '#fa694248' : '#de57442c', stroke: '#ffc091', width: 2.7 });
    ctx.setLineDash([]);
    ellipse(x, y, radius * .83, radius * .83, { stroke: '#ff7c686e', width: 2 });
    ctx.restore();
  }

  function encounterZone(zone, urgent = false, flash = false, clip, progress) {
    const { shape, x, y, angle = 0, radius, width, length, spread, inner = 0, color } = zone;
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    if (shape === 'lane' && width > 0 && length > 0) {
      ctx.rotate(angle);
      ctx.rect(0, -width / 2, length, width);
    } else if (shape === 'cone' && radius > 0 && spread > 0) {
      ctx.rotate(angle);
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, -spread / 2, spread / 2);
      ctx.closePath();
    } else if (radius > 0) {
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      if (shape === 'ring' && inner > 0) {
        ctx.moveTo(inner, 0);
        ctx.arc(0, 0, inner, 0, Math.PI * 2);
      }
    } else {
      ctx.restore();
      return;
    }
    if (!flash && !urgent) ctx.setLineDash([8, 5]);
    ctx.lineWidth = flash || urgent ? 3 : 2.5;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = color || (urgent ? '#ffd09a' : '#ffc68b');
    const opacity = ctx.globalAlpha;
    ctx.globalAlpha = opacity * (flash ? .57 : urgent ? .43 : .30);
    ctx.fillStyle = color || '#ec6947';
    ctx.fill('evenodd');
    ctx.globalAlpha = opacity;
    const painted = clip && drawMonsterZonePixelFx(ctx, pixelfxAtlases, clip, zone, progress);
    ctx.stroke();
    ctx.restore();
    return painted;
  }

  function spark(x, y, size, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x) - size, Math.round(y), size * 2 + 1, 2);
    ctx.fillRect(Math.round(x), Math.round(y) - size, 2, size * 2 + 1);
  }

  function burst(x, y, progress, power, color, seed) {
    const count = reducedMotion ? 5 : 12;
    for (let i = 0; i < count; i++) {
      const angle = i * 2.399 + seed;
      const spread = (15 + i % 5 * 13) * progress * power;
      spark(x + Math.cos(angle) * spread, y + Math.sin(angle) * spread * .68,
        i % 3 + 1, color);
    }
  }

  function queueSpellSprite(name, progress, x, y, scale, angle, opacity = 1) {
    if (!(progress >= 0 && progress < 1)) return;
    spellSprites.push({ name, progress, x, y, scale, angle, opacity: ctx.globalAlpha * opacity });
  }

  function drawSpellSprites() {
    if (!spellSprites.length) return;
    ctx.save();
    for (const { name, progress, x, y, scale, angle, opacity } of spellSprites) {
      ctx.globalAlpha = opacity;
      drawPixelFx(ctx, pixelfxAtlases, name, progress, x, y, scale, angle);
    }
    ctx.restore();
    spellSprites.length = 0;
  }

  function castTrail(fx, age, lowMotion, drawSprite) {
    const actor = actors.get(fx.actorId)?.actor;
    const path = Object.hasOwn(fx, 'path') ? fx.path : actor?.path;
    const color = fx.color || PATH_COLORS[path] || '#e7c58d';
    const effect = fx.kind === 'heal' ? { ...fx, facing: actor?.facing } : fx;
    drawPixelSkill(ctx, effect, age, LIFE[fx.kind], path, color, lowMotion, drawSprite);
  }

  // Practice cues belong to the encounter, even when WebGL draws the spell.
  function drawPracticeCue(fx, age, lowMotion) {
    if (fx.repeatStrike && age < 380) label('Tụ Phong', fx.fromX, fx.fromY + 29, '#ffe195', 16, 800);
    if (fx.echoMs && fx.radius && age < fx.echoMs) {
      // Telegraph the original fixed circle, even if the first enemy moves or dies.
      ctx.save();
      ctx.strokeStyle = '#8cffe0';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 5]);
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.radius, 0, Math.PI * 2);
      ctx.stroke();
      if (!lowMotion) {
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, fx.radius - 4, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * age / fx.echoMs);
        ctx.stroke();
      }
      ctx.restore();
      label('Tán Vân · nhịp 2', fx.x, fx.y + fx.radius + 20, '#a6ffe1', 16, 800);
    }
  }

  function basicTrail(fx, age) {
    const path = actors.get(fx.actorId)?.actor.path;
    const color = PATH_COLORS[path] || '#e8cb8e';
    const reach = Math.hypot(fx.x - fx.fromX, fx.y - fx.fromY);
    const windup = Math.max(1, Number(fx.windup) || 125);
    const startX = fx.fromX, startY = fx.fromY - 34;
    const endX = fx.x, endY = fx.y - 20;
    const angle = Math.atan2(endY - startY, endX - startX);
    const spring = clamp((age - windup + 65) / 165, 0, 1);
    if (age < windup - 60) {
      const size = Math.max(2, Math.floor(age / windup * 5));
      spark(startX + Math.cos(angle) * 19, startY + Math.sin(angle) * 19, size, color);
      return;
    }
    const opacity = ctx.globalAlpha;
    ctx.globalAlpha = opacity * (1 - spring * .72);
    if (path === 'kiem_tu' || path === 'the_tu' || (!path && reach < 140)) {
      ctx.save();
      ctx.translate(lerp(startX, endX, .45 + spring * .23), lerp(startY, endY, .45 + spring * .23));
      ctx.rotate(angle);
      ctx.lineCap = 'round';
      if (path === 'the_tu') {
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(-17, side * 10);
          ctx.lineTo(22 + spring * 10, side * 4);
          ctx.strokeStyle = color;
          ctx.lineWidth = 3.2;
          ctx.stroke();
        }
      } else {
        ctx.beginPath();
        ctx.ellipse(0, 0, 24 + spring * 11, 18 + spring * 7, 0, -.85, .36 + spring * .92);
        ctx.strokeStyle = color;
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, 0, 25 + spring * 12, 20 + spring * 7, 0, -.5, .3 + spring * .62);
        ctx.strokeStyle = '#f8efc3';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    } else {
      const travel = clamp((age - windup + 102) / 124, 0, 1);
      if (travel >= 1) return;
      const px = lerp(startX, endX, travel);
      const py = lerp(startY, endY, travel);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle);
      if (path === 'phu_tu') {
        pixelProps([['#4b332d',-8,-5,16,10], ['#f3d99b',-7,-4,14,8], [color,1,-2,3,4]]);
      } else if (path === 'tran_tu') {
        pixelProps([['#584466',-11,-4,19,8], [color,-10,-3,17,4], ['#f4e3bc',4,-2,8,4]]);
        spark(-18, 1, 3, color);
      } else if (path === 'ngu_thu') {
        pixelProps([['#634e3e',-12,-6,24,12],['#bca47c',-9,-5,19,7],['#f0d7a6',5,-7,7,8],
          ['#decbb0',10,-2,5,4],[color,7,-5,3,2],['#9b7e5d',-16,-2,7,4]]);
      } else {
        pixelProps([[color,-17,-2,25,4], ['#f1fcdd',-5,-1,12,2]]);
        spark(9, 0, 4, color);
      }
      ctx.restore();
    }
    ctx.globalAlpha = opacity;
  }

  function drawEffects(time, groundLayer = false) {
    const lowMotion = reducedMotion || pixelQuality === 'economy';
    const drawSprite = !lowMotion && pixelFxReady(pixelfxAtlases, 'player') ? queueSpellSprite : undefined;
    const chargedPulses = new Set();
    for (const fx of effects.values()) {
      if (!groundLayer && fx.kind === 'heal' && fx.healing > 0 && inView(fx, 140)) {
        const t = (time - fx.start) / LIFE.heal;
        if (t >= 0 && t < 1) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, (1 - t) * 2);
          label('+' + fx.healing, fx.x + 30, fx.y - 66 - (lowMotion ? 0 : 42 * t), '#9cffb0', 23, 900);
          ctx.restore();
        }
      }
      if (hasGroundEffect(fx) !== groundLayer) continue;
      const extension = fx.zones?.some(zone =>
        inView(zone, Math.max(zone.radius || 0, (zone.length || 0) + (zone.width || 0) / 2)));
      const reach = [fx.centers, fx.vertices, fx.starts].some(points => points?.some(point =>
        inView(point, point.radius ?? fx.radius ?? 55)));
      if (!extension && !reach && !inView(fx, 290) && !(Number.isFinite(fx.fromX) && inView({ x: fx.fromX, y: fx.fromY }, 190))) continue;
      const lag = fx.kind === 'damage' && !fx.echo ? fx.skill === 'pulse' ? 210 : fx.skill === 'basic' ? 0 : 60 : 0;
      const age = time - fx.start - lag;
      const life = fx.kind === 'martial' ? fx.duration || 580 : LIFE[fx.kind];
      if (!life || age < 0 || age >= life) continue;
      if (fx.echoMs || fx.repeatStrike) drawPracticeCue(fx, age, lowMotion);
      if (owned?.has(fx.id)) continue;
      if (fx.skillId === 'cuu_tieu_giang_loi' && fx.stage === 'windup') {
        const lock = [fx.actorId, fx.pulse, fx.x, fx.y].join(':');
        if (chargedPulses.has(lock)) continue;
        chargedPulses.add(lock);
      }
      const progress = age / life;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (1 - progress) * 1.8);
      if (fx.kind === 'miss' || fx.kind === 'evade') {
        label(fx.kind === 'miss' ? 'Hụt' : 'Né', fx.x + NUMBER_LANES[fx.lane % NUMBER_LANES.length],
          fx.y - 56 - 42 * progress, fx.kind === 'miss' ? '#e0dcc8' : '#87ffd5', 22, 900);
      } else if (fx.kind === 'damage' || fx.kind === 'hurt') {
        if (!lowMotion && fx.kind === 'hurt' && !fx.statusId) drawContactPixelFx(ctx, pixelfxAtlases, fx, age);
        if (drawSprite && fx.skill === 'basic') drawPixelFx(ctx, pixelfxAtlases, 'hit', age / 320, fx.x, fx.y - 24, .84);
        const size = age < 115 ? 26 + age * .045 : 28;
        const drift = NUMBER_LANES[fx.lane % NUMBER_LANES.length] ?? 0;
        const tier = Math.floor(fx.lane / NUMBER_LANES.length);
        const status = COMBAT_CONDITIONS[fx.statusId];
        const text = (fx.echo ? 'Ⅱ ' : fx.critical ? 'Bạo ' : '') + '-' + fx.amount + (fx.advantage ? ' ↑' : fx.resistance ? ' ↓' : '');
        const color = fx.echo ? '#9cffdb' : fx.critical ? '#ffba47' : fx.advantage ? '#a8f7ff' : fx.kind === 'hurt' ? '#ffc0a5' : '#fff1ab';
        label(text, fx.x + drift, fx.y - 48 - 54 * progress - tier * 21,
          status?.color ?? color, status || fx.echo ? 18 : fx.critical ? size + 4 : size, 900);
      } else if (fx.kind === 'status') {
        drawStatusImpact(fx, progress, lowMotion);
      } else if (fx.kind === 'basic') {
        basicTrail(fx, age);
      } else if (fx.kind === 'martial') {
        const follow = fx.shape === 'mark' && fx.stage === 'zone' ? actors.get(fx.targetId) : null;
        const effect = follow ? { ...fx, x: follow.x, y: follow.y } : fx;
        if (!drawEndgameMartial(ctx, effect, age, lowMotion) &&
            !drawActFourMartial(ctx, effect, age, lowMotion) && !drawActThreeMartial(ctx, effect, age, lowMotion)) {
          drawMartialEffect(ctx, effect, age, lowMotion);
        }
        if (drawSprite) drawMartialPixelFx(effect, age, drawSprite);
      } else if (fx.kind === 'monsterCast') {
        let painted = false;
        for (const zone of fx.zones ?? []) {
          const clip = !lowMotion && monsterZonePixelFx(fx.species, zone, fx.artFamily);
          if (encounterZone(zone, true, true, clip, progress)) painted = true;
        }
        if (!painted && !REGIONAL_BOSS_SPRITES[fx.species]) burst(fx.x, fx.y - 8, progress, 2, '#ffd0a8', fx.id);
      } else if (hasSkillTrail(fx)) {
        castTrail(fx, age, lowMotion, drawSprite);
      } else if (fx.kind === 'telegraph') {
        warning(fx.x, fx.y, fx.radius || 58, progress > .67);
      } else if (fx.kind === 'vanish') {
        const actor = { ...fx, kind: fx.species };
        const visual = monsterVisual(actor);
        ctx.globalAlpha = (1 - progress) * .77;
        if (visual.regionalArt) {
          const pose = regionalBossAnimation(visual.regionalArt, { phase: fx.phase, castAge: 290, lowMotion: true }, time);
          drawRegionalBoss(visual.regionalArt, pose, fx.x, fx.y - progress * 14, fx.facing);
        } else {
          const pose = { x: fx.x, y: fx.y - progress * 14, lowMotion: true, release: true };
          if (!drawDuocThuyenCreature(ctx, actor, pose) && !drawEndgameCreature(ctx, actor, pose)) {
            drawCreature(actor, visual, 3, pose.x, pose.y);
          }
        }
        if (!lowMotion && pixelFxReady(pixelfxAtlases, 'hunt')) {
          ctx.globalAlpha = Math.min(1, (1 - progress) * 2.4);
          drawVanishPixelFx(fx, progress, queueSpellSprite);
        } else {
          burst(fx.x, fx.y - 20, progress, 1.3, '#f6dea0', fx.id);
        }
      } else if (fx.kind === 'phase' && !REGIONAL_BOSS_SPRITES[fx.species]) {
        const radius = 58 + progress * 145;
        ellipse(fx.x, fx.y, radius, radius * .72, { stroke: '#91e9db', width: 6 });
        ellipse(fx.x, fx.y - 11, radius * .81, radius * .61, { stroke: '#dbfbdf', width: 2 });
        burst(fx.x, fx.y - 32, progress, 3.1, '#afecdd', fx.id);
      } else if (fx.kind === 'heal' && drawSprite && Number.isFinite(fx.fromX)) {
        drawPixelFx(ctx, pixelfxAtlases, 'heal', progress, fx.x, fx.y, .93);
      } else if (fx.kind !== 'phase') {
        const pickup = fx.kind === 'loot' || fx.kind === 'pickup';
        const painted = !lowMotion && (pickup
          ? drawPickupPixelFx(ctx, pixelfxAtlases, fx, progress, actors.get(selfId))
          : fx.kind === 'respawn' && drawRespawnPixelFx(ctx, pixelfxAtlases, fx, progress));
        if (!painted) {
          const color = fx.kind === 'heal' ? '#bdf6ac' : pickup ? LOOT_COLORS[fx.rarity] || '#edca86' : '#ffe6a0';
          const radius = 22 + progress * 58;
          ellipse(fx.x, fx.y - 4, radius, radius * .51, { stroke: color, width: 3 });
          ellipse(fx.x, fx.y - 9 - progress * 24, radius * .72, radius * .34, { stroke: color });
          burst(fx.x, fx.y - 24 - progress * 23, progress, 1.3, color, fx.id);
        }
      }
      ctx.restore();
    }
  }

  function drawRadar() {
    const sx = minimap.width / world.width, sy = minimap.height / world.height;
    radar.clearRect(0, 0, minimap.width, minimap.height);
    radar.fillStyle = '#29392d';
    radar.fillRect(0, 0, minimap.width, minimap.height);
    radar.imageSmoothingEnabled = false;
    const image = terrainImage();
    if (image.complete !== false && (image.naturalWidth ?? image.width)) {
      radar.drawImage(image, 0, 0, minimap.width, minimap.height);
    }
    radar.fillStyle = '#15282055';
    radar.fillRect(0, 0, minimap.width, minimap.height);
    radar.strokeStyle = '#e5dabdd0';
    radar.lineWidth = 1;
    radar.strokeRect(camera.x * sx, camera.y * sy, camera.width * sx, camera.height * sy);
    for (const district of world.districts ?? []) {
      radar.strokeStyle = { arena: '#8eead5', boss: '#ee9c70' }[district.style] || '#e2c485';
      radar.beginPath();
      radar.ellipse(district.x * sx, district.y * sy, district.radius * sx, district.radius * sy, 0, 0, Math.PI * 2);
      radar.stroke();
    }
    for (const marker of markers) {
      const service = world.settlement && marker.kind === 'station';
      if (marker.kind === 'teleport') {
        const x = Math.round(marker.x * sx), y = Math.round(marker.y * sy);
        radar.fillStyle = '#233932';
        radar.fillRect(x - 4, y - 2, 9, 5);
        radar.fillRect(x - 2, y - 4, 5, 9);
        radar.fillStyle = MARKER_COLOR.teleport;
        radar.fillRect(x - 3, y, 7, 1);
        radar.fillRect(x - 2, y - 1, 5, 3);
        radar.fillRect(x - 1, y - 2, 3, 5);
        radar.fillRect(x, y - 3, 1, 7);
        continue;
      }
      if (!marker.highlight && !service && !['npc', 'gate', 'loot'].includes(marker.kind)) continue;
      const size = marker.highlight ? 5 : service || marker.merchant || marker.travelTo ? 4 : 3;
      radar.fillStyle = marker.highlight ? '#ffdf84' : marker.kind === 'loot'
        ? LOOT_COLORS[marker.rarity] || LOOT_COLORS.common : marker.merchant ? '#ffca8e' : MARKER_COLOR[marker.kind];
      radar.fillRect(marker.x * sx - size / 2, marker.y * sy - size / 2, size, size);
    }
    for (const pose of actors.values()) {
      const isSelf = pose.actor.id === selfId;
      const giant = pose.actor.rank === 'world-boss';
      const regional = pose.actor.rank === 'regional-boss';
      radar.fillStyle = isSelf ? '#fff1a4' : giant ? '#99ebdf' : regional ? '#ffd28a' : pose.actor.kind ? '#f59576' : '#c0ffdb';
      const radius = giant ? 5 : regional ? 4 : isSelf || pose.actor.rank === 'boss' ? 3 : 2;
      radar.beginPath(); radar.arc(pose.x * sx, pose.y * sy, radius, 0, Math.PI * 2); radar.fill();
    }
    const goal = questPosition();
    if (goal) {
      radar.save();
      radar.translate(goal.x * sx, goal.y * sy);
      radar.rotate(Math.PI / 4);
      radar.strokeStyle = '#322006';
      radar.lineWidth = 3;
      radar.strokeRect(-3, -3, 6, 6);
      radar.strokeStyle = '#ffdf74';
      radar.lineWidth = 1.5;
      radar.strokeRect(-3, -3, 6, 6);
      radar.restore();
    }
  }

  // Project with the same camera as the map. Only the small pointer uses CSS pixels.
  function questPosition() {
    if (!guide) return;
    return guide.hunt && guide.id ? actors.get(guide.id) : guide;
  }

  function drawQuestDirection(time) {
    const p = questPosition();
    if (!p) return;
    const {width, height} = view;
    const x = (p.x - camera.x) * camera.zoom + shakeOffset;
    const y = (p.y - camera.y) * camera.zoom;
    const onScreen = x >= 6 && x <= width - 6 && y >= 10 && y <= height;
    ctx.save();
    ctx.setTransform(view.pixelRatio, 0, 0, view.pixelRatio, 0, 0);
    ctx.strokeStyle = '#382708';
    ctx.lineWidth = 2;
    ctx.fillStyle = '#ffdb66';
    if (onScreen) {
      const marker = !guide.hunt && markers.find(m => m.id === p.id);
      const sprite = marker && npcFrameFor(marker, npcFrames);
      const rise = guide.hunt ? (p.actor ? monsterVisual(p.actor).height + 62 : 50) : sprite ? sprite.anchorY + 38 : 76;
      const bob = reducedMotion || pixelQuality === 'economy' ? 0 : 2 * Math.sin(time / 260);
      const plate = marker && markerLabels.find(box => box.id === marker.id);
      const above = plate ? (plate.top - camera.y) * camera.zoom - 13 : Infinity;
      ctx.translate(x, Math.max(12, Math.min(above, y - rise * camera.zoom) + bob));
      ctx.beginPath();
      ctx.moveTo(0, -9); ctx.lineTo(7, 0); ctx.lineTo(0, 9); ctx.lineTo(-7, 0); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#986022';
      ctx.fillRect(-2, -2, 4, 4);
    } else {
      const dx = x - width / 2, dy = y - height / 2;
      const edgeX = Math.max(20, width / 2 - (dx > 0 ? 66 : 22));
      const edgeY = Math.max(20, height / 2 - (dy > 0 ? 155 : width <= 720 ? 246 : 174));
      const t = Math.min(edgeX / Math.abs(dx), edgeY / Math.abs(dy));
      ctx.translate(width / 2 + t * dx, height / 2 + t * dy);
      ctx.rotate(Math.atan2(dy, dx));
      ctx.beginPath();
      ctx.moveTo(12, 0); ctx.lineTo(-8, -9); ctx.lineTo(-4, 0); ctx.lineTo(-8, 9); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function frame(time) {
    const delta = Math.min(110, time - lastFrame);
    lastFrame = time;
    const actorBlend = 1 - Math.exp(-delta / 52);
    for (const pose of actors.values()) {
      pose.x = lerp(pose.x, pose.actor.x, actorBlend);
      pose.y = lerp(pose.y, pose.actor.y, actorBlend);
    }
    const self = actors.get(selfId);
    if (self) {
      const blend = 1 - Math.exp(-delta / 148);
      focus.x = lerp(focus.x, self.x, blend);
      focus.y = lerp(focus.y, self.y - 15, blend);
    }
    camera = cameraFor(world, view, focus);
    shakeOffset = reducedMotion || pixelQuality === 'economy' ? 0 : Math.max(0, 1 - (time - shakeAt) / 180) * Math.sin(time / 15) * 4;
    const pixelRatio = view.pixelRatio;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#2b4032'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(camera.zoom * pixelRatio, 0, 0, camera.zoom * pixelRatio,
      (-camera.x * camera.zoom + shakeOffset) * pixelRatio, -camera.y * camera.zoom * pixelRatio);
    ctx.imageSmoothingEnabled = false;
    drawTerrainViewport();
    if (layer) {
      try {
        owned = layer.draw(ctx, camera, view, shakeOffset, time, effects, actors, selfId, LIFE);
      } catch {
        fallback();
      }
    }
    labels = [];

    for (const district of world.districts ?? []) {
      if (inView(district, 70) && Math.hypot(focus.x - district.x, focus.y - district.y) < (district.radius || 150) + 180) {
        nameplate(district.name, district.x, district.y + Math.min(160, (district.radius || 150) * .7), '#ecdaa7', 16, 2);
      }
    }
    if (self && !world.settlement && world.sanctuary && inView(world.sanctuary, world.sanctuary.radius + 45)) {
      const { x, y, radius } = world.sanctuary;
      ctx.setLineDash([6, 7]);
      ellipse(x, y, radius, radius, { fill: '#fff7be10', stroke: '#ffe5a177' });
      ctx.setLineDash([]);
      nameplate(world.city?.name ?? 'Vòng nghỉ', x, y + radius + 16, '#fff1aa', 14, 1.5);
    }
    if (holdZone && holdZone.endsAt > time && inView(holdZone, holdZone.radius + 45)) {
      const { x, y, radius, endsAt, duration } = holdZone;
      const progress = clamp(1 - (endsAt - time) / duration, 0, 1);
      ellipse(x, y, radius, radius, { fill: '#8fe5bc27', stroke: '#9bd3bb', width: 1.6 });
      ctx.beginPath();
      ctx.arc(x, y, radius - 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#cbffcd';
      ctx.stroke();
      nameplate('Giữ vị trí · ' + Math.ceil((endsAt - time) / 1000) + ' giây', x, y + radius + 14, '#bcf0ce', 13, 3);
    }
    if (trial?.status !== 'active') {
      const sceneOptions = { time, lowMotion: reducedMotion || pixelQuality === 'economy', inView, label: nameplate };
      drawActOneGround(ctx, world.id, story, sceneOptions);
      if (duocThuyen?.wave && duocWaveEnds > time) {
        drawDuocThuyenWave(ctx, world.id, { ...duocThuyen.wave, remainingMs: duocWaveEnds - time }, sceneOptions);
      }
      drawActTwoGround(ctx, world.id, actTwo, sceneOptions);
      drawActThreeGround(ctx, world.id, actThree, sceneOptions);
      drawActFourGround(ctx, world.id, actFour, sceneOptions);
      drawEndgameGround(ctx, world.id, endgame, sceneOptions);
    }
    const goal = questPosition();
    if (goal && inView(goal, 45)) {
      ellipse(goal.x, goal.y + 2, 31, 14, { stroke: '#614426', width: 3 / camera.zoom });
      ellipse(goal.x, goal.y + 2, 31, 14, { stroke: '#ffdc76', width: 1.5 / camera.zoom });
    }
    drawEffects(time, true);
    for (const hazard of trial?.hazards ?? []) {
      if (!inView(hazard, hazard.radius)) continue;
      if (waterTrial) {
        waterBoundary(hazard);
        continue;
      }
      if (drawEndgameHazard(ctx, world.id, hazard) || drawActFourHazard(ctx, hazard)) continue;
      if (trial.theme === 'water') {
        const radius = hazard.radius * .68;
        ellipse(hazard.x, hazard.y, radius, radius, { fill: '#4cc5dd32', stroke: '#a6f0e2', width: 2 });
        if (!trial.rhythm) nameplate('Nước ngược', hazard.x, hazard.y - radius, '#e0fffa', 12, 4);
      }
      warning(hazard.x, hazard.y, hazard.radius, hazard.remainingMs < 450);
    }
    for (const pose of actors.values()) {
      const { intent, windup, radius } = pose.actor;
      if (intent?.zones?.length) {
        const urgent = pose.intentEnds - time < 325;
        for (const zone of intent.zones) {
          if (inView(zone, Math.max(zone.radius || 0, (zone.length || 0) + (zone.width || 0) / 2))) {
            encounterZone(zone, urgent);
          }
        }
        if (inView(pose, 50)) nameplate(intent.name, pose.x, pose.y + 36, urgent ? '#ffe0ab' : '#ffcc9d', 13, 5);
      } else if (windup > 0 && radius > 0 && inView(pose, radius)) {
        warning(pose.x, pose.y, radius, windup < 330);
      }
    }
    if (groundMark) {
      const age = time - groundMark.start;
      if (age >= 650) groundMark = undefined;
      else ellipse(groundMark.x, groundMark.y, 6 + age / 45, 3 + age / 80,
        { stroke: 'rgba(255, 237, 170, ' + (1 - age / 650) + ')' });
    }
    const visible = [...actors.values()].filter(pose => inView(pose, pose.actor.rank === 'world-boss' ? 265 : 165));
    const loot = [];
    for (const marker of markers) {
      if (marker.kind === 'loot') {
        if (inView(marker, 92)) loot.push(marker);
        continue;
      }
      const sprite = npcFrameFor(marker, npcFrames);
      if (inView(marker, sprite ? sprite.anchorY + 46 : 92)) visible.push(marker);
    }
    for (const subject of visible.sort((a, b) => a.y - b.y)) {
      if (subject.actor) drawActor(subject, time);
      else drawPoint(subject, time);
    }
    drawSpellSprites();
    for (const marker of loot) drawLoot(marker, time);
    drawNameplates();
    for (const subject of visible) {
      if (!subject.actor && subject.id !== guide?.id && subject.kind === 'npc' &&
        (subject.questCue === 'available' || subject.questCue === 'turnIn')) drawQuestBadge(subject);
    }
    drawQuestDirection(time);
    drawEffects(time);
    if (!reducedMotion && pixelQuality !== 'economy') {
      ctx.save(); ctx.globalAlpha = .34;
      for (let i = 0; i < 18; i++) {
        const x = ((i * 233 + time * (.016 + i % 3 * .006)) % world.width);
        const y = ((i * 193 + time * .012) % world.height);
        if (inView({ x, y }, 4)) spark(x, y, i % 3 + 1, i % 2 ? '#fff0b6' : '#cedbd5');
      }
      ctx.restore();
    }
    if (time - lastRadar > 90) { lastRadar = time; drawRadar(); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return {
    sync, pointer, paintPortrait,
    setGraphics,
    suspendGraphics() { suspended = true; releaseLayer(); },
    graphicsInfo: () => ({ mode: graphics, ready: Boolean(layer), ...layer?.stats,
      camera, shakeOffset, pixelRatio: view.pixelRatio, effects: owned?.size ?? 0 }),
    setCameraDepth(depth) {
      if (!CAMERA_DEPTHS.includes(depth)) return;
      view.depth = depth;
      camera = cameraFor(world, view, focus);
    },
    setPixelQuality: mode => {
      if (!Object.hasOwn(PIXEL_QUALITY, mode) || mode === pixelQuality) return;
      pixelQuality = mode;
      releaseLayer();
      canvas.style.imageRendering = mode === 'economy' ? 'pixelated' : '';
      resize();
      if (selfId) loadPixelFx();
      loadLayer();
    },
    select: id => { selectedId = id; },
    selectMarker: id => { selectedMarker = id; },
    guideQuest: point => { guide = point; },
    markGround: point => { groundMark = point && { ...point, start: performance.now() }; },
    reset: () => {
      clearScene();
      world = FALLBACK_MAP;
      selfId = undefined;
      mapKey = '';
      focus = { x: 728, y: 530 };
      camera = cameraFor(world, view, focus);
    },
  };
}
