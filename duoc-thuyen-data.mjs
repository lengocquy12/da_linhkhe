export const DUOC_MAP = 'coc-lam-vu';
export const DUOC_GUARD = 'duoc-thuyen-moc-anh';
export const DUOC_BOSS = 'duoc-thuyen-ap-luu-thu';
export const DUOC_STORY = { guard: 'duoc-thuyen-guard', boss: 'duoc-thuyen-boss' };
export const isDuocThuyenStory = story => story === DUOC_STORY.guard || story === DUOC_STORY.boss;

function point(id, name, x, y, kind, description, interactionVerb, interactionRange = 64) {
  return { id: 'duoc-thuyen-' + id, name, x, y, kind, description, interactionVerb, interactionRange };
}

export const DUOC_POINTS = [
  point('lenh', 'Lệnh điều bến', 814, 519, 'shrine', 'Mộc Tầm gọi người thông cửa xả để cứu thuyền chở thuốc.', 'Nhận nhiệm vụ'),
  point('ben-dong', 'Bến Đông Dược', 861, 681, 'gate', 'Mực nước đã vượt vạch đón thuyền. Người gác bến đã rút lên cao.', 'Đo mực nước'),
  point('nha-benh', 'Bến Tế Dược', 973, 755, 'gate', 'Đèn giơ hai lần. Có người đang đợi thuốc dưới mái che.', 'Xem đèn hiệu', 52),
  point('kho', 'Bến Tàng Dược', 1094, 780, 'gate', 'Nước đang dâng tới nền kho. Trên chòi gác còn cuộn dây gia cố.', 'Kiểm tra nền kho', 54),
  point('ban-phan', 'Bàn Hộ Dược', 1015, 837, 'shrine', 'Quyết định bến nào cần cứu trước.', 'Chọn cách cứu bến', 53),
  point('dung-cu', 'Hòm nêm của Thợ Nêm', 1100, 882, 'gate', 'Thợ Nêm đã soạn nêm, dây kéo và phần thuốc khẩn cấp.', 'Nhận nêm và dây', 52),
  point('cua', 'Dược Xả Môn', 1150, 930, 'gate', 'Cửa dưới dẫn vào đường thoát nước của ba bến.', 'Vào Dưới cửa xả', 52),
  point('vet-nuoc', 'Thạch Ngấn', 1130, 971, 'shrine', 'Hai vết nước ngược chiều. Bên trái có gờ đá khô, bên phải để lại vết cành kéo.', 'Đọc vết nước', 52),
  point('nga-re', 'Ngã Phân Lưu', 1186, 981, 'shrine', 'Lối trái cần né nước dội. Lối phải có Mộc Ảnh giữ.', 'Chọn bờ', 50),
  point('bo-trai', 'Rãnh Hạ Áp', 1115, 1031, 'gate', 'Dây báo dưới chân rung trước khi nước quét ngang. Lùi về phía cửa khi thấy vệt sáng.', 'Thả cửa phụ', 38),
  point('bo-phai', 'Cửa chắn Mộc Ảnh', 1253, 978, 'gate', 'Nhấc chốt cửa để dụ rễ gỗ ra khỏi rãnh.', 'Nhấc chốt', 50),
  point('chot-thuong', 'Chốt Thượng Áp', 1195, 1070, 'gate', 'Đóng nêm, đứng sát cho tới khi tay chốt thôi giật.', 'Giữ chốt thượng', 48),
  point('chot-ha', 'Chốt Hạ Áp', 1270, 1150, 'gate', 'Gài Chốt Thượng trước. Khi chốt này sáng, tương tác và đứng sát khoảng hai giây.', 'Giữ chốt hạ', 48),
  point('mau-bun', 'Bậc Định Sa', 1172, 1192, 'shrine', 'Nước đã dịu sau hai chốt. Thử lấy mẫu bùn dưới vạch trắng.', 'Lấy mẫu bùn', 53),
  point('day-keo', 'Trụ dẫn dây', 1278, 1218, 'gate', 'Luồn dây qua trụ, chừa đầu dài để kéo thuyền sang lạch khô.', 'Buộc dây kéo', 48),
  point('neo-ghe', 'Neo Dược Thuyền', 1375, 1205, 'gate', 'Dây đã qua trụ. Kéo thuyền về phía đầu neo cao rồi siết nút.', 'Kéo thuyền vào bờ', 48),
  point('dai-xa', 'Đài Hộ Lưu', 1374, 1121, 'shrine', 'Áp Lưu Thú đang chặn đường thuốc ra bến. Giữ sức để xử lý lúc nó đảo chiều nước.', 'Mở lối đưa thuyền ra', 54),
  point('tram', 'Trạm Tế Dược', 916, 850, 'gate', 'Trạm nhận thuốc và mẫu bùn từ Dược Xả Môn.', 'Bàn giao thuyền và mẫu'),
  point('khac-ap', 'Bia Khắc Áp', 969, 915, 'shrine', 'Bài tập ba van tự chọn tại bến.', 'Mở bài tập tự chọn', 47),
  point('tap-thuong', 'Van tập Thượng', 876, 917, 'gate', 'Vết nước cao khô trước, nên chốt van Thượng trước.', 'Gài nêm tập', 44),
  point('tap-ha', 'Van tập Hạ', 903, 978, 'gate', 'Vết bùn dày ở chân van. Gài Hạ sau van Thượng.', 'Gài nêm tập', 44),
  point('tap-trung', 'Van tập Trung', 985, 985, 'gate', 'Vết ngang chỉ van cân bằng. Gài Trung sau khi đã khóa hai đầu.', 'Gài nêm tập', 44),
];

export const DUOC_GUARD_SITE = { x: 1298, y: 985 };
export const DUOC_BOSS_SITE = { x: 1480, y: 1215 };

export const DUOC_ITEMS = {
  'duoc-thuyen-ho-duoc-boi': {
    name: 'Tế Dược Bội', kind: 'gear', slot: 'charm', realm: 1, health: 16, defense: 2,
  },
  'duoc-thuyen-ho-kho-boi': {
    name: 'Tàng Dược Bội', kind: 'gear', slot: 'charm', realm: 1, health: 16, defense: 2,
  },
};
