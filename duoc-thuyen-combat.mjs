const BOSS = 'duoc-thuyen-ap-luu-thu';
const GUARD = 'duoc-thuyen-moc-anh';
const SECOND_PHASE_AT = .55;
const GREEN_WATER = '#65d9d0';
const DEEP_WATER = '#689bfa';
const PRESSURE = '#c9a4ff';

const OUTWARD = 'Áp Lưu · Dẫn Thủy';
const SURGE = 'Áp Lưu · Hoàn Triều';
const REVERSE = 'Áp Lưu · Phản Lưu';
const TWIN = 'Áp Lưu · Song Nghịch';

export const DUOC_THUYEN_MONSTERS = {
  [BOSS]: {
    name: 'Áp Lưu Thú', hp: 620, speed: 59, attack: 25, xp: 0, sprite: BOSS, rank: 'boss', loot: null, phaseCount: 2,
    bossHint: 'Lách qua mép nước. Khi dòng đổi chiều, đọc vùng báo mới trước khi tiến vào.',
  },
  [GUARD]: {
    name: 'Cừ Môn Mộc Ảnh', hp: 218, speed: 54, attack: 18, xp: 0, sprite: 'spirit', rank: 'elite', loot: null,
  },
};

export function duocThuyenDamageFloor(monster) {
  if (monster.kind !== BOSS) return 0;
  const threshold = Math.floor(monster.maxHp * SECOND_PHASE_AT);
  if (monster.phaseReached === 2 || monster.hp <= threshold) {
    return Number(monster.lastPattern !== REVERSE && monster.lastPattern !== TWIN);
  }
  return threshold + Number(monster.lastPattern !== OUTWARD && monster.lastPattern !== SURGE);
}

export function createDuocThuyenPatterns({ around, line, offset, warning }) {
  function reverseLane(boss, aim, lateral, width) {
    const bank = offset(offset(boss, aim, 204), aim + Math.PI / 2, lateral);
    return line(bank, aim + Math.PI, 264, width, DEEP_WATER);
  }

  return {
    boss: {
      [BOSS]: {
        range: 184,
        secondAt: SECOND_PHASE_AT,
        phases: [
          { name: 'Dẫn Lưu', turns: [
            ({ boss, aim }) => warning(OUTWARD, 'Nước dồn thẳng từ thân thú. Bước ngang qua mép vệt xanh.', 1250, 1420, 1.15,
              [line(boss, aim, 204, 60, GREEN_WATER)]),
            ({ boss }) => warning(SURGE, 'Tâm vòng còn khô. Áp sát thân thú hoặc lùi qua mép vòng.', 1320, 1520, 1.20,
              [around(boss, 151, GREEN_WATER, 49)]),
          ] },
          { name: 'Nghịch Lưu', turns: [
            ({ boss, target, aim }) => warning(REVERSE, 'Nước dội từ bờ đối diện. Lách ngang khỏi cả vệt dài và vòng dưới chân.', 1400, 1580, 1.26,
              [reverseLane(boss, aim, 0, 72), around(target, 45, PRESSURE)]),
            ({ boss, target, aim }) => warning(TWIN, 'Hai luồng dội kẹp hai bên. Đi dọc khe giữa và rời vòng dưới chân.', 1440, 1640, 1.29,
              [reverseLane(boss, aim, -57, 55), reverseLane(boss, aim, 57, 55), around(target, 51, PRESSURE)]),
          ] },
        ],
      },
    },
    guard: {
      [GUARD]: {
        range: 142,
        turns: [
          ({ boss }) => warning('Cừ Môn · Vành Rễ', 'Đứng sát rễ hoặc lùi khỏi vành. Khi rễ co lại, tiến vào hạ Mộc Ảnh.', 1150, 1210, 1.1,
            [around(boss, 125, GREEN_WATER, 40)]),
          ({ boss, aim }) => warning('Cừ Môn · Đoạn Cừ', 'Rễ quất theo vệt thẳng. Bước ngang sang luồng khô.', 1140, 1190, 1.04,
            [line(boss, aim, 163, 53, GREEN_WATER)]),
        ],
      },
    },
  };
}
