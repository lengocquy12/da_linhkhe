import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { paintSkillIcon } from '../public/skill-art.mjs';

const scene = await import('../public/final-realms-scene.mjs').catch(error => {
  if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error;
  return {};
});
assert.equal(typeof scene.drawEndgameGround, 'function', 'Năm vùng cuối cần lớp dấu mạch riêng');

const calls = [];
const ctx = new Proxy({ globalAlpha: 1 }, {
  get(target, key) { return key in target ? target[key] : (...args) => calls.push([key, ...args]); },
  set(target, key, value) { calls.push(['style', key, value]); return Reflect.set(target, key, value); },
});
const coordinates = { x: 220, y: 180 };
const options = { lowMotion: true, time: 1200, inView: () => true };
const ground = { mapId: 'an-vu-linh-khe', phase: 'story', nodes: [] };
const drawNode = (mapId, kind, lit) => {
  calls.length = 0;
  scene.drawEndgameGround(ctx, mapId, {
    ...ground, nodes: [{ ...coordinates, id: 'astral', kind, active: true, lit }],
  }, options);
  return [...calls];
};
assert.deepEqual(drawNode('loi-te-phong', 'true', true), [], 'Dấu cá nhân không đi theo người sang vùng khác');
assert.deepEqual(drawNode(ground.mapId, 'true', false), drawNode(ground.mapId, 'false', false),
  'Viền chưa xác thực không tự cho biết thật hay giả');
assert.notDeepEqual(drawNode(ground.mapId, 'true', true), drawNode(ground.mapId, 'false', true),
  'Sau khi xác thực, hình dáng thật và giả phân biệt được ở chế độ giảm chuyển động');

const bosses = ['hu-trieu-anh', 'khich-mon-ve', 'tich-ap-linh-khoi', 'thien-dai-thu', 'phong-dinh-loi-ve'];
const drawBoss = (kind, phase, overdraw = {}) => {
  calls.length = 0;
  assert.equal(scene.drawEndgameCreature(ctx, { kind, phase, facing: 1, ...overdraw }, {
    ...coordinates, moving: false, frame: 0, lowMotion: true,
  }), true);
  return [...calls];
};
const shapes = bosses.map(kind => JSON.stringify(drawBoss(kind, 1).filter(([method]) => method === 'fillRect')));
assert.equal(new Set(shapes).size, bosses.length, 'Năm thân boss dùng năm hình khối, kể cả khi bỏ màu');
for (const kind of bosses) {
  assert.notDeepEqual(drawBoss(kind, 1), drawBoss(kind, 2), 'Máy chủ đổi pha, thân boss đổi dấu');
}
assert.deepEqual(drawBoss(bosses[0], 2, { mirage: true }), drawBoss(bosses[0], 2, { mirageHidden: true }));

calls.length = 0;
const vertices = Array.from({ length: 8 }, (_, i) => ({
  x: Math.round(100 + 70 * Math.cos(i * Math.PI / 4)),
  y: Math.round(100 + 70 * Math.sin(i * Math.PI / 4)),
}));
assert.equal(scene.drawEndgameMartial(ctx, {
  skillId: 'bat_mon_tran_vuc', path: 'tran_tu', x: 100, y: 100,
  shape: 'octagon', stage: 'zone', vertices, holes: [1, 5],
}, 100, true), true);
const drawn = calls.filter(([method]) => method === 'moveTo' || method === 'lineTo');
for (let i = 0; i < vertices.length; i++) {
  const a = vertices[i], b = vertices[(i + 1) % vertices.length];
  const hasEdge = drawn.some(([action, x, y], j) => action === 'moveTo' && x === a.x && y === a.y &&
    drawn[j + 1]?.[0] === 'lineTo' && drawn[j + 1][1] === b.x && drawn[j + 1][2] === b.y);
  assert.equal(hasEdge, i !== 1 && i !== 5, 'Vành trận giữ đúng hai lối thoát từ máy chủ');
}
const two = [{ x: 300, y: 270, radius: 39 }, { x: 390, y: 270, radius: 54 }];
calls.length = 0;
assert.equal(scene.drawEndgameMartial(ctx, {
  skillId: 'cuu_tieu_giang_loi', path: 'phap_tu', x: 300, y: 270,
  shape: 'circle', stage: 'windup', centers: two,
}, 50, true), true);
assert.deepEqual(calls.filter(([action]) => action === 'arc').slice(0, 2).map(arc => arc.slice(1, 4)),
  [[300, 270, 39], [390, 270, 54]], 'Hai vòng chiêu có bán kính riêng, kể cả trong chế độ giảm chuyển động');
assert.equal(scene.drawEndgameMartial(ctx, {
  skillId: 'chieu_anh_kiem', path: 'kiem_tu', ...coordinates, shape: 'lane', stage: 'impact',
}, 20, true), false, 'Hồi IV vẫn do renderer cũ vẽ');

assert.equal(scene.endgameLedger({ realm: 8, finished: false }), undefined, 'Đến Độ Kiếp chưa tính qua Kiếp Phi Thăng');
const ledger = scene.endgameLedger({ realm: 8, finished: true, epilogue: 'Phi Thăng Điện và Thần Phần Vực.' });
assert.equal(ledger.milestones.length, 5);
assert.equal(ledger.milestones.at(-1).name, 'Lôi Tế Phong');
assert.match(ledger.epilogue, /Phi Thăng Điện và Thần Phần Vực/);

const notes = readFileSync(new URL('../docs/chien-dau/VO-HOC-PHAM-GIOI/CAY-KY-NANG.md', import.meta.url), 'utf8');
const icons = [...notes.matchAll(/^\| (?:Luyện Hư|Hợp Thể|Đại Thừa|Độ Kiếp) \|[^\x60|\r\n]*\x60(\w+:\w+)\x60/gm)].map(match => match[1]);
assert.equal(icons.length, 48);
icons.push('the_tu:hau_tho_tran_mach', 'phu_tu:hoi_quang_phu_an', 'tran_tu:luong_nghi_hoan_vi', 'ngu_thu:thien_phong_hoi_dieu');
const previousDocument = globalThis.document;
globalThis.document = {
  createElement() {
    const pixels = [];
    const context = { fillStyle: '', fillRect(...rect) { pixels.push([this.fillStyle, ...rect]); } };
    return { getContext: () => context, toDataURL: () => JSON.stringify(pixels) };
  },
};
try {
  const glyphs = icons.map(icon => {
    const badge = { dataset: {}, style: {} };
    paintSkillIcon(badge, icon);
    assert.equal(badge.dataset.skillIcon, icon, icon + ' chưa có glyph pixel');
    return badge.style.backgroundImage;
  });
  assert.equal(new Set(glyphs).size, icons.length, '48 kỹ năng và bốn dị bản đều có ký hiệu riêng');
} finally {
  globalThis.document = previousDocument;
}
console.log('Năm vùng cuối: chỉ dấu riêng, thân boss, hình báo chính xác và 52 biểu tượng võ học.');
