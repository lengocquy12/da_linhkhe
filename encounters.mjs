import { createDuocThuyenPatterns } from './duoc-thuyen-combat.mjs';

const GOLD = '#edaa65';
const WATER = '#65d9d0';
const STONE = '#d6ba8e';
const THUNDER = '#b9abff';
const DRAGON_KIND = 'bach-cot-huyen-giao';
const DRAGON_PHASES = ['Thức Giấc', 'Thủy Triều', 'Vỡ Cốt'];

function around(origin, radius, color, inner = 0) {
  return { shape: inner ? 'ring' : 'circle', x: origin.x, y: origin.y, radius, inner, color };
}

function line(origin, angle, length, width, color) {
  return { shape: 'lane', x: origin.x, y: origin.y, angle, length, width, color };
}

function fan(origin, angle, radius, spread, color) {
  return { shape: 'cone', x: origin.x, y: origin.y, angle, radius, spread, color };
}

function offset(origin, angle, length) {
  return { x: origin.x + Math.cos(angle) * length, y: origin.y + Math.sin(angle) * length };
}

function warning(name, hint, windup, staggerMs, damageScale, zones, dash) {
  return { name, hint, windup, staggerMs, damageScale, zones, ...(dash ? { dash } : {}) };
}

const duocThuyenPatterns = createDuocThuyenPatterns({ around, line, offset, warning });

const PATTERNS = {
  ...duocThuyenPatterns.guard,
  'kien-tam-duoc-trung': {
    range: 180,
    turns: [
      ({ boss, aim }) => ({
        ...warning('Kiến Tâm · Phun Độc', 'Lách ngang khỏi vệt phun. Giải Độc Đan gỡ các tầng độc đang chịu.',
          620, 400, 1, [line(boss, aim, 193, 44, '#acd977')]),
        poison: true,
      }),
    ],
  },
  'dang-tam-thu-xa': {
    range: 174,
    turns: [
      ({ boss, aim, low }) => warning('Tam Lũng · Tràn Luống', 'Bước ngang sang luống bên. Làn nước dội thẳng tới người đang giữ cọc.',
        1280, 1240, 1.22, [line(boss, aim, 202, low ? 68 : 53, WATER)]),
      ({ boss, low }) => warning('Đăng Tâm · Vành Rễ Ướt', 'Sát rễ còn một khe khô. Đứng trong khe hoặc rời hẳn vành nước.',
        1180, 1260, 1.14, [around(boss, low ? 140 : 122, GOLD, 49)]),
    ],
  },
  'anh-truyen-thua': {
    range: 158,
    turns: [
      ({ target }) => huntWarning('Ảnh Linh · Hàn Vệt', 'Vệt mạch lạnh làm chậm người đứng trong dấu.',
        1220, 1260, .58, [around(target, 74, WATER)], { slowMs: 2700 }),
      ({ boss, aim }) => warning('Ảnh Linh · Dẫn Thế', 'Bước ngang dải báo hoặc chuẩn bị đỡ đòn.',
        1300, 1440, .72, [line(boss, aim, 165, 47, STONE)]),
    ],
  },
  'ban-can-moc-anh': {
    range: 125,
    turns: [
      ({ boss }) => warning('Bàn Căn · Khóa Rễ', 'Khe sát thân là chỗ trú. Cũng có thể lùi ra ngoài vành rễ.', 1040, 860, 1.15,
        [around(boss, 132, GOLD, 45)]),
      ({ target }) => warning('Mộc Ảnh · Xuyên Bùn', 'Đổi vị trí khi bùn dưới chân phồng lên.', 950, 560, 1,
        [around(target, 59, GOLD)]),
    ],
  },
  'ham-toa-suong-lang': {
    range: 174,
    turns: [
      ({ boss, aim }) => warning('Hàm Tỏa · Đột Lưu', 'Bước ngang vệt lao. Vòng khóa vướng ở cuối đà, mở nhịp phản công.', 1110, 1550, 1.40,
        [line(boss, aim, 193, 54, GOLD)], offset(boss, aim, 154)),
      ({ boss, aim, low }) => warning('Sương Lang · Bán Nguyệt', 'Lách qua sườn sau khi nó cúi chiếc hàm khóa.', 990, 650, 1.05,
        [fan(boss, aim, low ? 146 : 128, 1.65, GOLD)]),
    ],
  },
  'thu-luc-thach-khoi': {
    range: 181,
    turns: [
      ({ boss, aim }) => warning('Thủy Lục · Tam Dấu Thương', 'Hai vệt ngoài dừng trước. Dùng khe giữa các vệt, rồi áp sát sườn khôi.', 1290, 1450, 1.28,
        [line(boss, aim - 0.44, 145, 27, STONE), line(boss, aim, 215, 41, GOLD), line(boss, aim + 0.44, 145, 27, STONE)]),
      ({ boss, low }) => warning('Thạch Khôi · Hãm Phủ', 'Lùi ra khi chân khôi nện xuống. Nền đá quanh nó sẽ dội lên.', 1120, 1060, 1.23,
        [around(boss, low ? 145 : 104, STONE)]),
    ],
  },
  'hinh-nhan-can-nhip': {
    range: 138,
    turns: [
      ({ target }) => warning('Hình nhân · Ép Tay', 'Đón cú nện bằng Bất Động Kim Thân, rồi phản công khi hình nhân hạ tay.',
        1410, 1750, .84, [around(target, 69, STONE)]),
      ({ target }) => warning('Hình nhân · Dằn Bộ', 'Bật khiên trước lúc nền sáng dội lên. Phản đòn trong nhịp tro đá lắng.',
        1490, 1750, .93, [around(target, 72, GOLD)]),
    ],
  },
  'giam-trieu': {
    range: 192,
    turns: [
      ({ boss, aim }) => warning('Giám Triều · Khóa Thế', 'Vệt đao đầu khóa một hướng. Né ngang, chờ nhịp quét sau.', 1040, 530, 1.12,
        [line(boss, aim, 206, 42, STONE)]),
      ({ boss, aim, low }) => warning('Giám Triều · Đoạn Lưu', 'Bước qua sườn để tránh đao mang. Đây là nhịp phản công dài.', 1210, 1850, 1.42,
        [fan(boss, aim, 221, low ? 2.30 : 1.90, GOLD)]),
    ],
  },
  'doan-mieu-trieu-kinh': {
    range: 201,
    turns: [
      ({ boss, aim }) => warning('Triều Kình · Hai Luồng Nước', 'Ở giữa hai luồng triều hoặc băng ra ngoài bờ vệt.', 1330, 1250, 1.30,
        [line(offset(boss, aim - Math.PI / 2, 68), aim, 228, 67, WATER), line(offset(boss, aim + Math.PI / 2, 68), aim, 228, 67, WATER)]),
      ({ boss, aim, target, low }) => warning('Triều Kình · Vỡ Neo', 'Sóng vỡ ở mũi neo. Rời vòng có dấu trước khi neo bật.', 1170, 920, 1.18,
        [around(target, 72, WATER), ...(low ? [around(offset(boss, aim, 64), 46, WATER)] : [])]),
    ],
  },
  'thach-than-hai-ve': {
    range: 174,
    turns: [
      ({ boss }) => warning('Hải Vệ · Vành San Hô', 'Vành ngoài nổi gai. Ở sát thân hoặc ra hẳn khỏi vành.', 1140, 1480, 1.24,
        [around(boss, 171, WATER, 56)]),
      ({ boss, aim }) => huntWarning('Hải Vệ · Xuyên Rạn', 'Né qua bên trước khi thân vệ kéo theo các mảnh rạn.', 1080, 970, 1.34,
        [line(boss, aim, 197, 59, STONE)], { dash: offset(boss, aim, 101), lockedDash: true }),
    ],
  },
  'hu-trieu-anh': {
    range: 180,
    turns: [
      ({ boss, aim, low }) => warning('Hư Triều · Hai Ảnh Giao Nhau', 'Trong dấu xiên của hai ảnh vẫn có khe trống. Rời vệt đang sáng.', 1210, 1170, 1.27,
        [line(boss, aim - 0.48, 190, 42, WATER), line(boss, aim + 0.48, 190, 42, WATER), ...(low ? [around(offset(boss, aim, 151), 40, WATER)] : [])]),
      ({ boss, target }) => warning('Hư Triều · Phản Ảnh', 'Rời dấu in dưới chân. Sau khi ảnh tan, đánh vào dấu thật gần tâm.', 1020, 1420, 1.18,
        [around(target, 69, WATER), around(boss, 61, WATER)]),
    ],
  },
  'khich-mon-ve': {
    range: 184,
    turns: [
      ({ boss, aim }) => warning('Khích Môn · Cắt Khe', 'Bước qua sườn trước khi Khích Môn khép.', 1130, 1320, 1.34,
        [line(boss, aim, 214, 76, THUNDER)]),
      ({ boss, aim, low }) => warning('Khích Môn · Nghịch Lưu', 'Vùng tím thành vành ngoài. Dấu nhỏ phía trước ép đổi chỗ khi vệ suy yếu.', 1140, 1120, 1.26,
        [around(boss, 177, THUNDER, 66), ...(low ? [around(offset(boss, aim, 50), 42, THUNDER)] : [])]),
    ],
  },
  'tich-ap-linh-khoi': {
    range: 194,
    turns: [
      ({ boss, aim, low }) => warning('Tích Áp · Tam Kỳ', 'Ba lá cờ đổ áp xuống ba điểm riêng. Đứng trong khe trống giữa các điểm.', 1390, 1680, 1.32,
        [-0.9, 0, 0.9].map(angle => around(offset(boss, aim + angle, 124), low ? 62 : 53, STONE))),
      ({ boss, aim }) => warning('Tích Áp · Đảo Nhãn', 'Dòng khí từ hai trận nhãn quét ngang. Bước ra ngoài đường chéo.', 1140, 980, 1.22,
        [line(boss, aim, 200, 44, GOLD), line(boss, aim + Math.PI / 2, 183, 42, GOLD)]),
    ],
  },
  'thien-dai-thu': {
    range: 192,
    turns: [
      ({ boss, aim, low }) => warning('Thiên Đài · Áp Thềm', 'Dấu đậm tập trung trước thềm. Lách hông để tiếp cận từ mép.', 1180, 1140, 1.32,
        [fan(boss, aim, 215, low ? 2.05 : 1.62, STONE)]),
      ({ boss, target }) => warning('Thiên Đài · Dội Trụ', 'Trụ rơi xuống dấu khóa dưới chân. Chờ bụi đá lắng rồi phản công.', 1230, 1450, 1.35,
        [around(target, 75, STONE), around(boss, 54, STONE)]),
    ],
  },
  'phong-dinh-loi-ve': {
    range: 202,
    turns: [
      ({ boss, target, aim, low }) => warning('Phong Đỉnh · Lôi Võng', 'Tránh sét dưới chân và đường dẫn từ trụ. Khi máu thấp sẽ có thêm một đường dẫn.', 1300, 1470, 1.40,
        [around(target, 64, THUNDER), line(boss, aim + 0.70, 220, 39, THUNDER), ...(low ? [line(boss, aim - 0.70, 220, 39, THUNDER)] : [])]),
      ({ boss, aim, low }) => warning('Phong Đỉnh · Toái Lôi', 'Khe sát thân nằm trong vành sét. Canh luôn dấu tụ lôi phía trước.', 1260, 1540, 1.40,
        [around(boss, 180, THUNDER, 61), ...(low ? [around(offset(boss, aim, 43), 43, THUNDER)] : [])]),
    ],
  },
};

const DRAGON_TURNS = [
  [
    ({ boss, aim }) => warning('Huyền Giao · Cốt Lao', 'Rời hành lang lao sang một bên. Bám theo sườn khi giao long thu mình.', 1500, 2300, 1.22,
      [line(boss, aim, 314, 100, GOLD)], offset(boss, aim, 112)),
    ({ boss, aim }) => warning('Huyền Giao · Toái Hà', 'Quạt vỡ đá hướng về phía trước. Lách vào hai bên sườn.', 1280, 1950, 1.16,
      [fan(boss, aim, 272, 1.55, STONE)]),
  ],
  [
    ({ boss, aim }) => warning('Huyền Giao · Thủy Vực', 'Vành nước dâng. Áp sát thân hoặc lùi hẳn qua mép ngoài.', 1530, 2350, 1.22,
      [around(boss, 265, WATER, 99), around(offset(boss, aim, 210), 52, WATER)]),
    ({ boss, aim }) => warning('Huyền Giao · Tam Lưu', 'Ba dải nước song song. Tìm khe giữa các dải rồi phản công.', 1460, 2200, 1.28,
      [-122, 0, 122].map(distance => line(offset(boss, aim + Math.PI / 2, distance), aim, 296, 62, WATER))),
  ],
  [
    ({ boss, target, aim }) => warning('Huyền Giao · Vỡ Chuông', 'Rời điểm tụ dưới chân và các điểm chuông vỡ. Vào sườn khi ngực giao long hé mở.', 1510, 2450, 1.32,
      [around(target, 70, THUNDER), around(offset(boss, aim - .72, 158), 59, GOLD),
        around(offset(boss, aim + .84, 191), 54, GOLD)]),
    ({ boss, aim }) => warning('Huyền Giao · Xé Triều', 'Hai đường chéo cắt vành nước. Né vào khe sát thân còn trống, hoặc ra xa hẳn.', 1610, 2550, 1.36,
      [around(boss, 231, WATER, 106), line(boss, aim - .95, 274, 48, THUNDER),
        line(boss, aim + .78, 274, 48, THUNDER)]),
  ],
];

function crossbar(origin, angle, halfLength, width, color) {
  return line(offset(origin, angle + Math.PI, halfLength), angle, halfLength * 2, width, color);
}

function huntWarning(name, hint, windup, recovery, scale, zones, traits = {}) {
  return { ...warning(name, hint, windup, recovery, scale, zones), ...traits };
}

const COAST_GUARD_PHASES = [
  { name: 'Giữ Rạn', turns: PATTERNS['thach-than-hai-ve'].turns },
  { name: 'Chiếu Vực', turns: [
    ({ boss, aim }) => huntWarning('Hải Vệ · Phản Ảnh', 'Hai vệt xiên mở từ thân vệ. Bước giữa hoặc ra ngoài cả hai rồi tìm thân còn nhịp.',
      1300, 1590, 1.22, [line(boss, aim - .52, 176, 45, THUNDER), line(boss, aim + .52, 192, 46, WATER)],
      { mirage: true, dodgeMirage: true }),
    ({ boss, aim, target }) => huntWarning('Hải Vệ · Vỡ Dấu Triều', 'Vòng dưới chân sắp vỡ. Né sang sườn, theo thân thật dừng ở cuối đường cắt.',
      1230, 1380, 1.15, [around(target, 68, WATER), line(boss, aim + .64, 169, 46, STONE)],
      { dash: offset(boss, aim + .64, 89), mirage: true, dodgeMirage: true }),
  ] },
];

const HUNT_PATTERNS = {
  ...duocThuyenPatterns.boss,
  'lam-giac-trach-thu': {
    range: 160, secondAt: .56,
    phases: [
      { name: 'Dò Vũng', turns: [
        ({ target }) => huntWarning('Lam Giác · Vũng Níu Chân', 'Vệt bùn sẫm nằm dưới chân. Đổi vị trí trước khi bùn níu.', 1120, 1250, .95,
          [around(target, 55, WATER)], { slowMs: 1250 }),
        ({ boss, aim }) => huntWarning('Lam Giác · Nham Vĩ', 'Bước sau thân khi đuôi bắt đầu quét.', 1150, 1040, 1.13,
          [fan(boss, aim, 142, 1.66, GOLD)]),
      ] },
      { name: 'Vỡ Bùn', turns: [
        ({ boss, aim }) => huntWarning('Lam Giác · Xuyên Trạch', 'Né ngang rãnh lao, sau đó áp vào sườn ở cuối đà.', 1230, 1450, 1.22,
          [line(boss, aim, 193, 55, GOLD)], { dash: offset(boss, aim, 82) }),
        ({ boss, aim }) => huntWarning('Lam Giác · Bật Bờ', 'Vành bùn đẩy ra ngoài. Khe ở sát thân vẫn trống.', 1310, 1350, 1.14,
          [around(boss, 170, WATER, 56), around(offset(boss, aim, 165), 41, GOLD)], { knockback: 50 }),
      ] },
    ],
  },
  'vong-tinh-kinh-khoi': {
    range: 181, secondAt: .63,
    phases: [
      { name: 'Buộc Tinh', turns: [
        ({ boss, aim }) => huntWarning('Kính Khôi · Dựng Kính', 'Giáp kính khép lúc tụ tia. Né khỏi tia và để dành kỹ năng tới lúc kính hạ.', 1330, 1510, 1.23,
          [line(boss, aim, 215, 54, THUNDER)], { brace: .44 }),
        ({ boss, aim }) => huntWarning('Kính Khôi · Vỡ Ánh', 'Quạt sáng hướng về bên vai. Vượt qua sườn đối diện.', 1140, 1160, 1.12,
          [fan(boss, aim - .32, 165, 1.74, GOLD)]),
      ] },
      { name: 'Phản Quang', turns: [
        ({ boss, aim }) => huntWarning('Kính Khôi · Lưỡng Tuyến', 'Hai tia nghiêng tách nhau. Bước vào khe giữa rồi đánh khi mặt kính tắt.', 1430, 1700, 1.26,
          [line(boss, aim - .49, 224, 45, THUNDER), line(boss, aim + .49, 224, 45, THUNDER)], { brace: .43 }),
        ({ boss, target }) => huntWarning('Kính Khôi · Tinh Sa Trụy', 'Đá vụn rơi dưới chân và sát tâm. Đứng lệch bên khi kính vỡ.', 1280, 1420, 1.19,
          [around(boss, 57, GOLD), around(target, 60, THUNDER)]),
      ] },
    ],
  },
  'huyet-mieu-duoc-moc': {
    range: 170, secondAt: .53,
    phases: [
      { name: 'Gieo Dược', turns: [
        ({ target, aim }) => huntWarning('Dược Mộc · Tam Bào', 'Rời đốm dưới chân trước. Hai đốm bên chỉ lan theo hướng đã vẽ.', 1300, 1300, 1.1,
          [around(target, 49, GOLD), around(offset(target, aim + 1.36, 101), 45, GOLD), around(offset(target, aim - 1.45, 96), 40, GOLD)]),
        ({ boss, aim }) => huntWarning('Dược Mộc · Rễ Huyết', 'Dải rễ chỉ mọc thẳng phía trước. Bước ngang ra mép.', 1180, 1050, 1.2,
          [line(boss, aim, 197, 68, GOLD)]),
      ] },
      { name: 'Hoàn Mộc', turns: [
        ({ boss, target }) => huntWarning('Dược Mộc · Hoàn Sinh', 'Boss hồi máu nếu chạm được người trong một trong hai vòng đỏ. Né rồi phản công.', 1390, 1570, 1.16,
          [around(boss, 64, GOLD), around(target, 69, GOLD)], { healPercent: .035 }),
        ({ boss, aim }) => huntWarning('Dược Mộc · Huyết Phấn', 'Rời quạt phấn để tránh tiếp sức cho cây.', 1310, 1480, 1.24,
          [fan(boss, aim, 202, 1.84, GOLD)], { healPercent: .028 }),
      ] },
    ],
  },
  'cuu-trieu-doan-giao': {
    range: 195, secondAt: .58,
    phases: [
      { name: 'Trấn Triều', turns: [
        ({ boss, aim }) => huntWarning('Đoạn Giao · Song Triều', 'Hai dòng nước đẩy khỏi vị trí. Khe ở giữa hai dòng vẫn trống.', 1320, 1380, 1.12,
          [-69, 69].map(side => line(offset(boss, aim + Math.PI / 2, side), aim, 235, 55, WATER)), { knockback: 75 }),
        ({ boss, aim }) => huntWarning('Đoạn Giao · Hồi Lưu', 'Đuôi quét về phía đối diện. Mặt trước tại nhịp này là chỗ trú.', 1190, 1080, 1.2,
          [fan(boss, aim + Math.PI, 158, 1.86, WATER)]),
      ] },
      { name: 'Phá Khóa', turns: [
        ({ boss, aim, target }) => huntWarning('Đoạn Giao · Vỡ Đê', 'Sóng cắt ngang dấu chân. Bước dọc theo hướng thân giao để thoát vệt đẩy.', 1450, 1550, 1.23,
          [crossbar(target, aim + Math.PI / 2, 132, 60, WATER)], { knockback: 95 }),
        ({ boss, aim }) => huntWarning('Đoạn Giao · Giao Triều', 'Hai vệt xiên tách ra từ vai. Tiến vào khe giữa khi vệt sáng lên.', 1320, 1530, 1.28,
          [line(boss, aim - .67, 241, 46, WATER), line(boss, aim + .67, 233, 46, GOLD)], { knockback: 63 }),
      ] },
    ],
  },
  'minh-dang-hai-tuoc': {
    range: 187, secondAt: .61,
    phases: [
      { name: 'Phục Đăng', turns: [
        ({ target, aim }) => huntWarning('Hải Tước · Đèn Cạn', 'Hai đèn nằm lệch khỏi chân. Bước theo đường hướng về boss để thoát cụm đèn.', 1220, 1250, 1.03,
          [around(offset(target, aim + 1.46, 39), 48, WATER), around(offset(target, aim - 1.46, 39), 48, GOLD)], { energyDrain: 14 }),
        ({ boss, aim }) => huntWarning('Hải Tước · Phong Đăng', 'Luồng gió khóa theo hướng trước mặt. Đổi sang một trong hai sườn.', 1080, 1050, 1.15,
          [line(boss, aim, 205, 44, WATER)]),
      ] },
      { name: 'Tắt Đăng', turns: [
        ({ target, aim }) => huntWarning('Hải Tước · Tịch Đăng', 'Né điểm đèn dưới chân rồi tránh kéo sang hai điểm lân cận.', 1380, 1560, 1.14,
          [around(target, 62, THUNDER), around(offset(target, aim + 1.23, 108), 43, GOLD),
            around(offset(target, aim - 1.23, 108), 43, GOLD)], { energyDrain: 28 }),
        ({ boss, aim }) => huntWarning('Hải Tước · Đoạt Tức', 'Lách qua cánh trước khi quạt biển rút linh lực.', 1290, 1430, 1.21,
          [fan(boss, aim, 219, 1.65, WATER)], { energyDrain: 22 }),
      ] },
    ],
  },
  'huyen-san-thach-giap': {
    range: 160, secondAt: .52,
    phases: [
      { name: 'Đóng Mai', turns: [
        ({ boss }) => huntWarning('Thạch Giáp · Hộ San', 'Mai khép làm nhẹ sát thương nhận vào. Đứng trong khe sát thân để tránh vành san hô.', 1250, 1540, 1.19,
          [around(boss, 152, STONE, 58)], { brace: .38 }),
        ({ boss, aim }) => huntWarning('Thạch Giáp · Tả Càng', 'Càng trái mở quạt lệch. Bước sang phía còn lại.', 1160, 1200, 1.25,
          [fan(boss, aim + .63, 168, 1.47, STONE)]),
      ] },
      { name: 'Vỡ San', turns: [
        ({ boss, aim }) => huntWarning('Thạch Giáp · San Triều', 'Nép vào khe trong vành. Viên đá sát vai trái sẽ nện cùng nhịp.', 1410, 1660, 1.21,
          [around(boss, 213, STONE, 77), around(offset(boss, aim + .9, 69), 42, WATER)]),
        ({ boss, aim }) => huntWarning('Thạch Giáp · Toái Mai', 'Mai che thân lúc nạp lực. Rời vệt thẳng ở giữa rồi phản công lúc mai mở.', 1290, 1530, 1.28,
          [line(boss, aim, 225, 75, STONE)], { brace: .48 }),
      ] },
    ],
  },
  'an-vu-song-dien': {
    range: 185, secondAt: .57,
    phases: [
      { name: 'Hiện Ảnh', turns: [
        ({ boss, aim, target }) => {
          const practice = boss.story === 'mist-echo-practice';
          return huntWarning('Song Diện · Lưỡng Ảnh', practice
            ? 'Hai ảnh đi dọc hướng xiên. Bước khỏi vòng dưới chân rồi theo thân thật.'
            : 'Hai ảnh đi dọc những hướng xiên. Đi vào giữa hoặc tránh ra ngoài cả hai.', 1190, 1240, 1.12,
          [line(boss, aim - .54, 160, 45, THUNDER), line(boss, aim + .54, 175, 45, WATER),
            ...(practice ? [around(target, 56, THUNDER)] : [])], { mirage: true, dodgeMirage: true });
        },
        ({ boss, aim, target }) => huntWarning('Song Diện · Đạp Bóng', 'Bóng dưới chân sẽ vỡ. Thân thật dừng bên hướng đã báo.', 1270, 1330, 1.19,
          [around(target, 63, THUNDER)], { dash: offset(boss, aim + .89, 83) }),
      ] },
      { name: 'Hoán Ảnh', turns: [
        ({ boss, aim }) => huntWarning('Song Diện · Hoán Thân', 'Khe phía bên ảnh có đường lui. Bám tới điểm thân thật dừng sau cú dời.', 1390, 1510, 1.28,
          [around(boss, 62, THUNDER), line(boss, aim - .86, 186, 55, WATER)],
          { dash: offset(boss, aim - .86, 106), mirage: true, dodgeMirage: true }),
        ({ boss, aim, target }) => huntWarning('Song Diện · Tam Phản Quang', 'Rời vòng chạm chân và hai ảnh lệch. Chú ý thân thật chuyển sang sườn khác.', 1460, 1650, 1.28,
          [around(target, 59, THUNDER), around(offset(boss, aim + 1.14, 111), 52, WATER),
            around(offset(boss, aim - .96, 100), 45, WATER)],
          { dash: offset(boss, aim + 1.42, 71), mirage: true, dodgeMirage: true }),
      ] },
    ],
  },
  'vo-khich-hac-hat': {
    range: 178, secondAt: .6,
    phases: [
      { name: 'Găm Khích', turns: [
        ({ boss, aim }) => huntWarning('Hắc Hạt · Im Mạch', 'Vệt độc hẹp hướng đuôi. Né ngang để giữ tốc độ.', 1140, 1150, 1.14,
          [line(boss, aim, 213, 44, THUNDER)], { slowMs: 1380 }),
        ({ target }) => huntWarning('Hắc Hạt · Châm Địa', 'Đất nứt dưới chân khi đuôi ngóc. Đi ra khỏi tâm.', 1170, 1240, 1.2,
          [around(target, 66, STONE)]),
      ] },
      { name: 'Xuyên Khích', turns: [
        ({ boss, aim }) => huntWarning('Hắc Hạt · Song Liệt', 'Hai đường độc tách về hai bên. Khe giữa sạch độc nhưng tránh chỗ chúng chạm nhau.', 1350, 1590, 1.24,
          [line(boss, aim - .53, 230, 54, THUNDER), line(boss, aim + .62, 210, 48, THUNDER)], { slowMs: 1740 }),
        ({ boss, aim, target }) => huntWarning('Hắc Hạt · Phá Châm', 'Rời dấu chân trước khi nó chọc vào điểm khóa. Cú đâm kết thúc ở mép khe.', 1420, 1560, 1.28,
          [around(target, 60, STONE), line(boss, aim, 156, 42, THUNDER)], { slowMs: 1450, dash: offset(boss, aim, 62) }),
      ] },
    ],
  },
  'hop-luu-tam-ky-khoi': {
    range: 198, secondAt: .55,
    phases: [
      { name: 'Đặt Kỳ', turns: [
        ({ boss, aim }) => huntWarning('Tam Kỳ · Bố Trụ', 'Ba kỳ tụ riêng. Đứng trong khe trống giữa vòng trụ.', 1360, 1430, 1.22,
          [-.98, 0, .98].map(side => around(offset(boss, aim + side, 137), 43, STONE))),
        ({ boss, aim }) => huntWarning('Tam Kỳ · Quán Trục', 'Sát thương chạy theo đường nối cờ. Bước ngang khỏi trục.', 1210, 1150, 1.2,
          [crossbar(boss, aim, 133, 47, GOLD)]),
      ] },
      { name: 'Hợp Kỳ', turns: [
        ({ boss, aim, target }) => huntWarning('Tam Kỳ · Hợp Trận', 'Tuyến trận xé ngang tâm. Né vào một trong bốn khe. Đợi giáp trận rã mới dồn chiêu.', 1460, 1770, 1.25,
          [crossbar(boss, aim + .36, 156, 52, GOLD), crossbar(boss, aim + Math.PI / 2 + .36, 147, 52, WATER),
            around(target, 43, STONE)], { brace: .5 }),
        ({ boss, aim }) => huntWarning('Tam Kỳ · Kiếp Kỳ', 'Ba kỳ đổi thành các điểm nổ ngoài tâm. Ở giữa các vòng sáng để né.', 1510, 1740, 1.28,
          [aim + .16, aim + 2.26, aim + 4.36].map(angle => around(offset(boss, angle, 154), 61, WATER))),
      ] },
    ],
  },
  'thien-mon-van-lang': {
    range: 195, secondAt: .59,
    phases: [
      { name: 'Dồn Phong', turns: [
        ({ boss, aim }) => huntWarning('Vân Lang · Trấn Phong', 'Quạt gió ép qua trước mặt. Lách hông để tránh bị đánh văng.', 1230, 1270, 1.19,
          [fan(boss, aim, 205, 1.82, WATER)], { knockback: 65 }),
        ({ boss, aim }) => huntWarning('Vân Lang · Dội Cổng', 'Gió dội ngang theo vệt hẹp. Bước khỏi dải sáng trước khi chân lang chạm thềm.', 1200, 1220, 1.16,
          [crossbar(offset(boss, aim, 56), aim + Math.PI / 2, 111, 52, STONE)]),
      ] },
      { name: 'Lật Mây', turns: [
        ({ boss, aim }) => huntWarning('Vân Lang · Song Phong', 'Hai làn gió đẩy xa. Giữ khe giữa hoặc bước hẳn ra ngoài.', 1390, 1580, 1.26,
          [-63, 63].map(side => line(offset(boss, aim + Math.PI / 2, side), aim, 247, 54, WATER)), { knockback: 108 }),
        ({ boss, aim }) => huntWarning('Vân Lang · Lật Vân', 'Đợt này quét về sau, khe an toàn ở mặt trước. Nhìn hướng vùng báo trước khi đi.', 1320, 1510, 1.3,
          [fan(boss, aim + Math.PI, 214, 2.05, THUNDER)], { knockback: 85 }),
      ] },
    ],
  },
  'tich-loi-cot-loc': {
    range: 216, secondAt: .55,
    phases: [
      { name: 'Tụ Lôi', turns: [
        ({ target, aim, boss }) => huntWarning('Cốt Lộc · Dẫn Lôi', 'Rời dấu dưới chân rồi tránh dải lôi dọc sừng. Trúng sét mất linh lực.', 1380, 1450, 1.2,
          [around(target, 66, THUNDER), line(boss, aim + .84, 218, 42, THUNDER)], { energyDrain: 24 }),
        ({ boss }) => huntWarning('Cốt Lộc · Lôi Mạch Viên', 'Vành sét giáng ở vòng ngoài. Áp sát thân nếu đang đứng gần.', 1270, 1320, 1.21,
          [around(boss, 196, THUNDER, 71)]),
      ] },
      { name: 'Vỡ Lôi', turns: [
        ({ boss, aim }) => huntWarning('Cốt Lộc · Song Liên Điện', 'Hai vệt sét nối với điểm tụ. Bước giữa hai vệt rồi rời vòng ở đầu nối.', 1510, 1750, 1.33,
          [line(boss, aim - .55, 237, 43, THUNDER), line(boss, aim + .5, 226, 43, THUNDER),
            around(offset(boss, aim, 178), 63, GOLD)], { energyDrain: 38 }),
        ({ boss, aim, target }) => huntWarning('Cốt Lộc · Tịch Lôi Hồi Đầu', 'Vòng nhỏ khóa chân cạnh quạt sét. Đổi hẳn bên rồi dành linh lực cho nhịp hở.', 1420, 1660, 1.31,
          [around(target, 50, GOLD), fan(boss, aim - .56, 228, 1.24, THUNDER)], { energyDrain: 31 }),
      ] },
    ],
  },
};

const BEHAVIORS = {
  guard: {
    range: 131,
    turns: [
      ({ boss, name, elite }) => warning(name + ' · Vành Chấn', 'Nền đá dội thành vành. Khe an toàn nằm sát thân.', 1080, 970, 1.12,
        [around(boss, elite ? 144 : 116, STONE, elite ? 51 : 37)]),
      ({ boss, aim, name, elite }) => warning(name + ' · Trầm Chùy', 'Qua sườn để tránh nhát nện phía trước.', 1000, 830, 1.2,
        [fan(boss, aim, elite ? 165 : 131, 1.68, GOLD)]),
    ],
  },
  ranged: {
    range: 185,
    turns: [
      ({ boss, target, aim, name, elite }) => warning(name + ' · Tụ Linh', 'Khi dấu tụ hiện dưới chân, đổi chỗ trước khi linh lực giáng xuống.', 1130, 740, 1.08,
        [around(target, elite ? 63 : 48, THUNDER), ...(elite ? [around(offset(boss, aim + .72, 143), 41, WATER)] : [])]),
      ({ boss, aim, name, elite }) => warning(name + ' · Xuyên Mạch', 'Đổi bên khi thấy đường dẫn linh lực sáng lên.', 1030, 790, 1.15,
        [line(boss, aim, elite ? 232 : 183, elite ? 56 : 41, THUNDER)]),
    ],
  },
  charged: {
    range: 155,
    turns: [
      ({ boss, aim, name, elite }) => warning(name + ' · Phá Trận', 'Né ngang vệt lao. Yêu thú dừng để thu thế sau khi lao.', 1090, 1130, 1.18,
        [line(boss, aim, elite ? 205 : 165, elite ? 62 : 49, GOLD)], offset(boss, aim, elite ? 106 : 78)),
      ({ boss, aim, name, elite }) => warning(name + ' · Hồi Kích', 'Lách về sau khi yêu thú chuyển sang quét trước mặt.', 1050, 720, 1.08,
        [fan(boss, aim, elite ? 157 : 127, 1.73, STONE)]),
    ],
  },
};

function behaviorFor(species) {
  if (!species) return null;
  if (Object.hasOwn(BEHAVIORS, species.behavior)) return BEHAVIORS[species.behavior];
  return species.rank === 'elite' ? BEHAVIORS.guard : null;
}

const PRIVATE_PHASES = new Map([
  ['mist-fragment', [{ name: 'Vén Bóng', turns: [
    ({ boss, target }) => huntWarning('Phân Ảnh · Mạch Trễ', 'Các bóng tách hai bên. Bước khỏi tâm còn đọng dưới chân.', 1160, 1300, 1.16,
      [around(target, 61, WATER), around(boss, 52, THUNDER)], { mirage: true, dodgeMirage: true }),
  ] }]],
  ['mist-true-current', [
    { name: 'Giữ Mạch', turns: PATTERNS['hu-trieu-anh'].turns },
    { name: 'Ảnh Vỡ', turns: [
      ({ boss, aim, target }) => huntWarning('Hư Triều · Nước Trả Bóng', 'Hai vệt chéo vỡ về sau. Né vòng dưới chân rồi đánh thân còn nhịp.',
        1350, 1550, 1.26, [around(target, 64, WATER), line(boss, aim + .75, 176, 52, THUNDER)],
        { mirage: true, dodgeMirage: true }),
      ({ boss, aim }) => warning('Hư Triều · Tắt Âm', 'Dấu thật là vành xanh. Áp sát thân hoặc lùi quá mép ngoài.',
        1200, 1530, 1.23, [around(boss, 170, WATER, 57), around(offset(boss, aim - .65, 127), 43, THUNDER)]),
    ] },
  ]],
  ['rift-shadow', [{ name: 'Lệch Cửa', turns: [
    ({ boss, aim }) => huntWarning('Song Ảnh · Khe Trượt', 'Khe sáng xiên trước thân. Lách ngang trước khi khôi chuyển bờ.',
      1120, 1270, 1.18, [line(boss, aim - .45, 189, 55, THUNDER)], { mirage: true, dodgeMirage: true }),
  ] }]],
  ['rift-two-faces', [
    { name: 'Cửa Nội', turns: PATTERNS['khich-mon-ve'].turns },
    { name: 'Cửa Ngoại', turns: [
      ({ boss, aim }) => huntWarning('Khích Môn · Đổi Mặt', 'Hai đường khóa hai mép. Dịch vào khe giữa rồi tránh cú lao đã báo.',
        1380, 1580, 1.30, [-.55, .55].map(angle => line(boss, aim + angle, 220, 49, THUNDER)),
        { dash: offset(boss, aim - .55, 95), lockedDash: true }),
      ({ boss, target }) => warning('Khích Môn · Phản Áp', 'Vòng vàng dội ngoài mặt cửa. Lùi khỏi tâm khóa dưới chân hoặc lách quanh mép trong.',
        1270, 1490, 1.28, [around(boss, 178, GOLD, 61), around(target, 57, THUNDER)]),
    ] },
  ]],
  ['confluence-pressure', [
    { name: 'Xiết Ba Bờ', turns: PATTERNS['tich-ap-linh-khoi'].turns },
    { name: 'Đảo Mạch', turns: [
      ({ boss, aim }) => warning('Tích Áp · Đảo Ba Nhãn', 'Ba vạch từ cọc đổ về một lượt. Né qua lối giữa hai vạch.',
        1410, 1710, 1.31, [-1, 0, 1].map(angle => line(boss, aim + angle, 205, 48, GOLD))),
      ({ boss, target }) => warning('Tích Áp · Vỡ Chốt', 'Rời vòng tâm và dấu dưới chân. Đợi cả ba cọc hạ cờ rồi tiến vào.',
        1330, 1580, 1.31, [around(target, 71, WATER), around(boss, 61, GOLD)]),
    ] },
  ]],
  ['summit-warden', [
    { name: 'Chặn Đầu Gió', turns: PATTERNS['thien-dai-thu'].turns },
    { name: 'Dội Bốn Rãnh', turns: [
      ({ boss, aim, target }) => warning('Thiên Đài · Dội Áp Bốn Rãnh', 'Rãnh sáng kéo bụi thẳng từ tâm trụ. Tránh vòng đang bám theo chân.',
        1400, 1570, 1.31, [around(target, 62, STONE), ...[-1.15, -.35, .45, 1.3].map(angle => line(boss, aim + angle, 205, 35, GOLD))]),
      ({ boss, aim }) => huntWarning('Thiên Đài · Gió Quật Trụ', 'Lùi ra sau lưng trụ hoặc qua mép quạt trước khi bụi dội.',
        1240, 1480, 1.28, [fan(boss, aim, 211, 1.6, STONE)], { dash: offset(boss, aim, 79) }),
    ] },
  ]],
  ['storm-final', [
    { name: 'Thử Trụ', turns: PATTERNS['phong-dinh-loi-ve'].turns },
    { name: 'Lôi Dẫn Hai Bờ', turns: [
      ({ boss, aim, target }) => warning('Phong Đỉnh · Lôi Dẫn Hai Bờ', 'Hai trụ dẫn lôi xuống hai dải song song. Lách qua khoảng giữa, rời vòng sát chân.',
        1480, 1740, 1.37, [around(target, 66, THUNDER),
          ...[-1, 1].map(side => line(offset(boss, aim + side * Math.PI / 2, 68), aim, 221, 50, THUNDER))]),
      ({ boss, aim }) => warning('Phong Đỉnh · Trụ Đông Hạ', 'Đọc vành sét đang sáng. Tâm trụ còn khe trú, bên sườn Đông đã tụ vòng nhỏ.',
        1350, 1470, 1.35, [around(boss, 183, THUNDER, 64), around(offset(boss, aim, 82), 51, GOLD)]),
    ] },
    { name: 'Lôi Quan Mở', turns: [
      ({ boss, target, aim }) => warning('Phong Đỉnh · Hợp Lôi', 'Ba đường dẫn lôi khép từ trụ. Tách khỏi dấu dưới chân trước rồi bước qua khe còn tối.',
        1560, 1860, 1.42, [around(target, 68, THUNDER), ...[-1.15, 0, 1.15].map(angle => line(boss, aim + angle, 229, 44, GOLD))]),
      ({ boss, aim }) => huntWarning('Phong Đỉnh · Xé Mây', 'Canh hai đốm sét ngoài bờ và cú lao đã khóa. Phản công lúc cờ nằm rạp.',
        1430, 1780, 1.39, [line(boss, aim, 227, 57, THUNDER), ...[-.92, .92].map(angle => around(offset(boss, aim + angle, 123), 47, WATER))],
        { dash: offset(boss, aim, 106), lockedDash: true, knockback: 28 }),
    ] },
  ]],
  ['summit-falcon-practice', [{ name: 'Lật Gió', turns: [
    ({ boss, aim }) => huntWarning('Thiên Điêu · Lật Vân', 'Vệt quạt bám theo hướng luồng gió đầu. Lách ngang rồi gọi điêu đánh lại lúc gió tắt.',
      1400, 2050, 1.22, [fan(boss, aim, 209, 1.62, STONE)], { lockedDash: true }),
  ] }]],
]);

export function encounterPhaseCount(monster) {
  if (monster.kind === DRAGON_KIND) return 3;
  if (monster.story === 'coast-true-guard') return COAST_GUARD_PHASES.length;
  return PRIVATE_PHASES.get(monster.story)?.length ?? HUNT_PATTERNS[monster.kind]?.phases?.length;
}

export function encounterPhase(monster) {
  const health = monster.hp / monster.maxHp;
  const reached = Number.isInteger(monster.phaseReached) ? monster.phaseReached : 1;
  if (monster.kind === DRAGON_KIND) return Math.max(Math.min(reached, 3), health <= .35 ? 3 : health <= .70 ? 2 : 1);
  if (monster.story === 'coast-true-guard') return Math.max(Math.min(reached, 2), health <= .56 ? 2 : 1);
  const personal = PRIVATE_PHASES.get(monster.story);
  if (personal) return Math.max(Math.min(reached, personal.length),
    personal.length === 3 && health <= .30 ? 3 : personal.length > 1 && health <= .62 ? 2 : 1);
  const hunt = Object.hasOwn(HUNT_PATTERNS, monster.kind) ? HUNT_PATTERNS[monster.kind] : null;
  if (hunt) return Math.max(Math.min(reached, 2), health <= hunt.secondAt ? 2 : 1);
  return null;
}

export function encounterPhaseName(monster) {
  const phase = encounterPhase(monster);
  if (!phase) return null;
  if (monster.story === 'coast-true-guard') return COAST_GUARD_PHASES[phase - 1].name;
  const personal = PRIVATE_PHASES.get(monster.story);
  if (personal) return personal[phase - 1].name;
  return monster.kind === DRAGON_KIND
    ? DRAGON_PHASES[phase - 1]
    : HUNT_PATTERNS[monster.kind].phases[phase - 1].name;
}

export function encounterRange(kind, species) {
  if (kind === DRAGON_KIND) return 255;
  if (Object.hasOwn(HUNT_PATTERNS, kind)) return HUNT_PATTERNS[kind].range;
  if (Object.hasOwn(PATTERNS, kind)) return PATTERNS[kind].range;
  const entry = behaviorFor(species);
  if (!entry) return 0;
  return species.rank === 'elite' ? entry.range : entry.range - 15;
}

export function planEncounter(monster, target, species) {
  const turn = monster.patternIndex ?? 0;
  const phase = encounterPhase(monster);
  const elite = species?.rank === 'elite';
  const coordinates = {
    boss: monster,
    target,
    aim: Math.atan2(target.y - monster.y, target.x - monster.x),
    low: monster.hp / monster.maxHp < 0.5,
    name: species?.name ?? monster.name ?? 'Yêu thú',
    elite,
  };
  if (phase) {
    const phaseSet = monster.story === 'coast-true-guard' ? COAST_GUARD_PHASES
      : PRIVATE_PHASES.get(monster.story) ?? HUNT_PATTERNS[monster.kind]?.phases;
    const turns = monster.kind === DRAGON_KIND
      ? DRAGON_TURNS[phase - 1]
      : phaseSet[phase - 1].turns;
    return { ...turns[turn % turns.length](coordinates), phase, phaseName: encounterPhaseName(monster) };
  }
  if (Object.hasOwn(PATTERNS, monster.kind)) {
    const { turns } = PATTERNS[monster.kind];
    return turns[turn % turns.length](coordinates);
  }
  const entry = behaviorFor(species);
  if (!entry) return null;
  const plan = entry.turns[turn % entry.turns.length](coordinates);
  return elite ? plan : { ...plan, damageScale: plan.damageScale * .82, staggerMs: Math.round(plan.staggerMs * .8) };
}

export function inEncounterZone(zone, actor) {
  const dx = actor.x - zone.x;
  const dy = actor.y - zone.y;
  const distance = Math.hypot(dx, dy);
  if (zone.shape === 'circle') return distance <= zone.radius;
  if (zone.shape === 'ring') return distance >= zone.inner && distance <= zone.radius;
  const cos = Math.cos(zone.angle);
  const sin = Math.sin(zone.angle);
  const forward = dx * cos + dy * sin;
  const lateral = -dx * sin + dy * cos;
  if (zone.shape === 'lane') return forward >= 0 && forward <= zone.length && Math.abs(lateral) <= zone.width / 2;
  return zone.shape === 'cone' && distance <= zone.radius && Math.abs(Math.atan2(lateral, forward)) <= zone.spread / 2;
}
