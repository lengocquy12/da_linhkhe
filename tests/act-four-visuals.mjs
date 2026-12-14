import assert from 'node:assert/strict';
import { drawActFourCreature, drawActFourGround, drawActFourHazard, drawActFourIdentity, drawActFourMartial } from '../public/act-four-scene.mjs';
import { martialPanelState } from '../public/profile-panels.mjs';
import { questTarget } from '../public/quest-guide.mjs';
import { paintSkillIcon } from '../public/skill-art.mjs';

const calls = [];
const ctx = new Proxy({ globalAlpha: 1 }, {
  get(target, key) {
    return key in target ? target[key] : (...args) => calls.push([key, ...args]);
  },
  set(target, key, value) {
    calls.push(['style', key, value]);
    return Reflect.set(target, key, value);
  },
});
const options = { lowMotion: true, time: 1200, inView: () => true, label: (...args) => calls.push(['label', ...args]) };
const anchor = { id: 'moc-thu-anh', x: 90, y: 160, lit: true };
const trace = { id: 'dau-chan-thu-nhat', x: 112, y: 158, active: true };
const story = { stage: 'echoes', anchor, signals: { count: 1, total: 3 } };

drawActFourGround(ctx, 'hai-tram', story, options);
assert.deepEqual(calls, [], 'Không vẽ lại neo ở vùng khác');
drawActFourGround(ctx, 'ngoai-hai-thach-than', story, options);
assert.ok(calls.some(([method, , x, y]) => method === 'label' && x === 90 && y > 160));
assert.ok(calls.some(([method, x]) => method === 'fillRect' && x > 65 && x < 110));
function traceDrawing(real) {
  calls.length = 0;
  drawActFourGround(ctx, 'ngoai-hai-thach-than', { stage: 'echoes', traces: [{ ...trace, real }] }, options);
  return [...calls];
}
assert.deepEqual(traceDrawing(false), traceDrawing(true), 'Dấu chưa đọc không tự tiết lộ thật hoặc giả');

const boss = { kind: 'thach-than-hai-ve', story: 'coast-true-guard', phase: 2, facing: 1, mirageHidden: true };
function bossDrawing(actor) {
  calls.length = 0;
  assert.equal(drawActFourCreature(ctx, actor, { x: 150, y: 110, frame: 3, windup: true, lowMotion: true }), true);
  drawActFourIdentity(ctx, actor, 150, 110);
  return [...calls];
}
assert.deepEqual(bossDrawing(boss), bossDrawing({ ...boss, mirage: true, mirageHidden: false }), 'Bóng chưa soi dùng cùng tạo hình');
assert.notDeepEqual(bossDrawing(boss), bossDrawing({ ...boss, revealedFor: 800 }), 'Thân vừa soi có dấu xác nhận');

calls.length = 0;
assert.equal(drawActFourHazard(ctx, { x: 20, y: 50, radius: 30, illusion: true }), true);
assert.ok(calls.some(([method, dash]) => method === 'setLineDash' && dash.length > 0));
assert.equal(drawActFourHazard(ctx, { x: 20, y: 50, radius: 30 }), false, 'Giữ cách cảnh báo cũ cho vùng có sát thương');

const vertices = [{ x: 28, y: 65 }, { x: 96, y: 54 }, { x: 59, y: 128 }];
calls.length = 0;
assert.equal(drawActFourMartial(ctx, { skillId: 'dinh_anh_tran', path: 'tran_tu', shape: 'triangle', stage: 'zone',
  x: 60, y: 80, vertices }, 150, true), true);
assert.deepEqual(calls.filter(([method]) => ['moveTo', 'lineTo'].includes(method)).slice(0, 3),
  [['moveTo', 28, 65], ['lineTo', 96, 54], ['lineTo', 59, 128]], 'Giữ nguyên ba điểm của máy chủ');
calls.length = 0;
assert.equal(drawActFourMartial(ctx, { skillId: 'chieu_anh_kiem', path: 'kiem_tu', shape: 'mark',
  stage: 'false', x: 50, y: 70 }, 90, true), true);
const broken = [...calls];
calls.length = 0;
assert.equal(drawActFourMartial(ctx, { skillId: 'chieu_anh_kiem', path: 'kiem_tu', shape: 'mark',
  stage: 'reveal', x: 50, y: 70 }, 90, true), true);
assert.notDeepEqual(calls, broken, 'Dấu thân thật và nét vỡ của ảnh giả khác nhau');
assert.equal(drawActFourMartial(ctx, { skillId: 'han_tinh_vu', path: 'phap_tu', shape: 'circle',
  stage: 'impact', x: 50, y: 70 }, 90, true), false);

const huntSite = { id: 'arena', name: 'Ghềnh đá', x: 130, y: 210 };
const quest = { type: 'kill', target: boss.kind, encounter: boss.story, huntSite };
const masked = { campaign: { markers: [] }, monsters: [
  { ...boss, x: 100, y: 180 },
  { ...boss, x: 170, y: 240, mirageHidden: false, mirage: true },
] };
assert.equal(questTarget(quest, masked, { x: 20, y: 70 })?.id, 'arena', 'Chỉ đường tới đấu trường thay vì lộ thân thật');

const variant = { id: 'phan_anh_kiem', name: 'Phản Ảnh Kiếm', realm: 4, owned: true, canEquip: false };
const catalogue = options => martialPanelState({
  martial: { canEdit: true, slots: [{ id: 'divine', skill: 'kiem_tu:nhat_kiem_doan_khong' }], skills: [] },
  transmission: { currentVariant: options.active ? variant.id : null, canChoose: true, variants: [{ ...variant, ...options }] },
});
assert.equal(catalogue({ eligible: false }).variants[0].command, undefined);
assert.deepEqual(catalogue({ eligible: true, canEquip: true }).variants[0].command,
  { action: 'chooseDivine', target: 'phan_anh_kiem' });
assert.deepEqual(catalogue({ eligible: true, active: true }).baseTransmission,
  { action: 'chooseDivine', target: 'base' });

const icons = [
  'kiem_tu:chieu_anh_kiem', 'kiem_tu:thinh_kiem', 'phap_tu:chieu_mach_tinh_do', 'phap_tu:minh_mach',
  'the_tu:thua_the_song_chuong', 'the_tu:quan_tuc', 'phu_tu:hien_hinh_phu', 'phu_tu:trien_minh',
  'tran_tu:dinh_anh_tran', 'tran_tu:vong_mach', 'ngu_thu:tam_tung_lenh', 'ngu_thu:bien_tung',
  'kiem_tu:phan_anh_kiem', 'phap_tu:lac_loi_phan_gioi',
];
const previousDocument = globalThis.document;
globalThis.document = {
  createElement() {
    const pixels = [];
    const canvas = { fillStyle: '', fillRect(...rect) { pixels.push([this.fillStyle, ...rect]); } };
    return { getContext: () => canvas, toDataURL: () => JSON.stringify(pixels) };
  },
};
try {
  const art = icons.map(icon => {
    const target = { dataset: {}, style: {} };
    paintSkillIcon(target, icon);
    assert.equal(target.dataset.skillIcon, icon);
    return target.style.backgroundImage;
  });
  assert.equal(new Set(art).size, icons.length, 'Mỗi chiêu và dị bản có glyph riêng');
} finally {
  globalThis.document = previousDocument;
}
console.log('Hồi IV: neo, dấu thật/giả, ba điểm trận, dị bản và 14 glyph pixel hiển thị đúng.');
