import assert from 'node:assert/strict';
import { drawPixelSkill } from '../public/pixel-effects.mjs';

const fx = Object.freeze({ id: 117, kind: 'pulse', fromX: 132, fromY: 200, x: 320, y: 244, radius: 99 });

function sample(age, lowMotion = false, effect = fx) {
  const calls = [];
  const ctx = { globalAlpha: 1 };
  const alphas = [];
  for (const name of ['beginPath', 'moveTo', 'lineTo', 'closePath', 'translate', 'rotate', 'scale', 'fillRect']) {
    ctx[name] = (...args) => calls.push([name, ...args]);
  }
  ctx.save = () => alphas.push(ctx.globalAlpha);
  ctx.restore = () => { ctx.globalAlpha = alphas.pop(); };
  ctx.fill = () => calls.push(['fill', ctx.fillStyle, ctx.globalAlpha]);
  ctx.stroke = () => calls.push(['stroke', ctx.strokeStyle, ctx.globalAlpha]);
  drawPixelSkill(ctx, effect, age, 900, 'kiem_tu', '#94ddbd', lowMotion);
  assert.equal(alphas.length, 0);
  assert.equal(ctx.globalAlpha, 1);
  return calls;
}

const callsOf = (calls, name) => calls.filter(([call]) => call === name);
const opening = sample(65);
const converging = sample(182);
const strike = sample(210);
const afterglow = sample(620);
const economyStrike = sample(210, true);

assert.deepEqual(opening[0], ['translate', fx.x, fx.y]);
assert.deepEqual(opening, sample(65), 'Clients at the same effect age must render the same constellation');
assert.ok(callsOf(opening, 'stroke').length > 2, 'A sword seal opens before impact');
assert.notDeepEqual(callsOf(converging, 'rotate'), callsOf(opening, 'rotate'), 'The sword angles change while converging');
assert.equal(callsOf(strike, 'scale').length, 1, 'The orbit resolves into one prominent sword at contact');
assert.ok(callsOf(strike, 'translate').some(([, x, y]) => x === 0 && y <= -72),
  'The sword enters above the nameplates when melee actors share the target center');
assert.equal(callsOf(economyStrike, 'scale').length, 1, 'Economy preserves the same contact silhouette');
assert.ok(economyStrike.length < strike.length * .7, 'Economy submits fewer draw calls on the impact frame');
assert.equal(callsOf(afterglow, 'scale').length, 0, 'Only the seal and fragments remain during the fade');

const smallSeal = sample(210, true, { ...fx, radius: 56 });
const halfWidth = calls => Math.max(...callsOf(calls, 'lineTo').map(([, x]) => Math.abs(x)));
assert.ok(halfWidth(smallSeal) < halfWidth(economyStrike), 'The floor seal follows the radius in the cast event');

console.log('Vạn Kiếm Quy Tông draws the same timed seal at both quality levels.');
