import assert from 'node:assert/strict';
import { martialPanelState, profileSkillStatus } from '../public/profile-panels.mjs';

const fourth = { id: 'phap_tu:thuy_hanh', name: 'Thủy Hành', realm: 1, kind: 'active', learned: true };
const fifth = { id: 'phap_tu:tu_loi_vong', name: 'Tụ Lôi Võng', realm: 2, kind: 'active', learned: false };
const passive = { id: 'phap_tu:ngu_hanh', name: 'Ngũ Hành', realm: 2, kind: 'passive', learned: false };
const basicSlots = [{ id: 'strike', skill: 'phap_tu:basic_strike' }, { id: 'pulse', skill: 'phap_tu:basic_pulse' }, { id: 'heal', skill: 'phap_tu:basic_heal' }];
const manual = { id: 'chung_am', name: 'Chung Âm', source: 'Thưởng khảo tuyến', realm: 2, owned: true, learned: false, active: false, eligible: true, compatible: true };
const martial = { canEdit: true, slots: basicSlots, skills: [fourth, fifth, passive], manuals: [manual] };

const early = martialPanelState({ martial });
assert.deepEqual(early.slots.map(slot => slot.id), ['strike', 'pulse', 'heal']);
assert.deepEqual(early.skills[0].slots, ['strike', 'pulse', 'heal']);
assert.equal(early.skills[1].state, 'Mở ở Kim Đan');
assert.deepEqual(early.skills[1].slots, []);
assert.deepEqual(early.skills[2].slots, []);

const advanced = { ...martial, slots: [...basicSlots, { id: 'aux', skill: null }, { id: 'passive', skill: null }],
  skills: [fourth, { ...fifth, learned: true }, { ...passive, learned: true }] };
const kimDan = martialPanelState({ martial: advanced });
assert.deepEqual(kimDan.skills[1].slots, ['strike', 'pulse', 'heal', 'aux']);
assert.deepEqual(kimDan.skills[2].slots, ['passive']);
const expanded = { ...advanced, slots: [...advanced.slots, ...['slot5', 'slot6', 'slot7', 'slot8'].map(id => ({ id, skill: null }))] };
assert.deepEqual(martialPanelState({ martial: expanded }).skills[0].slots,
  ['strike', 'pulse', 'heal', 'aux', 'slot5', 'slot6', 'slot7', 'slot8']);
assert.deepEqual(martialPanelState({ martial: expanded }).skills[2].slots, ['passive']);
assert.deepEqual(kimDan.manuals[0].command, { action: 'learnManual', target: 'chung_am' });
const onBasicKey = { ...advanced, slots: advanced.slots.map(slot => slot.id === 'strike' ? { ...slot, skill: fifth.id } : slot) };
assert.deepEqual(martialPanelState({ martial: onBasicKey }).skills[1].slots, ['strike', 'pulse', 'heal'],
  'Đưa chiêu đang đứng ở ô bắt buộc vào ô phụ trống sẽ làm mất chiêu bắt buộc');

const outOfRest = martialPanelState({ martial: { ...advanced, canEdit: false } });
assert.deepEqual(outOfRest.skills.flatMap(skill => skill.slots), []);
assert.equal(outOfRest.manuals[0].command, undefined);

const viewManual = fields => martialPanelState({ martial: { ...advanced, manuals: [{ ...manual, learned: true, ...fields }] } }).manuals[0];
assert.deepEqual(viewManual().command, { action: 'slotManual', target: 'chung_am' });
assert.deepEqual(viewManual({ active: true }).command, { action: 'slotManual', target: 'none' });
assert.equal(viewManual({ compatible: false }).command, undefined);
assert.equal(viewManual({ eligible: false }).command, undefined);
assert.equal(viewManual({ owned: false, learned: false }).command, undefined);
const ownedEarly = viewManual({ eligible: false, learned: false });
assert.equal(ownedEarly.state, 'Đã thu thập · Học ở Kim Đan');
assert.equal(ownedEarly.command, undefined);
assert.equal(viewManual({ owned: false, eligible: false, learned: false }).state, 'Mở ở Kim Đan');

const trialScene = { campaign: { trial: { status: 'active' }, skills: {
  strike: { id: 'heal', cost: 12 }, heal: { id: 'lac_tinh_an', cost: 18 },
} } };
assert.equal(profileSkillStatus(trialScene, { energy: 40 }, 'strike'), 'Sẵn sàng', 'Chiêu hồi phục vẫn dùng được khi đổi sang phím 1');
assert.equal(profileSkillStatus(trialScene, { energy: 40 }, 'heal'), 'Đang độ kiếp', 'Gán chiêu tấn công vào phím 3 không vượt khóa độ kiếp');

const divine = { id: 'phap_tu:loi_vong_truy_tinh', name: 'Lôi Võng Trụy Tinh', kind: 'divine', learned: true, realm: 3 };
const nguyenAnh = { ...advanced, skills: [...advanced.skills, divine], slots: [...advanced.slots, { id: 'divine', skill: divine.id }] };
const nguyenAnhView = martialPanelState({ martial: nguyenAnh });
assert.deepEqual(nguyenAnhView.skills.find(skill => skill.id === divine.id).slots, ['divine']);
assert.ok(nguyenAnhView.skills.filter(skill => skill.kind !== 'divine').every(skill => !skill.slots.includes('divine')));
const divineScene = { campaign: { martial: { divine: { ready: false, condition: 'Dựng hai tinh điểm' } }, skills: { divine: { id: 'loi_vong_truy_tinh', cost: 18 } } } };
assert.equal(profileSkillStatus(divineScene, { energy: 40 }, 'divine'), 'Dựng hai tinh điểm');
divineScene.campaign.martial.divine.ready = true;
assert.equal(profileSkillStatus(divineScene, { energy: 40 }, 'divine'), 'Sẵn sàng');

console.log('Võ học: hiển thị đúng ô theo cảnh giới, chỉ cho đổi tại vòng nghỉ và tách thao tác học, gán, gỡ Bí tịch.');
