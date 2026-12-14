export const CAST_MS = 384;

const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

export const CAMERA_DEPTHS = [1100, 900, 720, 565];
export const DEFAULT_DEPTH = 900;

export function cameraFor(world, view, focus) {
  const minimum = Math.max(view.width / world.width, view.height / world.height);
  const depth = view.depth ?? DEFAULT_DEPTH;
  // Keep wheel levels distinct on short landscape screens while keeping sprites legible.
  const zoom = Math.max(minimum, Math.min(Math.max(view.height, 550) / depth, 2.5));
  const width = view.width / zoom;
  const height = view.height / zoom;
  return {
    x: clamp(focus.x - width / 2, 0, world.width - width),
    y: clamp(focus.y - height / 2, 0, world.height - height),
    width, height, zoom,
  };
}

export function screenToWorld(point, camera) {
  return { x: camera.x + point.x / camera.zoom, y: camera.y + point.y / camera.zoom };
}

const POINT_SILHOUETTES = {
  npc: { halfWidth: 31, height: 75 },
  shrine: { halfWidth: 29, height: 45 },
  resource: { halfWidth: 22, height: 26 },
  station: { halfWidth: 25, height: 32 },
  gate: { halfWidth: 28, height: 43 },
  teleport: { halfWidth: 31, height: 31 },
  loot: { halfWidth: 22, height: 35 },
};

export function isWalkGate(marker) {
  return marker?.kind === 'gate' && Boolean(marker.travelTo) && marker.walkRadius > 0;
}

export function mapInteractionAt(point, markers, drawnLabels) {
  const label = drawnLabels.find(box =>
    point.x >= box.left && point.x <= box.right && point.y >= box.top && point.y <= box.bottom &&
    markers.some(marker => marker.id === box.id && !marker.nonInteractive));
  if (label) return label.id;
  let selected;
  let nearest = Infinity;
  for (const marker of markers) {
    if (marker.nonInteractive) continue;
    const bounds = POINT_SILHOUETTES[marker.kind];
    if (!bounds) continue;
    const dx = point.x - marker.x;
    const dy = point.y - marker.y;
    if (Math.abs(dx) > bounds.halfWidth || dy < -bounds.height || dy > 10) continue;
    const score = Math.hypot(dx / bounds.halfWidth, (dy + bounds.height / 2) / bounds.height);
    if (score < nearest) {
      nearest = score;
      selected = marker.id;
    }
  }
  return selected;
}

export function actorFrame(actor, time) {
  if (actor.kind === 'wolf') return 12 + Math.floor(time / (actor.moving ? 120 : 520)) % 2;
  if (actor.kind === 'spirit') return 14 + Math.floor(time / 260) % 2;
  const castAge = time - actor.castAt;
  if (castAge >= 0 && castAge < CAST_MS) return 8 + Math.floor(castAge / (CAST_MS / 4));
  if (actor.moving) return 4 + Math.floor(time / 105) % 4;
  return Math.floor(time / 290) % 4;
}

const ANIMATION = {
  kiem_tu: { walk: 101, idle: 310, basic: 300, ability: 384 },
  phap_tu: { walk: 109, idle: 345, basic: 320, ability: 510 },
  the_tu: { walk: 122, idle: 370, basic: 410, ability: 456 },
  phu_tu: { walk: 93, idle: 275, basic: 280, ability: 419 },
  tran_tu: { walk: 116, idle: 335, basic: 360, ability: 548 },
  ngu_thu: { walk: 86, idle: 254, basic: 346, ability: 464 },
};

function cycle(time, pace) {
  return Math.max(0, Math.floor(time / pace)) % 4;
}

export function animationFor(actor, time) {
  const pace = ANIMATION[actor.path] ?? ANIMATION.kiem_tu;
  const elapsed = time - (actor.actionAt ?? actor.castAt);
  if (elapsed >= 0 && actor.action === 'basic') {
    const windup = Math.max(1, actor.windupMs || 135);
    const recovery = Math.max(145, pace.basic - windup);
    if (elapsed < windup + recovery) {
      const beforeImpact = elapsed < windup;
      const progress = beforeImpact ? elapsed / windup / 2 : .5 + (elapsed - windup) / recovery / 2;
      return { state: 'basic', index: 8 + Math.floor(progress * 4), progress };
    }
  } else if (elapsed >= 0 && elapsed < pace.ability) {
    const progress = elapsed / pace.ability;
    return { state: 'ability', index: 12 + Math.floor(progress * 4), progress };
  }
  if (actor.moving) {
    const frame = cycle(time, pace.walk);
    return { state: 'walk', index: 4 + frame, progress: frame / 4 };
  }
  const frame = cycle(time, pace.idle);
  return { state: 'idle', index: frame, progress: frame / 4 };
}

const CREATURE_PACE = {
  'lang-suong': [103, 310], 'moc-anh': [139, 395],
  'ban-can': [164, 404], 'ham-toa': [112, 281],
  stone: [164, 421], shoal: [96, 298], tide: [124, 365],
  mist: [145, 455], rift: [130, 345], storm: [89, 296],
};

export function creatureAnimationFor(actor, time) {
  const intent = actor.intent;
  if (intent && intent.remainingMs > 0) {
    return intent.remainingMs < (intent.durationMs ?? 720) / 2 ? 9 : 8;
  }
  if (Number.isFinite(actor.attackAge) && actor.attackAge >= 0 && actor.attackAge < 300) {
    return actor.attackAge < 125 ? 10 : 11;
  }
  const [walk, idle] = CREATURE_PACE[actor.family] ?? [118, 323];
  return actor.moving ? 4 + cycle(time, walk) : cycle(time, idle);
}
