// Nguồn và phần giữ từ truyện: xem CANH-GIOI-PHAM-GIOI.md. Linh Khê dùng
// bốn cảnh giới mở đầu của Thiếu Gia Bị Bỏ Rơi và dẫn chiếu các tên
// Phi Thăng Điện, Thần Phần Vực ở đoạn kết.
// Phần chuyển thể của Linh Khê: tuyến nhiệm vụ, tọa độ, NPC, quái, vật phẩm,
// chiến đấu và lời thoại dựa trên NHIEM-VU-COC-LAM-VU.md,
// NHAN-VAT-VA-KY-NANG-COC-LAM-VU.md và docs/ban-do/LUYEN-KHI-DEN-NGUYEN-ANH.md.
import { DUOC_ITEMS, DUOC_POINTS } from './duoc-thuyen-data.mjs';
import { DUOC_THUYEN_MONSTERS } from './duoc-thuyen-combat.mjs';

const valley = 'coc-lam-vu';
const star = 'tram-tinh-mon';
const valleyTown = 'lam-vu-thon';
const starTown = 'thanh-vong-tinh';
const village = 'thon-pham-dang';
const tide = 'vuc-cuu-trieu';
const harbor = 'hai-tram';
const coast = 'ngoai-hai-thach-than';
const mist = 'an-vu-linh-khe';
const rift = 'vo-khich-son';
const array = 'hop-luu-son';
const summit = 'thien-mon-dai';
const storm = 'loi-te-phong';

const HUNT_REGION_WIDTH = 2304;
const HUNT_REGION_HEIGHT = 1536;

function district(id, name, [x, y], landmark, resource, monsters, style = 'hunt') {
  return { id, name, x, y, radius: style === 'arena' ? 270 : 180, style, landmark, resource, monsters };
}

const outerDistricts = {
  [valley]: [
    district('go-lan-giap', 'Gò Lân Giáp', [1740, 445],
      ['Trụ Neo Lau', 'Thợ Cốc Lam Vụ khắc dấu móng trên trụ. Thiết Lân Giáp Thú thường thu mình trước khi chuyển thế.'],
      ['Mạch Thanh Thiết bên gò', 'thanh-thiet', 'Lõi quặng lộ dưới những phiến đá bị cào lật.'],
      [[-80, -55, 'ngu-sac-vu-dieu'], [115, -60, 'ngu-sac-vu-dieu'], [50, 72, 'thiet-lan-giap-thu']]),
    district('huyen-tri', 'Huyền Trì', [1860, 1100],
      ['Bia Cảnh Báo Huyền Trì', 'Bạch Cốt Huyền Giao quấn quanh trụ xả cổ. Vảy giao dựng khi nó tụ triều. Lùi khỏi vùng báo rồi đánh vào lúc hạ giáp.'],
      ['Bãi Lam Diệp bờ ngoài', 'lam-diep-thao', 'Bụi thuốc mọc ở phần cao của bờ, ngoài lòng Huyền Trì.'],
      [[0, 0, 'bach-cot-huyen-giao']], 'arena'),
  ],
  [star]: [
    district('tinh-sa-hao', 'Tinh Sa Hào', [1710, 440],
      ['Mốc dẫn sao', 'Hoa tiêu khía vạch định hướng trên đá để phân vỉa sa thật với bụi đọng sau mưa.'],
      ['Hốc Vọng Tinh Sa', 'vong-tinh-sa', 'Hạt sáng lắng ở đáy rãnh.'],
      [[-68, 23, 'tinh-sa-linh-mieu'], [86, -43, 'thien-tinh-thach-ve']]),
    district('thap-ha-binh', 'Tháp Hà Bình', [1320, 1175],
      ['Thềm tháp thấp', 'Chân tháp quay về cửa dẫn nước. Có dấu giáp đá cạ qua ba bậc cuối.'],
      ['Vỉa Tinh Sa hạ tháp', 'vong-tinh-sa', 'Các mạch sa loang như mặt gương dưới thềm.'],
      [[-70, 38, 'tinh-sa-linh-mieu'], [74, -24, 'dinh-nham-thu']]),
  ],
  [village]: [
    district('duoc-gioi-dong', 'Đông Dược Điền', [1670, 455],
      ['Hàng rào vườn thuốc', 'Người thôn buộc bầu đèn lên rào để chỉ luống dược đã ngập. Đèn tắt là lúc Đăng Hoang Cổ Ảnh dời chỗ.'],
      ['Mạch Triều Ngọc chân luống', 'trieu-ngoc', 'Ngọc đọng ở chỗ nước rút xa nhất.'],
      [[-91, 18, 'kien-tam-duoc-trung'], [70, -56, 'den-hoang-co-anh']]),
    district('tich-tuong', 'Tích Tường Sa', [1135, 1205],
      ['Vách ruộng đổ', 'Đất quanh vách xốp mềm, trên đó ken vết nhỏ của dược trùng.'],
      ['Vỉa Triều Ngọc dưới vách', 'trieu-ngoc', 'Bờ đổ để lộ một tầng ngọc xám.'],
      [[-88, 28, 'kien-tam-duoc-trung'], [83, -55, 'ruong-linh-thu']]),
  ],
  [tide]: [
    district('tu-trieu-ha', 'Tứ Triều Hạ', [1750, 420],
      ['Vạch bốn luồng', 'Bốn vạch lệch nhau một gang. Khôi tuần bờ thường ghìm hướng trước khi lao ngang qua.'],
      ['Mạch Triều Ngọc Tứ Triều', 'trieu-ngoc', 'Những mảnh ngọc nâu có vân nước ngang.'],
      [[-88, -47, 'bach-giap-trieu-giai'], [64, 53, 'tu-trieu-kim-khoi']]),
    district('sa-chau-cuu-trieu', 'Sa Châu Cửu Triều', [1280, 1185],
      ['Cương neo chìm', 'Mỗi lần triều xuống, đầu cương lại hiện một vết mòn mới.'],
      ['Mạch ngọc sa châu', 'trieu-ngoc', 'Ngọc kết bên rìa đất khô.'],
      [[-78, 42, 'bach-giap-trieu-giai'], [90, -45, 'thach-tru-thu']]),
  ],
  [harbor]: [
    district('mieu-lo-xuyen', 'Miêu Lô Xuyên', [1740, 395],
      ['Bến neo cạn', 'Hoa tiêu phơi neo ở thềm phía đông. Dưới chân Thiết Miêu Hải Vệ còn dấu dây mắc đứt.'],
      ['Mạch Triều Ngọc bến ngoài', 'trieu-ngoc', 'Lớp ngọc trắng lên quanh mũi neo vùi.'],
      [[-82, -55, 'phien-vu-hai-ung'], [77, 44, 'thiet-mieu-hai-ve']]),
    district('vu-chau-hai-tram', 'Vũ Châu', [1260, 1155],
      ['Dấu hạ buồm', 'Đầu cọc nhẵn vì thủy thủ hạ buồm trên đoạn nước xoáy.'],
      ['Bãi Triều Ngọc Vũ Châu', 'trieu-ngoc', 'Ngọc mỏng như vảy nằm sau bờ chắn.'],
      [[-76, 43, 'phien-vu-hai-ung'], [79, -35, 'loa-xac-thu']]),
  ],
  [coast]: [
    district('huyen-san-trai', 'Huyền San Trại', [1770, 485],
      ['Dấu rạn xám', 'Lõi san hô đen hóa đá, đủ cứng để Huyền San Thạch Khôi lấy làm giáp.'],
      ['Bãi Hải Ảnh Hạch bên rạn', 'hai-anh-hach', 'Tàn hạch chìm ở chân rạn, nơi bọt sóng tắt.'],
      [[-86, -55, 'hoang-san-ha'], [90, 43, 'huyen-san-thach-khoi']]),
    district('hoang-san-ghenh', 'Ghềnh Hoàng San', [1330, 1170],
      ['Phiến đo rạn', 'Hoa tiêu dùng khe thẳng giữa hai phiến làm dấu nước chảy xiết.'],
      ['Vỉa Hải Ảnh ghềnh nam', 'hai-anh-hach', 'Hạt hạch còn ấm trong khe đá vàng.'],
      [[-83, 22, 'hoang-san-ha'], [82, -47, 'ngu-ung']]),
  ],
  [mist]: [
    district('thap-vu-den', 'Thập Vụ Đăng', [1710, 495],
      ['Giàn đèn cũ', 'Thầy khảo mạch ghi lại dấu đèn vẫn lay dù gió đã tắt. Ngoài bờ còn hai bóng trống.'],
      ['Mạch Ẩm Tinh sau giàn đèn', 'am-tinh', 'Tinh thể có giọt sương giữ nhịp.'],
      [[-78, -42, 'vu-quang-moc-linh'], [62, 61, 'tam-anh-vu-ve']]),
    district('lang-ta-vu', 'Lãng Tà Vụ', [1190, 1180],
      ['Bia bóng lệch', 'Cạnh bia có hai bóng chiếu, chỉ một bóng đổi hướng khi mạch nổi.'],
      ['Vách Ẩm Tinh nơi sương nghỉ', 'am-tinh', 'Sương đọng thành sợi trên mặt đá.'],
      [[-88, 40, 'vu-quang-moc-linh'], [86, -43, 'an-vu-thu']]),
  ],
  [rift]: [
    district('khich-anh-nhai', 'Khích Ảnh Nhai', [1750, 430],
      ['Trụ Khích Ảnh', 'Trụ chao một nhịp sau khi khe đổi chiều, đủ thời gian để đổi bờ.'],
      ['Mạch đá Khích Ảnh', 'pha-khich-thach', 'Đá có vân chéo dọc theo khe ngoài.'],
      [[-77, -40, 'huyen-khich-trung'], [84, 52, 'khich-anh-thach-ve']]),
    district('nam-khich-dia', 'Nam Khích Địa', [1285, 1170],
      ['Cánh cửa nứt', 'Hai dấu tay đặt khác phía vì người canh khe phải đổi bờ khi niêm sáng.'],
      ['Vỉa Phá Khích Nam', 'pha-khich-thach', 'Những vụn nham thạch xanh nằm giữa hai phiến đen.'],
      [[-92, 36, 'huyen-khich-trung'], [88, -40, 'khich-nham-thu']]),
  ],
  [array]: [
    district('tam-ky-binh', 'Tam Kỳ Bình', [1780, 466],
      ['Đế Tam Kỳ', 'Chân cờ phía tây nặng nhất. Khi cả ba chân rung cùng nhịp, hãy rời đường linh áp.'],
      ['Hợp Lưu Sa chân cờ', 'hop-luu-sa', 'Cát đỏ lắng giống bột đồng.'],
      [[-88, -45, 'hoa-mach-linh-tuoc'], [92, 43, 'tam-ky-linh-khoi']]),
    district('nam-luu-ve', 'Nam Lưu Vi', [1285, 1210],
      ['Cọc đo Nam Lưu', 'Hai dấu trên cọc khác cao độ vì nước và linh áp đổ về khác lượt.'],
      ['Sa mạch Nam Lưu', 'hop-luu-sa', 'Mạch cát chạy song song bờ đã gia cố.'],
      [[-74, 42, 'hoa-mach-linh-tuoc'], [87, -35, 'hop-luu-thu']]),
  ],
  [summit]: [
    district('van-tru-lam', 'Vân Trụ Lâm', [1710, 454],
      ['Trụ giằng mây', 'Bốn sợi giằng khóa trụ. Gió thu trước lúc hộ pháp nện lệch phía chân.'],
      ['Thiên Môn Ngọc Vân Trụ', 'thien-mon-ngoc', 'Cạnh ngọc sứt mới vì lực ép từ trụ bên cạnh.'],
      [[-78, 27, 'kim-dai-thach-giap'], [92, -51, 'van-tru-ho-phap']]),
    district('kim-dai-ha', 'Kim Đài Hạ', [1340, 1165],
      ['Dấu trụ đã chuyển', 'Bệ đất còn một rãnh kéo trụ về phía nam.'],
      ['Mạch ngọc dưới Kim Đài', 'thien-mon-ngoc', 'Vân ngọc gấp theo đường hạ trụ.'],
      [[-88, 38, 'kim-dai-thach-giap'], [81, -41, 'thien-mon-thu']]),
  ],
  [storm]: [
    district('tich-quang-tich', 'Tích Quang Tịch', [1775, 448],
      ['Mốc sét tắt', 'Dưới vạch khắc còn một chấm đen sau khi ánh sét ngừng. Hãy rời đường dẫn lôi khi nó sáng lên.'],
      ['Lôi Tinh Tích Quang', 'loi-tinh', 'Tinh thể ngậm một đường sét đã tản.'],
      [[-76, -43, 'loi-mach-linh-loc'], [70, 63, 'tich-quang-loi-ve']]),
    district('nam-loi-chau', 'Nam Lôi Châu', [1295, 1200],
      ['Trụ đổi nhịp Nam Lôi', 'Trụ đo đủ một nhịp chậm mới nối được hai chân hộ lôi.'],
      ['Lôi Tinh chân trụ nam', 'loi-tinh', 'Tinh thạch rơi từ tầng sét thấp.'],
      [[-78, 48, 'loi-mach-linh-loc'], [88, -37, 'loi-te-thu']]),
  ],
};

function bossTrophy(id, name, slot, stats, chance = 1) {
  return { id, name, slot, stats, chance };
}

const regionalHunts = {
  [valley]: {
    id: 'lam-giac-trach-thu', name: 'Lam Giác Trạch Thú', arena: 'Lam Trạch Đài',
    home: [480, 1180], approach: [590, 895], realm: 0, artFamily: 'rift',
    stats: [540, 80, 23, 81], material: 'lam-diep-thao',
    hint: 'Rời vũng bùn trước khi nó kéo chân. Khi thú thu thân sau cú lao, áp sát bên sườn.',
    mechanic: 'Bùn làm chậm bước. Pha Vỡ Bùn đổi sang lao dọc rãnh và đánh văng theo mép đầm.',
    trophies: [
      bossTrophy('luu-bun-ngoa', 'Lưu Bùn Ngoa', 'boots', { health: 10, defense: 2 }),
      bossTrophy('lam-giac-lien-boi', 'Lam Giác Liên Bội', 'charm', { health: 17, power: 4, defense: 1 }, .24),
    ],
  },
  [star]: {
    id: 'vong-tinh-kinh-khoi', name: 'Vọng Tinh Kính Khôi', arena: 'Phản Tinh Đài',
    home: [1940, 940], approach: [1638, 888], realm: 1, artFamily: 'stone',
    stats: [810, 62, 28, 98], material: 'vong-tinh-sa',
    hint: 'Mặt kính dựng lên làm giảm sát thương nhận vào. Giữ linh lực để đánh khi tia tắt.',
    mechanic: 'Kính Khôi dựng giáp lúc tụ tia. Khi nứt kính, hai tia xiên để lại khe trống ở giữa.',
    trophies: [
      bossTrophy('vong-tinh-kinh-boi', 'Vọng Tinh Kính Bội', 'charm', { health: 18, power: 5 }),
      bossTrophy('quang-kinh-phap-y', 'Quang Kính Pháp Y', 'armor', { health: 24, defense: 4 }, .26),
    ],
  },
  [village]: {
    id: 'huyet-mieu-duoc-moc', name: 'Huyết Miêu Dược Mộc', arena: 'Huyết Miêu Viên',
    home: [440, 1180], approach: [461, 875], realm: 2, artFamily: 'moc-anh',
    stats: [930, 59, 30, 108], material: 'trieu-ngoc',
    hint: 'Các cụm bào tử hiện thành đốm. Rời đốm đỏ để nó không hút máu hồi phục.',
    mechanic: 'Bào tử mọc theo cụm. Pha Hoàn Mộc hồi máu cho boss nếu đòn hút sinh lực trúng người.',
    trophies: [
      bossTrophy('hoan-moc-ho-y', 'Hoàn Mộc Hộ Y', 'armor', { health: 28, defense: 5 }),
      bossTrophy('huyet-mieu-linh-boi', 'Huyết Miêu Linh Bội', 'charm', { health: 20, power: 6 }, .28),
    ],
  },
  [tide]: {
    id: 'cuu-trieu-doan-giao', name: 'Cửu Triều Đoạn Giao', arena: 'Trấn Triều Hạp',
    home: [1240, 740], approach: [941, 806], realm: 2, artFamily: 'tide',
    stats: [1060, 85, 32, 114], material: 'trieu-ngoc',
    hint: 'Hai luồng triều chạy song song. Di chuyển vào khe giữa trước lúc sóng đánh văng.',
    mechanic: 'Sóng triều đẩy ra xa. Pha phá khóa đánh theo dải ngang và vệt chéo, ép đổi bên trước mỗi nhịp.',
    trophies: [
      bossTrophy('cuu-trieu-tran-an', 'Cửu Triều Trấn Ấn', 'artifact', { health: 22, power: 8 }),
      bossTrophy('doan-luu-ngoa', 'Đoạn Lưu Ngoa', 'boots', { health: 17, defense: 3 }, .25),
    ],
  },
  [harbor]: {
    id: 'minh-dang-hai-tuoc', name: 'Minh Đăng Hải Tước', arena: 'Minh Đăng Cảng',
    home: [1820, 940], approach: [1525, 857], realm: 2, artFamily: 'mist',
    stats: [1120, 97, 30, 118], material: 'trieu-ngoc',
    hint: 'Đèn biển khóa chỗ đứng và rút linh lực khi trúng. Lách ra khỏi cụm đèn rồi tung kỹ năng.',
    mechanic: 'Đèn gài quanh người đứng xa. Pha Tắt Đăng kết hợp điểm tụ ở chân và quạt biển rút linh lực.',
    trophies: [
      bossTrophy('minh-dang-hai-boi', 'Minh Đăng Hải Bội', 'charm', { health: 22, power: 6 }),
      bossTrophy('hai-tuoc-linh-binh', 'Hải Tước Linh Binh', 'weapon', { power: 22 }, .31),
    ],
  },
  [coast]: {
    id: 'huyen-san-thach-giap', name: 'Huyền San Thạch Giáp', arena: 'San Giáp Đài',
    home: [640, 1180], approach: [489, 914], realm: 3, artFamily: 'shoal',
    stats: [1280, 57, 36, 131], material: 'hai-anh-hach',
    hint: 'Khi vỏ khép, ngừng dồn chiêu. Vành san hô có khe trú sát thân.',
    mechanic: 'Vỏ san hô che chắn trong lúc nạp đòn. Pha vỡ vỏ để lại vành ngoài cùng một điểm nện bên sườn.',
    trophies: [
      bossTrophy('huyen-san-phap-y', 'Huyền San Pháp Y', 'armor', { health: 40, defense: 5 }),
      bossTrophy('vo-san-lenh', 'Vỡ San Lệnh', 'artifact', { health: 27, power: 11 }, .26),
    ],
  },
  [mist]: {
    id: 'an-vu-song-dien', name: 'Ẩn Vụ Song Diện', arena: 'Huyễn Ảnh Đài',
    home: [1940, 1180], approach: [1655, 1070], realm: 4, artFamily: 'mist',
    stats: [1510, 89, 40, 151], material: 'am-tinh',
    hint: 'Theo điểm bóng lui về sau khi né. Không đứng yên dồn chiêu vào vị trí ban đầu.',
    mechanic: 'Hai ảnh ép lệch hướng. Pha Hoán Ảnh chuyển thân sang vị trí khác theo vệt báo, đổi nơi phản công.',
    trophies: [
      bossTrophy('song-dien-an-boi', 'Song Diện Ẩn Bội', 'charm', { health: 31, power: 7 }),
      bossTrophy('hoan-anh-linh-binh', 'Hoán Ảnh Linh Binh', 'weapon', { power: 31 }, .29),
    ],
  },
  [rift]: {
    id: 'vo-khich-hac-hat', name: 'Vô Khích Hắc Hạt', arena: 'Hắc Khích Đài',
    home: [460, 1180], approach: [425, 876], realm: 5, artFamily: 'rift',
    stats: [1740, 92, 44, 168], material: 'pha-khich-thach',
    hint: 'Vết nứt tím báo chỗ kim đuôi găm xuống. Bước ngang để tránh chịu chậm.',
    mechanic: 'Vệt độc làm chậm. Pha Xuyên Khích đổi giữa hai vệt chéo và cú đâm theo dấu chân có báo trước.',
    trophies: [
      bossTrophy('khich-nhai-linh-binh', 'Khích Nhai Linh Binh', 'weapon', { power: 36 }),
      bossTrophy('hac-hat-phap-y', 'Hắc Hạt Pháp Y', 'armor', { health: 58, defense: 8 }, .27),
    ],
  },
  [array]: {
    id: 'hop-luu-tam-ky-khoi', name: 'Hợp Lưu Tam Kỳ Khôi', arena: 'Hợp Kỳ Trận',
    home: [1280, 780], approach: [978, 826], realm: 6, artFamily: 'ban-can',
    stats: [1920, 65, 48, 188], material: 'hop-luu-sa',
    hint: 'Đi qua khoảng giữa các vòng kỳ. Khi hai tuyến trận cắt nhau, né khỏi tâm giao.',
    mechanic: 'Ba kỳ đặt cụm điểm nổ khác nhau. Pha Hợp Kỳ đổi trục, dựng giáp khi ghép hai đường trận.',
    trophies: [
      bossTrophy('tam-ky-hop-luu-an', 'Tam Kỳ Hợp Lưu Ấn', 'artifact', { health: 45, power: 17 }),
      bossTrophy('luu-ky-ho-y', 'Lưu Kỳ Hộ Y', 'armor', { health: 64, defense: 9 }, .3),
    ],
  },
  [summit]: {
    id: 'thien-mon-van-lang', name: 'Thiên Môn Vân Lang', arena: 'Phong Nha Đài',
    home: [680, 1180], approach: [612, 882], realm: 7, artFamily: 'lang-suong',
    stats: [2130, 101, 52, 210], material: 'thien-mon-ngoc',
    hint: 'Gió đẩy qua ngang cổng. Tách khỏi đồng đội để cả hai không vướng cùng một vệt.',
    mechanic: 'Phong áp đánh văng khỏi vị trí. Pha Lật Mây quét hai làn hẹp rồi đổi chiều mở góc quạt đối diện.',
    trophies: [
      bossTrophy('van-lang-phong-ngoa', 'Vân Lang Phong Ngoa', 'boots', { health: 36, defense: 5 }),
      bossTrophy('thien-phong-linh-binh', 'Thiên Phong Linh Binh', 'weapon', { power: 46 }, .32),
    ],
  },
  [storm]: {
    id: 'tich-loi-cot-loc', name: 'Tịch Lôi Cốt Lộc', arena: 'Tịch Lôi Đàn',
    home: [1940, 1080], approach: [1644, 1003], realm: 8, artFamily: 'storm',
    stats: [2380, 92, 56, 236], material: 'loi-tinh',
    hint: 'Tiết kiệm linh lực khi lôi tuyến đang sáng. Rời tâm tụ sét rồi vào nhịp hở.',
    mechanic: 'Sét rút linh lực theo dấu chân. Pha Vỡ Lôi khóa hai vệt nối điểm tụ, đổi nhịp để buộc ngắt dồn chiêu.',
    trophies: [
      bossTrophy('tich-loi-cot-an', 'Tịch Lôi Cốt Ấn', 'artifact', { health: 55, power: 21 }),
      bossTrophy('vo-loi-phap-y', 'Vỡ Lôi Pháp Y', 'armor', { health: 84, defense: 11 }, .34),
    ],
  },
};

const townsByHuntMap = { [valley]: valleyTown, [star]: starTown };

// Truyền Tống Trận là tiện ích do Linh Khê sáng tác, đặt ngoài vòng săn của các địa điểm này.
const returnArraySites = {
  [valley]: [['go-lan-giap', 'Gò Lân Giáp', 1480, 565], ['huyen-tri', 'Huyền Trì', 1450, 1155]],
  [star]: [['tinh-sa-hao', 'Tinh Sa Hào', 1390, 465], ['thap-ha-binh', 'Tháp Hà Bình', 1050, 1050]],
  [village]: [['duoc-gioi-dong', 'Đông Dược Điền', 1330, 500]],
  [tide]: [['tu-trieu-ha', 'Tứ Triều Hạ', 1425, 460]],
  [harbor]: [['mieu-lo-xuyen', 'Miêu Lô Xuyên', 1480, 520]],
  [coast]: [['huyen-san-trai', 'Huyền San Trại', 1500, 600]],
  [mist]: [['thap-vu-den', 'Thập Vụ Đăng', 1430, 605]],
  [rift]: [['khich-anh-nhai', 'Khích Ảnh Nhai', 1480, 550]],
  [array]: [['tam-ky-binh', 'Tam Kỳ Bình', 1430, 475]],
  [summit]: [['van-tru-lam', 'Vân Trụ Lâm', 1380, 475]],
  [storm]: [['tich-quang-tich', 'Tích Quang Tịch', 1505, 565]],
};

// Cổng, bố cục và các khu dân cư thuộc phần Linh Khê sáng tác.
function settlement(id, name, theme, huntMapId, marketId, forgeId, points) {
  return {
    id, name, theme, settlement: true, huntMapId, width: 1200, height: 820,
    sanctuary: { x: 600, y: 410, radius: 560 },
    city: { name, theme, marketId, forgeId, x: 600, y: 410, radius: 260 },
    points, districts: [], sites: [],
  };
}

function region(id, name, theme, [x, y, radius], points, sites) {
  const districts = [];
  for (const { id: areaId, name: areaName, x: cx, y: cy, radius: areaRadius, style, landmark, resource, monsters } of outerDistricts[id]) {
    const prefix = id + '-' + areaId;
    districts.push({ id: prefix, name: areaName, x: cx, y: cy, radius: areaRadius, style });
    const [landmarkName, landmarkDescription] = landmark;
    const [resourceName, materialId, resourceDescription] = resource;
    const approach = style === 'arena' ? 292 : 166;
    points.push(point(prefix + '-bia', landmarkName, cx - approach, cy - 84, 'shrine', landmarkDescription));
    points.push(material(prefix + '-vat-lieu', resourceName, cx - approach - 19, cy + 96, materialId, resourceDescription));
    for (const [dx, dy, kind] of monsters) sites.push([cx + dx, cy + dy, kind]);
  }
  const hunt = regionalHunts[id];
  const districtId = id + '-san-boss';
  const [homeX, homeY] = hunt.home;
  const [approachX, approachY] = hunt.approach;
  districts.push({
    id: districtId, name: hunt.arena, x: homeX, y: homeY, radius: 208, style: 'boss',
    bossId: hunt.id, recommendedRealm: hunt.realm, approach: { x: approachX, y: approachY },
  });
  points.push(point(districtId + '-bia', 'Bia dẫn ' + hunt.arena, approachX, approachY, 'shrine', hunt.hint));
  sites.push([homeX, homeY, hunt.id]);
  const townMapId = townsByHuntMap[id];
  for (const [siteId, siteName, siteX, siteY] of returnArraySites[id]) {
    points.push(returnArray(id + '-tran-hoi-' + siteId, siteName, siteX, siteY));
  }
  return {
    id, name, theme, width: HUNT_REGION_WIDTH, height: HUNT_REGION_HEIGHT, sanctuary: { x, y, radius },
    ...(townMapId ? { townMapId } : {}),
    points, districts,
    sites: sites.map(([siteX, siteY, kind]) => ({ x: siteX, y: siteY, kind })),
  };
}

function npc(id, name, x, y, role, description) {
  return { id, name, x, y, role, description, kind: 'npc' };
}

function merchant(id, name, x, y, description) {
  return { ...npc(id, name, x, y, 'Thương nhân', description), merchant: true, interactionVerb: 'Giao dịch' };
}

function point(id, name, x, y, kind, description) {
  return { id, name, x, y, kind, description };
}

function townGate(id, name, x, y, travelTo, [arrivalX, arrivalY], description) {
  return {
    ...point(id, name, x, y, 'gate', description),
    travelTo, arrival: { x: arrivalX, y: arrivalY }, walkRadius: 26,
  };
}

function returnArray(id, siteName, x, y) {
  return {
    ...point(id, 'Truyền Tống Trận · ' + siteName, x, y, 'teleport', 'Mở bản đồ để chọn nơi đã từng đặt chân tới.'),
    returnArray: true, interactionVerb: 'Mở Truyền Tống Trận',
  };
}

function material(id, name, x, y, materialId, description) {
  return { id, name, x, y, description, kind: 'resource', material: materialId };
}

export const MAPS = {
  [valley]: region(valley, 'Cốc Lam Vụ', 'valley', [728, 538, 112], [
    townGate('cong-ve-lam-vu', 'Cổng về Lam Vụ Thôn', 809, 540, valleyTown, [861, 452], 'Qua cổng để gặp người giữ mạch, mua thuốc và dùng lò trong thôn.'),
    npc('tho-nem', 'Thợ Nêm', 560, 253, 'Thợ cống', 'Búa mắc dưới chân cầu rồi. Men theo bờ lau, đừng xuống chỗ nước sẫm.'),
    point('bia-da', 'Bia Thử Mạch', 674, 406, 'shrine', 'Vạch cũ trên bia trùng với hướng dòng nước chảy ngược.'),
    point('bo-da-ho-tong', 'Lối ngắn bờ đá', 503, 326, 'gate', 'Lang Sương nằm rình phía dưới bờ đá.'),
    point('coc-trang', 'Cọc trắng bờ lau', 600, 307, 'gate', 'Bờ lau khô dẫn về cổng Lam Vụ Thôn.'),
    material('luong-thao', 'Luống Lam Diệp', 1010, 732, 'lam-diep-thao', 'Hai luống cao giữ được lá sạch.'),
    material('via-da', 'Vỉa Thanh Thiết', 813, 690, 'thanh-thiet', 'Vạch vôi chỉ chỗ quặng lộ ra.'),
    point('them-cong', 'Thềm cống', 942, 375, 'gate', 'Hai vết gõ sát nhau trên bậc thứ ba.'),
    point('van-tren', 'Van phụ trên', 1003, 413, 'gate', 'Gợn nước lướt sang phải khi tay van nhả.'),
    point('van-duoi', 'Van phụ dưới', 1075, 667, 'gate', 'Có thể dùng nêm giữ tay van để chạy sang miệng mương.'),
    point('mieng-muong', 'Miệng mương', 1141, 702, 'gate', 'Nước qua đây sẽ về luống thuốc.'),
    point('cua-xa', 'Lối cửa xả', 1197, 700, 'gate', 'Dấu vòng đồng cạ thành vệt trên tường.'),
    point('van-giam-ap', 'Van giảm áp', 1228, 775, 'gate', 'Nhả nước qua bờ này sẽ giảm áp cho cửa chính.'),
    point('den-bo', 'Cọc đèn bờ cạn', 641, 573, 'gate', 'Treo đèn trên vạch nước một gang.'),
    point('den-da', 'Cọc đèn bậu đá', 545, 620, 'gate', 'Một hốc cũ để đỡ chân đèn.'),
    point('den-cau', 'Cọc đèn cầu gỗ', 457, 489, 'gate', 'Từ cầu có thể thấy hai cọc đèn còn lại.'),
    point('phu-bo-lau', 'Bia Phù Tín', 660, 655, 'shrine', 'Dòng nước đi trước, gió mở đường ở giữa, đá thu pháp lực ở cuối.'),
    point('phu-dinh', 'Định Thạch Văn', 650, 720, 'shrine', 'Nét vuông dùng để thu dòng phù khí.'),
    point('phu-phong', 'Khải Phong Văn', 584, 681, 'shrine', 'Nét tỏa dùng để dẫn phù khí sang bờ đối diện.'),
    point('phu-luu', 'Dẫn Lưu Văn', 620, 625, 'shrine', 'Nét lượn hút nhịp nước đầu tiên.'),
    ...DUOC_POINTS,
  ], [
    [824, 395, 'wolf'], [872, 495, 'wolf'], [920, 325, 'spirit'],
    [408, 357, 'wolf'], [459, 613, 'spirit'], [1000, 651, 'wolf'],
    [1136, 530, 'spirit'], [313, 462, 'wolf'], [726, 738, 'wolf'],
    [1042, 357, 'ban-can-moc-anh'], [1276, 727, 'ham-toa-suong-lang'],
  ]),
  [star]: region(star, 'Trạm Tinh Môn', 'star', [442, 682, 122], [
    townGate('cong-ve-vong-tinh', 'Cổng về Thành Vọng Tinh', 369, 650, starTown, [600, 574], 'Qua cổng để gặp hoa tiêu, mua thuốc và tới sân thử phái.'),
    point('bia-dinh-nham', 'Bia Thôn Định Nham', 514, 498, 'shrine', 'Vạch móng giữ chân cầu cũ, trước khi cầu dời về hạ lưu.'),
    point('bia-tan-thach', 'Bia Tán Thạch Bình', 657, 347, 'shrine', 'Vạch gió đánh dấu chỗ vượt qua khoảng đứt giữa hai bãi đá.'),
    point('bia-doan-kieu', 'Bia Đoạn Kiều Hạ', 866, 468, 'shrine', 'Dấu khóa nằm ở đầu cầu mới. Hai đường ngắm cắt nhau tại Linh Khê.'),
    point('bia-doi-tuyen', 'Bia đối tuyến Thủy Lục', 944, 529, 'shrine', 'Theo vạch chân cầu trước, nối vạch gió qua khe đá, cuối cùng đóng dấu khóa ở đầu cầu mới.'),
    point('moc-neo-tuyen', 'Mốc chân cầu', 956, 633, 'shrine', 'Vạch móng trên mốc này khớp với bia Định Nham.'),
    point('moc-noi-tuyen', 'Mốc vạch gió', 1044, 590, 'shrine', 'Đầu vạch chỉ qua khoảng đứt giữa hai bãi đá.'),
    point('moc-chot-tuyen', 'Mốc khóa đầu cầu', 1116, 651, 'shrine', 'Dấu khóa khớp với rãnh bia Đoạn Kiều Hạ.'),
    point('thuy-luc-cac', 'Thủy Lục Các', 1089, 482, 'gate', 'Tàng sổ khóa khi nước lên.'),
    point('ban-phan-dong', 'Bàn phân dòng', 635, 762, 'shrine', 'Cửa chính chỉ về Linh Khê. Nét mực đỏ của tuyến dự phòng đi qua bến sơ tán.'),
    point('den-bao-ben', 'Đèn báo bến', 754, 741, 'gate', 'Một đợt sáng dài trên tháp gọi thuyền qua lạch cao.'),
    point('neo-ben-so-tan', 'Neo bến sơ tán', 867, 826, 'gate', 'Có thể kéo cầu nổi vào bờ trên theo tuyến dây neo.'),
    point('sao-bao-hoi', 'Cọc nhận đèn hồi báo', 964, 765, 'shrine', 'Khi bến nhận tín hiệu, kính trên cọc bắt được ánh đèn hồi báo.'),
    npc('nguoi-trong-ben', 'Kiều Sào', 531, 818, 'Người trông bến', 'Thuyền sơ tán còn thiếu dây chắc và chỗ khô để hạ tải.'),
    point('kho-day-ben', 'Kho dây bến', 643, 890, 'gate', 'Dây gai, vòng khóa và đệm gỗ được giữ dưới bạt khô.'),
    point('ben-ke-tiep-te', 'Kệ tiếp tế bến', 824, 940, 'gate', 'Kệ neo phía cao còn đủ chỗ kê hàng khỏi mặt nước.'),
    point('bia-doi-chieu-toa-do', 'Bản chép đường ngắm', 329, 742, 'shrine', 'Bản gốc vẽ điểm đặt chân, hướng ngắm rồi điểm giao. Bản mới bỏ mất nét giao ở Linh Khê.'),
    point('da-dau-cham', 'Dấu chân máy ngắm', 208, 739, 'shrine', 'Vòng đá kê máy là nơi đặt chân đầu tiên.'),
    point('da-huong-ngam', 'Khe ngắm sao', 244, 833, 'shrine', 'Khe nhìn hướng về bãi đá gãy.'),
    point('da-giao-duong', 'Dấu giao hai tuyến', 355, 869, 'shrine', 'Nét giao bị cạo dưới lớp mực mới.'),
    point('bia-tap-phan-tinh', 'Bia bài Phản Tinh Đài', 1770, 1006, 'shrine', 'Bài riêng của Kiếm Tu dùng cùng dấu báo với Vọng Tinh Kính Khôi. Hạ giáp tới pha Phản Quang, tìm khe giữa Lưỡng Tuyến rồi đánh khi kính tắt.'),
    point('ban-ho-dang', 'Bàn diễn tập Hộ Đăng', 401, 872, 'shrine', 'Hoa tiêu dựng lại hai đèn canh của Hải Trạm. Pháp Tu giữ từng đèn qua một nhịp rồi mới chuyển sang đèn kia.'),
    point('den-tap-thuong', 'Đèn canh thượng', 304, 942, 'gate', 'Đặt linh lực đều qua một nhịp để châm đèn.'),
    point('den-tap-ha', 'Đèn canh hạ', 464, 982, 'gate', 'Đèn phía hạ lưu hay tắt khi gió vượt qua đoạn đá thấp.'),
    point('bia-ty-thi-can-nhip', 'Bia tỷ thí Canh Nhịp', 579, 957, 'shrine', 'Bật Bất Động Kim Thân đón cú nện rồi phản công trước khi hình nhân đứng vững. Hai nhịp hợp lệ là đủ.'),
    point('dai-quan-loi', 'Đài Quan Lôi', 1020, 259, 'shrine', 'Đài có cột ổn mạch cho người chuẩn bị Kết Đan.'),
    point('ban-chep-thuong', 'Bia Đối Chiếu Thương Dấu', 522, 667, 'shrine', 'Bản chép phân dấu sâu, dấu phụ và cán gãy. Hãy nhận vệt tạo lực chính trước khi xét phần còn lại.'),
    point('vet-phu-sau', 'Rãnh Phủ Sâu', 556, 629, 'shrine', 'Rãnh to, phá đất một đường. Đây là dấu tạo lực chính trong trận cũ.'),
    point('vet-phu-thuong', 'Vệt Phụ Thương', 570, 682, 'shrine', 'Những rãnh hẹp đan vào bên cạnh rãnh sâu.'),
    point('can-thuong-gay', 'Cán Thương Gãy', 542, 727, 'shrine', 'Cán ngắn hơn một cây thương nguyên. Dấu gãy khớp với rãnh hẹp.'),
    material('da-vong-tinh', 'Vỉa Vọng Tinh', 437, 775, 'vong-tinh-sa', 'Hạt sáng tụ ở khe đá phía thành.'),
  ], [
    [590, 500, 'dinh-nham-thu'], [698, 537, 'dinh-nham-thu'], [755, 348, 'thuy-luc-khoi'],
    [921, 404, 'thuy-luc-khoi'], [1135, 493, 'thu-luc-thach-khoi'],
  ]),
  [village]: region(village, 'Thôn Phàm Đăng', 'village', [485, 523, 86], [
    npc('moc-tam-pham-dang', 'Mộc Tầm', 471, 496, 'Người thử phép đo', 'Dân đứng ngay trước trận mà sổ vẫn ghi đất trống.'),
    npc('ta-vong-pham-dang', 'Tạ Vọng', 1102, 441, 'Người giữ sổ Định Giới Ty', 'Giữ riêng từng mẫu. Ta sẽ đọc trước mặt dân.'),
    point('lo-thon', 'Lò Thôn Phàm Đăng', 510, 547, 'station', 'Bàn rèn và lò đan kê cạnh vách để tránh gió đồng.'),
    point('gieng-lang', 'Giếng làng', 605, 464, 'shrine', 'Đáy giếng vọng rõ tiếng người.'),
    point('nha-benh', 'Hiên nhà bệnh', 706, 582, 'gate', 'Trên giá còn lá thuốc từ Cốc Lam Vụ.'),
    point('ban-duoc-an', 'Bàn Dược Ấn', 512, 486, 'station', 'Hơi dược cần lên đều. Giữ linh lực quanh bàn tới khi ấn thành.'),
    point('ban-che-doc', 'Bàn Đối Dược', 555, 525, 'shrine', 'Người giữ đê phân mẫu độc của dược trùng trên một phiến đá.'),
    point('ben-xom', 'Bến xóm', 951, 668, 'gate', 'Dây neo giữ thuyền trong lúc đo lượt cuối.'),
    point('coc-do-tay', 'Cọc đo bờ tây', 1004, 738, 'shrine', 'Ghìm đầu đo trên đê khô cho tới khi vòng đồng kẹp chặt.'),
    point('coc-do-dong', 'Cọc đo bờ đông', 1116, 681, 'shrine', 'Cọc đông giữ mẫu khi nước chạy ngược luống. Có chốt tự giữ, một người có thể ghìm lần lượt.'),
    point('cua-thu-xa-pham-dang', 'Cửa thử xả Tam Lũng Điền', 1086, 755, 'gate', 'Chỉ nhả thử một nấc sau khi hai cọc đo đã đứng vững.'),
    point('so-dan-sinh', 'Sổ dân sinh', 435, 530, 'shrine', 'Ba cột ghi nơi đo, giờ nước và tên người tự đứng ra đối chứng.'),
    point('bia-truyen-thua', 'Bia Truyền Thừa', 392, 468, 'shrine', 'Bia giữ một bài ứng chiêu riêng cho mỗi đường tu, mở khi đã ngưng Nguyên Anh.'),
    point('bia-tim-linh-dieu', 'Bia dấu Linh Điêu', 548, 617, 'shrine', 'Linh điêu non mất dấu ở bãi lau. Hãy đọc dấu thấp trước, tìm lông ở đầu gió rồi đặt thức ăn dưới mỏm khô.'),
    point('vet-chan-linh-dieu', 'Dấu cào ở mép bùn', 588, 668, 'shrine', 'Dấu chân hướng lên đê cạn. Không có dấu nào đi xuống nước.'),
    point('long-dieu-bac', 'Lông điêu mắc cọc', 648, 624, 'shrine', 'Gió kéo sợi lông hướng về mỏm có cỏ khô.'),
    point('be-goi-linh-dieu', 'Bệ gọi Linh Điêu', 681, 685, 'shrine', 'Có mẩu cá khô của người giữ bến và một chiếc bao da còn trống.'),
    material('hat-ngoc-pham-dang', 'Bãi Triều Ngọc', 410, 659, 'trieu-ngoc', 'Bùn rút, ngọc lộ ở chân ruộng.'),
  ], [
    [731, 528, 'dang-tam-anh'], [815, 673, 'ruong-linh-thu'], [818, 392, 'ruong-linh-thu'], [911, 410, 'dang-tam-anh'],
  ]),
  [tide]: region(tide, 'Vực Cửu Triều', 'tide', [453, 675, 78], [
    npc('quan-so-cuu-toa', 'Tào Thủ Khuyết', 439, 656, 'Quản sổ Thành Cửu Tỏa', 'Tám điều giữ được thành, nhưng chưa ai thử ba cửa cùng lúc.'),
    point('lo-cuu-toa', 'Lò Thành Cửu Tỏa', 477, 703, 'station', 'Thanh gia cố trên lò dùng thử đồ chịu áp.'),
    point('nha-so', 'Nhà sổ Cửu Tỏa', 564, 542, 'shrine', 'Tám rãnh đánh dấu thời điểm đóng mở cửa.'),
    point('khoa-dong', 'Khóa dự phòng Đông', 933, 466, 'gate', 'Khóa bật được khi nhả áp ở bờ tây.'),
    point('khoa-tay', 'Khóa dự phòng Tây', 778, 408, 'gate', 'Miếng chèn mới đủ giữ khóa tới nhịp sau.'),
    point('dai-bat-dieu', 'Đài Bát Điều', 1046, 375, 'shrine', 'Sân tám cạnh, có dấu xoáy ở bờ nam.'),
    point('bia-doan-luu', 'Bia Đao Thế', 816, 356, 'shrine', 'Vạch đầu thẳng và hẹp. Vạch thứ hai mở thành một quạt. Khe sau sườn khôi sạch vết cắt.'),
    point('bia-san-giap', 'Bia San Giáp Trận Diễn', 534, 740, 'shrine', 'Cài hai kỳ ở hai nhịp riêng. Lẫy chờ sẽ giữ kỳ trước trong lúc người thử sang bờ kia.'),
    point('ky-san-giap-tay', 'Kỳ trấn bờ tây', 593, 765, 'shrine', 'Giữ sát chân kỳ đến khi lẫy chờ bắt vào rãnh.'),
    point('ky-san-giap-dong', 'Kỳ trấn bờ đông', 671, 707, 'shrine', 'Đợi đầu kỳ đông hết rung trước khi dời thế.'),
    point('ban-doi-ky', 'Bàn Dời Kỳ', 612, 687, 'station', 'Dời thế mở nhịp thứ hai. Không nhấc cả hai kỳ cùng lúc.'),
    material('trieu-ngoc-cuu-toa', 'Vách Triều Ngọc', 484, 784, 'trieu-ngoc', 'Mặt ngọc nổi sáng sau mỗi đợt triều.'),
  ], [
    [616, 382, 'thach-tru-thu'], [726, 465, 'thach-tru-thu'], [840, 568, 'nghich-luu-khoi'],
    [1011, 438, 'nghich-luu-khoi'], [1105, 335, 'giam-trieu'],
  ]),
  [harbor]: region(harbor, 'Hải Trạm', 'harbor', [483, 564, 88], [
    npc('hoa-tieu-minh-dang', 'Tân Chiếu', 479, 534, 'Hoa tiêu Minh Đăng Tân', 'Chiếc thuyền cuối còn dưới bến thấp.'),
    npc('ta-vong-hai-tram', 'Tạ Vọng', 462, 591, 'Người giữ sổ Định Giới Ty', 'Nghe tín hiệu trên đê rồi hãy nhả cửa.'),
    point('xuong-hai-tram', 'Xưởng Hải Trạm', 521, 551, 'station', 'Thợ cảng có lò làm pháp bảo và đồ đi biển.'),
    point('thuyen-cuoi', 'Thuyền ở bến thấp', 688, 681, 'gate', 'Dây neo mắc dưới cọc. Có tiếng người gọi trong khoang.'),
    point('cua-xa-hai-tram', 'Cửa phụ Đại Triều', 978, 572, 'gate', 'Nước đầu van dẫn về hai hồ đá.'),
    point('dai-ket-anh', 'Đài Kết Anh', 979, 253, 'shrine', 'Ba chân đài khắc hình giếng, mái nhà và thuyền neo.'),
    point('tru-phong-tin', 'Trụ Phong Tín', 551, 513, 'shrine', 'Chụp đồng bớt rung khi linh lực được giữ ổn định trong bốn giây.'),
    point('ban-phu-luc-hai-tram', 'Bàn Phù Lục Hải Trạm', 432, 520, 'station', 'Một nét phù cũ từng dùng để người mắc ở bến đi lên bờ qua dòng ngược.'),
    point('ban-ho-dang-hai-tram', 'Bàn Hộ Đăng Hải Trạm', 394, 623, 'shrine', 'Diễn tập giữ hai lối vào cảng. Lẫy đèn giữ lửa để một người làm lần lượt hai nhịp.'),
    point('den-ho-dang-tay', 'Đèn canh lối Tây', 362, 729, 'shrine', 'Gió phía tây dứt thành một nhịp ngắn. Gài lẫy ở chân đèn trước.'),
    point('den-ho-dang-dong', 'Đèn canh lối Đông', 516, 774, 'shrine', 'Trụ sát nước rung lâu hơn khi gió cảng luồn qua. Giữ đèn đến khi lẫy vào hẳn.'),
    material('ngoc-vung-bien', 'Bãi Triều Ngọc', 571, 753, 'trieu-ngoc', 'Vỏ sò rút khỏi mặt ngọc lúc triều xuống.'),
  ], [
    [690, 567, 'loa-xac-thu'], [801, 642, 'loa-xac-thu'], [846, 427, 'phu-mieu-hai-anh'], [1103, 634, 'doan-mieu-trieu-kinh'],
  ]),
  [coast]: region(coast, 'Ngoại Hải Thạch Than', 'coast', [337, 644, 90], [
    npc('do-phu', 'Độ Phù', 323, 624, 'Người giữ thuyền', 'Hải đồ đêm qua có vệt sáng mang nhịp của ba đài.'),
    point('lo-thach-than', 'Lò Thạch Than', 363, 665, 'station', 'Mái lò thấp, khuất gió từ rìa rạn.'),
    point('bai-coc', 'Cọc đo rìa rạn', 549, 455, 'shrine', 'Nhịp linh lực còn trong đá sau khi người đo thu tay.'),
    point('moc-thu-anh', 'Mốc Thủ Ảnh', 963, 518, 'gate', 'Nguyên Anh giữ được điểm này khi người đo đổi bờ.'),
    point('da-that-ngoai-hai', 'Phiến đá có vệt triều', 821, 490, 'shrine', 'Nước đã rút, phiến đá còn trả một tiếng từ mốc.'),
    point('da-anh-ngoai-hai', 'Phiến đá lóa nước', 813, 633, 'shrine', 'Vệt sáng dập tắt cùng con sóng. Không có tiếng vọng sau triều.'),
    point('bia-that-ngoai-hai', 'Bia rạn hai vết nứt', 1031, 401, 'shrine', 'Hai tiếng đến trễ sau khi gió ngừng. Cả hai khớp với dấu trên hải đồ.'),
    point('bia-anh-ngoai-hai', 'Bia nước trơn mặt', 1084, 624, 'shrine', 'Sóng vừa chạm là bia sáng. Khi nước lặng, mặt bia cũng mất theo.'),
    point('dau-mach-ngoai-hai', 'Dấu mạch dưới chân vệ', 1136, 480, 'gate', 'Sau khi Hải Vệ thu thế, dấu thật mới đứng yên trong nền đá.'),
    point('dai-than-thuc', 'Đài Thần Thức', 1053, 259, 'shrine', 'Dấu mạch thật có vòng liền và tâm đứng. Vòng đứt chỉ là ảnh sóng.'),
    point('bia-phu-thach-than', 'Bia Nước rìa rạn', 471, 470, 'shrine', 'Nét còn sót đứt ở chỗ nước giữ chân người. Mặt sau có dấu mở mạch.'),
    point('ban-thu-ngoai-hai', 'Bàn thư Ngoại Hải', 404, 598, 'station', 'Ép hai bản dập vào một thớ giấy khô, để khoảng trống ở nét giải phù.'),
    material('hai-anh-tich', 'Vỉa Hải Ảnh', 374, 767, 'hai-anh-hach', 'Tàn hạch kẹt trong khe đá ngoài đường sóng.'),
  ], [
    [568, 540, 'ngu-ung'], [675, 381, 'ngu-ung'], [771, 529, 'phu-mieu-hai-anh'], [1011, 502, 'thach-than-hai-ve'],
  ]),
  [mist]: region(mist, 'Ẩn Vụ Linh Khê', 'mist', [708, 703, 80], [
    npc('thanh-khe', 'Thanh Khê', 712, 669, 'Người khảo mạch', 'Nước in hai đường sáng. Chỉ một đường còn nhịp khi gió ngừng.'),
    point('lo-an-vu', 'Lò Ẩn Vụ', 740, 735, 'station', 'Bếp quay lưng về phía sương để màu lửa không đổi.'),
    point('moc-dong', 'Mốc Linh Mạch Đông', 916, 528, 'shrine', 'Dấu trên bệ cao vọng lại sau dấu đá thấp một nhịp. Đọc đá trước, mốc sau.'),
    point('dau-nhip-dong', 'Đá Vọng Nhịp', 864, 602, 'shrine', 'Gió lặng rồi mà dấu dưới đá vẫn đáp lại một nhịp trầm.'),
    point('an-suong-doi', 'Ấn In Trong Sương', 972, 576, 'shrine', 'Dấu sáng cùng lúc với ngọn cỏ cúi. Khi gió ngừng thì nét cũng tắt.'),
    point('moc-bac', 'Mốc Linh Mạch Bắc', 663, 387, 'shrine', 'Dấu đường hiện khi nhìn qua cụm lau thưa.'),
    point('dai-luyen-hu', 'Đài Biện Ảnh', 823, 254, 'shrine', 'Đài dẫn thần thức qua ba lớp ảnh nước.'),
    point('bia-tham-anh', 'Bia Thẩm Ảnh', 756, 650, 'shrine', 'Ảnh in qua nước nín khi gió tắt. Dấu thật vẫn còn nhịp ở sau gió.'),
    point('an-bong-lau', 'Ấn Bóng Lau', 797, 669, 'shrine', 'Nhịp dịch theo bóng lau đang động.'),
    point('an-bong-da', 'Ấn Bóng Đá', 803, 706, 'shrine', 'Mặt nước phẳng, dấu ấn cũng chìm mất.'),
    point('an-bong-nhip', 'Ấn Mạch Âm', 756, 615, 'shrine', 'Nhịp vẫn quay lại sau bóng gió.'),
    point('huyen-anh-dai', 'Huyễn Ảnh Đài', 1655, 1070, 'shrine', 'Bài nhận thân thật của Ẩn Vụ Song Diện. Giữ cự ly, né vệt ảnh rồi phản công khi thân thật thu thế.'),
    material('am-tinh-an-vu', 'Vách Ẩm Tinh', 536, 628, 'am-tinh', 'Mặt tinh thạch lưu hơi nước khi rời mạch.'),
  ], [
    [569, 509, 'an-vu-thu'], [813, 504, 'an-vu-thu'], [945, 398, 'phan-anh'], [867, 317, 'hu-trieu-anh'],
  ]),
  [rift]: region(rift, 'Vô Khích Sơn', 'rift', [382, 506, 83], [
    npc('an-ky', 'An Kỳ', 354, 483, 'Người đọc khe nứt', 'Khe trái tắt lúc khe phải sáng. Qua cả hai trong một nhịp thì trận sẽ khép.'),
    point('lo-vo-khich', 'Lò Vô Khích', 397, 547, 'station', 'Mặt lò có hai thanh đá buộc bằng dây ổn mạch.'),
    point('khe-noi', 'Khích Môn Nội', 571, 409, 'gate', 'Đèn tím báo cửa Nội mở. Tương tác khi đèn sáng rồi giữ tại chân cửa.'),
    point('khe-ngoai', 'Khích Môn Ngoại', 837, 631, 'gate', 'Đèn vàng báo cửa Ngoại mở. Dấu ở cửa Nội vẫn giữ được khi người đo đổi bờ.'),
    point('bia-ho-mach-vo-khich', 'Bia Hộ Mạch Vô Khích', 450, 650, 'shrine', 'Hộ thuẫn đón đòn, khi Hắc Hạt thu vòi mới đánh lại.'),
    point('bia-giai-ach', 'Bia Giải Ách', 320, 595, 'shrine', 'Đọc ba nét theo thứ tự dẫn, tách và gỡ, rồi mang phép phù tới người giữ khe.'),
    point('bia-dan-doc', 'Bia Dẫn Độc', 476, 620, 'shrine', 'Chuyển khí đục lên nét đầu rồi giữ lại ở mép phù.'),
    point('bia-tach-doc', 'Bia Tách Độc', 530, 650, 'shrine', 'Tách khí đục khỏi linh mạch mà người giữ khe đang vận.'),
    point('bia-go-doc', 'Bia Gỡ Độc', 571, 676, 'shrine', 'Chỉ sau khi tách hai dòng mới dùng nét gỡ.'),
    npc('nguoi-tran-khe', 'Lục Nham', 484, 722, 'Người giữ khe', 'Ta còn cảm giác ở bàn tay. Hãy giữ nét phù cho đến khi vệt đục tan.'),
    point('dai-hop-the', 'Đài Song Nhãn', 1174, 335, 'shrine', 'Hai mặt trận nhãn quay ngược chiều.'),
    material('pha-khich-tich', 'Vỉa Phá Khích Thạch', 481, 432, 'pha-khich-thach', 'Mảnh đá nhỏ nằm ngoài miệng nứt.'),
  ], [
    [619, 543, 'khich-nham-thu'], [709, 347, 'khich-nham-thu'], [961, 598, 'song-anh-khoi'], [1069, 428, 'khich-mon-ve'],
  ]),
  [array]: region(array, 'Hợp Lưu Sơn', 'array', [581, 676, 87], [
    npc('giam-tich', 'Giản Tịch', 557, 647, 'Người trông trận', 'Linh áp đổi theo thứ tự tây, bắc, đông. Trễ một nhịp thì mạch lại tách.'),
    point('lo-hop-luu', 'Lò Hợp Lưu', 613, 711, 'station', 'Bệ lò tựa vào một chân trận kỳ đã thay.'),
    point('nhan-tay', 'Trận Nhãn Tây', 425, 456, 'shrine', 'Dấu đo cũ mòn ở phía hướng gió.'),
    point('nhan-bac', 'Trận Nhãn Bắc', 721, 307, 'shrine', 'Cờ ở đài bắc đổi hướng khi phía tây thông.'),
    point('nhan-dong', 'Trận Nhãn Đông', 1067, 460, 'shrine', 'Hai dòng khí gặp ở đây rồi chảy xuống các làng.'),
    point('dai-dai-thua', 'Đài Hợp Lưu', 820, 500, 'shrine', 'Ba đường mạch gặp nhau dưới nền đài.'),
    point('bia-hop-ky', 'Bia Hợp Kỳ Trận', 639, 735, 'shrine', 'Khóa đường cũ trước khi đặt kỳ qua trục mới. Cơ quan có lẫy tự giữ cho người đi một mình.'),
    point('truc-ky-tay', 'Trục Chuyển Kỳ Tây', 700, 784, 'shrine', 'Chốt kỳ ở đầu tây để lộ hướng thay thế.'),
    point('truc-ky-dong', 'Trục Chuyển Kỳ Đông', 760, 824, 'shrine', 'Thử chuyển kỳ sang đầu đông sau khi trục tây đã khóa.'),
    material('hop-luu-tich', 'Vỉa Hợp Lưu Sa', 483, 719, 'hop-luu-sa', 'Cát đồng màu ở nơi khí hai bờ hòa nhau.'),
  ], [
    [518, 480, 'hop-luu-thu'], [766, 390, 'ho-ky-thach-linh'], [916, 601, 'hop-luu-thu'], [1075, 381, 'tich-ap-linh-khoi'],
  ]),
  [summit]: region(summit, 'Thiên Môn Đài', 'summit', [568, 689, 78], [
    npc('nguyen-vien', 'Nguyên Viễn', 541, 666, 'Người giữ nền đàn', 'Chỗ đặt trụ lui một thước sau lần kiếp trước. Trước hết phải sửa nền.'),
    point('lo-thien-mon', 'Lò Thiên Môn', 594, 721, 'station', 'Hơi nóng thoát qua một khe trên thành đàn.'),
    point('tang-kinh-nen', 'Nền Tàng Kinh', 669, 517, 'shrine', 'Vết nứt ở giữa từng giữ một móng trụ.'),
    point('nen-ranh-thoat', 'Rãnh Thoát Áp', 625, 550, 'shrine', 'Bụi bị kéo theo rãnh hướng ra sườn khô. Chỗ này còn chịu được một chân trụ.'),
    point('nen-khe-mu', 'Vết Nứt Cụt', 720, 553, 'shrine', 'Bụi cuộn ngược vào vách. Nối trụ vào khe cụt sẽ làm áp dội lên thềm.'),
    point('moc-goi-dieu', 'Mốc Gọi Điêu', 628, 763, 'shrine', 'Lông điêu nghiêng về sườn áp gió. Chờ vệt quạt lật qua rồi gọi thú về.'),
    point('vet-long-dieu-nam', 'Lông Điêu Sườn Nam', 718, 796, 'shrine', 'Vệt lông đặt thấp ở phía đất khô, nơi luồng gió đầu lướt qua.'),
    point('vet-long-dieu-dong', 'Lông Điêu Sườn Đông', 758, 822, 'shrine', 'Gió lật qua sườn đông rồi về sau gốc trụ.'),
    point('tru-ho-tran', 'Trụ Hộ Trận', 932, 406, 'shrine', 'Bốn rãnh thoát áp dẫn sang bốn mép sân.'),
    point('dai-do-kiep', 'Đàn Tịnh Mạch', 1028, 286, 'shrine', 'Đài dùng xác nhận nền hộ trận đã liền.'),
    material('thien-mon-tich', 'Vỉa Thiên Môn Ngọc', 440, 711, 'thien-mon-ngoc', 'Ngọc tụ quanh chân một cột gãy.'),
  ], [
    [655, 433, 'thien-mon-thu'], [770, 559, 'thien-mon-thu'], [855, 359, 'ho-tran-linh'], [1002, 447, 'thien-dai-thu'],
  ]),
  [storm]: region(storm, 'Lôi Tế Phong', 'storm', [523, 712, 88], [
    npc('lam-chan', 'Lâm Chấn', 505, 689, 'Người tuần đỉnh', 'Nhìn vạch sáng ở chân trụ để biết sét sắp bổ.'),
    point('lo-loi-te', 'Lò Lôi Tế', 551, 746, 'station', 'Lò dưới mái đá để chuẩn bị vật tư trước kiếp.'),
    point('tru-ho-loi-tay', 'Trụ Hộ Lôi Tây', 454, 460, 'shrine', 'Đầu trụ nghiêng về phía có đường thoát khô.'),
    point('tru-ho-loi-dong', 'Trụ Hộ Lôi Đông', 930, 445, 'shrine', 'Vết sét cũ dừng ngoài chân bệ.'),
    point('co-gian', 'Cổ giản rách', 725, 512, 'shrine', 'Một góc gãy, chỉ còn đọc được ba chữ Thần Phần Vực.'),
    point('dai-phi-thang', 'Đàn Phi Thăng', 861, 267, 'shrine', 'Thềm cuối Phàm giới. Sau mưa, tấm biển trên cao hiện vài nét sáng.'),
    material('loi-te-tich', 'Vỉa Lôi Tinh', 607, 773, 'loi-tinh', 'Tinh thạch tích ánh sét đã tản khỏi mặt đài.'),
  ], [
    [545, 453, 'loi-te-thu'], [714, 404, 'loi-te-thu'], [837, 516, 'loi-anh-linh'], [957, 315, 'phong-dinh-loi-ve'],
  ]),
  [valleyTown]: settlement(valleyTown, 'Lam Vụ Thôn', 'valley-village', valley, 'tan-thuong-coc', 'ban-ren', [
    townGate('cong-ra-coc', 'Cổng Cốc Lam Vụ', 952, 440, valley, [713, 495], 'Ra vòng nghỉ Cốc Lam Vụ. Bia Thử Mạch ở phía bắc, bờ lau ở phía tây bắc.'),
    npc('moc-tam', 'Mộc Tầm', 750, 422, 'Người giữ mạch', 'Khe đá vừa vọng ba tiếng. Thợ cống gõ vậy để báo dưới đó còn người.'),
    merchant('tan-thuong-coc', 'Tô Uyển', 474, 345, 'Ra Cốc săn thì mang theo đan hồi máu. Quầy ta ở phía tây, lò ở phía đông.'),
    npc('ba-lien', 'Bà Liên', 458, 532, 'Người trồng thuốc', 'Lá trên luống cao ngoài Cốc còn khô. Đừng hái lẫn lá ngậm nước đục.'),
    npc('tho-nem-vong-nghi', 'Thợ Nêm', 658, 325, 'Thợ rèn', 'Đặt dụng cụ lên giá. Mạch nước rất kỵ sắt vụn.'),
    point('ban-ren', 'Bàn rèn và lò đan', 720, 304, 'station', 'Có bàn rèn, lò đan và ống gió lấy từ xưởng giữ mạch.'),
  ]),
  [starTown]: settlement(starTown, 'Thành Vọng Tinh', 'star-city', star, 'tinh-thuong-vong-tinh', 'lo-ren-vong-tinh', [
    townGate('cong-ra-tram', 'Cổng Trạm Tinh Môn', 600, 664, star, [466, 660], 'Ra vòng nghỉ Trạm Tinh Môn. Bia Thôn Định Nham nằm về phía bắc.'),
    npc('lam-do', 'Lam Độ', 600, 474, 'Hoa tiêu Thành Vọng Tinh', 'Dấu trên thẻ thuộc kho Thủy Lục. Ba bia còn giữ các mốc đường đã mất.'),
    merchant('tinh-thuong-vong-tinh', 'Hứa Tân', 405, 355, 'Đan hồi sức để bên trái. Muốn lấy Vọng Tinh Sa, ra cổng rồi ghé vỉa dưới chân thành.'),
    npc('te-an-vong-tinh', 'Tề An', 775, 365, 'Quản sự mỏ', 'Sau mưa, vỉa dưới chân thành sáng hơn mọi ngày.'),
    point('bia-thu-phai', 'Bia Thử Phái', 862, 533, 'shrine', 'Trong Đường tu, chọn Thử bộ chiêu ở phái muốn xem. Khi rời sân, nhân vật dùng lại bộ chiêu đang học.'),
    point('lo-ren-vong-tinh', 'Lò Thành Vọng Tinh', 823, 295, 'station', 'Thợ trong thành dùng bụi tinh để tôi giáp.'),
  ]),
};

function monster(name, hp, speed, attack, xp, sprite, rank, loot, traits = {}) {
  return { name, hp, speed, attack, xp, sprite, rank, loot, ...traits };
}

export const MONSTERS = {
  ...DUOC_THUYEN_MONSTERS,
  ...Object.fromEntries(Object.values(regionalHunts).map(hunt => [
    hunt.id,
    monster(hunt.name, ...hunt.stats, 'spirit', 'regional-boss', hunt.material, {
      artFamily: hunt.artFamily,
      bossHint: hunt.hint,
      bossMechanic: hunt.mechanic,
      phaseCount: 2,
      recommendedRealm: hunt.realm,
      respawnMs: 50_000 + hunt.realm * 2_500,
      drops: hunt.trophies.map(item => ({ itemId: item.id, chance: item.chance })),
    }),
  ])),
  wolf: monster('Lang Sương', 106, 86, 10, 24, 'wolf', 'normal', 'lang-nha'),
  spirit: monster('Mộc Ảnh', 144, 62, 15, 33, 'spirit', 'normal', 'lam-diep-thao'),
  'ban-can-moc-anh': monster('Bàn Căn Mộc Ảnh', 216, 58, 19, 44, 'spirit', 'elite', 'thanh-thiet'),
  'ham-toa-suong-lang': monster('Hàm Tỏa Sương Lang', 338, 76, 23, 70, 'wolf', 'boss', 'lang-nha'),
  'dinh-nham-thu': monster('Định Nham Thú', 178, 79, 17, 30, 'wolf', 'normal', 'vong-tinh-sa'),
  'thuy-luc-khoi': monster('Thủy Lục Khôi', 245, 52, 22, 42, 'spirit', 'elite', 'vong-tinh-sa'),
  'thu-luc-thach-khoi': monster('Thủ Lục Thạch Khôi', 430, 56, 26, 66, 'spirit', 'boss', 'vong-tinh-sa'),
  'hinh-nhan-can-nhip': monster('Hình nhân Canh Nhịp', 190, 48, 23, 0, 'spirit', 'boss', null, { behavior: 'guard' }),
  'ruong-linh-thu': monster('Điền Mao Thú', 232, 80, 20, 34, 'wolf', 'normal', 'trieu-ngoc'),
  'dang-tam-anh': monster('Đăng Tâm Mộc Ảnh', 302, 64, 25, 48, 'spirit', 'elite', 'trieu-ngoc'),
  'dang-tam-thu-xa': monster('Đăng Tâm Mộc Ảnh · Thử Xả', 358, 62, 26, 0, 'spirit', 'elite', 'trieu-ngoc'),
  'anh-truyen-thua': monster('Ảnh linh Truyền Thừa', 600, 57, 20, 0, 'spirit', 'elite', 'trieu-ngoc'),
  'thach-tru-thu': monster('Thạch Trụ Thú', 257, 82, 22, 37, 'wolf', 'normal', 'trieu-ngoc'),
  'nghich-luu-khoi': monster('Nghịch Lưu Khôi', 341, 64, 28, 50, 'spirit', 'elite', 'trieu-ngoc'),
  'giam-trieu': monster('Khôi Giáp Giám Triều', 490, 72, 30, 74, 'spirit', 'boss', 'trieu-ngoc'),
  'loa-xac-thu': monster('Loa Xác Thú', 262, 84, 22, 39, 'wolf', 'normal', 'trieu-ngoc'),
  'phu-mieu-hai-anh': monster('Phụ Miêu Hải Ảnh', 351, 67, 27, 49, 'spirit', 'elite', 'hai-anh-hach'),
  'doan-mieu-trieu-kinh': monster('Đoạn Miêu Triều Kình', 530, 73, 32, 76, 'wolf', 'boss', 'hai-anh-hach'),
  'ngu-ung': monster('Ngư Ưng', 282, 87, 23, 40, 'wolf', 'normal', 'hai-anh-hach'),
  'thach-than-hai-ve': monster('Thạch Than Hải Vệ', 550, 74, 32, 78, 'spirit', 'boss', 'hai-anh-hach'),
  'an-vu-thu': monster('Ẩn Vụ Thú', 308, 85, 26, 42, 'wolf', 'normal', 'am-tinh'),
  'phan-anh': monster('Phân Ảnh Linh', 385, 70, 28, 54, 'spirit', 'elite', 'am-tinh'),
  'hu-trieu-anh': monster('Hư Triều Ảnh', 595, 78, 33, 83, 'spirit', 'boss', 'am-tinh'),
  'khich-nham-thu': monster('Khích Nham Thú', 338, 86, 27, 44, 'wolf', 'normal', 'pha-khich-thach'),
  'song-anh-khoi': monster('Song Ảnh Khôi', 427, 74, 30, 56, 'spirit', 'elite', 'pha-khich-thach'),
  'khich-mon-ve': monster('Khích Môn Vệ', 643, 83, 34, 86, 'spirit', 'boss', 'pha-khich-thach'),
  'hop-luu-thu': monster('Hợp Lưu Thú', 361, 88, 28, 46, 'wolf', 'normal', 'hop-luu-sa'),
  'ho-ky-thach-linh': monster('Hộ Kỳ Thạch Linh', 459, 74, 31, 58, 'spirit', 'elite', 'hop-luu-sa'),
  'tich-ap-linh-khoi': monster('Tích Áp Linh Khôi', 690, 81, 36, 89, 'spirit', 'boss', 'hop-luu-sa'),
  'thien-mon-thu': monster('Thiên Môn Thú', 399, 89, 29, 48, 'wolf', 'normal', 'thien-mon-ngoc'),
  'ho-tran-linh': monster('Hộ Trận Linh', 492, 76, 32, 60, 'spirit', 'elite', 'thien-mon-ngoc'),
  'thien-dai-thu': monster('Thiên Đài Thủ', 737, 82, 37, 92, 'spirit', 'boss', 'thien-mon-ngoc'),
  'loi-te-thu': monster('Lôi Tế Thú', 423, 92, 30, 50, 'wolf', 'normal', 'loi-tinh'),
  'loi-anh-linh': monster('Lôi Ảnh Linh', 518, 77, 33, 62, 'spirit', 'elite', 'loi-tinh'),
  'phong-dinh-loi-ve': monster('Phong Đỉnh Lôi Vệ', 790, 90, 39, 95, 'wolf', 'boss', 'loi-tinh'),
  'ngu-sac-vu-dieu': monster('Ngũ Sắc Vụ Điểu', 146, 98, 13, 29, 'spirit', 'normal', 'lam-diep-thao', { artFamily: 'mist', behavior: 'ranged' }),
  'thiet-lan-giap-thu': monster('Thiết Lân Giáp Thú', 320, 72, 24, 55, 'wolf', 'elite', 'thanh-thiet', { artFamily: 'rift', behavior: 'guard' }),
  'bach-cot-huyen-giao': monster('Bạch Cốt Huyền Giao', 1980, 96, 48, 140, 'spirit', 'world-boss', 'huyen-giao-lan', {
    artFamily: 'tide',
    bossHint: 'Thế thủ đóng vảy ở nửa sau. Né vùng triều rồi phản kích khi giao hạ giáp.',
    drops: [
      { itemId: 'bach-cot-giao-boi', chance: 1 },
      { itemId: 'huyen-giao-lan', chance: 1, count: 2 },
      { itemId: 'vong-tinh-dan', chance: 0.65, count: 2 },
    ],
  }),
  'tinh-sa-linh-mieu': monster('Tinh Sa Linh Miêu', 198, 96, 19, 34, 'wolf', 'normal', 'vong-tinh-sa', { artFamily: 'lang-suong', behavior: 'charged' }),
  'thien-tinh-thach-ve': monster('Thiên Tinh Thạch Vệ', 380, 70, 28, 55, 'spirit', 'elite', 'vong-tinh-sa', { artFamily: 'stone', behavior: 'guard' }),
  'kien-tam-duoc-trung': monster('Kiến Tâm Dược Trùng', 256, 86, 22, 40, 'spirit', 'normal', 'trieu-ngoc', { artFamily: 'moc-anh', behavior: 'ranged' }),
  'den-hoang-co-anh': monster('Đăng Hoang Cổ Ảnh', 415, 74, 31, 58, 'spirit', 'elite', 'trieu-ngoc', { artFamily: 'mist', behavior: 'ranged' }),
  'bach-giap-trieu-giai': monster('Bạch Giáp Triều Giải', 283, 72, 25, 44, 'wolf', 'normal', 'trieu-ngoc', { artFamily: 'shoal', behavior: 'guard' }),
  'tu-trieu-kim-khoi': monster('Tứ Triều Kim Khôi', 455, 76, 34, 63, 'spirit', 'elite', 'trieu-ngoc', { artFamily: 'stone', behavior: 'charged' }),
  'phien-vu-hai-ung': monster('Phiến Vũ Hải Ưng', 284, 102, 24, 46, 'wolf', 'normal', 'trieu-ngoc', { artFamily: 'tide', behavior: 'charged' }),
  'thiet-mieu-hai-ve': monster('Thiết Miêu Hải Vệ', 481, 69, 35, 66, 'spirit', 'elite', 'hai-anh-hach', { artFamily: 'stone', behavior: 'guard' }),
  'hoang-san-ha': monster('Hoàng San Hà', 315, 95, 26, 46, 'wolf', 'normal', 'hai-anh-hach', { artFamily: 'shoal', behavior: 'charged' }),
  'huyen-san-thach-khoi': monster('Huyền San Thạch Khôi', 515, 72, 36, 69, 'spirit', 'elite', 'hai-anh-hach', { artFamily: 'rift', behavior: 'guard' }),
  'vu-quang-moc-linh': monster('Vụ Quang Mộc Linh', 340, 84, 29, 48, 'spirit', 'normal', 'am-tinh', { artFamily: 'moc-anh', behavior: 'ranged' }),
  'tam-anh-vu-ve': monster('Tam Ảnh Vụ Vệ', 558, 88, 37, 74, 'spirit', 'elite', 'am-tinh', { artFamily: 'mist', behavior: 'charged' }),
  'huyen-khich-trung': monster('Huyền Khích Trùng', 367, 97, 30, 50, 'wolf', 'normal', 'pha-khich-thach', { artFamily: 'rift', behavior: 'charged' }),
  'khich-anh-thach-ve': monster('Khích Ảnh Thạch Vệ', 597, 78, 40, 78, 'spirit', 'elite', 'pha-khich-thach', { artFamily: 'stone', behavior: 'guard' }),
  'hoa-mach-linh-tuoc': monster('Hỏa Mạch Linh Tước', 394, 99, 31, 51, 'wolf', 'normal', 'hop-luu-sa', { artFamily: 'mist', behavior: 'ranged' }),
  'tam-ky-linh-khoi': monster('Tam Kỳ Linh Khôi', 633, 82, 42, 80, 'spirit', 'elite', 'hop-luu-sa', { artFamily: 'ban-can', behavior: 'charged' }),
  'kim-dai-thach-giap': monster('Kim Đài Thạch Giáp', 430, 79, 34, 53, 'wolf', 'normal', 'thien-mon-ngoc', { artFamily: 'stone', behavior: 'guard' }),
  'van-tru-ho-phap': monster('Vân Trụ Hộ Pháp', 679, 81, 43, 84, 'spirit', 'elite', 'thien-mon-ngoc', { artFamily: 'storm', behavior: 'guard' }),
  'loi-mach-linh-loc': monster('Lôi Mạch Linh Lộc', 456, 106, 36, 56, 'wolf', 'normal', 'loi-tinh', { artFamily: 'storm', behavior: 'charged' }),
  'tich-quang-loi-ve': monster('Tích Quang Lôi Vệ', 725, 86, 47, 87, 'spirit', 'elite', 'loi-tinh', { artFamily: 'rift', behavior: 'ranged' }),
};

function gear(name, slot, realm, stats) {
  return { name, kind: 'gear', slot, realm, ...stats };
}

const materialItems = {
  'lam-diep-thao': 'Lam Diệp Thảo',
  'thanh-thiet': 'Thanh Thiết',
  'lang-nha': 'Lang Nha',
  'an-thu-mach': 'Ấn Thử Mạch',
  'the-dong': 'Thẻ đồng cửa xả',
  'vong-tinh-sa': 'Vọng Tinh Sa',
  'trieu-ngoc': 'Triều Ngọc',
  'hai-anh-hach': 'Hải Ảnh Hạch',
  'am-tinh': 'Ẩm Tinh',
  'pha-khich-thach': 'Phá Khích Thạch',
  'hop-luu-sa': 'Hợp Lưu Sa',
  'thien-mon-ngoc': 'Thiên Môn Ngọc',
  'loi-tinh': 'Lôi Tinh',
  'huyen-giao-lan': 'Huyền Giao Lân',
};

const starterWeapons = {
  'kiem-khai-mach': 'Phân Thủy Kiếm',
  'ong-dan-mach': 'Dẫn Mạch Quản',
  'ho-oan-dong': 'Thanh Đồng Hộ Oản',
  'phu-but': 'Chu Sa Phù Bút',
  'bo-coc-dong': 'Định Mạch Trận Kỳ',
  'lenh-bai': 'Lam Vụ Thú Lệnh',
};

export const ITEMS = {
  ...DUOC_ITEMS,
  ...Object.fromEntries(Object.values(regionalHunts).flatMap(hunt => hunt.trophies.map(item => [
    item.id, gear(item.name, item.slot, hunt.realm, { ...item.stats, rarity: 'rare' }),
  ]))),
  ...Object.fromEntries(Object.entries(materialItems).map(([id, name]) => [id, { name, kind: 'material' }])),
  ...Object.fromEntries(Object.entries(starterWeapons).map(([id, name]) => [id, gear(name, 'weapon', 0, { power: 0 })])),
  'phan-luu-doan-kiem': gear('Phân Lưu Đoản Kiếm', 'weapon', 0, { power: 9 }),
  'den-deo-hong': gear('Dẫn Lộ Bội', 'charm', 0, { health: 12 }),
  'ho-mach-dan': { name: 'Hộ Mạch Đan', kind: 'consumable', heal: 56, realm: 0 },
  'giai-doc-dan': { name: 'Giải Độc Đan', kind: 'consumable', poisonCleanse: true, realm: 2, buyCoins: 6,
    description: 'Gỡ toàn bộ tầng Trúng Độc trên bản thân. Dùng được khi sinh lực đầy.' },
  'lam-vu-y': gear('Lam Vụ Y', 'armor', 0, { defense: 2, health: 12 }),
  'lam-vu-ngo': gear('Lam Vụ Ngoa', 'boots', 0, { defense: 1, health: 5 }),
  'thiet-lan-ho-phu': gear('Thiết Lân Hộ Phù', 'charm', 0, { health: 15, defense: 2 }),
  'bach-cot-giao-boi': gear('Bạch Cốt Giao Bội', 'charm', 0, { health: 22, power: 6, defense: 1 }),
  'huyen-giao-lan-y': gear('Huyền Giao Lân Y', 'armor', 1, { health: 37, defense: 5 }),
};

export const RECIPES = {
  'ho-mach-dan': { materials: { 'lam-diep-thao': 2 }, coins: 8, realm: 0 },
  'phan-luu-doan-kiem': { materials: { 'thanh-thiet': 2, 'lang-nha': 1 }, coins: 12, realm: 0 },
  'lam-vu-y': { materials: { 'thanh-thiet': 2, 'lam-diep-thao': 1 }, coins: 8, realm: 0 },
  'lam-vu-ngo': { materials: { 'lang-nha': 2 }, coins: 8, realm: 0 },
  'huyen-giao-lan-y': { materials: { 'huyen-giao-lan': 4, 'vong-tinh-sa': 2 }, coins: 20, realm: 1 },
};

const tierEquipment = [
  ['vong-tinh', 'Vọng Tinh', 'vong-tinh-sa'],
  ['trieu-ngoc', 'Triều Ngọc', 'trieu-ngoc'],
  ['hai-anh', 'Hải Ảnh', 'hai-anh-hach'],
  ['an-vu', 'Ẩn Vụ', 'am-tinh'],
  ['pha-khich', 'Phá Khích', 'pha-khich-thach'],
  ['hop-luu', 'Hợp Lưu', 'hop-luu-sa'],
  ['thien-mon', 'Thiên Môn', 'thien-mon-ngoc'],
  ['loi-te', 'Lôi Tế', 'loi-tinh'],
];

for (const [index, [id, title, ingredient]] of tierEquipment.entries()) {
  const realm = index + 1;
  const pieces = [
    ['binh', 'Linh Binh', 'weapon', { power: 9 + realm * 5 }],
    ['y', 'Pháp Y', 'armor', { health: 12 + realm * 8, defense: 2 + realm }],
    ['ngo', 'Ngoa', 'boots', { health: 5 + realm * 4, defense: 1 + Math.floor(realm / 2) }],
    ['boi', 'Ngọc Bội', 'charm', { health: 10 + realm * 5, power: 2 + realm }],
  ];
  if (realm >= 2) pieces.push(['an', 'Pháp Ấn', 'artifact', { health: 12 + realm * 5, power: 4 + realm * 2 }]);
  for (const [suffix, type, slot, stats] of pieces) {
    const piece = id + '-' + suffix;
    const name = piece === 'trieu-ngoc-boi' ? 'Ngọc Bội Triều Ngọc' : title + ' ' + type;
    ITEMS[piece] = gear(name, slot, realm, stats);
    RECIPES[piece] = { materials: { [ingredient]: slot === 'artifact' ? 4 : 3 }, coins: 10 + realm * 5, realm };
  }
  const potion = id + '-dan';
  ITEMS[potion] = { name: title + ' Hồi Mạch Đan', kind: 'consumable', heal: 56 + realm * 16, realm };
  RECIPES[potion] = { materials: { [ingredient]: 2 }, coins: 6 + realm * 3, realm };
}

const regionLoot = {
  [valley]: ['lam-vu-ngo', 'lam-vu-y', 'thiet-lan-ho-phu', 'ho-mach-dan'],
  [star]: ['vong-tinh-ngo', 'vong-tinh-y', 'vong-tinh-boi', 'vong-tinh-dan'],
  [village]: ['trieu-ngoc-ngo', 'trieu-ngoc-y', 'trieu-ngoc-boi', 'trieu-ngoc-dan'],
  [tide]: ['trieu-ngoc-ngo', 'trieu-ngoc-y', 'trieu-ngoc-an', 'trieu-ngoc-dan'],
  [harbor]: ['trieu-ngoc-ngo', 'trieu-ngoc-y', 'trieu-ngoc-binh', 'trieu-ngoc-dan'],
  [coast]: ['hai-anh-ngo', 'hai-anh-y', 'hai-anh-boi', 'hai-anh-dan'],
  [mist]: ['an-vu-ngo', 'an-vu-y', 'an-vu-an', 'an-vu-dan'],
  [rift]: ['pha-khich-ngo', 'pha-khich-y', 'pha-khich-binh', 'pha-khich-dan'],
  [array]: ['hop-luu-ngo', 'hop-luu-y', 'hop-luu-an', 'hop-luu-dan'],
  [summit]: ['thien-mon-ngo', 'thien-mon-y', 'thien-mon-boi', 'thien-mon-dan'],
  [storm]: ['loi-te-ngo', 'loi-te-y', 'loi-te-an', 'loi-te-dan'],
};

for (const [mapId, [boots, armor, prize, medicine]] of Object.entries(regionLoot)) {
  for (const { kind } of MAPS[mapId].sites) {
    const species = MONSTERS[kind];
    if (species.drops) continue;
    if (species.rank === 'normal') {
      species.drops = [{ itemId: boots, chance: 0.06 }, { itemId: medicine, chance: 0.1 }];
    } else if (species.rank === 'elite') {
      species.drops = [{ itemId: armor, chance: 0.37 }, { itemId: prize, chance: 0.18 }, { itemId: medicine, chance: 0.28 }];
    } else {
      species.drops = [{ itemId: armor, chance: 0.55 }, { itemId: prize, chance: 0.42 }, { itemId: medicine, chance: 1 }];
    }
  }
}

function attack(name, damage, range, cost, cooldown, effect = {}) {
  return { name, damage, range, cost, cooldown, ...effect };
}

function support(name, recover, cost, cooldown, description, effect = {}) {
  return { name, recover, cost, cooldown, description, ...effect };
}

export const PATHS = {
  kiem_tu: {
    name: 'Kiếm Tu', weapon: 'kiem-khai-mach',
    description: 'Điều khiển phi kiếm từ xa, hội tụ kiếm ảnh quanh mục tiêu rồi dựng kiếm cương che thân.',
    skills: {
      strike: attack('Ngự Kiếm Quyết', 37, 198, 0, 740, { description: 'Phóng phi kiếm xuyên tới một mục tiêu.' }),
      pulse: attack('Vạn Kiếm Quy Tông', 86, 235, 25, 4900, {
        splashRadius: 99, description: 'Hội tụ phi kiếm từ nhiều hướng, đánh mọi địch quanh điểm khóa.',
      }),
      heal: support('Kiếm Cương Hộ Thể', 51, 25, 7600, 'Hồi sinh lực và kết kiếm ảnh làm hộ thuẫn.', { shield: 14 }),
    },
  },
  phap_tu: {
    name: 'Pháp Tu', weapon: 'ong-dan-mach',
    description: 'Kết tinh linh lực để đánh xa. Lôi tinh vỡ mở rộng vùng sát thương quanh địch.',
    skills: {
      strike: attack('Hàn Tinh Chỉ', 31, 245, 0, 910, { description: 'Đánh xa và đặt Hàn Ấn trong 4 giây. Hàn Ấn làm chậm mục tiêu hợp lệ.' }),
      pulse: attack('Toái Tinh Lôi', 82, 305, 24, 4800, {
        splashRadius: 124, description: 'Đánh vùng quanh mục tiêu. Tiêu Hàn Ấn của chính mình trên mục tiêu chính để đóng băng quái thường, làm chậm tinh anh. Boss kháng Băng Phong.',
      }),
      heal: support('Hồi Nguyên Ấn', 71, 25, 7600, 'Kết ấn gom linh lực về kinh mạch để hồi nhiều sinh lực.'),
    },
  },
  the_tu: {
    name: 'Thể Tu', weapon: 'ho-oan-dong',
    description: 'Dùng hộ oản đồng để áp sát. Dậm đất từ vị trí bản thân, kết hộ thuẫn rồi đứng vững trước đòn trả.',
    skills: {
      strike: attack('Băng Sơn Quyền', 44, 110, 0, 755, { description: 'Dồn lực vào một quyền nện thẳng ở cự ly gần.' }),
      pulse: attack('Kim Cang Trấn Địa', 60, 0, 21, 4800, {
        splashRadius: 94, selfCentered: true, shield: 26,
        description: 'Dậm nứt đất quanh chân và nhận hộ thuẫn. Có thể dùng khi chưa khóa mục tiêu.',
      }),
      heal: support('Bất Động Kim Thân', 47, 26, 7400, 'Hồi sinh lực và tạo hộ thuẫn.', {
        shield: 33, wardDuration: 4300,
      }),
    },
  },
  phu_tu: {
    name: 'Phù Tu', weapon: 'phu-but',
    description: 'Dùng phù bút phóng hỏa phù, kìm chân địch quanh phù ấn rồi giải hiệu ứng chậm cho mình.',
    skills: {
      strike: attack('Ly Hỏa Phù', 34, 235, 0, 900, { description: 'Hỏa phù phát nổ khi trúng. Chuyển một phần sát thương của lượt áp thành 3 nhịp Thiêu Đốt trong 3 giây.' }),
      pulse: attack('Tỏa Hồn Phù', 65, 245, 19, 4600, {
        splashRadius: 82, slow: 1650, description: 'Khép phù ấn quanh điểm khóa, gây sát thương và làm chậm địch trúng đòn.',
      }),
      heal: support('Thanh Tâm Phù', 59, 25, 7100, 'Dán thanh phù để hồi sinh lực và gỡ hiệu ứng làm chậm đang chịu.', {
        cleanseSlow: true,
      }),
    },
  },
  tran_tu: {
    name: 'Trận Tu', weapon: 'bo-coc-dong',
    description: 'Đặt trận kỳ để trấn mạch. Khống chế vùng rộng lâu hơn và rút lại linh lực từ mắt trận.',
    skills: {
      strike: attack('Hạ Trận Kỳ', 32, 222, 0, 920, { description: 'Hạ trận kỳ vào điểm yếu của một mục tiêu.' }),
      pulse: attack('Tam Tài Trấn Mạch', 57, 268, 21, 4800, {
        splashRadius: 116, slow: 2200, description: 'Ba cờ tam tài khép trận, làm chậm cả nhóm địch quanh điểm khóa.',
      }),
      heal: support('Hồi Linh Trận', 46, 24, 7000, 'Mở mắt trận dưới chân để hồi sinh lực và hoàn lại 17 linh lực.', {
        restoreEnergy: 17,
      }),
    },
  },
  ngu_thu: {
    name: 'Ngự Thú', weapon: 'lenh-bai',
    description: 'Ra lệnh cho Lam Vụ Linh Điêu bổ nhào, hợp kích sát địch chính rồi gọi về hộ chủ.',
    skills: {
      strike: attack('Điêu Ảnh Lệnh', 38, 215, 0, 960, { description: 'Sai Linh Điêu bổ nhào vào mục tiêu.' }),
      pulse: attack('Thú Ảnh Hợp Kích', 77, 250, 22, 4700, {
        splashRadius: 89, splashLimit: 3, description: 'Gọi thú ảnh hợp kích mục tiêu chính và tối đa hai địch đứng sát.',
      }),
      heal: support('Linh Thú Hộ Chủ', 49, 25, 7300, 'Linh Điêu quay về hồi sức và che chở cho chủ.', { shield: 24 }),
    },
  },
};

function interact(mapId, target, text, dialogue) {
  return { type: 'interact', target, mapId, text, dialogue };
}

function kill(mapId, target, text, count = 1) {
  return { type: 'kill', target, mapId, text, count };
}

function travel(mapId, text) {
  return { type: 'travel', target: mapId, mapId, text };
}

function craft(mapId, target, text, alternatives = []) {
  return { type: 'craft', target, mapId, text, alternatives };
}

function quest(id, title, steps, xp, coins, items = {}, summary) {
  return { id, title, steps, reward: { xp, coins, items }, summary };
}

function trial(mapId, pointId, name, rounds) {
  return { mapId, pointId, name, rounds };
}

export const REALMS = [
  {
    name: 'Luyện Khí', cap: 1240, mapId: valley,
    quests: [
      quest('clv_main_01', 'Ba tiếng từ khe đá', [
        interact(valleyTown, 'moc-tam', 'Nói với Mộc Tầm ở Lam Vụ Thôn.', 'Ba tiếng từ khe đá. Ra Cốc Lam Vụ, áp ống đồng vào bia xem tiếng vọng đổi hướng ở đâu.'),
        interact(valley, 'bia-da', 'Đo dòng nước ở bia đá.', 'Ống đồng bật lại ba tiếng, lần này vọng về phía bờ lau.'),
        interact(valleyTown, 'moc-tam', 'Báo hướng tiếng vọng cho Mộc Tầm.', 'Bác Nêm ra thay chốt từ chiều. Mình qua đó tìm bác.'),
      ], 100, 15, {}, 'Bia trả ba tiếng. Mộc Tầm lần theo hướng bờ lau để tìm Thợ Nêm.'),
      quest('clv_main_02', 'Trấn cốc · Vết nanh dưới bờ', [
        interact(valley, 'tho-nem', 'Tìm Thợ Nêm theo dấu búa trên bờ sương.', 'Bờ lau còn khô. Qua bờ đá thì coi chừng cú vồ.'),
        interact(valley, 'coc-trang', 'Chọn một lối và đưa Thợ Nêm qua Cọc trắng.', 'Thợ Nêm bám vạch sơn khô ở mép lau.'),
        interact(valleyTown, 'moc-tam', 'Đưa Thợ Nêm qua cổng về gặp Mộc Tầm.', 'Bác Nêm về rồi. Bác để lại phần nguyên liệu dự phòng để anh thử lò. Giờ gặp bà Liên trong thôn. Bà biết luống nào còn hái được.'),
      ], 150, 20, { 'lam-diep-thao': 2, 'thanh-thiet': 2, 'lang-nha': 1 }, 'Thợ Nêm đã về Lam Vụ Thôn và đặt búa cạnh bàn rèn.'),
      quest('clv_main_03', 'Dược mầm mùa ngược', [
        interact(valleyTown, 'ba-lien', 'Hỏi Bà Liên về luống thuốc.', 'Hái lá ở luống cao thôi. Bác Nêm cần thêm Thanh Thiết để thay chốt.'),
        interact(valley, 'luong-thao', 'Hái Lam Diệp Thảo ở luống cao.', 'Lá khô, gân sáng. Đây là lá để luyện Hộ Mạch Đan.'),
        interact(valley, 'via-da', 'Lấy mẫu Thanh Thiết ở vỉa có sơn.', 'Quặng vừa lộ khỏi bùn, còn đủ cứng để đem rèn.'),
        interact(valleyTown, 'ban-ren', 'Đến bàn rèn và lò đan ở Lam Vụ Thôn.', 'Hộ Mạch Đan hồi 56 HP. Phân Lưu Đoản Kiếm cộng 9 công khi trang bị.'),
        craft(valleyTown, 'ho-mach-dan', 'Luyện Hộ Mạch Đan hoặc rèn Phân Lưu Đoản Kiếm trong mục Chế tác.', ['phan-luu-doan-kiem']),
      ], 220, 15, {}, 'Mẫu lá sạch và quặng đủ dùng. Bàn rèn đã chế được món đầu tiên để đi xuống cống.'),
      quest('clv_main_04', 'Gõ nhịp qua cống', [
        interact(valley, 'them-cong', 'Kiểm tra hai dấu gõ ở thềm cống.', 'Đổi chỗ khi thấy vệt báo, rồi đánh vào lúc rễ hạ.'),
        kill(valley, 'ban-can-moc-anh', 'Hạ Bàn Căn Mộc Ảnh đang giữ chốt rễ.'),
        interact(valley, 'van-tren', 'Gạt van phụ trên theo chiều gợn.', 'Tay van vừa nhả. Nước đổi hướng qua van dưới.'),
      ], 210, 20, { 'lam-vu-y': 1 }, 'Chốt rễ đã thông. Van trên dẫn nước về cửa dưới.'),
      quest('clv_main_05', 'Giữ cửa cứu bãi thuốc', [
        interact(valley, 'van-duoi', 'Gài nêm giữ van phụ dưới.', 'Gợn dạt trái, bên phải còn khô. Từ đây chạy qua miệng mương.'),
        interact(valley, 'mieng-muong', 'Thông miệng mương từ bờ khô.', 'Nước đã tới luống đầu. Quay kiểm tra nêm trước nhịp kế.'),
        interact(valley, 'van-duoi', 'Đổi chốt cho nhịp dẫn nước thứ hai.', 'Van giữ được. Miệng mương còn một búi rễ.'),
        interact(valley, 'mieng-muong', 'Thông nốt luồng nước nhịp thứ hai.', 'Nước qua cả hai luống, chảy đều về bãi thuốc.'),
        interact(valleyTown, 'ba-lien', 'Về Lam Vụ Thôn báo Bà Liên nước đã tới luống.', 'Con đầu đàn vừa vọt xuống cửa xả. Vòng đồng bên vai kéo cạ vào cả bờ đá.'),
      ], 270, 25, { 'lam-vu-ngo': 1 }, 'Hai luống thuốc đã nhận nước. Bà Liên thấy vòng đồng mắc ở cửa xả.'),
      quest('clv_main_06', 'Vòng khóa ở cửa xả', [
        interact(valley, 'cua-xa', 'Đọc dấu cào ở lối cửa xả.', 'Đứng lệch vệt cào. Khi vòng đồng vướng, lách sang bờ khô và mở van giảm áp.'),
        interact(valley, 'van-giam-ap', 'Né cú lao rồi mở van khi vòng đồng bị vướng.', 'Áp cửa hạ. Sói đầu đàn khuỵu xuống. Tranh thủ đánh khi nó chưa đứng dậy.'),
        kill(valley, 'ham-toa-suong-lang', 'Hạ Hàm Tỏa Sương Lang và thu thẻ đồng.'),
        interact(valley, 'cua-xa', 'Đọc dấu khắc trên thẻ cửa xả.', 'Cư dân: 0. Em đếm được mười hai ngọn đèn. Ai ghi cốc mình là đất trống?'),
      ], 290, 32, { 'an-thu-mach': 1, 'the-dong': 1 }, 'Thẻ ghi 0 cư dân. Mộc Tầm đếm mười hai ngọn đèn và nhận dấu kho Thủy Lục.'),
    ],
    trial: trial(valley, 'bia-da', 'Thử Mạch', 3),
  },
  {
    name: 'Trúc Cơ', cap: 920, mapId: star,
    quests: [
      quest('ttm_main_01', 'Ba bia dưới trời sao', [
        interact(starTown, 'lam-do', 'Trao thẻ đồng cho Lam Độ ở Thành Vọng Tinh.', 'Dấu này của kho Thủy Lục. Bản khảo sát cũ nhắc tới Huyền Hoàng Châu của Ninh Thành. Người chép để lại ba vạch ngắm ngoài thành. Hãy xem vì sao điểm Linh Khê mất khỏi bản đồ.'),
        interact(star, 'bia-dinh-nham', 'Ghi vạch bia Thôn Định Nham.', 'Vạch móng giữ tọa độ chân cầu cũ. Trên bản mới, đường ngắm vẫn lấy chân cầu đã bỏ làm gốc.'),
        interact(star, 'bia-tan-thach', 'Nối dấu bia Tán Thạch Bình.', 'Vạch gió băng qua khoảng đứt giữa hai bãi đá. Bản mới đã bỏ đoạn nối này.'),
        interact(star, 'bia-doan-kieu', 'Ghi dấu cuối ở Đoạn Kiều Hạ.', 'Vạch khóa tại đầu cầu mới cho thấy hai đường ngắm vẫn giao ngay Linh Khê. Theo ba vạch mà nối đường vào kho sổ.'),
      ], 400, 38, { 'vong-tinh-sa': 4, 'vong-tinh-y': 1 },
      'Bản đồ mới dùng chân cầu cũ và bỏ đoạn qua bãi đá. Nối đủ ba vạch thì hai đường ngắm vẫn giao tại Linh Khê.'),
      quest('ttm_main_02', 'Sổ xả Thủy Lục', [
        interact(star, 'thuy-luc-cac', 'Mở Thủy Lục Các qua tuyến đã nối.', 'Thạch khôi giữ sổ đã rời bệ. Lách qua dấu thương, áp sát trong nhịp nó thu thế.'),
        kill(star, 'thu-luc-thach-khoi', 'Hạ Thủ Lục Thạch Khôi và lấy sổ xả.'),
        interact(starTown, 'lam-do', 'Đưa sổ xả về Thành Vọng Tinh.', 'Linh Khê nằm dưới cửa xả chính. Nếu chỉ dời tọa độ, sổ sẽ đưa nước qua bến sơ tán. Ra Trạm Tinh Môn, đặt sổ lên Bàn phân dòng để xem thuyền nào còn mắc lại.'),
      ], 520, 46, { 'vong-tinh-binh': 1, 'vong-tinh-dan': 2 },
      'Sổ xác nhận Linh Khê nằm dưới cửa chính. Tuyến dự phòng đi qua bến sơ tán.'),
      quest('ttm_main_03', 'Hồi báo từ bến sơ tán', [
        interact(star, 'ban-phan-dong', 'Đối chiếu hai tuyến xả trên Bàn phân dòng.', 'Cửa chính dội về Linh Khê. Cửa dự phòng đổ qua bến còn thuyền chở dân. Chọn một việc giúp họ trong lúc Lam Độ giữ sổ.'),
        interact(star, 'ban-phan-dong', 'Chọn cách hỗ trợ bến sơ tán tại Bàn phân dòng.'),
        interact(star, 'den-bao-ben', 'Gửi tín hiệu cho bến.', 'Bến đã có tín hiệu. Qua cọc ở phía đông đợi đèn hồi báo.'),
        interact(star, 'sao-bao-hoi', 'Đọc đèn hồi báo từ bến.'),
        interact(starTown, 'lam-do', 'Về Thành Vọng Tinh báo Lam Độ về đoàn thuyền.'),
      ], 0, 12),
    ],
    trial: trial(star, 'dai-quan-loi', 'Thiên Kiếp Kim Đan', 3),
  },
  {
    name: 'Kim Đan', cap: 1160, mapId: village,
    quests: [
      quest('kd_main_01', 'Những người ngoài sổ', [
        interact(village, 'moc-tam-pham-dang', 'Gặp Mộc Tầm tại Thôn Phàm Đăng.', 'Thợ thôn giữ bản khảo mạch có nhắc đến Mạc Vô Kỵ. Nếu cả người không linh căn cũng có nhịp mạch, phép đo của Ty đã bỏ sót họ. Anh giúp em giữ ba mẫu riêng.'),
        interact(village, 'gieng-lang', 'Đo lần thứ nhất ở giếng.', 'Ống đồng gõ một tiếng trầm khi gàu chạm nước. Chép vào mép giấy chữ Giếng.'),
        interact(village, 'nha-benh', 'Đo lần thứ hai ở nhà bệnh.', 'Hai tiếng nông sát nhau, theo nhịp người trên hiên nhấc chén. Sổ Ty vẫn để trống. Chép chữ Hiên.'),
        interact(village, 'ben-xom', 'Đo lần thứ ba trên thuyền đang rời bến.', 'Ba tiếng dồn từ mạn thuyền. Chép chữ Thuyền. Đem ba mẫu xuống Tam Lũng Điền, xem nhịp có còn khi cửa nhả thử.'),
        hold(village, 'coc-do-tay', 1300, 'Ghìm Cọc đo bờ tây.', 'Giữ gần cọc tới khi lẫy tự giữ cài. Bị đẩy ra ngoài thì tương tác lại.'),
        hold(village, 'coc-do-dong', 1300, 'Ghìm Cọc đo bờ đông.', 'Cọc tây đã tự giữ. Sang bờ đông ghìm nốt trước khi mở cửa.'),
        interact(village, 'cua-thu-xa-pham-dang', 'Nhả một nấc Cửa thử xả Tam Lũng Điền.', 'Nước đã chạm chân cọc. Mộc Ảnh trồi lên dưới luống. Né lằn nước dội rồi đánh lúc rễ nó còn mắc. Hai chốt sẽ giữ cọc trong lúc anh đánh.'),
        { ...kill(village, 'dang-tam-thu-xa', 'Hai cọc đã khóa. Hạ Đăng Tâm Mộc Ảnh ở cửa xả.'), story: 'pham-dang-discharge' },
        interact(village, 'so-dan-sinh', 'Mời Mộc Tầm đứng tên đầu tiên trong Sổ dân sinh.', 'Tên đầu tiên cứ để em. Em không có linh căn. Em vẫn kéo gàu, đưa thuốc, giữ thuyền được. Ghi đúng chừng ấy cho họ đọc.'),
        interact(village, 'ta-vong-pham-dang', 'Đưa ba mẫu và Sổ dân sinh cho Tạ Vọng.', 'Ta nhìn thấy tên Mộc Tầm và nghe đủ ba mẫu dưới áp nước. Ta đã biết có dân khi duyệt cửa, nhưng sổ không cho đổi. Tới Thành Cửu Tỏa. Ta sẽ cho anh xem tám điều giữ chặt lệnh xả.'),
      ], 340, 46, { 'trieu-ngoc': 4, 'trieu-ngoc-an': 1 }, 'Ba mẫu dưới áp nước xác nhận dân sống ở nơi sổ bỏ trống. Mộc Tầm tự đứng tên đầu tiên. Tạ Vọng mở đường tới Thành Cửu Tỏa.'),
      quest('kd_main_02', 'Phiên thử tám điều', [
        travel(tide, 'Sang Vực Cửu Triều qua mục Bản đồ.'),
        interact(tide, 'quan-so-cuu-toa', 'Gặp Tào Thủ Khuyết tại Thành Cửu Tỏa.', 'Khi hai khóa dự phòng cùng mở, coi chừng khôi giáp Giám Triều phản ứng.'),
        interact(tide, 'nha-so', 'Đọc tám điều đóng mở trận.', 'Sổ ghi từng cửa riêng. Chưa có phép nào đo hai cửa cùng mở.'),
        interact(tide, 'khoa-tay', 'Nhả khóa dự phòng Tây.', 'Mực đo lùi hai vạch, áp ở bờ đông đã hạ.'),
        interact(tide, 'khoa-dong', 'Nhả khóa dự phòng Đông.', 'Đài báo có thể chia dòng. Khôi giáp Giám Triều đã rời vị trí.'),
        { ...kill(tide, 'giam-trieu', 'Vượt khôi giáp Giám Triều ở lượt đối chứng riêng tại Đài Bát Điều.'), story: 'cuu-trieu-proof' },
        interact(tide, 'dai-bat-dieu', 'Ghi lại kết quả chia áp.', 'Hai cửa nhỏ chia được áp của một cửa lớn. Mang phép này tới Hải Trạm trước triều.'),
      ], 380, 54, { 'trieu-ngoc-y': 1, 'trieu-ngoc-dan': 2 }),
      quest('kd_main_03', 'Tìm bến trong trời lạ', [
        travel(harbor, 'Xuống Hải Trạm qua mục Bản đồ.'),
        interact(harbor, 'hoa-tieu-minh-dang', 'Nhận vị trí thuyền cuối từ hoa tiêu.', 'Thuyền mắc dây ở cọc thấp. Kéo ra trước, rồi dẫn nước qua hai hồ đá.'),
        interact(harbor, 'thuyen-cuoi', 'Gỡ dây neo và cứu thuyền ở bến thấp.', 'Chiếc thuyền cuối đã rời khỏi chân đê.'),
        interact(harbor, 'cua-xa-hai-tram', 'Nhả cửa phụ Đại Triều đúng thứ tự.', 'Nước vào hai hồ đá. Yêu thú ngoài cửa xả đã trồi lên.'),
        { ...kill(harbor, 'doan-mieu-trieu-kinh', 'Đánh lui Đoạn Miêu Triều Kình trong lượt giữ đê riêng.'), story: 'hai-tram-evacuation' },
        interact(harbor, 'ta-vong-hai-tram', 'Bàn giao sổ xả đã sửa cho Tạ Vọng.', 'Ta đã ghi cả những bến từng bị bỏ sót. Đài Kết Anh có ba nhịp từ giếng, hiên và bến. Anh còn nhớ chứ?'),
      ], 440, 60, { 'trieu-ngoc-binh': 1, 'trieu-ngoc-boi': 1, 'hai-anh-hach': 2 }),
    ],
    trial: trial(harbor, 'dai-ket-anh', 'Kết Anh', 3),
  },
  {
    name: 'Nguyên Anh', cap: 1210, mapId: coast,
    quests: [
      quest('na_main_01', 'Ánh đèn ngoài rạn', [
        interact(coast, 'do-phu', 'Nghe Độ Phù kể về đèn lạ ngoài rạn.', 'Bản chia nước từ Vực Cửu Triều ghi từng dòng riêng. Ngoài rạn, một đèn phản thành hai mà tiếng gõ chỉ còn một nguồn. Hãy để Nguyên Anh giữ cọc, ta đọc nhịp từ thuyền.'),
        hold(coast, 'bai-coc', 1550, 'Đặt dấu Nguyên Anh tại Cọc đo rìa rạn.', 'Ở trong vòng cọc cho đến khi điểm linh lực bám. Dấu đã bám còn giữ được khi rời cọc.'),
        { ...kill(coast, 'phu-mieu-hai-anh', 'Hạ Phụ Miêu Hải Ảnh đang lần theo nhịp cọc.'), story: 'coast-anchor-guard' },
      ], 520, 58, { 'hai-anh-hach': 4, 'hai-anh-y': 1 }, 'Nguyên Anh giữ được nhịp ở cọc. Tiếng từ rạn vẫn đến trễ sau khi đèn tắt.'),
      quest('na_main_02', 'Dấu chân trong sương', [
        hold(coast, 'moc-thu-anh', 1750, 'Nối điểm Nguyên Anh với Mốc Thủ Ảnh.', 'Giữ trong vòng mốc cho đến khi hai điểm bắt được cùng nhịp.'),
        sequence(coast, 'moc-thu-anh', ['da-that-ngoai-hai', 'da-anh-ngoai-hai', 'bia-that-ngoai-hai', 'bia-anh-ngoai-hai'],
          ['da-that-ngoai-hai', 'bia-that-ngoai-hai'], 'Theo nhịp đến trễ. Đọc dấu trên đá thấp rồi tới bia cao.',
          'Dấu thật còn tiếng vọng sau khi sóng lặng. Dấu phản chiếu tắt cùng sóng. Đọc đá thấp trước, bia cao sau.',
          'Ảnh rạn tan cùng sóng hoặc thứ tự chưa đúng. Lần lại từ phiến đá thấp còn tiếng vọng.'),
        { ...kill(coast, 'thach-than-hai-ve', 'Hạ Thạch Than Hải Vệ để giữ bản đồ mạch thật.'), story: 'coast-true-guard' },
        interact(coast, 'do-phu', 'Trao bản đồ mạch thật cho Độ Phù.', 'Bản đồ xác nhận mạch dẫn sang vùng Ẩn Vụ. Ty từng mở hai cửa theo nét dưới nước và tính cùng một dòng hai lần. Trên Đài Thần Thức, theo dấu tâm đứng và để ảnh trễ trôi qua.'),
      ], 690, 66, { 'hai-anh-binh': 1, 'hai-anh-dan': 2 }, 'Hai dấu đến trễ chỉ cùng một đường mạch. Độ Phù mở Đài Thần Thức và lối tới Ẩn Vụ.'),
    ],
    trial: trial(coast, 'dai-than-thuc', 'Thí Luyện Hóa Thần', 3),
  },
  {
    name: 'Hóa Thần', cap: 1280, mapId: mist,
    quests: [
      quest('ht_main_01', 'Mạch sống dưới màn ẩn', [
        interact(mist, 'thanh-khe', 'Gặp Thanh Khê tại Ẩn Vụ Linh Khê.', 'Hải đồ của Độ Phù gập lại ngay trước Ẩn Vụ. Chỗ này, một luồng nước in ra hai đường. Anh soi đá thấp trước, rồi nghe tiếng vọng ở Mốc Đông.'),
        sequence(mist, 'moc-dong', ['dau-nhip-dong', 'an-suong-doi', 'moc-dong'], ['dau-nhip-dong', 'moc-dong'], 'Đọc Đá Vọng Nhịp rồi tới Mốc Linh Mạch Đông.',
          'Thử khi gió ngừng. Đá thấp còn tiếng trầm, Mốc Đông vọng lại sau một nhịp.', 'Dấu vừa đọc đi cùng bóng gió hoặc sai thứ tự. Đọc lại Đá Vọng Nhịp trước.'),
        { ...kill(mist, 'phan-anh', 'Hạ Phân Ảnh Linh để mở lớp mạch thứ hai.'), story: 'mist-fragment' },
      ], 580, 63, { 'am-tinh': 4, 'an-vu-y': 1 }, 'Đá thấp và Mốc Đông trả cùng một nhịp trễ. Một luồng nước từng bị ghi làm hai.'),
      quest('ht_main_02', 'Soi bờ ngược bóng', [
        hold(mist, 'moc-bac', 1650, 'Ghìm thần thức ở Mốc Linh Mạch Bắc.', 'Ở sát mốc qua nhịp thứ hai để giữ đường mạch thật. Bóng phía Tây tắt trước khi nhịp tới.'),
        { ...kill(mist, 'hu-trieu-anh', 'Hạ Hư Triều Ảnh đang che Đài Biện Ảnh.'), story: 'mist-true-current' },
        interact(mist, 'thanh-khe', 'Báo đường mạch thật cho Thanh Khê.', 'Mốc Bắc khớp với ghi chép của dân dưới bến. Sau Đài Biện Ảnh, mang bản này đến An Kỳ. Đường thật mất giữa hai mặt vách Vô Khích.'),
      ], 700, 72, { 'an-vu-binh': 1, 'an-vu-dan': 2 }),
    ],
    trial: trial(mist, 'dai-luyen-hu', 'Thí luyện lên Luyện Hư', 4),
  },
  {
    name: 'Luyện Hư', cap: 1380, mapId: rift,
    quests: [
      quest('lh_main_01', 'Hai cửa một nhịp', [
        interact(rift, 'an-ky', 'Đưa bản vạch mạch cho An Kỳ tại Vô Khích Sơn.', 'Cửa ngoài tắt thì cửa trong mới mở. Ghim một điểm thần thức phía Nội trước. Điểm ấy sẽ đợi anh sang Ngoại.'),
        { ...hold(rift, 'khe-noi', 1200, 'Ghim nhịp Khích Môn Nội khi đèn tím sáng.', 'Khi đèn tím bật hãy giữ sát cửa. Vạch đã ghi sẽ lưu khi đổi bờ.'), lateBeat: 'inner' },
        { ...hold(rift, 'khe-ngoai', 1350, 'Đón nhịp Khích Môn Ngoại khi đèn vàng sáng.', 'Đèn vàng mở sau đèn tím. Đặt mốc lúc đèn sáng rồi chờ hai mặt khớp.'), lateBeat: 'outer' },
      ], 630, 72, { 'pha-khich-thach': 4, 'pha-khich-y': 1 }),
      quest('lh_main_02', 'Mắt trận hai mặt', [
        { ...kill(rift, 'song-anh-khoi', 'Hạ Song Ảnh Khôi đang lệch nhịp giữa hai cửa.'), story: 'rift-shadow' },
        { ...kill(rift, 'khich-mon-ve', 'Hạ Khích Môn Vệ để mở Đài Song Nhãn.'), story: 'rift-two-faces' },
        interact(rift, 'an-ky', 'Trao mốc hai mặt và đọc lại nhịp cửa.', 'Hai cửa để nước đi theo lượt, vách giữ được. Đem nhịp Nội–Ngoại đến Giản Tịch. Ba bờ Hợp Lưu cần dùng cùng phép nối.'),
      ], 750, 79, { 'pha-khich-binh': 1, 'pha-khich-dan': 2 }),
    ],
    trial: trial(rift, 'dai-hop-the', 'Thí Luyện Hợp Thể', 4),
  },
  {
    name: 'Hợp Thể', cap: 1480, mapId: array,
    quests: [
      quest('hpt_main_01', 'Giữ mạch ba bờ', [
        interact(array, 'giam-tich', 'Nhận thứ tự ba trận nhãn từ Giản Tịch.', 'An Kỳ giữ được hai cửa luân phiên. Ở đây phải khép ba lẫy theo thứ tự Tây, Bắc, Đông. Lẫy cũ sẽ tự giữ khi anh rời bờ.'),
        hold(array, 'nhan-tay', 1200, 'Cố định Trận Nhãn Tây.', 'Giữ điểm Tây cho đến khi chân cờ đứng. Bước sau chờ cờ đổi sang Bắc.'),
        hold(array, 'nhan-bac', 1450, 'Cân linh áp tại Trận Nhãn Bắc.', 'Giữ chốt Bắc tới khi cờ quay sang Đông.'),
        hold(array, 'nhan-dong', 1650, 'Nối mạch tại Trận Nhãn Đông.', 'Giữ chốt cuối cho đến khi ba mạch đều tới cùng một nhịp.'),
      ], 670, 80, { 'hop-luu-sa': 4, 'hop-luu-y': 1 }),
      quest('hpt_main_02', 'Đường khí về nguồn', [
        { ...kill(array, 'tich-ap-linh-khoi', 'Hạ Tích Áp Linh Khôi trước bờ đông.'), story: 'confluence-pressure' },
        hold(array, 'dai-dai-thua', 1700, 'Giữ tâm trận sau khi Tích Áp Linh Khôi gục.', 'Giữ tại tâm đến lúc cả ba vạch áp cùng hạ.'),
        interact(array, 'giam-tich', 'Báo kết quả hợp lưu cho Giản Tịch.', 'Ba bờ đã nhận nước theo lượt. Đem cách chia áp lên Thiên Môn để Nguyên Viễn sửa nền đàn trước đợt lôi kế.'),
      ], 810, 85, { 'hop-luu-binh': 1, 'hop-luu-dan': 2 }),
    ],
    trial: trial(array, 'dai-dai-thua', 'Thí Luyện Đại Thừa', 4),
  },
  {
    name: 'Đại Thừa', cap: 1560, mapId: summit,
    quests: [
      quest('dt_main_01', 'Nền đàn chưa liền', [
        interact(summit, 'nguyen-vien', 'Đưa phép chia áp cho Nguyên Viễn ở Thiên Môn Đài.', 'Gió đỉnh cuốn bụi qua vết nứt. Đọc rãnh có gió thoát trước rồi đối nền Tàng Kinh. Khe cụt dội áp vào vách.'),
        sequence(summit, 'tang-kinh-nen', ['nen-ranh-thoat', 'nen-khe-mu', 'tang-kinh-nen'], ['nen-ranh-thoat', 'tang-kinh-nen'], 'Đọc rãnh thoát áp rồi đánh dấu nền chịu lực.',
          'Rãnh có bụi chảy ra sườn khô. Từ đó đưa nhịp lên nền Tàng Kinh.', 'Khe cụt không thoát áp hoặc sai thứ tự. Tìm rãnh có bụi xuôi ra sườn.'),
        hold(summit, 'tru-ho-tran', 2150, 'Giữ Trụ Hộ Trận qua một lượt gió.', 'Giữ sát trụ cho đến khi áp lần lượt thoát qua bốn rãnh.'),
      ], 720, 87, { 'thien-mon-ngoc': 4, 'thien-mon-y': 1 }),
      quest('dt_main_02', 'Một nhịp trước kiếp', [
        { ...kill(summit, 'thien-dai-thu', 'Đánh lui Thiên Đài Thủ bị linh áp làm loạn.'), story: 'summit-warden' },
        interact(summit, 'nguyen-vien', 'Báo đã giữ được nền đàn.', 'Vết nứt phía bờ người ở đã khép. Trước khi lên Lôi Tế Phong, kiểm tra cách xả áp bằng Đàn Tịnh Mạch.'),
      ], 840, 93, { 'thien-mon-binh': 1, 'thien-mon-dan': 2 }),
    ],
    trial: trial(summit, 'dai-do-kiep', 'Thí Luyện Tịnh Mạch', 4),
  },
  {
    name: 'Độ Kiếp', cap: 1660, mapId: storm,
    quests: [
      quest('dk_main_01', 'Vạch sáng dưới mưa', [
        interact(storm, 'lam-chan', 'Gặp Lâm Chấn bên lối lên Lôi Tế Phong.', 'Dưới chân núi, Mộc Tầm đang đợi tin hai trụ. Khóa Tây trước để vạch sét có đường xuống bờ đá. Sau đó sang Đông dẫn phần khí còn lại ra ngoài xóm.'),
        hold(storm, 'tru-ho-loi-tay', 1550, 'Giữ đường thoát cạnh Trụ Hộ Lôi Tây.', 'Đường khô còn nguyên. Giữ trụ cho đến khi chốt Tây đứng ở hướng bờ đá.'),
        hold(storm, 'tru-ho-loi-dong', 1850, 'Nối Trụ Hộ Lôi Đông với nhịp Tây đã lưu.', 'Ở sát trụ đến khi hai vạch không còn dồn vào cùng một điểm.'),
      ], 760, 94, { 'loi-tinh': 5, 'loi-te-y': 1 }),
      quest('dk_main_02', 'Cổ giản trên đỉnh', [
        interact(storm, 'co-gian', 'Đọc cổ giản trong hốc đá.', 'Mép giản gãy. Ba chữ còn đọc được là Thần Phần Vực.'),
        { ...kill(storm, 'phong-dinh-loi-ve', 'Hạ Phong Đỉnh Lôi Vệ trước Đàn Phi Thăng.'), story: 'storm-final' },
        interact(storm, 'lam-chan', 'Bàn giao tuyến trụ và báo đường về xóm.', 'Ta sẽ nhờ người chuyển bản vạch về cho Mộc Tầm. Hộ lôi đã thông. Khi lên đàn, đọc năm nhịp đã học rồi mới bước khỏi chân trụ.'),
      ], 900, 101, { 'loi-te-binh': 1, 'loi-te-dan': 3 }),
    ],
    trial: trial(storm, 'dai-phi-thang', 'Kiếp Phi Thăng', 5),
  },
];

function sequence(mapId, target, candidates, order, text, rule, wrong) {
  return { ...interact(mapId, target, text), sequence: { candidates, order }, rule, wrong };
}

function hold(mapId, target, holdMs, text, rule) {
  return { ...interact(mapId, target, text), holdMs, rule };
}

function counter(mapId, target, pattern, text, rule) {
  return { type: 'counter', mapId, target, pattern, text, rule };
}

function sideQuest(id, title, startMapId, requiredRealm, steps, xp, coins, items, unlockQuest = 0) {
  return { ...quest(id, title, steps, xp, coins, items), startMapId, requiredRealm, unlockQuest };
}

export const SIDE_QUESTS = [
  {
    ...quest('clv_side_lanterns', 'Đèn dẫn bờ', [
      interact(valleyTown, 'moc-tam', 'Về Lam Vụ Thôn nhận đèn từ Mộc Tầm.', 'Treo đèn cao hơn vạch nước một gang. Qua sương cứ theo ba đèn thì còn chân trên bờ.'),
      interact(valley, 'den-bo', 'Treo đèn bờ cạn.', 'Vệt sáng sát chân bờ đã liền.'),
      interact(valley, 'den-da', 'Treo đèn ở bậu đá.', 'Đèn tựa vững vào hốc đá.'),
      interact(valley, 'den-cau', 'Treo đèn tại cầu gỗ.', 'Từ cầu nhìn rõ lối về cổng Lam Vụ Thôn.'),
      interact(valleyTown, 'moc-tam', 'Về Lam Vụ Thôn báo Mộc Tầm đã thắp đủ ba đèn.', 'Khúc bờ này tối nay có người đi được rồi. Anh giữ chiếc bội này.'),
    ], 40, 12, { 'den-deo-hong': 1 }),
    startMapId: valleyTown,
    unlockQuest: 2,
  },
  {
    ...quest('clv_side_medicine', 'Thuốc qua bờ cạn', [
      interact(valleyTown, 'ba-lien', 'Nhận bó thuốc từ Bà Liên.', 'Đưa bó này cho bác Nêm thay băng. Qua cầu gỗ thì giữ được thuốc khô.'),
      interact(valley, 'den-cau', 'Chuyển bó thuốc qua cầu gỗ.', 'Ván cầu khô, bó thuốc còn nguyên.'),
      interact(valleyTown, 'tho-nem-vong-nghi', 'Trao bó thuốc cho Thợ Nêm.', 'Còn thơm mùi lá. Ta bôi ngay rồi ra sửa lại tay van.'),
    ], 0, 12, { 'lam-diep-thao': 2 }),
    startMapId: valleyTown,
    unlockQuest: 3,
  },
  sideQuest('clv_side_phu_tin', 'Phù tín bờ lau', valleyTown, 0, [
    interact(valleyTown, 'tho-nem-vong-nghi', 'Gặp Thợ Nêm ở Lam Vụ Thôn để hỏi về Bia Phù Tín.', 'Chép ba nét theo lời trên bia. Phù tín sẽ đưa một lời nhắn qua bờ.'),
    sequence(valley, 'phu-bo-lau', ['phu-dinh', 'phu-phong', 'phu-luu'], ['phu-luu', 'phu-phong', 'phu-dinh'],
      'Đọc Bia Phù Tín rồi chạm ba phù văn.', 'Dòng nước đi trước, gió ở giữa, đá thu nét sau.',
      'Phù khí tản về nước. Đọc lại các nét trên bia rồi thử từ đầu.'),
    interact(valleyTown, 'tho-nem-vong-nghi', 'Về Lam Vụ Thôn báo Thợ Nêm rằng phù tín đã tới bờ.', 'Tờ phù khô còn nguyên lời báo. Mai ta sẽ treo một dấu bên kia.'),
  ], 32, 16, { 'lam-diep-thao': 2 }, 2),
  sideQuest('ttm_side_tinh_sa_ky', 'Tinh Sa Ký', starTown, 1, [
    interact(starTown, 'te-an-vong-tinh', 'Nhận việc từ Tề An ở Thành Vọng Tinh.', 'Hứa Tân đặt thêm giáp, nhưng sáng nay vỉa chưa có người coi. Xuống Vỉa Vọng Tinh lấy thử một nhúm sa rồi về báo ta.'),
    interact(star, 'da-vong-tinh', 'Ghé Vỉa Vọng Tinh lấy mẫu sa.', 'Vết ẩm đã rút khỏi khe. Tinh sa trong và sáng.'),
    interact(starTown, 'te-an-vong-tinh', 'Báo Tề An về tình trạng vỉa sa.', 'Sa trong thế này tôi giáp được. Ta ghi vỉa mở lại. Phần sa này để ngươi dùng ở lò.'),
  ], 0, 12, { 'vong-tinh-sa': 1 }),
  sideQuest('ttm_side_thuong_dau', 'Vết thương trên bia', starTown, 1, [
    interact(starTown, 'lam-do', 'Nhận bản chép rãnh cũ từ Lam Độ.', 'Người khảo sát dùng mẩu cán gãy để phân biệt mũi chính và các dấu phụ. Đừng chỉ nhìn vết sâu nhất rồi kết luận.'),
    sequence(star, 'ban-chep-thuong', ['can-thuong-gay', 'vet-phu-thuong', 'vet-phu-sau'],
      ['vet-phu-sau', 'vet-phu-thuong', 'can-thuong-gay'],
      'Đọc dấu ở Bia Đối Chiếu Thương Dấu.', 'Xem dấu tạo lực chính, so các rãnh hẹp hơn, rồi đối chiếu cán gãy.',
      'Mảnh chép chưa giải thích được vết phụ. Xét lại từ dấu có lực mạnh nhất.'),
    interact(starTown, 'lam-do', 'Trao cho Lam Độ bản đối chiếu.', 'Đúng. Cán gãy nằm trong vệt phụ. Khi Thạch Khôi phát tam dấu, để ý khoảng hở giữa các vệt.'),
  ], 50, 28, { 'vong-tinh-sa': 2 }),
  sideQuest('ttm_side_doi_chieu', 'Dấu giao bị cạo', star, 1, [
    interact(star, 'bia-doi-chieu-toa-do', 'Mở bản chép đường ngắm ở phía tây thành.', 'Khôi phục cách đọc máy ngắm cũ. Vết giao còn dưới lớp mực, phải dùng cả ba dấu để đối chiếu.'),
    sequence(star, 'bia-doi-chieu-toa-do', ['da-giao-duong', 'da-huong-ngam', 'da-dau-cham'],
      ['da-dau-cham', 'da-huong-ngam', 'da-giao-duong'],
      'Lần ba dấu theo trật tự đặt máy và đọc kết quả.',
      'Đặt chân máy, ngắm qua khe rồi tìm giao điểm của hai hướng.',
      'Đường ngắm bị lệch. Bắt đầu lại từ chân máy.'),
    interact(star, 'bia-doi-chieu-toa-do', 'Đặt bản dập đủ ba dấu lên bản chép.', 'Bản dập khớp đường ngắm cũ. Nét giao dưới lớp mực mới vẫn đọc được là Linh Khê.'),
  ], 0, 14, { 'vong-tinh-sa': 1 }),
  sideQuest('ttm_side_hau_can', 'Dây khô cho bến sơ tán', star, 1, [
    interact(star, 'nguoi-trong-ben', 'Hỏi Kiều Sào bến đang thiếu gì.', 'Đường thuyền lên bờ trơn quá. Lấy cuộn dây ở kho rồi đưa lên kệ cao, mình sẽ buộc thuyền từ bậc khô.'),
    interact(star, 'kho-day-ben', 'Lấy cuộn dây gai khô ở kho bến.', 'Dây còn khô, vòng khóa đã đi kèm.'),
    hold(star, 'ben-ke-tiep-te', 1550, 'Đặt và buộc cuộn dây trên kệ cao.', 'Giữ gần kệ cho đến khi vòng khóa cài xong. Có thể làm lại nếu phải rời kệ.'),
    interact(star, 'nguoi-trong-ben', 'Báo Kiều Sào kệ cao đã có dây.', 'Tốt rồi, thuyền tới sau có thể buộc ngay trên bờ trên.'),
  ], 0, 14, { 'vong-tinh-dan': 1 }),
  {
    ...sideQuest('ttm_manual_sword', 'Bài Kiếm Tu · Phản Tinh Đài', star, 1, [
      interact(star, 'bia-tap-phan-tinh', 'Mở bài solo từ Bia bài Phản Tinh Đài.', 'Làm nứt kính, né Lưỡng Tuyến rồi đánh khi mặt kính tắt. Hạ khôi sau khi đã phá nhịp Phản Quang.'),
      counter(star, 'vong-tinh-kinh-khoi', 'Kính Khôi · Lưỡng Tuyến', 'Né Lưỡng Tuyến rồi phản công khi kính tắt.',
        'Đánh tới pha Phản Quang. Bước vào khe giữa hai tia hoặc ra hẳn khỏi dải báo rồi quay lại đánh.'),
      kill(star, 'vong-tinh-kinh-khoi', 'Hạ Kính Khôi trong bài solo để nhận Thu Phong Kiếm Phổ.'),
    ], 0, 0, {}),
    requiredPath: 'kiem_tu', manualId: 'thu_phong_kiem_pho', manualName: 'Thu Phong Kiếm Phổ',
  },
  {
    ...sideQuest('ttm_manual_mage', 'Pháp Tu diễn tập Hộ Đăng', star, 1, [
      interact(star, 'ban-ho-dang', 'Nhận bài solo tại bàn diễn tập Hộ Đăng.', 'Hãy giữ cho hai đèn canh sáng qua nhịp gió. Cứ làm từng đèn, đèn trước có chốt giữ lửa.'),
      hold(star, 'den-tap-thuong', 1550, 'Giữ linh lực tại Đèn canh thượng.', 'Đứng cạnh đèn cho đến khi chốt giữ lửa cài xong.'),
      hold(star, 'den-tap-ha', 1550, 'Giữ linh lực tại Đèn canh hạ.', 'Đứng cạnh đèn cho đến khi chốt giữ lửa cài xong.'),
    ], 0, 0, {}),
    requiredPath: 'phap_tu', manualId: 'phan_loi_chu_giai', manualName: 'Phân Lôi Chú Giải',
  },
  {
    ...sideQuest('ttm_manual_body', 'Thể Tu tỷ thí Canh Nhịp', star, 1, [
      interact(star, 'bia-ty-thi-can-nhip', 'Mở tỷ thí từ Bia Canh Nhịp.', 'Đón đòn khi đã bật Bất Động Kim Thân, rồi phản công lúc hình nhân hở. Làm đủ hai nhịp.'),
      { ...counter(star, 'hinh-nhan-can-nhip', undefined, 'Chặn rồi phản đòn hình nhân qua hai nhịp.',
        'Hãy để khiên chịu một đòn có dấu báo, rồi đánh trong nhịp hình nhân thu thế.'), count: 2 },
    ], 0, 0, {}),
    requiredPath: 'the_tu', manualId: 'phan_chan_quyen_kinh', manualName: 'Phản Chấn Quyền Kinh',
  },
  sideQuest('pd_side_duoc_an', 'Dược ấn thôn Phàm Đăng', village, 2, [
    interact(village, 'moc-tam-pham-dang', 'Hỏi Mộc Tầm về phiếu dược ở hiên.', 'Phiếu cũ dặn xem người cần thuốc trước. Giữ lửa ở bàn dược đều tay để mẻ này đủ chia.'),
    hold(village, 'ban-duoc-an', 3800, 'Ổn định linh lực ở Bàn Dược Ấn.', 'Tương tác với bàn rồi đứng trong vòng quanh bàn cho tới khi dược ấn thành.'),
    interact(village, 'moc-tam-pham-dang', 'Báo Mộc Tầm rằng ấn thuốc đã thành.', 'Chia trước phần cho những người nằm ở hiên. Phần còn lại để đội giữ đê mang theo.'),
  ], 45, 32, { 'trieu-ngoc-dan': 2, 'giai-doc-dan': 2 }),
  {
    ...sideQuest('pd_manual_venom', 'Dược Ấn Thử Độc', village, 2, [
      interact(village, 'ban-che-doc', 'Xem cách ủ Độc Linh Ấn tại Bàn Đối Dược.', 'Người giữ đê cần một mẫu vỏ dược trùng. Khi nó ghìm đầu phun, lách ngang khỏi dải độc. Lò trong thôn có Giải Độc Đan.'),
      kill(village, 'kien-tam-duoc-trung', 'Hạ một Kiến Tâm Dược Trùng ở Đông Dược Điền.'),
      interact(village, 'ban-che-doc', 'Mang mẫu về Bàn Đối Dược.', 'Vỏ khô đã đủ. Dùng nét ấn giữ dược trên móng linh điêu trong nhịp bổ nhào.'),
    ], 0, 0, { 'giai-doc-dan': 2 }),
    requiredPath: 'ngu_thu', manualId: 'doc_linh_an', manualName: 'Độc Linh Ấn',
  },
  {
    ...sideQuest('pd_manual_beast', 'Linh Điêu Thất Lạc', village, 2, [
      interact(village, 'bia-tim-linh-dieu', 'Nhận việc tìm Linh Điêu Thất Lạc.', 'Bệ gọi còn cá khô. Hãy tìm đường đi của điêu, tránh đặt thức ăn ngay mép nước.'),
      sequence(village, 'bia-tim-linh-dieu', ['vet-chan-linh-dieu', 'long-dieu-bac'], ['vet-chan-linh-dieu', 'long-dieu-bac'],
        'Đọc dấu chân trước, rồi xem hướng của lông mắc cọc.', 'Dấu cào nằm thấp trong bùn, sợi lông còn mắc trên lối gió.', 'Hãy lần lại từ dấu cào ở mép bùn.'),
      hold(village, 'be-goi-linh-dieu', 1800, 'Đặt cá khô và ngồi yên chờ Linh Điêu.', 'Để thức ăn xuống rồi đứng yên cạnh bệ. Linh Điêu sẽ tới từ phía cọc.'),
      interact(village, 'be-goi-linh-dieu', 'Đón Linh Điêu vào tay.', 'Linh Điêu đậu đúng cổ tay từng nuôi nó. Trong bao da có bản Tầm Tức Thú Quyển của người giữ điêu.'),
    ], 0, 0, {}),
    requiredPath: 'ngu_thu', manualId: 'tam_tuc_thu_quyen', manualName: 'Tầm Tức Thú Quyển',
  },
  {
    ...sideQuest('ct_manual_formation', 'San Giáp Trận Diễn', tide, 2, [
      interact(tide, 'bia-san-giap', 'Mở bài solo tại San Giáp Trận Diễn.', 'Cài kỳ tây trước. Lẫy giữ kỳ tây đủ lâu để một người qua đặt kỳ đông. Sau đó thử dời một kỳ trên bàn.'),
      hold(tide, 'ky-san-giap-tay', 1400, 'Giữ kỳ tây cho lẫy đóng.', 'Giữ trong vòng quanh kỳ.'),
      hold(tide, 'ky-san-giap-dong', 1400, 'Giữ kỳ đông cho trận ổn.', 'Kỳ tây còn giữ thế. Chốt kỳ đông qua một nhịp rung.'),
      interact(tide, 'ban-doi-ky', 'Dời kỳ đã lắp và ghi lại kết quả.', 'Nhịp báo đã đi trước lần dời. Bàn mở hộp Di Kỳ Trận Đồ.'),
    ], 0, 0, {}),
    requiredPath: 'tran_tu', manualId: 'di_ky_tran_do', manualName: 'Di Kỳ Trận Đồ',
  },
  {
    ...sideQuest('ht_manual_talisman', 'Khảo cứu Thanh Tâm Phù', harbor, 3, [
      interact(harbor, 'ban-phu-luc-hai-tram', 'Lấy bản dập đầu tại Bàn Phù Lục Hải Trạm.', 'Bản dập có nét chậm ở chân phù. Ra Ngoại Hải tìm dấu mở mạch trên rìa rạn.'),
      travel(coast, 'Đi tới Ngoại Hải Thạch Than qua mục Bản đồ.'),
      interact(coast, 'bia-phu-thach-than', 'Lấy bản dập thứ hai tại Bia Nước rìa rạn.', 'Nét giải phù bỏ hẳn vòng giữ chân. Đem hai bản về bàn thư.'),
      hold(coast, 'ban-thu-ngoai-hai', 1800, 'Khôi phục Thanh Tâm Phù Lục tại Bàn thư Ngoại Hải.', 'Chờ hai nét khô đều trước khi nhấc bản.'),
    ], 0, 0, {}),
    requiredPath: 'phu_tu', manualId: 'thanh_tam_phu_luc', manualName: 'Thanh Tâm Phù Lục',
  },
  {
    ...sideQuest('ht_variant_lac_loi', 'Hộ Đăng · Hai lối cảng', harbor, 3, [
      interact(harbor, 'ban-ho-dang-hai-tram', 'Nhận bài Hộ Đăng nâng cao tại Hải Trạm.', 'Trước giữ lối Tây qua nhịp gió ngắn. Lẫy giữ lửa sẽ đứng thay ta khi sang lối Đông.'),
      hold(harbor, 'den-ho-dang-tay', 1550, 'Giữ đèn Tây qua nhịp gió đầu.', 'Giữ lửa cạnh chân đèn cho đến khi lẫy tự gài.'),
      hold(harbor, 'den-ho-dang-dong', 1950, 'Giữ đèn Đông qua nhịp gió sau.', 'Đèn Tây đã có chốt. Giữ đèn Đông qua nhịp gió dài hơn.'),
      interact(harbor, 'ban-ho-dang-hai-tram', 'Ghi hai nhịp riêng tại Bàn Hộ Đăng.', 'Tách lượt vào hai bờ, hai tín hiệu không chồng nhau. Hoa tiêu trao bản Lạc Lôi Phân Giới.'),
    ], 0, 0, {}),
    requiredPath: 'phap_tu', variantId: 'lac_loi_phan_gioi', variantName: 'Lạc Lôi Phân Giới',
  },
  {
    ...sideQuest('av_variant_phan_anh', 'Bài nhận thân ở Huyễn Ảnh Đài', mist, 4, [
      interact(mist, 'huyen-anh-dai', 'Mở bài nhận thân thật ở Huyễn Ảnh Đài.', 'Hai bóng đi về hai hướng. Né vệt ảnh cho đến khi nó tan, rồi đánh trúng thân thật trong nhịp thu thế.'),
      { ...counter(mist, 'an-vu-song-dien', null, 'Né vệt ảnh rồi đánh trúng thân thật khi nó thu thế.',
        'Chỉ lượt phản công sau khi né một đòn có ảnh mới được tính.'), story: 'mist-echo-practice' },
      { ...kill(mist, 'an-vu-song-dien', 'Hạ Ẩn Vụ Song Diện trong bài nhận ảnh riêng.'), story: 'mist-echo-practice' },
      interact(mist, 'huyen-anh-dai', 'Ghi dấu thân thật ở Huyễn Ảnh Đài.', 'Dấu kiếm bám được phần thân còn giữ nhịp. Đài trả bản Phản Ảnh Kiếm.'),
    ], 0, 0, {}),
    requiredPath: 'kiem_tu', variantId: 'phan_anh_kiem', variantName: 'Phản Ảnh Kiếm',
  },
  sideQuest('ct_side_doan_luu', 'Hai nhịp Đoạn Lưu', tide, 2, [
    interact(tide, 'quan-so-cuu-toa', 'Hỏi Tào Thủ Khuyết về hai lằn trên bia đao.', 'Nhịp một ghìm hướng. Nhịp hai mở dài hơn. Ta muốn biết quanh giáp có thật một khe để vào.'),
    interact(tide, 'bia-doan-luu', 'Đọc hướng vệt đao ở Bia Đao Thế.', 'Vệt hẹp buộc người bị nhắm lách ngang. Khi vệt quạt đã tắt, quay vào gần thân khôi.'),
    counter(tide, 'giam-trieu', 'Giám Triều · Đoạn Lưu', 'Đánh trúng Khôi Giáp Giám Triều trong nhịp phản công.',
      'Chờ chiêu Đoạn Lưu có vùng quạt, né khỏi sườn đao rồi đánh khi giáp lộ sơ hở.'),
    interact(tide, 'quan-so-cuu-toa', 'Ghi lại khe phản công vào sổ.', 'Ghi vệt quạt mở sau vệt hẹp. Người giữ cửa ca sau sẽ có đường tránh.'),
  ], 65, 35, { 'trieu-ngoc': 3 }),
  sideQuest('ht_side_phong_tin', 'Phong tín trong mưa', harbor, 2, [
    interact(harbor, 'hoa-tieu-minh-dang', 'Hỏi Tân Chiếu về trụ ở cửa bến.', 'Hai thuyền khuất sau màn nước. Giữ trụ phát đủ một nhịp dài để họ nhận ra hướng bờ.'),
    hold(harbor, 'tru-phong-tin', 4200, 'Duy trì linh lực ở Trụ Phong Tín.', 'Ở gần trụ trong suốt bốn giây để gửi xong tín hiệu.'),
    interact(harbor, 'hoa-tieu-minh-dang', 'Nghe thuyền báo lại.', 'Một tiếng mạn trái, hai tiếng mạn phải. Cả hai thuyền đã bắt được hướng.'),
  ], 38, 30, { 'hai-anh-hach': 2 }),
  sideQuest('av_side_tham_anh', 'Ảnh nào còn nhịp', mist, 4, [
    interact(mist, 'thanh-khe', 'Hỏi Thanh Khê cách phân biệt ảnh mạch.', 'Khi gió lặng, bóng cây và bóng đá đứng lại. Tìm thứ vẫn phát nhịp bằng chính nó.'),
    sequence(mist, 'bia-tham-anh', ['an-bong-lau', 'an-bong-da', 'an-bong-nhip'], ['an-bong-nhip'],
      'Đọc Bia Thẩm Ảnh rồi chọn dấu mạch thật.', 'Dấu thật còn gợn khi gió tắt. Hãy đọc mô tả ở từng ấn.',
      'Đó chỉ là bóng in trên nước. Thử quan sát dấu còn nhịp khi gió ngừng.'),
    interact(mist, 'thanh-khe', 'Đưa dấu thật cho Thanh Khê kiểm tra.', 'Giờ ta có mốc để so với ảnh ở đài. Lượt khảo sau sẽ khỏi đi nhầm bờ.'),
  ], 54, 38, { 'am-tinh': 3 }),
  {
    ...sideQuest('vk_variant_hau_tho', 'Bài giữ lối ở Vô Khích', rift, 5, [
      interact(rift, 'bia-ho-mach-vo-khich', 'Mở bài Hộ Mạch tại bia.', 'Bia gọi một lượt Hắc Hạt riêng. Dùng hộ thuẫn đỡ một đòn rồi phản công trong nhịp nó thu vòi.'),
      { ...counter(rift, 'vo-khich-hac-hat', null, 'Đỡ một đòn bằng hộ thuẫn rồi phản công.', 'Giữ khiên lúc đòn chạm, đánh lại trong nhịp hồi của Hắc Hạt.'), story: 'rift-ward-practice' },
      { ...kill(rift, 'vo-khich-hac-hat', 'Hạ Hắc Hạt trong lượt giữ lối cá nhân.'), story: 'rift-ward-practice' },
      interact(rift, 'bia-ho-mach-vo-khich', 'Ghi dấu hộ trụ về bia.', 'Vạch khiên khép trước khi mạch gãy. Bia trao bản Hậu Thổ Trấn Mạch.'),
    ], 0, 0, {}),
    requiredPath: 'the_tu', variantId: 'hau_tho_tran_mach', variantName: 'Hậu Thổ Trấn Mạch',
  },
  {
    ...sideQuest('vk_variant_hoi_quang', 'Khích Sơn Giải Ách', rift, 5, [
      interact(rift, 'bia-giai-ach', 'Đọc phép giải ách ở bia.', 'Lục Nham còn chịu khí đục trong tay. Đọc đủ ba bia dẫn, tách, gỡ rồi mới áp phù.'),
      sequence(rift, 'bia-giai-ach', ['bia-dan-doc', 'bia-tach-doc', 'bia-go-doc'], ['bia-dan-doc', 'bia-tach-doc', 'bia-go-doc'],
        'Đọc ba nét theo thứ tự Dẫn, Tách, Gỡ.', 'Dẫn về mép phù, tách khỏi linh mạch rồi mới gỡ.', 'Ba nét đã lệch thứ tự. Đọc lại từ Bia Dẫn Độc.'),
      hold(rift, 'nguoi-tran-khe', 1800, 'Giữ phù cho Lục Nham qua lúc khí đục quay lại.', 'Giữ sát người bị nhiễm đến lúc mép phù rụng xuống.'),
      interact(rift, 'bia-giai-ach', 'Trả nét giải ách về bia.', 'Phù chỉ nổ khi khí đục bám tới. Ba nét đã đủ, bia trao bản Hồi Quang Phù Ấn.'),
    ], 0, 0, {}),
    requiredPath: 'phu_tu', variantId: 'hoi_quang_phu_an', variantName: 'Hồi Quang Phù Ấn',
  },
  sideQuest('hl_side_tam_ky', 'Tam kỳ tĩnh trận', array, 6, [
    interact(array, 'giam-tich', 'Nhận cách đặt ba kỳ từ Giản Tịch.', 'Cờ hạ lưu trước để đón khí. Cờ đỉnh núi đứng thứ hai. Cờ ở cửa hai mạch đặt sau cùng.'),
    sequence(array, 'dai-dai-thua', ['nhan-dong', 'nhan-bac', 'nhan-tay'], ['nhan-tay', 'nhan-bac', 'nhan-dong'],
      'Chạm ba trận nhãn theo chiều vận khí.', 'Gió đổ về phía tây trước, sang đỉnh bắc, cuối cùng đưa xuống mạch đông.',
      'Mạch vừa nối đã đứt. Đọc lại chiều cờ và đặt lại lúc trận còn yên.'),
    hold(array, 'dai-dai-thua', 4200, 'Giữ nhịp ở Đài Hợp Lưu.', 'Ở trong phạm vi của đài tới khi ba dòng áp cùng hạ.'),
    interact(array, 'giam-tich', 'Báo chân cờ đã đứng vững.', 'Từ giờ cờ không tự siết khí khi dòng về sườn làng. Giữ lại một phần lưu sa để rèn giáp.'),
  ], 78, 47, { 'hop-luu-sa': 3 }),
  {
    ...sideQuest('hl_variant_luong_nghi', 'Phối nhịp Hợp Kỳ Trận', array, 6, [
      interact(array, 'bia-hop-ky', 'Đọc cơ quan hai trục ở Bia Hợp Kỳ Trận.', 'Khóa trục Tây. Chờ kỳ cũ thu lại rồi dời sang Đông. Lẫy bên cũ sẽ giữ vạch cho anh đi một mình.'),
      hold(array, 'truc-ky-tay', 1300, 'Khóa trục Tây qua nhịp thu kỳ.', 'Giữ hết nhịp trước khi chuyển bờ.'),
      hold(array, 'truc-ky-dong', 1550, 'Đặt kỳ thay thế trên trục Đông.', 'Đợi kỳ mới vào rãnh, lúc ấy Tam Kỳ Khôi sẽ lộ mặt.'),
      { ...kill(array, 'hop-luu-tam-ky-khoi', 'Hạ Tam Kỳ Khôi trong bài hai trục riêng.'), story: 'confluence-pivot-practice' },
      interact(array, 'bia-hop-ky', 'Trả dấu đổi trục về bia.', 'Vệt cũ đã tắt trước khi trận mới khép. Bia trao bản Lưỡng Nghi Hoán Vị.'),
    ], 0, 0, {}),
    requiredPath: 'tran_tu', variantId: 'luong_nghi_hoan_vi', variantName: 'Lưỡng Nghi Hoán Vị',
  },
  {
    ...sideQuest('tm_variant_thien_phong', 'Đường về sau Lật Vân', summit, 7, [
      interact(summit, 'moc-goi-dieu', 'Mở bài tuần gió tại Mốc Gọi Điêu.', 'Theo lông điêu phía Nam rồi sang Đông. Sau vệt Lật Vân mới được ra lệnh quay đầu.'),
      sequence(summit, 'moc-goi-dieu', ['vet-long-dieu-nam', 'vet-long-dieu-dong'], ['vet-long-dieu-nam', 'vet-long-dieu-dong'],
        'Lần lông điêu phía Nam rồi sang sườn Đông.', 'Luồng đầu thấp ở sườn Nam. Luồng lật vòng về phía Đông.', 'Gió lật mặt ở sườn khác. Lần lại từ vệt phía Nam.'),
      { ...counter(summit, 'thien-dai-thu', 'Thiên Điêu · Lật Vân', 'Né vệt Lật Vân, gọi linh điêu đánh khi ảnh thu cánh.',
        'Lách khỏi quạt gió. Dùng đòn linh điêu vào nhịp hở ngay sau vệt Lật Vân.'), story: 'summit-falcon-practice' },
      { ...kill(summit, 'thien-dai-thu', 'Kết thúc lượt thử gọi điêu cá nhân.'), story: 'summit-falcon-practice' },
      interact(summit, 'moc-goi-dieu', 'Đưa linh điêu về Mốc Gọi Điêu.', 'Nó đã tìm được đường về sau vệt lật. Mốc giữ lại bản Thiên Phong Hồi Điêu cho anh.'),
    ], 0, 0, {}),
    requiredPath: 'ngu_thu', variantId: 'thien_phong_hoi_dieu', variantName: 'Thiên Phong Hồi Điêu',
  },
  sideQuest('lt_side_loi_vong', 'Khe hở trong Lôi Võng', storm, 8, [
    interact(storm, 'lam-chan', 'Hỏi Lâm Chấn về rãnh dẫn lôi.', 'Khi lưới chạm đỉnh, ánh chân trụ tắt trước. Trong nhịp ấy vệ phải thu mạch để dẫn lôi lại.'),
    counter(storm, 'phong-dinh-loi-ve', 'Phong Đỉnh · Lôi Võng', 'Phản công Phong Đỉnh Lôi Vệ sau Lôi Võng.',
      'Né dấu tụ dưới chân và các dải lôi. Khi lưới tắt, áp sát trong nhịp vệ hở mạch.'),
    interact(storm, 'lam-chan', 'Ghi lại thời điểm đường lôi ngắt.', 'Đường lôi có nhịp thở. Người lên đỉnh sau sẽ theo được ánh chân trụ để qua.'),
  ], 78, 54, { 'loi-tinh': 3 }),
];
