import assert from 'node:assert/strict';
import { measureNpcFrames, npcFrameFor, npcSpriteContains } from '../public/actor-art.mjs';

const pixels = new Uint8ClampedArray(288 * 336 * 4);
function fill(left, top, width, height, alpha) {
  for (let y = top; y < top + height; y++) {
    for (let x = left; x < left + width; x++) pixels[(y * 288 + x) * 4 + 3] = alpha;
  }
}

for (let row = 0; row < 3; row++) {
  for (let column = 0; column < 3; column++) {
    fill(column * 96 + 28, row * 112 + 36, 45, 73, 255);
  }
}
fill(0, 0, 1, 1, 10);
const frames = measureNpcFrames(pixels, 288, 336);

const marker = (id, options = {}) => ({ id, kind: 'npc', x: 400, y: 300, ...options });
const identities = [
  ['moc-tam', 28, 36],
  ['tho-nem', 124, 36],
  ['ba-lien', 220, 36],
  ['tan-thuong-coc', 28, 148],
  ['lam-do', 124, 148],
  ['te-an-vong-tinh', 220, 148],
  ['tinh-thuong-vong-tinh', 28, 260],
  ['nguoi-trong-ben', 124, 260],
  ['ta-vong-pham-dang', 220, 260],
];
for (const [id, left, top] of identities) {
  const frame = npcFrameFor(marker(id), frames);
  assert.equal(frame.left, left, id + ' uses its own atlas column.');
  assert.equal(frame.top, top, id + ' uses its own atlas row.');
}
for (const [variant, id] of [
  ['moc-tam-pham-dang', 'moc-tam'],
  ['tho-nem-vong-nghi', 'tho-nem'],
  ['tho-nem-di-cung', 'tho-nem'],
  ['ta-vong-hai-tram', 'ta-vong-pham-dang'],
]) {
  assert.equal(npcFrameFor(marker(variant), frames), npcFrameFor(marker(id), frames));
}

const keeper = marker('moc-tam');
const frame = npcFrameFor(keeper, frames);
assert.equal(frame.anchorY, frame.drawHeight - 1, 'The last opaque row meets the original ground point.');
assert.equal(frame.anchorX, 22, 'The world anchor uses the center of the atlas cell.');
assert.equal(npcFrameFor(keeper, measureNpcFrames(pixels, 288, 335)), undefined);
assert.equal(npcFrameFor(keeper, measureNpcFrames(pixels.subarray(0, 4), 288, 336)), undefined);
assert.equal(npcFrameFor(keeper, measureNpcFrames(new Uint8ClampedArray(288 * 336 * 4), 288, 336)), undefined);
assert.equal(npcFrameFor(marker('someone-else'), frames), undefined);
assert.equal(npcFrameFor(marker('moc-tam', { kind: 'station' }), frames), undefined);

assert.equal(npcSpriteContains(frame, keeper, { x: 400, y: 222 }), true, 'The taller art remains clickable above the original silhouette.');
assert.equal(npcSpriteContains(frame, keeper, { x: 368, y: 222 }), false, 'Transparent space is still walkable.');
assert.equal(npcSpriteContains(frame, { ...keeper, nonInteractive: true }, { x: 400, y: 222 }), false);
console.log('Original NPC atlas identities, ground alignment, and sprite interaction passed.');
