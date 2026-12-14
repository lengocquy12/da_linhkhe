import assert from 'node:assert/strict';
import { drawDuocThuyenCreature, drawDuocThuyenMarker, drawDuocThuyenWave, duocThuyenCreatureHeight } from '../public/duoc-thuyen-scene.mjs';
import { questChoicePoint, questTarget } from '../public/quest-guide.mjs';

const calls = [];
const ctx = new Proxy({}, {
  get: (target, key) => target[key] ?? ((...args) => calls.push([key, ...args])),
  set: (target, key, value) => {
    calls.push([key, value]);
    return Reflect.set(target, key, value);
  },
});
const boss = { kind: 'duoc-thuyen-ap-luu-thu', phase: 1, facing: -1 };
const motion = { x: 127, y: 164, frame: 6, moving: true, lowMotion: true };
function drawBoss(actor, pose = motion) {
  calls.length = 0;
  assert.equal(drawDuocThuyenCreature(ctx, actor, pose), true);
  assert.ok(calls.some(([name, x, y]) => name === 'translate' && x === motion.x && y === motion.y));
  assert.ok(calls.some(([name, x]) => name === 'scale' && x === -1));
  return [...calls];
}

const phaseOne = drawBoss(boss);
assert.notDeepEqual(drawBoss({ ...boss, phase: 2 }), phaseOne, 'Pha hai đổi cả hình và ánh sáng ở chế độ Tiết kiệm');
assert.notDeepEqual(drawBoss(boss, { ...motion, windup: true }), phaseOne, 'Báo đòn vẫn đổi tư thế khi giảm chuyển động');
assert.notDeepEqual(drawBoss(boss, { ...motion, release: true }), phaseOne);
assert.equal(drawDuocThuyenCreature(ctx, { kind: 'khac' }, motion), false);
assert.ok(duocThuyenCreatureHeight(boss.kind) >= 80);

assert.equal(drawDuocThuyenMarker(ctx, { id: 'bia-thu-mach' }), false);
const stake = { id: 'duoc-thuyen-chot-thuong', x: 165, y: 210 };
calls.length = 0;
assert.equal(drawDuocThuyenMarker(ctx, stake, {}, { lowMotion: true, time: 300 }), true);
const unfinished = [...calls];
calls.length = 0;
assert.equal(drawDuocThuyenMarker(ctx, { ...stake, duocState: 'wedged' }, {}, { lowMotion: true, time: 300 }), true);
assert.notDeepEqual(calls, unfinished, 'Chốt gài nêm có hình và trạng thái riêng');

const wave = { x: 300, y: 260, width: 120, height: 64, remainingMs: 460 };
const options = { time: 250, lowMotion: true, inView: () => true, label: (...args) => calls.push(['label', ...args]) };
calls.length = 0;
drawDuocThuyenWave(ctx, 'tram-tinh-mon', wave, options);
assert.deepEqual(calls, []);
drawDuocThuyenWave(ctx, 'coc-lam-vu', wave, options);
assert.ok(calls.some(([name, ...args]) => name === 'strokeRect' && args.join() === '240,228,120,64'),
  'Dấu áp dùng đúng hình chữ nhật server, kể cả khi giảm chuyển động');

const decision = {
  id: 'clv-dtt', mapId: 'coc-lam-vu', choicesMarkerId: 'duoc-thuyen-ban-phan',
  choices: [{ action: 'chooseDuocThuyenRoute', id: 'people' }],
};
const target = { id: 'duoc-thuyen-ban-phan', x: 350, y: 280 };
const scene = {
  map: { id: 'coc-lam-vu' },
  campaign: { markers: [{ id: 'coc-trang', x: 5, y: 6 }, target], story: { escort: { route: 'reed' } } },
};
assert.equal(questChoicePoint(decision, scene, { x: 6, y: 6 }), target);
assert.equal(questTarget(decision, scene, { x: 6, y: 6 }), target);
scene.campaign.markers.pop();
assert.equal(questChoicePoint(decision, scene, { x: 6, y: 6 }), undefined);

const patrol = { type: 'kill', target: 'wolf', huntTargets: ['wolf', 'spirit'], huntSite: { x: 100, y: 120 } };
const spirit = { id: 'public-spirit', species: 'spirit', x: 40, y: 6 };
scene.monsters = [
  { id: 'private-wolf', kind: 'wolf', story: 'private-quest', x: 9, y: 8 },
  { id: 'public-wolf', kind: 'wolf', x: 300, y: 90 },
  spirit,
];
assert.equal(questTarget(patrol, scene, { x: 6, y: 6 })?.id, spirit.id,
  'Chỉ đường đến quái gần nhất được ghi công và loại quái riêng khỏi tuần tra');

console.log('Hộ Tống Dược Thuyền: hai pha pixel, dấu sóng, nêm và chỉ đường theo nhánh đã qua.');
