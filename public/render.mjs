import { actorFrame, cameraFor, screenToWorld } from './motion.mjs';

const FALLBACK_MAP = { width: 1440, height: 960 };
const COLORS = ['#edbc70', '#9df4c2', '#b9dcff', '#ffd2df'];
const NUMBER_LANES = [0, -33, 33, -58, 58];
const LIFE = { strike: 480, pulse: 900, heal: 1080, respawn: 1060, vanish: 600, damage: 1020, hurt: 880 };
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
const lerp = (a, b, ratio) => a + (b - a) * ratio;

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
      anchorX: width / 2 - x0,
    };
  });
}

function frameHeight(frames) {
  return Math.max(1, ...frames.map(frame => frame?.h || 0));
}

function loadAtlas(url, rows, first, count, groups) {
  const image = loadImage(url);
  const atlas = { image, frames: [], heights: [] };
  const decode = () => {
    atlas.frames = cutFrames(image, rows, first, count);
    atlas.heights = groups.map(([start, end]) => frameHeight(atlas.frames.slice(start, end)));
  };
  if (image.complete && image.naturalWidth) decode();
  else image.addEventListener('load', decode, { once: true });
  return atlas;
}

export function createRenderer(canvas, minimap) {
  const ctx = canvas.getContext('2d');
  const radar = minimap.getContext('2d');
  const mapImage = loadImage('/valley-pixel.png');
  const heroAtlas = loadAtlas('/hero-van-trieu.png', 3, 0, 12, [[0, 8]]);
  const creatureAtlas = loadAtlas('/actors-pixel.png', 4, 12, 4, [[0, 2], [2, 4]]);
  const actors = new Map();
  const effects = new Map();
  let world = FALLBACK_MAP;
  let view = { width: 1, height: 1 };
  let focus = { x: 728, y: 530 };
  let camera = cameraFor(world, view, focus);
  let selfId, selectedId, groundMark;
  let lastFrame = performance.now();
  let shakeAt = -2000;
  let lastRadar = 0;

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    view = { width: Math.max(1, bounds.width), height: Math.max(1, bounds.height), pixelRatio };
    canvas.width = Math.round(view.width * pixelRatio);
    canvas.height = Math.round(view.height * pixelRatio);
    camera = cameraFor(world, view, focus);
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  function sync(scene) {
    world = scene.map;
    const first = selfId !== scene.self;
    selfId = scene.self;
    const now = performance.now();
    const ids = new Set();
    for (const actor of [...scene.monsters, ...scene.players]) {
      ids.add(actor.id);
      let pose = actors.get(actor.id);
      if (!pose) {
        pose = { x: actor.x, y: actor.y, movingUntil: 0, actor };
        actors.set(actor.id, pose);
      }
      const delta = Math.hypot(pose.actor.x - actor.x, pose.actor.y - actor.y);
      if (delta > 1) pose.movingUntil = now + 120;
      if (delta > 205) { pose.x = actor.x; pose.y = actor.y; }
      pose.actor = actor;
    }
    for (const id of actors.keys()) if (!ids.has(id)) actors.delete(id);
    const self = actors.get(selfId);
    if (first && self) focus = { x: self.x, y: self.y };

    const idsFx = new Set(scene.effects.map(effect => effect.id));
    for (const id of effects.keys()) if (!idsFx.has(id)) effects.delete(id);
    for (const effect of scene.effects) {
      if (effects.has(effect.id)) continue;
      const nowFx = now - Math.max(0, Number(effect.age) || 0);
      let lane = 0;
      if (effect.kind === 'damage' || effect.kind === 'hurt') {
        const occupied = new Set();
        for (const previous of effects.values()) {
          if (previous.lane === undefined || nowFx - previous.start > 440) continue;
          if (Math.hypot(effect.x - previous.x, effect.y - previous.y) < 88) occupied.add(previous.lane);
        }
        while (occupied.has(lane)) lane++;
      }
      const floating = effect.kind === 'damage' || effect.kind === 'hurt';
      effects.set(effect.id, { ...effect, start: nowFx, lane: floating ? lane : undefined });
      const pose = actors.get(effect.actorId);
      if (pose && (effect.kind === 'pulse' || effect.kind === 'strike')) pose.castAt = nowFx;
      if (pose && (effect.kind === 'damage' || effect.kind === 'hurt')) {
        pose.hitAt = nowFx + (effect.skill === 'pulse' ? 210 : 50);
      }
      if (effect.actorId === selfId && ['pulse', 'strike', 'hurt'].includes(effect.kind)) shakeAt = nowFx;
    }
  }

  function pointer(clientX, clientY) {
    const bounds = canvas.getBoundingClientRect();
    const point = screenToWorld({ x: clientX - bounds.left, y: clientY - bounds.top }, camera);
    let target;
    let closest = 49;
    for (const pose of actors.values()) {
      if (!pose.actor.kind) continue;
      const distance = Math.hypot(point.x - pose.x, point.y - pose.y + 28);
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

  function sprite(index, x, y, height, facing) {
    const hero = index < 12;
    const atlas = hero ? heroAtlas : creatureAtlas;
    const frame = atlas.frames[hero ? index : index - 12];
    if (!frame) {
      ellipse(x, y - height / 3, height / 4, height / 3, { fill: index < 12 ? '#abdfc6' : '#d7bb90' });
      return;
    }
    const baseHeight = Math.max(frame.h * .85, atlas.heights[index < 14 ? 0 : 1]);
    const scale = height / baseHeight;
    const anchorX = hero ? frame.anchorX : frame.w / 2;
    const w = Math.round(frame.w * scale);
    const h = Math.round(frame.h * scale);
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (facing < 0) ctx.scale(-1, 1);
    ctx.drawImage(atlas.image, frame.x, frame.y, frame.w, frame.h, -Math.round(anchorX * scale), -h, w, h);
    ctx.restore();
  }

  function drawActor(pose, time) {
    const { actor, x, y, castAt, hitAt } = pose;
    const monster = Boolean(actor.kind);
    const self = actor.id === selfId;
    const target = actor.id === selectedId;
    const moving = time < pose.movingUntil;
    const tint = COLORS[(actor.number || 0) % COLORS.length];
    const spriteHeight = actor.kind === 'wolf' ? 53 : actor.kind === 'spirit' ? 66 : 87;
    const hurt = time - hitAt;
    const flashing = hurt >= 0 && hurt < 195;

    ctx.save();
    ctx.globalAlpha = actor.hp > 0 ? 1 : .28;
    ellipse(x, y + 2, monster ? 24 : 22, 9, { fill: '#131c17a6' });
    if (target || self) ellipse(x, y + 2, target ? 30 : 23, 10, { stroke: target ? '#ffd480' : '#cae9a6', width: 2 });
    if (moving && !reducedMotion && Math.floor(time / 105) % 4 === 1) {
      ellipse(x - actor.facing * 12, y + 2, 10, 3, { fill: '#eed3a55c' });
    }
    ctx.save();
    if (flashing) {
      ctx.shadowBlur = 16;
      ctx.shadowColor = monster ? '#fff1a9' : '#ffa38e';
      ctx.filter = 'brightness(1.4)';
    } else if (!monster && actor.number % 3 === 2) {
      ctx.filter = 'hue-rotate(22deg)';
    }
    const hover = actor.kind === 'spirit' ? Math.sin(time / 140) * 4 : 0;
    const push = flashing && !reducedMotion ? (1 - hurt / 195) * 7 * -actor.facing : 0;
    const frame = actorFrame({ kind: actor.kind, moving, castAt }, time);
    sprite(frame, x + push, y - hover, spriteHeight, actor.facing);
    ctx.restore();

    if (monster && (target || actor.hp < actor.maxHp)) {
      const left = x - 27, top = y - spriteHeight - 11;
      ctx.fillStyle = '#171911'; ctx.fillRect(left - 1, top - 1, 56, 7);
      ctx.fillStyle = '#9a392d'; ctx.fillRect(left, top, 54 * actor.hp / actor.maxHp, 5);
      label(actor.name, x, top - 5, target ? '#ffda99' : '#ffcdba', 13);
    } else if (!monster) {
      label(actor.name, x, y - spriteHeight - (self ? 14 : 5), self ? '#f9d495' : tint, 15);
    }
    ctx.restore();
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

  function castTrail(fx, age) {
    const startX = fx.fromX, startY = fx.fromY - 39;
    const endX = fx.x, endY = fx.y - 25;
    const angle = Math.atan2(endY - startY, endX - startX);
    if (fx.kind === 'strike') {
      const travel = clamp(age / 280, 0, 1);
      ctx.save(); ctx.translate(lerp(startX, endX, .51), lerp(startY, endY, .51)); ctx.rotate(angle);
      ctx.lineCap = 'round';
      for (const [offset, width, color] of [[0, 13, '#dbaf62'], [0, 6, '#fff5bf'], [7, 2, '#ebfbd6']]) {
        ctx.beginPath();
        ctx.ellipse(0, 0, 47 + travel * 14, 31 + travel * 5, 0, -1.55 + travel * 1.25, .65 + travel * 1.7);
        ctx.lineWidth = width;
        ctx.strokeStyle = color;
        ctx.translate(0, offset);
        ctx.stroke();
        ctx.translate(0, -offset);
      }
      ctx.restore();
      burst(endX, endY, travel, .9, '#ffe69b', fx.id);
      return;
    }
    const travel = clamp(age / 220, 0, 1);
    if (travel < 1) {
      const tx = lerp(startX, endX, travel), ty = lerp(startY, endY, travel);
      ctx.lineCap = 'round';
      ctx.shadowBlur = 16; ctx.shadowColor = '#67dbff';
      for (const [width, color] of [[10, '#3da3dc'], [4, '#b5f5ff']]) {
        ctx.beginPath(); ctx.moveTo(lerp(startX, endX, Math.max(0, travel - .35)), lerp(startY, endY, Math.max(0, travel - .35)));
        ctx.lineTo(tx, ty); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
      }
      spark(tx, ty, 8, '#f0fdff');
    } else {
      const expansion = (age - 220) / 680;
      ellipse(endX, endY + 25, 22 + expansion * 102, 12 + expansion * 63, { stroke: '#b1efff', width: 3.7 });
      ellipse(endX, endY + 17, 12 + expansion * 60, 8 + expansion * 31, { fill: '#40bae53c', stroke: '#7dd6ed' });
      burst(endX, endY + 6, expansion, 2.2, '#aaf6fb', fx.id);
      if (expansion < .25) spark(endX, endY - 5, 20 * (1 - expansion), '#e2ffff');
    }
  }

  function drawEffects(time) {
    for (const fx of effects.values()) {
      const lag = fx.kind === 'damage' ? fx.skill === 'pulse' ? 210 : 60 : 0;
      const age = time - fx.start - lag;
      const life = LIFE[fx.kind];
      if (!life || age < 0 || age >= life) continue;
      const progress = age / life;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (1 - progress) * 1.8);
      if (fx.kind === 'damage' || fx.kind === 'hurt') {
        const size = age < 115 ? 26 + age * .045 : 28;
        const drift = NUMBER_LANES[fx.lane % NUMBER_LANES.length] ?? 0;
        const tier = Math.floor(fx.lane / NUMBER_LANES.length);
        label('-' + fx.amount, fx.x + drift, fx.y - 48 - 54 * progress - tier * 21,
          fx.kind === 'hurt' ? '#ffc0a5' : '#fff1ab', size, 900);
      } else if (fx.kind === 'strike' || fx.kind === 'pulse') {
        castTrail(fx, age);
      } else if (fx.kind === 'vanish') {
        ctx.globalAlpha = (1 - progress) * .82;
        sprite(fx.species === 'wolf' ? 12 : 14, fx.x, fx.y - progress * 23, fx.species === 'wolf' ? 53 : 66, fx.facing);
        burst(fx.x, fx.y - 20, progress, 1.3, '#f6dea0', fx.id);
      } else {
        const color = fx.kind === 'heal' ? '#bdf6ac' : '#ffe6a0';
        const radius = 22 + progress * 58;
        ellipse(fx.x, fx.y - 4, radius, radius * .51, { stroke: color, width: 3 });
        ellipse(fx.x, fx.y - 9 - progress * 24, radius * .72, radius * .34, { stroke: color });
        burst(fx.x, fx.y - 24 - progress * 23, progress, 1.3, color, fx.id);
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
    if (mapImage.complete && mapImage.naturalWidth) radar.drawImage(mapImage, 0, 0, minimap.width, minimap.height);
    radar.fillStyle = '#15282055';
    radar.fillRect(0, 0, minimap.width, minimap.height);
    radar.strokeStyle = '#e5dabdd0';
    radar.lineWidth = 1;
    radar.strokeRect(camera.x * sx, camera.y * sy, camera.width * sx, camera.height * sy);
    for (const pose of actors.values()) {
      const isSelf = pose.actor.id === selfId;
      radar.fillStyle = isSelf ? '#fff1a4' : pose.actor.kind ? '#f59576' : '#c0ffdb';
      radar.beginPath(); radar.arc(pose.x * sx, pose.y * sy, isSelf ? 3 : 2, 0, Math.PI * 2); radar.fill();
    }
  }

  function frame(time) {
    const delta = Math.min(110, time - lastFrame);
    lastFrame = time;
    for (const pose of actors.values()) {
      const blend = 1 - Math.exp(-delta / 52);
      pose.x = lerp(pose.x, pose.actor.x, blend);
      pose.y = lerp(pose.y, pose.actor.y, blend);
    }
    const self = actors.get(selfId);
    if (self) {
      const blend = 1 - Math.exp(-delta / 148);
      focus.x = lerp(focus.x, self.x, blend);
      focus.y = lerp(focus.y, self.y - 15, blend);
    }
    camera = cameraFor(world, view, focus);
    const shake = reducedMotion ? 0 : Math.max(0, 1 - (time - shakeAt) / 180) * Math.sin(time / 15) * 4;
    const pixelRatio = view.pixelRatio;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#2b4032'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(camera.zoom * pixelRatio, 0, 0, camera.zoom * pixelRatio,
      (-camera.x * camera.zoom + shake) * pixelRatio, -camera.y * camera.zoom * pixelRatio);
    ctx.imageSmoothingEnabled = false;
    if (mapImage.complete && mapImage.naturalWidth) ctx.drawImage(mapImage, 0, 0, world.width, world.height);

    if (self && world.sanctuary) {
      const { x, y, radius } = world.sanctuary;
      ctx.setLineDash([6, 7]);
      ellipse(x, y, radius, radius, { fill: '#fff7be10', stroke: '#ffe5a177' });
      ctx.setLineDash([]);
      label('Vòng nghỉ', x, y + radius + 16, '#fff1aa', 14);
    }
    if (groundMark) {
      const age = time - groundMark.start;
      if (age >= 650) groundMark = undefined;
      else ellipse(groundMark.x, groundMark.y, 6 + age / 45, 3 + age / 80,
        { stroke: 'rgba(255, 237, 170, ' + (1 - age / 650) + ')' });
    }
    for (const pose of [...actors.values()].sort((a, b) => a.y - b.y)) drawActor(pose, time);
    drawEffects(time);
    if (!reducedMotion) {
      ctx.save(); ctx.globalAlpha = .34;
      for (let i = 0; i < 18; i++) {
        const x = ((i * 233 + time * (.016 + i % 3 * .006)) % world.width);
        const y = ((i * 193 + time * .012) % world.height);
        spark(x, y, i % 3 + 1, i % 2 ? '#fff0b6' : '#cedbd5');
      }
      ctx.restore();
    }
    if (time - lastRadar > 90) { lastRadar = time; drawRadar(); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return {
    sync, pointer,
    select: id => { selectedId = id; },
    markGround: point => { groundMark = point && { ...point, start: performance.now() }; },
    reset: () => { actors.clear(); effects.clear(); selfId = undefined; selectedId = undefined; groundMark = undefined; },
  };
}
