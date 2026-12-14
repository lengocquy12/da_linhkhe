import { PIXELFX_CLIPS, PIXELFX_FRAME_COUNT, PIXELFX_FRAME_GAP } from './pixelfx-atlases.mjs';

export { PIXELFX_ATLASES } from './pixelfx-atlases.mjs';

export function pixelFxReady(atlases, sheet) {
  const image = atlases[sheet];
  return Boolean(image?.complete && image.naturalWidth);
}

function paintFrame(ctx, atlas, { x, y, width, height, columns }, progress, left, top, drawWidth, drawHeight) {
  const frame = Math.floor(progress * PIXELFX_FRAME_COUNT);
  const sx = x + frame % columns * (width + PIXELFX_FRAME_GAP);
  const sy = y + Math.floor(frame / columns) * (height + PIXELFX_FRAME_GAP);
  ctx.drawImage(atlas, sx, sy, width, height, left, top, drawWidth, drawHeight);
}

export function drawPixelFx(ctx, atlases, name, progress, x, y, scale = 1, angle = 0) {
  const clip = PIXELFX_CLIPS[name];
  if (!(progress >= 0 && progress < 1) || !clip || !pixelFxReady(atlases, clip.sheet)) return false;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (angle) ctx.rotate(angle);
  paintFrame(ctx, atlases[clip.sheet], clip, progress, -clip.originX * scale, -clip.originY * scale,
    clip.width * scale, clip.height * scale);
  ctx.restore();
  return true;
}

export function drawPixelFxInBox(ctx, atlases, name, progress, { x, y, width, height }) {
  const clip = PIXELFX_CLIPS[name];
  if (!(progress >= 0 && progress < 1) || !clip || !pixelFxReady(atlases, clip.sheet)) return false;
  paintFrame(ctx, atlases[clip.sheet], clip, progress, x, y, width, height);
  return true;
}
