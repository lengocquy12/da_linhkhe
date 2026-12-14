import { MAPS, PATHS } from './campaign-data.mjs';
import { divineReadiness, divineSpec, transmissionView } from './transmission.mjs';
import { LATE_SKILLS } from './late-skills.mjs';

export const THANH_TAM_PHU_RANGE = 155;
export const PHAN_CHAN_WARD_DURATION = 1600;

export function healRestriction(player, skill, now, receiver = player) {
  if (skill.cleanseSlow && receiver.slowUntil > now) return;
  if (receiver !== player) return { code: 'no-slow', message: 'Người nhận không bị làm chậm.' };
  if (player.hp < player.maxHp || skill.shield) return;
  return { code: 'full-health', message: skill.cleanseSlow
    ? 'Đã đầy sinh lực và không bị làm chậm.' : 'Đã đầy sinh lực' };
}

const BASE_SLOTS = ['strike', 'pulse', 'heal'];
export const EXTRA_SLOTS = ['aux', 'slot5', 'slot6', 'slot7', 'slot8'];
const ACTIVE_SLOTS = [...BASE_SLOTS, ...EXTRA_SLOTS];

const ADVANCED = {
  kiem_tu: [
    { id: 'liem_phong_kiem', name: 'Liễm Phong Kiếm', shape: 'lane', range: 190, cost: 14, cooldown: 3600, windup: 400, damage: 54, splash: 20,
      description: 'Thu kiếm rồi đâm theo hướng đã chốt. Tăng uy lực khi trúng lúc boss hở.' },
    { id: 'quan_tam_kiem', name: 'Quán Tâm Kiếm', shape: 'lane', range: 270, cost: 22, cooldown: 5100, windup: 500, damage: 69, splash: 26,
      description: 'Phóng theo đường ngắm đã chốt. Tâm đường trúng mạnh, địch đứng chắn có thể đỡ mũi kiếm.' },
    { id: 'duong_phong', name: 'Dưỡng Phong', description: 'Đứng vững 0,6 giây ngoài dấu nguy hiểm. Đòn kiếm đơn kế tiếp nhận thêm uy lực nếu ra đúng nhịp.' },
    { id: 'hoi_anh_kiem', name: 'Hồi Ảnh Kiếm', realm: 3, shape: 'lane', range: 205, cost: 24, cooldown: 5900, windup: 260, damage: 69, splash: 28,
      description: 'Đâm và lưu kiếm ảnh tại chỗ xuất chiêu. Sau 1,8 giây, mục tiêu gốc trúng nhịp hai nếu còn trên đường từ ảnh về kiếm chủ.' },
    { id: 'truy_phong_kiem_y', name: 'Truy Phong Kiếm Ý', realm: 3, kind: 'passive',
      description: 'Đánh cùng một địch từ hai phía đối diện trong 3 giây để tăng lực cho đòn thứ hai. Có hồi riêng.' },
    { id: 'chieu_anh_kiem', name: 'Chiếu Ảnh Kiếm', realm: 4, shape: 'lane', range: 242, cost: 23, cooldown: 5760, windup: 420, damage: 85, splash: 24,
      description: 'Soi một đối tượng rồi đâm theo trục đã khóa. Thân thật lộ dấu cho người dùng, còn ảnh giả chỉ lóe vệt kiếm gãy.' },
    { id: 'thinh_kiem', name: 'Thính Kiếm', realm: 4, kind: 'passive',
      description: 'Khi đòn lao đã khóa vào mình, né khỏi vệt rồi đánh trả đúng nguồn trong 2 giây để tăng lực. Có hồi riêng.' },
  ],
  phap_tu: [
    { id: 'lac_tinh_an', name: 'Lạc Tinh Ấn', shape: 'circle', aim: 'ground', range: 305, cost: 18, cooldown: 4100, windup: 550, damage: 52, splash: 72,
      description: 'Đặt tinh ấn ở điểm đất. Tinh rơi sau một nhịp, phần tâm nhận lực mạnh hơn mép.' },
    { id: 'tu_loi_vong', name: 'Tụ Lôi Võng', shape: 'lane', aim: 'ground', range: 320, cost: 24, cooldown: 5600, windup: 450, damage: 63, splash: 36,
      description: 'Nối hai nút lôi từ chỗ đứng đến điểm đã chọn. Dải lôi đánh một nhịp vào các địch còn trên đường.' },
    { id: 'dan_mach', name: 'Dẫn Mạch', description: 'Một chiêu vùng trúng ba địch thật trở lên hoàn một phần linh lực. Có hồi riêng.' },
    { id: 'han_tinh_vu', name: 'Hàn Tinh Vũ', realm: 3, shape: 'circle', aim: 'ground', range: 295, cost: 29, cooldown: 6700, damage: 54, splash: 39,
      description: 'Chốt ba cụm tinh rơi từ mép gần đến mép xa. Mỗi cụm có báo trước riêng, có thể đổi vị trí sau khi đặt.' },
    { id: 'tan_khi_ho_mach', name: 'Tán Khí Hộ Mạch', realm: 3, kind: 'passive',
      description: 'Mất hơn một phần tư sinh lực tối đa do một đòn thì dùng 16 linh lực để tạo màn chắn cho đòn kế, trong 2 giây. Có hồi riêng.' },
    { id: 'chieu_mach_tinh_do', name: 'Chiếu Mạch Tinh Đồ', realm: 4, shape: 'cone', aim: 'ground', range: 275, cost: 28, cooldown: 6890, windup: 280, damage: 81, splash: 32, spread: 1.12,
      description: 'Lượt quét đầu đánh dấu thân thật trong hình quạt. Lượt sau đánh cả vùng đã khóa, kể cả địch vừa lọt vào quạt.' },
    { id: 'minh_mach', name: 'Minh Mạch', realm: 4, kind: 'passive',
      description: 'Chiêu pháp đầu tiên đánh trúng thân thật còn ảnh giả mở một nhịp kết ấn nhanh cho pháp thuật kế tiếp. Có hồi riêng.' },
  ],
  the_tu: [
    { id: 'hoanh_oan_thuc', name: 'Hoành Oản Thức', shape: 'guard', aim: 'guard', range: 96, cost: 13, cooldown: 3400, windup: 0, duration: 550, damage: 0,
      description: 'Nâng hộ oản theo hướng đang nhìn để đỡ một đòn trực diện trong 0,55 giây.' },
    { id: 'toa_ma_phan_quyen', name: 'Tọa Mã Phản Quyền', shape: 'guard', aim: 'guard', range: 112, cost: 18, cooldown: 5100, windup: 0, duration: 500, damage: 66,
      description: 'Hạ tấn trong 0,5 giây. Chặn đòn trực diện rồi phản kích nguồn đòn còn trong tầm gần.' },
    { id: 'tram_kien', name: 'Trầm Kiên', description: 'Đứng vững 0,65 giây để giảm lực đẩy của đòn kế tiếp. Bước ra và đứng lại để lấy trụ mới.' },
    { id: 'chan_bo_khai_lo', name: 'Chấn Bộ Khai Lộ', realm: 3, shape: 'lane', aim: 'ground', range: 122, cost: 22, cooldown: 5700, windup: 280, damage: 52, splash: 44,
      description: 'Bước vai về điểm đã chọn. Xô quái thường sang hai mép; tinh anh và boss giữ vị trí.' },
    { id: 'hoan_tuc', name: 'Hoán Tức', realm: 3, kind: 'passive',
      description: 'Hộ thuẫn tự tạo đỡ trọn một đòn cho một nhịp Hoán Tức. Đánh thường trúng trong 1,5 giây để hồi sinh lực, mỗi thuẫn một lần.' },
    { id: 'thua_the_song_chuong', name: 'Thừa Thế Song Chưởng', realm: 4, shape: 'lane', range: 132, cost: 24, cooldown: 6440, windup: 220, damage: 55, splash: 34,
      description: 'Chưởng đầu ép địch trong tầm. Khi địch vừa kết thúc đòn báo, nhấn chiêu lần hai trong 0,9 giây để đánh trả.' },
    { id: 'quan_tuc', name: 'Quan Tức', realm: 4, kind: 'passive',
      description: 'Đọc nguồn đòn diện khi đứng gần địch. Đòn cận kế tiếp đánh đúng nguồn ở nhịp hồi có thời gian đứng trụ ngắn hơn. Có hồi riêng.' },
  ],
  phu_tu: [
    { id: 'ky_an_phu', name: 'Ký Ấn Phù', shape: 'mark', range: 240, cost: 11, cooldown: 4100, windup: 0, duration: 4000, damage: 19,
      description: 'Đặt một dấu lên địch. Đòn trực tiếp tiếp theo của chính mình trên địch đó đốt dấu.' },
    { id: 'khuyet_giap_phu', name: 'Khuyết Giáp Phù', shape: 'mark', range: 260, cost: 16, cooldown: 5300, windup: 0, duration: 3000, damage: 0,
      description: 'Để dấu vào khe giáp. Đòn trực tiếp hợp lệ kế tiếp tiêu dấu để xuyên một phần giáp.' },
    { id: 'dan_an', name: 'Dẫn Ấn', description: 'Sau khi tiêu một dấu, tự bước qua lá phù còn lại để lấy lại một phần linh lực.' },
    { id: 'tinh_mach_phu', name: 'Tịnh Mạch Phù', realm: 3, shape: 'mark', aim: 'ally', range: 155, cost: 18, cooldown: 5450, splash: 25,
      description: 'Gỡ làm chậm khỏi mình hoặc đạo hữu trong tầm. Khi chưa có làm chậm, giữ phù tịnh 1 giây để đón hiệu ứng đầu tiên.' },
    { id: 'ho_tuc_phu_y', name: 'Hộ Tức Phù Ý', realm: 3, kind: 'passive',
      description: 'Gỡ chậm thành công giúp chính người được gỡ giảm thời gian lần làm chậm có thể thanh tẩy kế tiếp trong 4 giây.' },
    { id: 'hien_hinh_phu', name: 'Hiện Hình Phù', realm: 4, shape: 'circle', aim: 'ground', range: 247, cost: 19, cooldown: 6110, windup: 240, duration: 2500, damage: 41, splash: 64,
      description: 'Đặt lá phù trong 2,5 giây. Thân thật chạm phù hiện dấu son đặc, ảnh giả hiện nét rỗng. Hết phù, địch gần tâm chịu sát thương nhẹ.' },
    { id: 'trien_minh', name: 'Triện Minh', realm: 4, kind: 'passive',
      description: 'Đánh bằng phù vào thân thật vừa lộ để giữ một vệt triện. Đặt dấu kế tiếp trong 2 giây giúp đạo hữu nhìn thấy viền đến khi dấu tắt.' },
  ],
  tran_tu: [
    { id: 'luong_ky_khoa_lo', name: 'Lưỡng Kỳ Khóa Lộ', shape: 'fence', aim: 'ground', range: 230, cost: 17, cooldown: 5100, windup: 0, duration: 3000, damage: 32, splash: 12,
      description: 'Đặt hai trận kỳ ngang hướng ngắm. Quái thường cắt dây lần đầu chịu sát thương và chậm ngắn.' },
    { id: 'tu_phuong_tran_mach', name: 'Tứ Phương Trấn Mạch', shape: 'square', aim: 'ground', range: 250, cost: 23, cooldown: 6200, windup: 450, duration: 4000, damage: 21, splash: 65,
      description: 'Dựng bốn góc trận cố định và tác động mỗi nhịp vào quái thường còn đứng trong trận.' },
    { id: 'thu_ky', name: 'Thu Kỳ', description: 'Đứng gần lúc trận có tác động hết hạn để thu kỳ và hoàn một phần linh lực.' },
    { id: 'luu_ky_tran', name: 'Lưu Kỳ Trận', realm: 3, shape: 'fence', aim: 'ground', range: 230, cost: 21, cooldown: 7050, duration: 3000, damage: 45, splash: 15,
      description: 'Đặt mắt trận chờ 4 giây. Đổi chỗ rồi bấm lại trong tầm để kéo dải 3 giây. Quái thường cắt dải chịu sát thương và chậm.' },
    { id: 'lien_mach', name: 'Liên Mạch', realm: 3, kind: 'passive',
      description: 'Băng qua trận mình đặt giữa hai cạnh khác nhau trong 3 giây để hồi linh lực nhỏ. Mỗi trận một lần.' },
    { id: 'dinh_anh_tran', name: 'Định Ảnh Trận', realm: 4, shape: 'triangle', aim: 'ground', range: 245, cost: 24, cooldown: 6650, windup: 340, duration: 4000, damage: 28, splash: 57,
      description: 'Đặt ba kỳ trong 4 giây. Dấu chân hiện sau khi cùng một đối tượng cắt hai cạnh. Thân thật hiện nét liền, ảnh giả hiện nét gãy.' },
    { id: 'vong_mach', name: 'Vọng Mạch', realm: 4, kind: 'passive',
      description: 'Cắt cạnh trận rơi dấu chân trên thân thật đang được theo dõi. Hạ Trận Kỳ trúng dấu trong 1,2 giây được rút hồi chiêu.' },
  ],
  ngu_thu: [
    { id: 'bon_tap_lenh', name: 'Bôn Tập Lệnh', shape: 'companion', range: 220, cost: 14, cooldown: 3700, windup: 400, damage: 57, splash: 42,
      description: 'Linh điêu lao tới điểm đã chốt. Đòn mạnh hơn khi mục tiêu còn sơ hở lúc nó tới.' },
    { id: 'toan_hau_lenh', name: 'Toản Hậu Lệnh', shape: 'companion', range: 250, cost: 20, cooldown: 5100, windup: 560, damage: 64, splash: 53,
      description: 'Dẫn linh điêu vòng ra sau địch. Đòn từ sườn sau tăng lực nếu địch chưa quay lại.' },
    { id: 'thinh_lenh', name: 'Thính Lệnh', description: 'Ra lệnh ngay sau khi linh điêu trở về để giảm nhịp chuẩn bị. Có hồi riêng.' },
    { id: 'phan_lo_lenh', name: 'Phân Lộ Lệnh', realm: 3, shape: 'companion', range: 240, cost: 25, cooldown: 6050, windup: 515, damage: 65, splash: 27,
      description: 'Linh điêu cào mục tiêu chính rồi quệt tối đa một địch mỗi nhánh quanh điểm chốt.' },
    { id: 'dong_tuc', name: 'Đồng Tức', realm: 3, kind: 'passive',
      description: 'Đổi vị trí ít nhất 40 đơn vị khi linh điêu đang lao, rồi gặp lại nó ở tầm gần để tăng tốc ngắn. Có hồi riêng.' },
    { id: 'tam_tung_lenh', name: 'Tầm Tung Lệnh', realm: 4, shape: 'companion', aim: 'ground', range: 248, cost: 19, cooldown: 5650, windup: 530, damage: 72, splash: 31,
      description: 'Cho linh điêu dò theo đường đã chỉ. Dấu thân thật chuyển hổ phách khi bị vồ, dấu ảnh giả gãy và linh điêu dừng một nhịp rồi về.' },
    { id: 'bien_tung', name: 'Biện Tung', realm: 4, kind: 'passive',
      description: 'Khi linh điêu xác nhận ảnh giả và quay về, hiện dấu chân gãy và hoàn một phần linh lực. Có hồi riêng.' },
  ],
};

const MANUALS = [
  {
    id: 'thu_phong_kiem_pho', path: 'kiem_tu', slot: 'pulse', name: 'Thu Phong Kiếm Phổ',
    source: 'Hoàn thành bài Kính Khôi tại Phản Tinh Đài.',
    description: 'Vạn Kiếm Quy Tông gom kiếm về một đích đã khóa khi boss hở. Mất phần bao phủ bên sườn.',
  },
  {
    id: 'phan_loi_chu_giai', path: 'phap_tu', slot: 'pulse', name: 'Phân Lôi Chú Giải',
    source: 'Hoàn thành diễn tập Hộ Đăng và cứu hai đèn canh.',
    description: 'Toái Tinh Lôi đánh hai tâm nhỏ. Mỗi đích chỉ chịu một lần và lượng sát thương mỗi đích bị giới hạn.',
  },
  {
    id: 'phan_chan_quyen_kinh', path: 'the_tu', slot: 'heal', name: 'Phản Chấn Quyền Kinh',
    source: 'Thắng hai nhịp đỡ và phản đòn trước hình nhân tại Trạm Tinh Môn.',
    description: 'Bất Động Kim Thân cho khiên ngắn hơn. Đỡ đúng lúc mở một nhịp phản kích.',
  },
  {
    id: 'thanh_tam_phu_luc', path: 'phu_tu', slot: 'heal', realm: 3, name: 'Thanh Tâm Phù Lục',
    source: 'Khảo cứu phù lục ở Hải Trạm và Ngoại Hải Thạch Than, phục bản tại bàn thư.',
    sourcePoint: { mapId: 'hai-tram', id: 'ban-phu-luc-hai-tram' },
    description: 'Thanh Tâm Phù gỡ chậm cho đạo hữu trong tầm. Khi tự dùng, hồi ít hơn bản gốc.',
  },
  {
    id: 'di_ky_tran_do', path: 'tran_tu', slot: 'pulse', realm: 3, name: 'Di Kỳ Trận Đồ',
    source: 'Vượt hai điểm giữ lối ở San Giáp Trận Diễn tại Vực Cửu Triều.',
    sourcePoint: { mapId: 'vuc-cuu-trieu', id: 'bia-san-giap' },
    description: 'Bấm lại Tam Tài Trấn Mạch để dời một kỳ theo điểm đất. Trận đổi sau một nhịp báo và làm chậm ngắn hơn.',
  },
  {
    id: 'tam_tuc_thu_quyen', path: 'ngu_thu', slot: 'strike', realm: 3, name: 'Tầm Tức Thú Quyển',
    source: 'Lần dấu và cho Linh Điêu Thất Lạc ăn ở Thôn Phàm Đăng.',
    sourcePoint: { mapId: 'thon-pham-dang', id: 'bia-tim-linh-dieu' },
    description: 'Điêu Ảnh Lệnh bám mồi lâu hơn. Bấm lại để gọi về một lần; địch chắn đường chỉ nhận đòn nhẹ.',
  },
  {
    id: 'doc_linh_an', path: 'ngu_thu', slot: 'strike', realm: 2, name: 'Độc Linh Ấn',
    source: 'Hoàn thành Dược Ấn Thử Độc tại Thôn Phàm Đăng.',
    sourcePoint: { mapId: 'thon-pham-dang', id: 'ban-che-doc' },
    description: 'Điêu Ảnh Lệnh chuyển một phần sát thương sang Trúng Độc. Tối đa hai tầng của bản thân trên cùng một mục tiêu.',
  },
];

const catalogues = Object.fromEntries(Object.entries(PATHS).map(([path, definition]) => {
  const base = BASE_SLOTS.map(slot => ({
    ...definition.skills[slot], id: path + ':' + slot, icon: path + ':' + slot, baseSlot: slot,
    realm: 1, kind: 'active',
  }));
  const extra = [...ADVANCED[path], ...LATE_SKILLS[path]].map((skill, index) => ({
    ...skill, id: path + ':' + skill.id, icon: path + ':' + skill.id, combatId: skill.id,
    kind: skill.kind ?? (index === 2 ? 'passive' : 'active'), realm: skill.realm ?? (index === 0 ? 1 : 2),
    aim: skill.aim ?? 'target', advanced: true,
  }));
  return [path, new Map([...base, ...extra].map(skill => [skill.id, skill]))];
}));
const manualsById = new Map(MANUALS.map(manual => [manual.id, manual]));
const manualRealm = manual => manual.realm ?? 2;
const catalogueFor = state => state.realm >= 1 && Object.hasOwn(catalogues, state.path)
  ? catalogues[state.path] : undefined;
const newConfig = () => ({ slots: {}, passive: null, owned: [], learned: [], manual: null });
const storedConfig = state => state.martial ?? newConfig();
const has = (ids, id) => Array.isArray(ids) && ids.includes(id);
const validSkill = (skills, id, realm, kind) => {
  const skill = skills?.get(id);
  return skill && skill.realm <= realm && skill.kind === kind ? skill : undefined;
};

function loadout(state) {
  const skills = catalogueFor(state);
  if (!skills) return {};
  const saved = state.martial?.slots;
  const slots = {};
  const used = new Set();
  for (const slot of ACTIVE_SLOTS) {
    const id = validSkill(skills, saved?.[slot], state.realm, 'active')?.id;
    slots[slot] = id && !used.has(id) ? id : null;
    if (slots[slot]) used.add(id);
  }
  for (const slot of BASE_SLOTS) {
    if (slots[slot]) continue;
    const fallback = BASE_SLOTS.map(key => state.path + ':' + key).find(id => !used.has(id));
    if (fallback) {
      slots[slot] = fallback;
      used.add(fallback);
    }
  }
  if (state.realm >= 2 && saved?.aux === undefined) {
    const id = state.path + ':' + ADVANCED[state.path][1].id;
    if (!used.has(id)) slots.aux = id;
  }
  return slots;
}

function compatible(manual, slots) {
  return Object.values(slots).includes(manual.path + ':' + manual.slot);
}

function canEdit(player, now) {
  const map = MAPS[player.progress.mapId];
  const zone = map?.sanctuary;
  return Boolean(zone && catalogueFor(player.progress) && !player.trial && !player.pathPreview &&
    !(player.deadUntil > now) && !(player.battleUntil > now) &&
    Math.hypot(player.x - zone.x, player.y - zone.y) <= zone.radius);
}

export function getMartialConfig(player) {
  if (player.pathPreview) return { slots: {}, passive: null, manual: null };
  const state = player.progress;
  const slots = loadout(state);
  const store = storedConfig(state);
  const passive = validSkill(catalogueFor(state), store.passive, state.realm, 'passive');
  const manual = manualsById.get(store.manual);
  return {
    slots, passive: passive?.combatId ?? null,
    manual: manual && manual.path === state.path && state.realm >= manualRealm(manual) && has(store.learned, manual.id) &&
      compatible(manual, slots) ? manual.id : null,
  };
}

function assignedSkill(player, slot) {
  if (player.pathPreview) return undefined;
  const state = player.progress;
  return catalogueFor(state)?.get(loadout(state)[slot]);
}

function advancedSpec(skill) {
  return skill?.advanced ? { ...skill, id: skill.combatId, splashRadius: skill.splash } : undefined;
}

export function advancedSkillFor(player, slot) {
  return advancedSpec(assignedSkill(player, slot));
}

export function baseMartialSlot(player, slot) {
  return assignedSkill(player, slot)?.baseSlot ?? slot;
}

export function usesDivine(player, now, slots = loadout(player.progress)) {
  const { practice, available } = divineReadiness(player, now);
  return practice || (available && !slots.slot5);
}

export function martialSkills(player, baseSkills, now) {
  const skills = catalogueFor(player.progress);
  if (player.pathPreview || !skills) return baseSkills;
  const result = { basic: baseSkills.basic };
  const { slots, manual } = getMartialConfig(player);
  const divine = usesDivine(player, now, slots);
  for (const [slot, id] of Object.entries(slots)) {
    if (slot === 'slot5' && divine) {
      result.divine = divineSpec(player.progress);
      continue;
    }
    const skill = skills.get(id);
    if (!skill) continue;
    const base = baseSkills[skill.baseSlot];
    if (manual === 'doc_linh_an' && skill.baseSlot === 'strike') {
      result[slot] = { ...base, description: manualsById.get(manual).description };
      continue;
    }
    result[slot] = skill.advanced ? advancedSpec(skill)
      : (manual === 'thanh_tam_phu_luc' && skill.baseSlot === 'heal') ? { ...base, aim: 'ally', range: THANH_TAM_PHU_RANGE }
        : (manual === 'di_ky_tran_do' && skill.baseSlot === 'pulse') ? { ...base, aim: 'ground' }
          : base;
  }
  return result;
}

export function awardManual(state, id) {
  const manual = manualsById.get(id);
  if (!manual || state.realm < manualRealm(manual) - 1 || manual.path !== state.path) return false;
  const store = state.martial ??= newConfig();
  if (has(store.owned, id)) return false;
  (store.owned ??= []).push(id);
  return true;
}

export function martialView(player, now) {
  const state = player.progress;
  const skills = catalogueFor(state);
  if (!skills) return null;
  const store = storedConfig(state);
  const active = getMartialConfig(player);
  const { slots } = active;
  const passive = validSkill(skills, store.passive, state.realm, 'passive')?.id ?? null;
  const divine = transmissionView(player, now);
  return {
    canEdit: canEdit(player, now), passive, manual: active.manual, divine,
    slots: [
      ...Object.entries(slots).map(([id, skill]) => ({ id, skill })),
      ...(state.realm >= 2 ? [{ id: 'passive', skill: passive }] : []),
    ],
    skills: [...skills.values()].filter(skill => skill.realm <= state.realm + 1).map(skill => ({
      ...skill, learned: skill.realm <= state.realm,
      assignedSlot: passive === skill.id ? 'passive' : Object.keys(slots).find(slot => slots[slot] === skill.id),
    })),
    manuals: MANUALS.filter(manual => manual.path === state.path).map(manual => ({
      ...manual, realm: manualRealm(manual), eligible: state.realm >= manualRealm(manual),
      owned: has(store.owned, manual.id), learned: has(store.learned, manual.id),
      active: active.manual === manual.id, compatible: compatible(manual, slots),
    })),
  };
}

function equipSkill(state, request, ctx) {
  const [slot, id, extra] = request.split('|', 3);
  if (id === undefined || extra !== undefined) return false;
  const store = storedConfig(state);
  const slots = loadout(state);
  const skills = catalogueFor(state);
  if (slot === 'passive') {
    if (state.realm < 2 || (id && !validSkill(skills, id, state.realm, 'passive'))) return false;
    if (store.passive === (id || null)) return false;
    (state.martial ??= newConfig()).passive = id || null;
    return true;
  }
  if (!Object.hasOwn(slots, slot) || (!id ? !EXTRA_SLOTS.includes(slot) : !validSkill(skills, id, state.realm, 'active'))) return false;
  if (slots[slot] === (id || null)) return false;
  const other = Object.keys(slots).find(key => slots[key] === id);
  if (other && slots[slot] === null && BASE_SLOTS.includes(other)) {
    ctx.note('Chọn một chiêu chưa dùng cho ô trống, hoặc đổi giữa hai ô đang có chiêu.');
    return false;
  }
  if (other) slots[other] = slots[slot];
  slots[slot] = id || null;
  const next = state.martial ??= newConfig();
  // Preserve the automatic fourth skill when a Trúc Cơ character reaches Kim Đan.
  if (state.realm < 2 && !slots.aux) delete slots.aux;
  next.slots = slots;
  const manual = manualsById.get(next.manual);
  if (manual && !compatible(manual, slots)) {
    next.manual = null;
    ctx.note('Bí tịch đã gỡ vì chiêu tương thích không còn trên thanh.');
  }
  return true;
}

function editManual(state, action, id, ctx) {
  const store = storedConfig(state);
  if (state.realm < 2) {
    ctx.note('Đạt Kim Đan mới có thể học và gán Bí tịch.');
    return false;
  }
  if (action === 'slotManual' && id === 'none') {
    if (!store.manual) return false;
    store.manual = null;
    return true;
  }
  const manual = manualsById.get(id);
  if (!manual || manual.path !== state.path || !has(store.owned, id)) {
    ctx.note('Hãy thu được bản Bí tịch của phái trước.');
    return false;
  }
  if (state.realm < manualRealm(manual)) {
    ctx.note('Đạt Nguyên Anh mới có thể học và gán Bí tịch này.');
    return false;
  }
  if (action === 'learnManual') {
    if (has(store.learned, id)) return false;
    (store.learned ??= []).push(id);
    ctx.note('Đã học ' + manual.name + '.');
    return true;
  }
  if (!has(store.learned, id) || !compatible(manual, loadout(state))) {
    ctx.note('Học Bí tịch và gán chiêu tương thích lên thanh trước.');
    return false;
  }
  if (store.manual === id) return false;
  store.manual = id;
  return true;
}

export function martialInput(player, action, target, ctx) {
  if (typeof target !== 'string') return;
  if (!canEdit(player, ctx.now)) {
    ctx.note('Đến vòng nghỉ ngoài giao tranh để đổi kỹ năng hoặc Bí tịch.');
    return;
  }
  const changed = action === 'equipMartial' ? equipSkill(player.progress, target, ctx)
    : editManual(player.progress, action, target, ctx);
  if (changed) ctx.commit();
}

