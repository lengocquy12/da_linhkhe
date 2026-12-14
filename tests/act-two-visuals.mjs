import assert from 'node:assert/strict';
import { drawActTwoGround, drawMartialEffect } from '../public/act-two-scene.mjs';

const calls = [];
const ctx = new Proxy({}, {
  get(target, key) {
    return key in target ? target[key] : (...args) => calls.push([key, ...args]);
  },
});
const options = { lowMotion: true, inView: () => true, time: 1100, label: (...args) => calls.push(['label', ...args]) };
drawActTwoGround(ctx, 'tram-tinh-mon', {
  survey: [{ x: 50, y: 50, read: true }], bridge: { nodes: [{ x: 60, y: 60, lit: true }] },
  ledger: { x: 78, y: 90, visible: true }, evacuation: { route: 'bracePier', nodes: [{ x: 100, y: 110, lit: true }] },
}, options);
assert.ok(calls.some(call => call[0] === 'fillRect'));
assert.ok(calls.some(call => call[0] === 'label' && call[1] === 'Sổ xả Thủy Lục'));
calls.length = 0;
drawMartialEffect(ctx, {
  path: 'phap_tu', stage: 'impact', shape: 'circle', radius: 45, x: 215, y: 300,
  centers: [{ x: 192, y: 300 }, { x: 235, y: 300 }],
}, 90, true);
assert.deepEqual(calls.filter(call => call[0] === 'arc').map(call => call.slice(1, 4)), [[192, 300, 45], [235, 300, 45]]);
console.log('Hồi II: dấu mốc truyện và các tâm tác động trùng dữ liệu máy chủ.');
