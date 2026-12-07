export const CAST_MS = 384;

const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

export function cameraFor(world, view, focus) {
  const minimum = Math.max(view.width / world.width, view.height / world.height);
  const zoom = Math.max(minimum, clamp(view.height / 565, .67, 1.75));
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

export function actorFrame(actor, time) {
  if (actor.kind === 'wolf') return 12 + Math.floor(time / (actor.moving ? 120 : 520)) % 2;
  if (actor.kind === 'spirit') return 14 + Math.floor(time / 260) % 2;
  const castAge = time - actor.castAt;
  if (castAge >= 0 && castAge < CAST_MS) return 8 + Math.floor(castAge / (CAST_MS / 4));
  if (actor.moving) return 4 + Math.floor(time / 105) % 4;
  return Math.floor(time / 290) % 4;
}
