import assert from 'node:assert/strict';
import { guideMove, pinnedQuest, questTarget } from '../public/quest-guide.mjs';

const main = { id: 'main', text: 'Đưa Thợ Nêm về vòng nghỉ.', target: 'moc-tam', mapId: 'valley' };
const side = { id: 'side', side: true, text: 'Dò dấu ven bờ.' };
assert.equal(pinnedQuest([side, main]), main, 'Ghim mặc định phải ưu tiên việc chính');
assert.equal(pinnedQuest([side, main], 'side'), side, 'Ghim việc phụ thay cho việc chính');
assert.equal(pinnedQuest([side, main], null), undefined, 'Gỡ ghim cho phép ẩn mục tiêu');
assert.equal(pinnedQuest([main], 'side'), main, 'Việc phụ hoàn tất trả ghim về việc chính');

const moc = { id: 'moc-tam', name: 'Mộc Tầm', x: 560, y: 460 };
const escort = { id: 'tho-nem-di-cung', name: 'Thợ Nêm', x: 600, y: 307, nonInteractive: true };
const scene = { map: { id: 'valley' }, campaign: { markers: [moc, escort] }, monsters: [] };
const self = { x: 400, y: 460 };

const recovering = questTarget({ ...main, escortRecovery: { id: 'coc-trang', name: 'Cọc trắng', x: 600, y: 307 } }, scene, self);
assert.deepEqual({ x: recovering.x, y: recovering.y, id: recovering.id }, { x: 600, y: 307, id: escort.id },
  'Đích đón sau tải lại lấy vị trí Thợ Nêm từ snapshot');
assert.equal(recovering.label, 'Đón Thợ Nêm ở Cọc trắng');
assert.equal(questTarget(main, scene, self)?.id, moc.id, 'Dùng đích nhiệm vụ khi Thợ Nêm đã đi cùng');
const checkpoint = { id: 'coc-trang', name: 'Cọc trắng', x: 600, y: 307 };
assert.equal(questTarget({ ...main, choices: [{}], choicesMarkerId: checkpoint.id },
  { ...scene, campaign: { markers: [moc, checkpoint, escort] } }, self)?.id, checkpoint.id,
  'Đi tới điểm chọn lối trước khi tiếp tục về Mộc Tầm');
assert.equal(questTarget({ ...main, choices: [{}], choicesMarkerId: checkpoint.id },
  { ...scene, campaign: { markers: [moc, checkpoint, escort], story: { escort: { route: 'stone' } } } }, self)?.id, moc.id,
  'Sau khi chọn đường, chỉ tới mục tiêu của lối đã chọn');
assert.equal(questTarget({ ...main, mapId: 'another-map' }, scene, self), undefined, 'Không dùng nhầm mốc trùng ID ở vùng khác');
const chart = { id: 'ban-phan-dong', name: 'Bàn phân dòng', x: 1050, y: 550 };
const spillQuest = { id: 'spill', mapId: 'star', choicesMarkerId: chart.id, choices: [{ id: 'sendBeacon', action: 'chooseSpillRoute' }] };
const star = { ...scene, map: { id: 'star' }, campaign: { markers: [chart, checkpoint, escort], story: { escort: { route: 'stone' } } } };
assert.equal(questTarget(spillQuest, star, self), chart, 'Chọn lối bến ở Bàn phân dòng, kể cả sau khi đã chọn lối hộ tống Hồi I');

assert.deepEqual(guideMove(self, moc), { destination: { x: 510, y: 460 } },
  'Chỉ đường gửi tọa độ dừng trước NPC và không gửi lệnh tương tác');
assert.equal(guideMove({ x: 540, y: 460 }, moc), undefined,
  'Bấm Chỉ đường trong tầm không gửi lệnh, người chơi vẫn cần tương tác ở hiện trường');
assert.deepEqual(guideMove({ x: 510, y: 460 }, { ...moc, interactionRange: 38 }),
  { destination: { x: 528, y: 460 } }, 'Với van nước, dừng trong tầm 38 thay vì tầm NPC thông thường');

const huntSite = { name: 'Bàn Căn Mộc Ảnh', x: 710, y: 240 };
const hunt = { id: 'hunt', mapId: 'valley', target: 'root', type: 'kill', huntSite };
const enemy = { id: 'enemy-1', species: 'root', name: huntSite.name, x: 700, y: 220 };
assert.equal(questTarget(hunt, scene, self).respawning, true);
assert.deepEqual(guideMove(self, questTarget(hunt, scene, self), { stopDistance: 0, range: 0 }), { destination: { x: 710, y: 240 } });
assert.equal(questTarget(hunt, { ...scene, monsters: [enemy] }, self).id, 'enemy-1');
const publicBoss = { id: 'public', species: 'giam-trieu', x: 411, y: 462 };
const privateBoss = { id: 'private', species: 'giam-trieu', x: 535, y: 540, story: 'cuu-trieu-proof' };
const privateQuest = { ...hunt, target: 'giam-trieu', encounter: 'cuu-trieu-proof' };
assert.equal(questTarget(privateQuest, { ...scene, monsters: [publicBoss, privateBoss] }, self).id, 'private',
  'Chỉ đường tới đúng Giám Triều đối chứng kể cả khi cá thể công cộng đứng gần hơn');
assert.equal(questTarget({ ...privateQuest, huntSite: undefined }, { ...scene, monsters: [publicBoss] }, self), undefined,
  'Không dẫn sang bãi công cộng khi trận cá nhân chưa xuất hiện');

console.log('Nhiệm vụ: mặc định ghim chính tuyến, dùng đúng đích hộ tống, đi gần mục tiêu mà không tương tác.');
