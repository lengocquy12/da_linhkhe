import assert from 'node:assert/strict';
import { drawActThreeGround, drawActThreeMartial } from '../public/act-three-scene.mjs';

const calls = [];
const ctx = new Proxy({ globalAlpha: 1 }, {
  get(target, key) {
    return key in target ? target[key] : (...args) => calls.push([key, ...args]);
  },
});
const options = { lowMotion: true, inView: () => true, time: 1200, label: (...args) => calls.push(['label', ...args]) };
const sample = { id: 'gieng-lang', x: 60, y: 80, active: true };
const witness = { stage: 'measurement', samples: [sample] };
drawActThreeGround(ctx, 'tram-tinh-mon', witness, options);
assert.deepEqual(calls, [], 'Không vẽ mốc Thôn Phàm Đăng khi người chơi rời vùng');
drawActThreeGround(ctx, 'thon-pham-dang', witness, options);
assert.ok(calls.some(call => call[0] === 'arc' && call[1] === 60 && call[2] === 80));
assert.ok(calls.some(call => call[0] === 'fillRect'), 'Mốc đo có ký hiệu pixel');
calls.length = 0;
assert.equal(drawActThreeMartial(ctx, {
  path: 'tran_tu', skillId: 'tam_ky_dinh_nhac', shape: 'triangle', stage: 'windup',
  x: 60, y: 65, vertices: [{ x: 28, y: 65 }, { x: 96, y: 54 }, { x: 59, y: 128 }],
}, 200, true), true);
const sides = calls.filter(([method]) => method === 'moveTo' || method === 'lineTo').slice(0, 3);
assert.deepEqual(sides, [['moveTo', 28, 65], ['lineTo', 96, 54], ['lineTo', 59, 128]]);
calls.length = 0;
assert.equal(drawActThreeMartial(ctx, {
  path: 'kiem_tu', skillId: 'liem_phong_kiem', shape: 'lane', stage: 'impact', x: 88, y: 128,
}, 130, true), false, 'Chiêu Hồi II do đường vẽ cũ xử lý');
console.log('Hồi III: dấu mốc cá nhân theo đúng vùng và ba cạnh Thần thông giữ đúng tọa độ máy chủ.');
