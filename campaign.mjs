import { randomUUID } from 'node:crypto';
import { ITEMS, MAPS, MONSTERS, PATHS, REALMS, RECIPES, SIDE_QUESTS } from './campaign-data.mjs';
import { pveAttributes, pveBonuses } from './pve-attributes.mjs';
import { awardManual, martialInput, martialView } from './martial.mjs';
import {
  advanceDuocThuyen, chooseDuocThuyenRoute, duocPointMarker, duocPointVisible,
  duocThuyenEncounter, duocThuyenInteract, duocThuyenKill, duocThuyenView,
  isDuocThuyenStory, recordDuocThuyenHunt,
} from './duoc-thuyen.mjs';
import {
  awardDivineVariant, chooseDivineVariant, interactTransmission, transmissionEncounterFor, transmissionView,
} from './transmission.mjs';
import {
  LINH_LO_STATIONS, LINH_LO_TUTORIAL, linhLoSources, linhLoSupply, linhLoTutorialAvailable,
} from './linh-lo-content.mjs';
import { linhLoLatestReceipt, linhLoNextOperation, runLinhLoOperation } from './linh-lo-ledger.mjs';
import { npcQuestCues } from './quest-cues.mjs';

export const PLAYER_LIMITS = { energyMax: 100, energyRegen: 11, moveSpeed: 234 };

const EARLY_LEVELS = [0, 90, 190, 320, 470, 640, 820, 1020, 1240];
const RANGE = 80;
const HOLD_RADIUS = 72;
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const TUTORIAL_MAP = 'coc-lam-vu';
const LAM_VU_TOWN = 'lam-vu-thon';
const ESCORT_QUEST = 'clv_main_02';
const ESCORT_GATE = 'cong-ve-lam-vu';
const STONE_GATE = 'bo-da-ho-tong';
const PRESSURE_VALVE = 'van-giam-ap';
const PRACTICE_BIA = 'bia-thu-phai';
const COVE_POINT = id => MAPS[TUTORIAL_MAP].points.find(point => point.id === id);
const ESCORT_ROUTES = [
  { id: 'reed', label: 'Men bờ lau', description: 'Đi theo Cọc trắng trên bờ khô.' },
  { id: 'stone', label: 'Qua bờ đá', description: 'Né cú vồ rồi hạ một Lang Sương trước khi qua Cọc trắng.' },
];
const FIRST_CRAFTS = ['ho-mach-dan', 'phan-luu-doan-kiem'];
const CRAFT_RESERVE = { 'lam-diep-thao': 2, 'thanh-thiet': 2, 'lang-nha': 1 };
const WATER_WAVES = [
  { x: 1117, y: 686, radius: 29, safeX: 1108, safeY: 730 },
  { x: 1121, y: 721, radius: 29, safeX: 1127, safeY: 672 },
];
const STAR_MAP = 'tram-tinh-mon';
const STAR_TOWN = 'thanh-vong-tinh';
const VILLAGE_MAP = 'thon-pham-dang';
const COAST_MAP = 'ngoai-hai-thach-than';
const HARBOR_MAP = 'hai-tram';
const MIST_MAP = 'an-vu-linh-khe';
const LATE_REGIONS = [
  { mapId: MIST_MAP, title: 'Mạch thật dưới sương', points: [['dau-nhip-dong', 'true'], ['an-suong-doi', 'false'], ['moc-dong', 'true'], ['moc-bac', 'ward']] },
  { mapId: 'vo-khich-son', title: 'Hai cửa một nhịp', points: [['khe-noi', 'lock'], ['khe-ngoai', 'lock'], ['dai-hop-the', 'ward']] },
  { mapId: 'hop-luu-son', title: 'Giữ mạch ba bờ', points: [['nhan-tay', 'lock'], ['nhan-bac', 'lock'], ['nhan-dong', 'lock'], ['dai-dai-thua', 'ward']] },
  { mapId: 'thien-mon-dai', title: 'Nền đàn chưa liền', points: [['nen-ranh-thoat', 'true'], ['nen-khe-mu', 'false'], ['tang-kinh-nen', 'true'], ['tru-ho-tran', 'ward']] },
  { mapId: 'loi-te-phong', title: 'Vạch sáng dưới mưa', points: [['tru-ho-loi-tay', 'ward'], ['tru-ho-loi-dong', 'ward'], ['co-gian', 'true'], ['dai-phi-thang', 'ward']] },
];
const LATE_STORY = new Map([
  ['mist-fragment', {}], ['mist-true-current', {}], ['rift-shadow', {}], ['rift-two-faces', {}],
  ['confluence-pressure', {}], ['summit-warden', {}], ['storm-final', {}],
  ['rift-ward-practice', { x: 650, y: 719, counter: 'guard' }],
  ['confluence-pivot-practice', { x: 882, y: 777 }],
  ['summit-falcon-practice', { x: 853, y: 805, counter: 'evade' }],
]);
const PHAM_GIOI_ENDING = 'Mộc Tầm nhận tin ba nhánh đã đưa nước về đúng bờ. Sổ xả mới giữ tên từng xóm và bến đã cứu người. Trên màn sét vừa rẽ, một tấm biển thoáng hiện tên Phi Thăng Điện. Cổ giản khẽ rung ở ba chữ Thần Phần Vực rồi im bặt.';
const LATE_TRIALS = [
  { theme: 'mist', phases: [
    ['Gió Lặng', 'right', [[0, 0, 83], [144, 12, 48, true]]],
    ['Hồi Âm', 'left', [[0, 0, 85], [120, -67, 54], [-125, 20, 45, true]]],
    ['Lọc Ảnh', 'left', [[0, 0, 78], [28, 128, 61], [-126, -10, 44, true]]],
    ['Định Thần', 'right', [[0, 0, 81], [-113, 65, 51], [122, -5, 44, true]]],
  ] },
  { theme: 'rift', phases: [
    ['Mở Nội', 'right', [[0, 0, 82], [-120, -32, 47]]],
    ['Mở Ngoại', 'left', [[0, 0, 86], [132, 14, 52]]],
    ['Ghim Mặt Thứ Nhất', 'down', [[0, 0, 82], [0, -128, 52], [3, 131, 46, true]]],
    ['Hợp Hai Mặt', 'down', [[0, 0, 84], [111, -82, 53], [-130, -60, 48]]],
  ] },
  { theme: 'array', phases: [
    ['Khóa Tây', 'right', [[0, 0, 84], [-129, 0, 53]]],
    ['Cân Bắc', 'down', [[0, 0, 85], [0, -137, 58]]],
    ['Giữ Đông', 'left', [[0, 0, 83], [135, 36, 56], [114, -81, 47]]],
    ['Hợp Ba Mạch', 'down', [[0, 0, 89], [112, -96, 54], [-112, -96, 54]]],
  ] },
  { theme: 'wind', phases: [
    ['Đọc Gió', 'left', [[0, 0, 81], [126, 14, 57]]],
    ['Giữ Trụ', 'left', [[0, 0, 86], [11, 131, 52], [-131, -14, 48, true]]],
    ['Mở Rãnh', 'down', [[0, 0, 87], [-116, -80, 51], [111, -75, 56]]],
    ['Tịnh Mạch', 'up', [[0, 0, 87], [128, 51, 52], [-128, 58, 47]]],
  ] },
  { theme: 'storm', phases: [
    ['Vọng Nhịp', 'left', [[0, 0, 84], [-137, 0, 48, true]]],
    ['Đổi Cửa', 'left', [[0, 0, 88], [141, -16, 53]]],
    ['Hợp Ba Bờ', 'up', [[0, 0, 84], [-111, 98, 56], [120, 100, 57]]],
    ['Hộ Trụ', 'down', [[0, 0, 85], [-114, -99, 50], [118, -101, 54], [7, 133, 51, true]]],
    ['Phi Thăng', 'up', [[0, 0, 89], [-136, 72, 53], [138, 70, 53]]],
  ] },
];

export const isLateStoryEncounter = story => LATE_STORY.has(story);

function lateBeat(now) {
  const span = 2400;
  const phase = Math.floor(now / span) % 2;
  return {
    key: phase ? 'outer' : 'inner',
    label: phase ? 'Khích Môn Ngoại đang mở' : 'Khích Môn Nội đang mở',
    remainingMs: span - now % span,
  };
}
const COAST_POINT = id => MAPS[COAST_MAP].points.find(point => point.id === id);
const COAST_TRACES = ['da-that-ngoai-hai', 'da-anh-ngoai-hai', 'bia-that-ngoai-hai', 'bia-anh-ngoai-hai'];
const COAST_SIGNAL_ORDER = ['da-that-ngoai-hai', 'bia-that-ngoai-hai'];
const COAST_ENCOUNTERS = {
  'coast-anchor-guard': {},
  'coast-true-guard': {},
};
const MIST_VARIANT_QUEST = 'av_variant_phan_anh';
const MIST_VARIANT_PATTERNS = new Set(['Song Diện · Lưỡng Ảnh', 'Song Diện · Hoán Thân', 'Song Diện · Tam Phản Quang']);
const MEASUREMENT_QUEST = 'kd_main_01';
const MEASUREMENTS = ['gieng-lang', 'nha-benh', 'ben-xom'];
const DISCHARGE_POLES = ['coc-do-tay', 'coc-do-dong'];
const DISCHARGE_GATE = 'cua-thu-xa-pham-dang';
const CIVIL_REGISTER = 'so-dan-sinh';
const ACT_THREE_ENCOUNTERS = {
  'pham-dang-discharge': { x: 1172, y: 815 },
  'cuu-trieu-proof': {},
  'hai-tram-evacuation': {},
};
const KET_ANH_RHYTHMS = [
  { name: 'Giếng · Một nhịp trầm', hint: 'Một vòng nước. Bước hẳn ra khỏi tiếng vọng.', offsets: [[0, 0, 86]] },
  { name: 'Hiên · Hai nhịp cạn', hint: 'Hai vệt nước ngang hiên. Bước lên hoặc xuống khỏi cả hai.', offsets: [[-58, 0, 77], [58, 0, 77]] },
  { name: 'Thuyền · Ba nhịp dồn', hint: 'Ba dấu dọc mạn thuyền. Đổi hàng, giữ chân ngoài cả ba vùng.', offsets: [[-112, 16, 64], [0, 0, 76], [112, -16, 64]] },
];
const THAN_THUC_RHYTHMS = [
  {
    name: 'Giữ Neo', hint: 'Rời vòng có tâm đứng. Vòng đứt bên rìa chỉ là ảnh sóng.',
    offsets: [[0, 0, 84], [0, 121, 53, true]],
  },
  {
    name: 'Ảnh Trễ', hint: 'Hai tâm đứng chắn hai bên. Vòng sóng đứt ở giữa là ảnh trễ.',
    offsets: [[-90, 0, 65], [90, 0, 65], [0, 0, 45, true]],
  },
  {
    name: 'Soi Thần Thức', hint: 'Rời hai vòng liền chạy dọc mạch. Bờ có vòng đứt vẫn an toàn.',
    offsets: [[0, -51, 75], [0, 63, 67], [-111, 0, 49, true], [111, 0, 49, true]],
  },
];
const LEDGER_QUEST = 'ttm_main_02';
const EVACUATION_QUEST = 'ttm_main_03';
const ROUTE_CHART = 'ban-phan-dong';
const BRIDGE_BOARD = 'bia-doi-tuyen';
const BRIDGE_ORDER = ['moc-neo-tuyen', 'moc-noi-tuyen', 'moc-chot-tuyen'];
const SURVEY_BIA = ['bia-dinh-nham', 'bia-tan-thach', 'bia-doan-kieu'];
const MIRROR_KIND = 'vong-tinh-kinh-khoi';
const GUARD_KIND = 'hinh-nhan-can-nhip';
const MIRROR_PATTERN = 'Kính Khôi · Lưỡng Tuyến';
const STAR_POINT = id => MAPS[STAR_MAP].points.find(point => point.id === id);
const SPILL_ROUTES = {
  sendBeacon: {
    label: 'Gọi thuyền lên lạch cao',
    description: 'Thắp đèn báo để đoàn thuyền tránh cầu thấp.',
    target: 'den-bao-ben',
    text: 'Thắp Đèn báo bến để đoàn thuyền đổi sang lạch cao.',
    carried: 'Đèn đã chiếu về lạch cao. Qua cọc phía đông đợi tín hiệu trả lời của đoàn thuyền.',
    response: 'Hai chớp ngắn. Thuyền đầu đã thấy đèn và đưa người sang lạch cao.',
  },
  bracePier: {
    label: 'Kéo cầu nổi lên bờ cao',
    description: 'Siết neo để thuyền đang cập có chỗ đưa dân lên bậc khô.',
    target: 'neo-ben-so-tan',
    text: 'Siết Neo bến sơ tán để kéo cầu nổi vào bậc cao.',
    carried: 'Neo đã khóa vào bậc cao. Cầu nổi đứng vững. Hãy đọc đèn hồi báo của người trông bến.',
    response: 'Một chớp dài. Cầu nổi đã neo chắc, người trên thuyền lên được bậc khô.',
  },
};
const actOne = state => state.actOne ??= {};
const actTwo = state => state.actTwo ??= {};
const atCoveQuest = (state, quest) => state.realm === 0 && state.mapId === TUTORIAL_MAP && state.quest === quest;
const escortRoute = state => state.actOne?.escortRoute === undefined ? 'reed' : state.actOne.escortRoute;
const COVE_GUIDES = {
  clv_side_lanterns: 'Treo đèn',
  clv_side_phu_tin: 'Chạm phù văn',
};
const COVE_OBJECTS = new Map();
for (const quest of SIDE_QUESTS) {
  if (!Object.hasOwn(COVE_GUIDES, quest.id)) continue;
  for (const step of quest.steps.slice(1, -1)) {
    for (const id of [step.target, ...(step.sequence?.candidates ?? [])]) COVE_OBJECTS.set(id, quest);
  }
}

export function newProgress(name, mapId = TUTORIAL_MAP) {
  return {
    name, mapId, realm: 0, xp: 0, quest: 0, step: 0, side: {},
    kills: 0, essence: 0, coins: 18, path: null, inventory: {}, equipment: {}, refinements: {},
    visited: [mapId], finished: false,
  };
}

function realmOf(player) {
  return REALMS[player.progress.realm];
}

function thresholds(player) {
  if (player.progress.realm === 0) return EARLY_LEVELS;
  const cap = realmOf(player).cap;
  return EARLY_LEVELS.map(threshold => Math.round(cap * threshold / EARLY_LEVELS[8]));
}

export function levelOf(player) {
  const levels = thresholds(player);
  let level = 1;
  while (level < levels.length && player.progress.xp >= levels[level]) level++;
  return level;
}

function itemBonuses(item, refineLevel) {
  const value = (key, increase) => item[key] ? item[key] + increase * refineLevel : 0;
  return { health: value('health', 6), power: value('power', 3), defense: value('defense', 2) };
}

export function combatStats(player) {
  const state = player.progress;
  const level = levelOf(player);
  const base = player.simulatedStats?.(state.realm, level) ?? {
    maxHp: 128 + (level - 1) * 14 + state.realm * 38,
    power: (level - 1) * 6 + state.realm * 17,
    defense: 0,
  };
  const gear = { maxHp: 0, power: 0, defense: 0 };
  for (const id of Object.values(state.equipment)) {
    if (!Object.hasOwn(ITEMS, id)) continue;
    const stats = itemBonuses(ITEMS[id], state.refinements?.[id] || 0);
    gear.maxHp += stats.health;
    gear.power += stats.power;
    gear.defense += stats.defense;
  }
  return {
    maxHp: base.maxHp + gear.maxHp,
    power: base.power + gear.power,
    defense: base.defense + gear.defense,
    pve: pveAttributes(state),
    base, gear,
  };
}

function addItem(state, id, change) {
  if (!Object.hasOwn(ITEMS, id) || !change) return;
  const count = (state.inventory[id] || 0) + change;
  if (count > 0) state.inventory[id] = count;
  else {
    delete state.inventory[id];
    const slot = ITEMS[id].slot;
    if (slot && state.equipment[slot] === id) delete state.equipment[slot];
    if (state.refinements) delete state.refinements[id];
  }
}

export function validateXp({ realm, xp }) {
  const cap = Number.isInteger(realm) && REALMS[realm]?.cap;
  if (!cap || !Number.isSafeInteger(xp) || xp < 0 || xp > cap) {
    throw new RangeError('Cảnh giới hoặc tu vi không hợp lệ. Giữ hồ sơ gốc để phục hồi.');
  }
  return cap;
}

export function addXp(player, requested) {
  if (!Number.isSafeInteger(requested) || requested < 0) throw new RangeError('Tu vi thưởng không hợp lệ.');
  const state = player.progress;
  const credited = Math.min(requested, validateXp(state) - state.xp);
  state.xp += credited;
  return { requested, credited, overflow: requested - credited };
}

function grantXp(player, amount, source, sourceId, ctx) {
  const grant = addXp(player, amount);
  ctx.record?.('xp_granted', { source, sourceId, ...grant });
  if (!grant.credited) return '';
  const full = player.progress.xp === realmOf(player).cap;
  return ' · +' + grant.credited + ' tu vi' + (full ? ' · Đã viên mãn' : '');
}

function reward(player, quest, ctx) {
  const { xp = 0, coins = 0, items = {} } = quest.reward || {};
  const gain = grantXp(player, xp, 'quest', quest.id, ctx);
  player.progress.coins += coins;
  for (const [id, count] of Object.entries(items)) {
    addItem(player.progress, id, count);
    ctx.record?.('item_created', { source: quest.id, templateId: id, count });
  }
  if (quest.manualId && awardManual(player.progress, quest.manualId)) ctx.note('Đã nhận ' + quest.manualName + '.');
  else if (quest.variantId && awardDivineVariant(player.progress, quest.variantId)) ctx.note('Đã nhận ' + quest.variantName + '.');
  else return ctx.note('Hoàn thành ' + quest.title + gain);
  if (gain) ctx.note('Hoàn thành ' + quest.title + gain);
}

function questEntries(player) {
  const state = player.progress;
  const main = realmOf(player).quests[state.quest];
  const sides = SIDE_QUESTS.filter(quest => quest.startMapId === state.mapId || state.side[quest.id] !== undefined)
    .filter(quest => state.realm >= (quest.requiredRealm ?? 0))
    .filter(quest => state.realm > 0 || state.quest >= (quest.unlockQuest || 0))
    .filter(quest => !quest.requiredPath || quest.requiredPath === combatPath(player))
    .filter(quest => !state.side[quest.id]?.done);
  let entries = sides.map(quest => ({ quest, cursor: state.side[quest.id] || { step: 0, count: 0 }, side: true }));
  if (main) entries = [{ quest: main, cursor: { step: state.step, count: state.count || 0 }, side: false }, ...entries];
  return entries;
}

function spillStep(state, step, index) {
  const route = SPILL_ROUTES[state.actTwo?.route];
  if (index === 2 && route) return { ...step, target: route.target, text: route.text, dialogue: route.carried };
  if (index === 3 && route) return { ...step, dialogue: route.response };
  if (index === 4 && route) return {
    ...step,
    dialogue: route.response + ' Bến còn người chờ lượt. Mang sổ tới Thôn Phàm Đăng để thử cách ghi nhận họ. Qua Đài Quan Lôi rồi hãy sang thôn.',
  };
  return step;
}

function activeQuestStep(state, quest, cursor) {
  const step = quest.steps[cursor.step];
  return quest.id === EVACUATION_QUEST && step ? spillStep(state, step, cursor.step) : step;
}

function nextCursor(step, cursor, type, target, pattern, ctx) {
  if ((step.holdMs ? 'hold' : step.type) !== type) return null;
  if (step.pattern && step.pattern !== pattern) return null;
  if (step.sequence) {
    if (!step.sequence.candidates.includes(target)) return null;
    if (step.sequence.order[cursor.count] !== target) {
      ctx.note(step.wrong);
      return { step: cursor.step, count: 0 };
    }
    const count = cursor.count + 1;
    ctx.note('Đã nhận dấu ' + count + '/' + step.sequence.order.length + '.');
    if (count < step.sequence.order.length) return { step: cursor.step, count };
    return { step: cursor.step + 1, count: 0 };
  }
  if (step.target !== target && !step.alternatives?.includes(target)) return null;
  const count = cursor.count + 1;
  return count >= (step.count || 1) ? { step: cursor.step + 1, count: 0 } : { step: cursor.step, count };
}

function recordStep(player, type, target, mapId, ctx, pattern = null, story = null, onlyQuestId = null) {
  const state = player.progress;
  let spoke = false;
  let changed = false;
  for (const { quest, cursor, side } of questEntries(player)) {
    if (onlyQuestId && quest.id !== onlyQuestId) continue;
    const step = activeQuestStep(state, quest, cursor);
    if (!step || step.mapId !== mapId) continue;
    if (step.story && (type === 'kill' || type === 'counter') && step.story !== story) continue;
    if (quest.id === LEDGER_QUEST && type === 'kill' && story !== 'water-ledger') continue;
    if (quest.id === 'ttm_manual_sword' && ['counter', 'kill'].includes(type) && story !== 'mirror-practice') continue;
    if (quest.id === 'ttm_manual_body' && type === 'counter' && story !== 'guard-practice') continue;
    if (quest.id === EVACUATION_QUEST && cursor.step === 1 && !state.actTwo?.route) continue;
    const next = nextCursor(step, cursor, type, target, pattern, ctx);
    if (!next || (cursor.step === next.step && cursor.count === next.count)) continue;
    changed = true;
    if (step.dialogue && !spoke) {
      const speaker = target === CIVIL_REGISTER ? 'Mộc Tầm' : MAPS[mapId].points.find(point => point.id === target)?.name || quest.title;
      player.dialogue = { speaker, text: step.dialogue };
      spoke = true;
    }
    const done = next.step >= quest.steps.length;
    if (quest.id === 'clv_main_01' && target === 'bia-da') player.echoMeasuredAt = ctx.now;
    if (quest.id === ESCORT_QUEST && cursor.step === 0) {
      Object.assign(actOne(state), { escortRoute: null, escortHome: false });
    }
    if (done) reward(player, quest, ctx);
    if (side) {
      state.side[quest.id] = { ...next, done };
    } else {
      state.step = done ? 0 : next.step;
      state.count = next.count;
      if (done) state.quest++;
    }
  }
  return changed;
}

function trialReady(player) {
  const realm = realmOf(player);
  return !player.progress.finished && player.progress.quest >= realm.quests.length && player.progress.xp >= realm.cap;
}

export function breakthroughView(player) {
  const state = player.progress;
  const { trial, cap, quests, mapId } = realmOf(player);
  if (state.finished) return { status: 'finished' };
  if (player.trial) return { status: 'active', name: trial.name, round: player.trial.round, rounds: trial.rounds };
  const pathMissing = state.realm > 0 && !combatPath(player);
  const questsLeft = Math.max(0, quests.length - state.quest);
  const xpMissing = cap - state.xp;
  const atPoint = trial.mapId === state.mapId && Boolean(nearbyPoint(player, trial.pointId));
  const status = pathMissing ? 'path' : questsLeft ? 'quest' : xpMissing ? 'xp' : !atPoint ? 'travel' : 'ready';
  const result = { status, pathMissing, questsLeft, questTitle: quests[state.quest]?.title, xpMissing,
    atPoint, mapId: trial.mapId, pointId: trial.pointId, mapName: MAPS[trial.mapId].name,
    pointName: MAPS[trial.mapId].points.find(p => p.id === trial.pointId)?.name };
  if (status === 'xp') {
    const site = MAPS[mapId].sites.find(s => MONSTERS[s.kind]?.rank === 'normal' && MONSTERS[s.kind].xp > 0);
    if (site) {
      const { name, xp } = MONSTERS[site.kind];
      result.source = { mapId, mapName: MAPS[mapId].name, name, xp, count: Math.ceil(xpMissing / xp),
        point: { x: site.x, y: site.y, name, hunt: true } };
    }
  }
  return result;
}

function openMaps(player) {
  const state = player.progress;
  const ids = new Set(state.visited);
  ids.add(LAM_VU_TOWN);
  if (state.realm >= 1) ids.add(STAR_TOWN);
  ids.add(state.mapId);
  ids.add(realmOf(player).mapId);
  if (state.realm >= 3) {
    ids.add(VILLAGE_MAP);
    ids.add(HARBOR_MAP);
  }
  for (const { quest, cursor } of questEntries(player)) {
    const step = quest.steps[cursor.step];
    if (step) ids.add(step.mapId);
  }
  if (trialReady(player)) ids.add(realmOf(player).trial.mapId);
  for (const id of ids) {
    const map = MAPS[id];
    const linked = map?.townMapId ?? map?.huntMapId;
    if (linked) ids.add(linked);
  }
  return ids;
}

function nearbyPoint(player, id) {
  return MAPS[player.progress.mapId].points.find(point => point.id === id &&
    distance(player, point) <= RANGE && (!id.startsWith('duoc-thuyen-') || duocPointVisible(player, point)));
}

export function combatPath(player) {
  const { realm, path } = player.progress;
  return realm > 0 && Object.hasOwn(PATHS, path) ? path : null;
}

export function pathSkills(player) {
  return PATHS[combatPath(player)]?.skills || {};
}

export function advancePathPreview(player) {
  if (!player.pathPreview) return;
  const point = MAPS[player.progress.mapId].points.find(point => point.id === PRACTICE_BIA);
  if (player.deadUntil || player.trial || !point || distance(player, point) > 102) player.pathPreview = null;
}

function previewPath(player, target, ctx) {
  const state = player.progress;
  if (state.realm === 0 || combatPath(player) || !Object.hasOwn(PATHS, target)) return;
  const point = nearbyPoint(player, PRACTICE_BIA);
  if (!point) {
    const town = MAPS[STAR_TOWN];
    const practiceBia = town.points.find(marker => marker.id === PRACTICE_BIA);
    return ctx.note('Đến ' + practiceBia.name + ' ở ' + town.name + ' để thử phái.');
  }
  if (player.battleUntil > ctx.now) return ctx.note('Chờ hết giao tranh rồi thử phái.');
  player.basicHold = null;
  player.pendingBasic = null;
  player.pathPreview = { id: target, name: PATHS[target].name, pointId: point.id, x: point.x, y: point.y, cooldown: {} };
  ctx.note('Bộ chiêu đang thử · ' + PATHS[target].name + '.');
}

export function skillIcon(path, slot) {
  return (path || 'novice') + ':' + slot;
}

const PATH_OPTIONS = Object.entries(PATHS).map(([id, definition]) => ({
  id, name: definition.name, description: definition.description,
  skills: Object.fromEntries(Object.entries(definition.skills).map(([slot, skill]) => [slot, {
    ...skill, icon: skillIcon(id, slot),
  }])),
}));

function escortStep(player) {
  const state = player.progress;
  const quest = realmOf(player).quests[state.quest];
  if (state.mapId === TUTORIAL_MAP && quest?.id === ESCORT_QUEST && state.step > 0 && !state.actOne?.escortHome) {
    return quest.steps[state.step];
  }
  return null;
}

function escortCheckpoint(player) {
  return COVE_POINT(player.progress.step === 1 ? 'tho-nem' : 'coc-trang');
}

function chooseEscortRoute(player, route, ctx) {
  const state = player.progress;
  if (!atCoveQuest(state, 1) || state.step !== 1 || !ESCORT_ROUTES.some(choice => choice.id === route)) return;
  if (!nearbyPoint(player, 'tho-nem') && !nearbyPoint(player, 'coc-trang')) {
    return ctx.note('Chọn đường tại chỗ Thợ Nêm hoặc Cọc trắng.');
  }
  actOne(state).escortRoute = route;
  if (player.dialogue?.choices) player.dialogue = null;
  ctx.note(route === 'reed' ? 'Theo Cọc trắng trên bờ lau.' : 'Ra lối ngắn bờ đá. Coi chừng Lang Sương.');
  ctx.commit();
}

export function storyEncounterFor(player) {
  const state = player.progress;
  if (MAPS[state.mapId].settlement) return null;
  migrateVillageQuest(state);
  migrateCoastQuest(state);
  const duocEncounter = duocThuyenEncounter(player);
  if (duocEncounter) return duocEncounter;
  if (atCoveQuest(state, 1) && state.step === 1 && escortRoute(state) === 'stone' &&
      state.actOne?.stoneStarted && !state.actOne.stoneCleared) {
    return { kind: 'wolf', story: 'escort', x: 504, y: 406 };
  }
  if (atCoveQuest(state, 3) && state.step === 1) return { kind: 'ban-can-moc-anh', story: 'upper-valve' };
  if (atCoveQuest(state, 5) && (state.step === 1 || state.step === 2)) {
    return { kind: 'ham-toa-suong-lang', story: 'pressure' };
  }
  const personal = actThreeEncounter(state);
  if (personal) return personal;
  const coast = coastEncounter(state);
  if (coast) return coast;
  if (state.realm >= 4) {
    const late = questEntries(player).find(({ quest, cursor }) => {
      const step = activeQuestStep(state, quest, cursor);
      return step?.mapId === state.mapId && isLateStoryEncounter(step.story);
    });
    if (late) {
      const step = activeQuestStep(state, late.quest, late.cursor);
      const { x, y } = LATE_STORY.get(step.story);
      return { kind: step.target, story: step.story, x, y };
    }
  }
  const mirrorSide = state.side[MIST_VARIANT_QUEST];
  if (state.mapId === MIST_MAP && state.realm >= 4 && state.path === 'kiem_tu' &&
      !mirrorSide?.done && (mirrorSide?.step === 1 || mirrorSide?.step === 2)) {
    return { kind: 'an-vu-song-dien', story: 'mist-echo-practice', x: 1765, y: 1110 };
  }
  const practice = transmissionEncounterFor(player);
  if (practice) return practice;
  if (state.mapId !== STAR_MAP) return null;
  const mirror = state.side.ttm_manual_sword;
  const guard = state.side.ttm_manual_body;
  if (state.path === 'kiem_tu' && mirror?.step && !mirror.done && distance(player, STAR_POINT('bia-tap-phan-tinh')) < 500) {
    return { kind: MIRROR_KIND, story: 'mirror-practice' };
  }
  if (state.path === 'the_tu' && guard?.step && !guard.done && distance(player, STAR_POINT('bia-ty-thi-can-nhip')) < 325) {
    return { kind: GUARD_KIND, story: 'guard-practice', x: 700, y: 884 };
  }
  if (state.realm === 1 && state.quest === 1 && state.step === 1) {
    return { kind: 'thu-luc-thach-khoi', story: 'water-ledger' };
  }
  return null;
}

function migrateVillageQuest(state) {
  if (state.realm !== 2 || state.quest !== 0 || state.actThree) return;
  state.actThree = true;
  // The old fifth index follows the public guardian fight. Preserve the right to report directly.
  if (state.step === 5) state.step = REALMS[2].quests[0].steps.length - 1;
}

function actThreeEncounter(state) {
  if (state.realm !== 2) return undefined;
  const step = REALMS[2].quests[state.quest]?.steps[state.step];
  const setup = ACT_THREE_ENCOUNTERS[step?.story];
  if (setup && state.mapId === step.mapId) return { kind: step.target, story: step.story, ...setup };
}

function migrateCoastQuest(state) {
  if (state.realm !== 3 || state.actFour) return;
  state.actFour = true;
  // Old steps 1 and 2 had already recorded the anchor or defeated the guard.
  if (state.quest === 1 && [1, 2].includes(state.step)) state.step++;
}

function coastEncounter(state) {
  if (state.realm !== 3 || state.mapId !== COAST_MAP) return null;
  const step = REALMS[3].quests[state.quest]?.steps[state.step];
  return step?.story && COAST_ENCOUNTERS[step.story] ? { kind: step.target, story: step.story } : null;
}

export function protectActTwoEncounter(player, monster) {
  const practice = LATE_STORY.get(monster.story);
  if (practice?.counter && questEntries(player).some(({ quest, cursor }) => {
    const step = activeQuestStep(player.progress, quest, cursor);
    return step?.story === monster.story && step.type === 'counter';
  })) return true;
  return monster.story === 'guard-practice' ||
    (monster.story === 'mirror-practice' && player.progress.side.ttm_manual_sword?.step === 1) ||
    (monster.story === 'mist-echo-practice' && player.progress.side[MIST_VARIANT_QUEST]?.step === 1);
}

export function campaignPracticeResolved(player, monster, pattern, landed, absorbed, ctx) {
  const practice = LATE_STORY.get(monster.story);
  if (practice?.counter) {
    const correct = practice.counter === 'guard' ? landed && absorbed > 0 : !landed && pattern === 'Thiên Điêu · Lật Vân';
    player.actTwoCounter = correct ? { id: monster.id, story: monster.story, pattern } : null;
    if (correct) ctx.note(practice.counter === 'guard'
      ? 'Hộ thuẫn đã đón đúng đòn. Phản công khi Hắc Hạt thu vòi.'
      : 'Đã qua vệt gió lật. Gọi linh điêu đánh lại khi ảnh đang thu cánh.');
    return;
  }
  if (monster.story === 'mist-echo-practice') {
    player.actTwoCounter = !landed && MIST_VARIANT_PATTERNS.has(pattern) ? { id: monster.id, story: monster.story, pattern } : null;
    if (player.actTwoCounter && player.progress.side[MIST_VARIANT_QUEST]?.step === 1) {
      ctx.note('Đã né ảnh giả. Thân thật vừa thu thế, đánh ngay để ghi dấu.');
    }
    return;
  }
  if (monster.story === 'mirror-practice' && pattern === MIRROR_PATTERN && !landed) {
    player.actTwoCounter = { id: monster.id, story: monster.story, pattern };
    ctx.note('Đã né Lưỡng Tuyến. Phản công khi mặt kính đang tắt.');
  } else if (monster.story === 'guard-practice' && landed && absorbed > 0) {
    player.actTwoCounter = { id: monster.id, story: monster.story, pattern };
    ctx.note('Khiên đã đỡ đòn. Phản công khi hình nhân đang hạ tay.');
  } else if (monster.story === 'mirror-practice' || monster.story === 'guard-practice') {
    player.actTwoCounter = null;
  }
}

function escortArrived(escort, point) {
  return distance(escort, point) <= 32;
}

export function advanceEscort(player, seconds, ctx) {
  const step = escortStep(player);
  if (!step) {
    player.escort = null;
    return;
  }
  if (!player.escort) {
    const marker = escortCheckpoint(player);
    player.escort = { x: marker.x, y: marker.y, following: false, waitFor: null };
  }
  const escort = player.escort;
  const gap = distance(player, escort);
  if (!escort.following && gap <= 97) escort.following = true;
  if (!escort.following) return;
  const destination = escort.waitFor && nearbyPoint(player, escort.waitFor);
  if (!destination) escort.waitFor = null;
  const leader = destination || player;
  const span = distance(escort, leader);
  const spacing = destination ? 0 : 46;
  if (span > spacing) {
    const move = Math.min(222 * seconds, span - spacing) / span;
    escort.x += (leader.x - escort.x) * move;
    escort.y += (leader.y - escort.y) * move;
  }
  if (destination && escortArrived(escort, destination)) {
    escort.waitFor = null;
    interact(player, destination, ctx);
  }
}

function startQuestHold(player, point, ctx) {
  const mapId = player.progress.mapId;
  const entry = questEntries(player).find(({ quest, cursor }) => {
    const step = quest.steps[cursor.step];
    return step?.holdMs && step.mapId === mapId && step.target === point.id;
  });
  if (!entry || player.questHold?.questId === entry.quest.id) return;
  if (distance(player, point) > HOLD_RADIUS) {
    ctx.note('Tới sát ' + point.name + ' rồi tương tác để giữ nhịp.');
    return;
  }
  const step = entry.quest.steps[entry.cursor.step];
  if (step.lateBeat && lateBeat(ctx.now).key !== step.lateBeat) {
    ctx.note(step.lateBeat === 'inner' ? 'Khe Nội đang khép. Chờ đèn tím bật rồi thử lại.' : 'Khe Ngoại đang khép. Chờ đèn vàng bật rồi thử lại.');
    return;
  }
  player.questHold = { questId: entry.quest.id, mapId, pointId: point.id, until: ctx.now + step.holdMs };
  ctx.note('Đang giữ nhịp tại ' + point.name + '.');
}

export function advanceQuestMechanics(player, ctx) {
  advanceDuocThuyen(player, ctx);
  if (player.actOneWater) advanceWater(player, ctx);
  const hold = player.questHold;
  if (!hold) return;
  const point = player.progress.mapId === hold.mapId && nearbyPoint(player, hold.pointId);
  if (player.deadUntil || player.trial || !point || distance(player, point) > HOLD_RADIUS) {
    player.questHold = null;
    ctx.note('Nhịp linh lực bị ngắt. Tương tác lại để thử tiếp.');
    return;
  }
  if (ctx.now < hold.until) return;
  player.questHold = null;
  if (recordStep(player, 'hold', hold.pointId, hold.mapId, ctx, null, null, hold.questId)) {
    ctx.note('Đã giữ đúng nhịp tại ' + point.name + '.');
    ctx.commit();
  }
}

export function campaignEncounterCounter(player, mapId, kind, ctx, pattern, story) {
  if (story === 'mirror-practice' || story === 'guard-practice' || story === 'mist-echo-practice' || LATE_STORY.get(story)?.counter) {
    const opening = player.actTwoCounter;
    if (!opening || opening.story !== story || opening.pattern !== pattern || opening.id !== player.storyEncounter?.id) return;
    player.actTwoCounter = null;
  }
  if (recordStep(player, 'counter', kind, mapId, ctx, pattern, story)) ctx.commit();
}

function coveObjectGuide(state, point) {
  const quest = state.mapId === TUTORIAL_MAP && COVE_OBJECTS.get(point.id);
  if (!quest) return null;
  const verb = COVE_GUIDES[quest.id];
  const cursor = state.side[quest.id];
  if (cursor?.done) return { text: 'Bạn đã hoàn thành nhiệm vụ ' + quest.title + '.' };
  const firstStep = quest.steps[0];
  const town = MAPS[firstStep.mapId];
  const giver = town.points.find(marker => marker.id === firstStep.target).name;
  const receiveQuest = giver + ' ở ' + town.name + ' để nhận nhiệm vụ ' + quest.title + '.';
  if (state.realm === 0 && state.quest < quest.unlockQuest) {
    return { text: 'Hoàn thành Trấn cốc để đưa Thợ Nêm về ' + town.name + '. Sau đó gặp ' + receiveQuest };
  }
  if (!cursor?.step) return { text: 'Gặp ' + receiveQuest };
  const step = quest.steps[cursor.step];
  if (step.sequence?.candidates.includes(point.id)) {
    const count = cursor.count || 0;
    if (step.sequence.order[count] !== point.id) return { verb, text: step.wrong, showOnProgress: true };
    const total = step.sequence.order.length;
    const text = count + 1 < total
      ? 'Đã nhận dấu ' + (count + 1) + '/' + total + '. Chạm phù văn tiếp theo.'
      : 'Đã khép đủ ' + total + ' dấu. Trở về báo với ' + giver + '.';
    return { verb, text, showOnProgress: true };
  }
  if (step.target === point.id) {
    return step.sequence
      ? { verb: 'Đọc bia', text: point.description + ' Chạm ba phù văn theo lời trên bia.' }
      : { verb };
  }
  const next = MAPS[state.mapId].points.find(candidate => candidate.id === step.target);
  if (next) return { text: 'Bước tiếp theo của nhiệm vụ ' + quest.title + ' ở ' + next.name + '.' };
  return null;
}

function waterPhase(water, now) {
  if (!water || water.until <= now) return 'idle';
  if (water.startsAt > now) return 'warning';
  return water.surgeUntil > now ? 'active' : 'clear';
}

function advanceWater(player, ctx) {
  const water = player.actOneWater;
  if (!atCoveQuest(player.progress, 4) || water.until <= ctx.now) {
    player.actOneWater = null;
    return;
  }
  if (waterPhase(water, ctx.now) !== 'active' || distance(player, water) > water.radius) return;
  player.x = water.safeX;
  player.y = water.safeY;
  player.destination = null;
  player.direction = { x: 0, y: 0 };
  player.actOneWater = null;
  ctx.note('Gợn đẩy bạn về bờ khô. Quay lại gài nêm để thử nhịp này.');
}

function waterInteraction(player, point, ctx) {
  const state = player.progress;
  const beat = Math.floor(state.step / 2);
  if (beat >= WATER_WAVES.length || !['van-duoi', 'mieng-muong'].includes(point.id)) return false;
  if (distance(player, point) > 38) {
    ctx.note('Tới sát ' + point.name + '.');
    return true;
  }
  if (point.id === 'van-duoi') {
    const advanced = recordStep(player, 'interact', point.id, state.mapId, ctx);
    player.actOneWater = { ...WATER_WAVES[beat], startsAt: ctx.now + 850, surgeUntil: ctx.now + 1400, until: ctx.now + 8000 };
    if (advanced) ctx.commit();
    else ctx.note('Đã gài lại nêm. Qua bờ khô khi thấy gợn nước.');
  } else {
    if (player.actOneWater) advanceWater(player, ctx);
    const phase = waterPhase(player.actOneWater, ctx.now);
    if (phase === 'idle') ctx.note('Quay lại van dưới gài nêm cho nhịp này.');
    else if (phase !== 'clear') ctx.note('Chờ gợn nước đi qua trước khi thông mương.');
    else if (recordStep(player, 'interact', point.id, state.mapId, ctx)) {
      player.actOneWater = null;
      ctx.commit();
    }
  }
  return true;
}

function restoreCraftSupplies(player, ctx) {
  const state = player.progress;
  if (state.actOne?.craftRecovery || FIRST_CRAFTS.some(id =>
    state.coins >= RECIPES[id].coins && Object.entries(RECIPES[id].materials)
      .every(([material, count]) => (state.inventory[material] || 0) >= count))) return;
  const recipe = RECIPES['ho-mach-dan'];
  for (const [id, count] of Object.entries(recipe.materials)) {
    addItem(state, id, Math.max(0, count - (state.inventory[id] || 0)));
  }
  state.coins = Math.max(state.coins, recipe.coins);
  actOne(state).craftRecovery = true;
  ctx.note('Thợ Nêm bù phần còn thiếu để luyện một Hộ Mạch Đan.');
}

function actOneVerb(state, point) {
  if (atCoveQuest(state, 4) && state.step < 4) {
    if (point.id === 'van-duoi') return state.step < 2 ? 'Gài nêm' : 'Đổi chốt';
    if (point.id === 'mieng-muong') return 'Thông mương';
  }
  if (atCoveQuest(state, 5)) {
    if (point.id === PRESSURE_VALVE && (state.step === 1 || state.step === 2)) return 'Mở van giảm áp';
    if (point.id === 'cua-xa' && state.step === 3) return 'Đọc thẻ đồng';
  }
  return undefined;
}

function chooseSpillRoute(player, id, ctx) {
  const state = player.progress;
  if (state.realm !== 1 || state.quest !== 2 || state.step !== 1 || !Object.hasOwn(SPILL_ROUTES, id)) return;
  if (!nearbyPoint(player, ROUTE_CHART)) return ctx.note('Đến Bàn phân dòng để chọn cách hỗ trợ bến.');
  actTwo(state).route = id;
  recordStep(player, 'interact', ROUTE_CHART, STAR_MAP, ctx);
  const { label } = SPILL_ROUTES[id];
  player.dialogue = { speaker: 'Lam Độ', text: label + '. ' + (id === 'sendBeacon'
    ? 'Đèn báo ở trụ phía đông. Một đợt dài sẽ gọi thuyền lên lạch cao.'
    : 'Qua neo phía nam. Kéo cầu nổi vào bậc cao trước khi khóa dây.') };
  ctx.note(SPILL_ROUTES[id].text);
  ctx.commit();
}

function bridgePending(state) {
  return state.realm === 1 && state.quest === 1 && state.step === 0 && (state.actTwo?.bridgeCount ?? 0) < BRIDGE_ORDER.length;
}

function bridgeInteraction(player, point, ctx) {
  const state = player.progress;
  if (!bridgePending(state)) return false;
  if (point.id === 'thuy-luc-cac') {
    ctx.note('Nối ba mốc qua khe đá theo chỉ dẫn ở Bia đối tuyến Thủy Lục.');
    return true;
  }
  const index = BRIDGE_ORDER.indexOf(point.id);
  if (index < 0) return false;
  const count = state.actTwo?.bridgeCount ?? 0;
  const correct = index === count;
  actTwo(state).bridgeCount = correct ? count + 1 : 0;
  player.dialogue = { speaker: point.name, text: correct
    ? (state.actTwo.bridgeCount === 3 ? 'Vạch ngắm đã nối qua chỗ cầu đứt. Cửa kho nhận được tọa độ Linh Khê.'
      : point.description + ' Mốc đã sáng.')
    : 'Mốc vừa tắt. Theo vạch chân cầu, vạch gió rồi đến dấu khóa đầu cầu.' };
  if (correct) ctx.note('Đã nối mốc ' + state.actTwo.bridgeCount + '/' + BRIDGE_ORDER.length + '.');
  ctx.commit();
  return true;
}

function spillChoice(state) {
  return state.realm === 1 && state.quest === 2 && state.step === 1
    ? Object.entries(SPILL_ROUTES).map(([id, { label, description }]) => ({ id, label, description, action: 'chooseSpillRoute' }))
    : undefined;
}

function interact(player, point, ctx) {
  const state = player.progress;
  if (point.kind === 'teleport') return ctx.note('Chọn điểm đến tại Truyền Tống Trận.');
  if (point.travelTo) return travelTo(player, point.travelTo, ctx, point);
  if (point.merchant) {
    player.dialogue = null;
    return;
  }
  if (duocThuyenInteract(player, point, ctx)) return;
  if (interactTransmission(player, point, ctx)) return;
  if (state.mapId === STAR_MAP && bridgeInteraction(player, point, ctx)) return;
  if (atCoveQuest(state, 4) && waterInteraction(player, point, ctx)) return;
  if (atCoveQuest(state, 5) && (state.step === 1 || state.step === 2) && point.id === PRESSURE_VALVE) {
    if (!ctx.openPressureValve?.()) return ctx.note('Né ngang cú lao. Mở van khi vòng đồng vừa mắc.');
    if (state.step === 2) return;
  }
  if (protectsFirstCraft(state) && state.mapId === LAM_VU_TOWN && state.step >= 3 && point.id === 'ban-ren') restoreCraftSupplies(player, ctx);
  if (point.id === 'moc-tam' && state.realm === 0 && state.quest === 1 && state.step === 2 && !state.actOne?.escortHome) {
    return ctx.note('Ra Cốc Lam Vụ đón Thợ Nêm rồi cùng bác qua cổng thôn.');
  }
  if (atCoveQuest(state, 1) && state.step === 1) {
    if (point.id === STONE_GATE && escortRoute(state) === 'stone' && !state.actOne?.stoneCleared) {
      actOne(state).stoneStarted = true;
      ctx.commit();
      return ctx.note('Né ngang cú vồ của Lang Sương rồi mở đường tới Cọc trắng.');
    }
    if (point.id === 'coc-trang') {
      if (!escortRoute(state)) return ctx.note('Chọn lối đi với Thợ Nêm trước.');
      if (escortRoute(state) === 'stone' && !state.actOne?.stoneCleared) {
        return ctx.note('Né cú vồ và hạ Lang Sương ở lối ngắn, hoặc chọn men bờ lau.');
      }
    }
  }
  if (escortStep(player)?.target === point.id) {
    advanceEscort(player, 0, ctx);
    const escort = player.escort;
    if (!escort.following) {
      const location = player.progress.step === 1 ? 'bờ lau' : escortCheckpoint(player).name;
      return ctx.note('Quay lại đón Thợ Nêm đang đợi ở ' + location + '.');
    }
    if (!escortArrived(escort, point)) {
      escort.waitFor = point.id;
      return ctx.note('Đợi Thợ Nêm đi tới chỗ an toàn.');
    }
  }
  startQuestHold(player, point, ctx);
  if (point.kind === 'resource' && point.material) {
    if (player.gathered[point.id] > ctx.now) return ctx.note('Nguồn tài nguyên đang hồi lại.');
    player.gathered[point.id] = ctx.now + 5500;
    addItem(state, point.material, 1);
    ctx.effect('pickup', { x: point.x, y: point.y, rarity: ITEMS[point.material].rarity || 'common' });
    ctx.note('Thu được ' + ITEMS[point.material].name + '.');
  }
  const guide = coveObjectGuide(state, point);
  if (point.description) player.dialogue = { speaker: point.name, text: point.description };
  const advanced = recordStep(player, 'interact', point.id, state.mapId, ctx);
  if (point.id === ROUTE_CHART && state.mapId === STAR_MAP && spillChoice(state)) {
    player.dialogue = {
      speaker: point.name,
      text: 'Cửa chính đổ về Linh Khê. Cửa dự phòng đổ qua bến còn thuyền chở dân. Hãy chọn cách hỗ trợ bến trong lúc Lam Độ giữ sổ.',
      choices: spillChoice(state),
    };
  }
  if (point.id === 'tho-nem' && atCoveQuest(state, 1) && state.step === 1) {
    player.dialogue = { ...player.dialogue, choices: ESCORT_ROUTES };
  }
  if (point.id === 'cua-xa' && state.realm === 0 && state.quest === 6 && advanced) {
    player.dialogue = { ...player.dialogue, speaker: 'Mộc Tầm' };
  }
  if (guide?.text && (!advanced || guide.showOnProgress)) {
    player.dialogue = { speaker: point.name, text: guide.text };
  }
  if (point.id === LINH_LO_STATIONS[state.mapId] && linhLoTutorialAvailable(state)) {
    startLinhLoLesson(state, ctx);
  }
  ctx.commit();
}

function nearStation(player) {
  return MAPS[player.progress.mapId].points.some(point => point.kind === 'station' && distance(player, point) <= RANGE);
}

function nearTradePost(player) {
  return MAPS[player.progress.mapId].points.some(point =>
    (point.merchant || point.kind === 'station') && distance(player, point) <= RANGE);
}

function refineCost(item, level) {
  return 15 + 7 * (item.realm || 0) + 12 * level;
}

function sellPrice(item) {
  if (item.kind === 'consumable') return 3 + (item.realm || 0);
  if (item.kind === 'material') return 1;
  return 0;
}

function buyPrice(state, id) {
  if (!Object.hasOwn(ITEMS, id)) return 0;
  const item = ITEMS[id];
  if (item.kind === 'consumable' && (item.realm || 0) <= state.realm) return item.buyCoins ?? 8 + 3 * (item.realm || 0);
  return 0;
}

function protectsFirstCraft(state) {
  return state.realm === 0 && state.quest === 2;
}

function holdsCraftBudget(state, cost) {
  return protectsFirstCraft(state) && state.coins - cost < 12;
}

function refine(player, id, ctx) {
  const state = player.progress;
  const item = ITEMS[id];
  if (!item || item.kind !== 'gear' || !state.inventory[id] || (item.realm || 0) > state.realm) return;
  const level = state.refinements?.[id] || 0;
  if (level >= 3) return ctx.note('Trang bị đã đạt mức tinh luyện tối đa.');
  if (!nearStation(player)) return ctx.note('Hãy đến gần bàn chế tác.');
  const cost = refineCost(item, level);
  if (state.coins < cost) return ctx.note('Chưa đủ linh thạch.');
  if (holdsCraftBudget(state, cost)) return ctx.note('Giữ lại linh thạch để chế món đầu tiên.');
  state.coins -= cost;
  state.refinements ??= {};
  state.refinements[id] = level + 1;
  ctx.record?.('item_refined', { source: 'station', templateId: id, level: level + 1 });
  ctx.note('Đã tinh luyện ' + item.name + ' +' + (level + 1) + '.');
  recordLinhLoLesson(state, 'upgrade', ctx);
  ctx.commit();
  return true;
}

function trade(player, action, id, ctx) {
  const state = player.progress;
  if (!Object.hasOwn(ITEMS, id)) return;
  if (!nearTradePost(player)) return ctx.note('Hãy đến gần thương nhân hoặc bàn chế tác để trao đổi.');
  const item = ITEMS[id];
  if (action === 'buy') {
    const price = buyPrice(state, id);
    if (!price || state.coins < price) return ctx.note('Chưa thể mua vật phẩm này.');
    if (holdsCraftBudget(state, price)) return ctx.note('Giữ lại linh thạch để chế món đầu tiên.');
    state.coins -= price;
    addItem(state, id, 1);
    ctx.note('Đã mua ' + item.name + '.');
  } else {
    const price = sellPrice(item);
    if (!price || !state.inventory[id]) return;
    if (protectsFirstCraft(state) && state.inventory[id] <= (CRAFT_RESERVE[id] || 0)) {
      return ctx.note('Giữ lại vật liệu để chế món đầu tiên.');
    }
    state.coins += price;
    addItem(state, id, -1);
    ctx.note('Đã bán ' + item.name + '.');
  }
  ctx.commit();
}

function firstCraftChoice(state, id) {
  return protectsFirstCraft(state) && state.mapId === LAM_VU_TOWN && state.step === 4 && FIRST_CRAFTS.includes(id);
}

function craft(player, id, ctx, questOnly = false) {
  const state = player.progress;
  const recipe = RECIPES[id];
  const firstCraft = firstCraftChoice(state, id);
  if (questOnly && !firstCraft) return;
  if (!Object.hasOwn(RECIPES, id) || player.progress.realm < recipe.realm) return ctx.note('Công thức chưa mở.');
  if (!nearStation(player)) return ctx.note('Hãy đến gần bàn chế tác.');
  if (state.coins < recipe.coins) return ctx.note('Chưa đủ linh thạch.');
  if (Object.entries(recipe.materials).some(([material, count]) => (state.inventory[material] || 0) < count)) {
    return ctx.note('Chưa đủ nguyên liệu.');
  }
  if (protectsFirstCraft(state) && !firstCraft &&
      (holdsCraftBudget(state, recipe.coins) || Object.entries(recipe.materials).some(([material, count]) =>
        state.inventory[material] - count < (CRAFT_RESERVE[material] || 0)))) {
    return ctx.note('Thợ Nêm đang giữ phần vật liệu của món đầu tiên.');
  }
  state.coins -= recipe.coins;
  for (const [material, count] of Object.entries(recipe.materials)) addItem(state, material, -count);
  addItem(state, id, 1);
  ctx.record?.('item_created', { source: 'craft', templateId: id, count: 1 });
  ctx.note('Chế thành ' + ITEMS[id].name + '.');
  if (firstCraft) actOne(state).craft = id;
  recordStep(player, 'craft', id, state.mapId, ctx);
  recordLinhLoLesson(state, ITEMS[id].kind === 'consumable' ? 'brew' : 'upgrade', ctx);
  ctx.commit();
  return true;
}

function linhLoLessonProgress(state) {
  const saved = state.linhLo?.lesson;
  const visitedLinhLo = linhLoTutorialAvailable(state);
  const firstCraft = state.actOne?.craft;
  const brew = Boolean(saved?.brew || firstCraft === 'ho-mach-dan');
  const upgrade = Boolean(saved?.upgrade || firstCraft === 'phan-luu-doan-kiem' ||
    (!saved && Object.values(state.refinements ?? {}).some(level => level > 0)));
  return {
    brew, upgrade,
    status: !visitedLinhLo ? 'locked' : brew && upgrade ? 'complete' : saved?.started ? 'active' : 'available',
    supplied: Boolean(saved?.supplied),
    plan: saved?.plan,
  };
}

function startLinhLoLesson(state, ctx) {
  const current = linhLoLessonProgress(state);
  if (current.status !== 'available' && !(current.status === 'complete' && !state.linhLo?.lesson)) return;
  const workshop = state.linhLo ??= {};
  workshop.lesson = { started: true, brew: current.brew, upgrade: current.upgrade };
  if (current.status === 'available') ctx.note(LINH_LO_TUTORIAL.introduction);
}

function recordLinhLoLesson(state, activity, ctx) {
  if (!linhLoTutorialAvailable(state) || !Object.hasOwn(LINH_LO_STATIONS, state.mapId)) return;
  const current = linhLoLessonProgress(state);
  const workshop = state.linhLo ??= {};
  const saved = workshop.lesson ??= { started: true, brew: false, upgrade: false };
  const wasComplete = saved.brew && saved.upgrade;
  saved.started = true;
  saved.brew ||= current.brew;
  saved.upgrade ||= current.upgrade;
  saved[activity] = true;
  if (!wasComplete && saved.brew && saved.upgrade) ctx.note(LINH_LO_TUTORIAL.complete);
}

function applyLinhLoOperation(player, action, target, ctx, operationId) {
  const state = player.progress;
  const result = runLinhLoOperation(state, operationId, action, target, () => {
    if (!Object.hasOwn(LINH_LO_STATIONS, state.mapId)) {
      return { ok: false, message: 'Linh Lô mở tại Lam Vụ Thôn và Thành Vọng Tinh.' };
    }
    if (!nearStation(player)) return { ok: false, message: 'Hãy đến gần bàn chế tác.' };
    if (action === 'loSupply') {
      const lesson = linhLoLessonProgress(state);
      const supplies = linhLoSupply(state, target);
      if (!supplies || lesson.supplied || lesson.status === 'locked' || lesson.status === 'complete') {
        return { ok: false, message: 'Chưa thể nhận phần vật tư Khế Thử Lò.' };
      }
      startLinhLoLesson(state, ctx);
      Object.assign(state.linhLo.lesson, { supplied: true, plan: target });
      state.coins += supplies.coins;
      for (const [id, amount] of Object.entries(supplies.materials)) addItem(state, id, amount);
      return { ok: true, message: 'Thợ Nêm đã bù phần vật tư còn thiếu.', ...supplies };
    }
    let feedback;
    // Persist the spend and its receipt together. The server waits for this commit.
    const actionContext = { ...ctx, commit: () => {}, note: message => { feedback ??= message; ctx.note(message); } };
    const before = state.refinements?.[target] ?? 0;
    const success = action === 'loCraft' ? craft(player, target, actionContext) : refine(player, target, actionContext);
    const message = feedback ?? 'Lựa chọn này chưa sử dụng được tại Linh Lô.';
    if (!success) return { ok: false, message };
    if (action === 'loCraft') return { ok: true, message, cost: RECIPES[target].coins };
    return { ok: true, message, cost: refineCost(ITEMS[target], before), level: before + 1 };
  });
  player.linhLoReceipt = result.receipt;
  if (result.save) ctx.commit();
}

function equipmentPreview(oldItem, oldLevel, newItem, newLevel) {
  const before = { ...itemBonuses(oldItem, oldLevel), ...pveBonuses(oldItem.slot, oldLevel) };
  const after = { ...itemBonuses(newItem, newLevel), ...pveBonuses(newItem.slot, newLevel) };
  return Object.keys({ ...before, ...after }).filter(key => before[key] || after[key])
    .map(key => ({ key, before: before[key] ?? 0, after: after[key] ?? 0 }));
}

function characterPreview(attributes, preview, applied = true) {
  if (!applied) return [];
  return preview.map(({ key, before, after }) => {
    const pve = attributes.pve;
    const current = attributes[key === 'health' ? 'maxHp' : key] ?? pve[key] ??
      pve.elements.find(element => element.name === pve.root)[key];
    return { key, before: current, after: current + after - before };
  });
}

function linhLoQuestView(state, starter, stationId) {
  if (!stationId || starter.status === 'locked' || starter.status === 'complete') return null;
  const arriving = starter.status === 'available';
  return {
    id: LINH_LO_TUTORIAL.id, title: LINH_LO_TUTORIAL.title, side: true, optional: true,
    mapId: state.mapId, type: 'interact', target: stationId,
    status: arriving ? 'available' : 'active',
    stepNumber: arriving ? 1 : 2, stepTotal: 2,
    text: arriving ? 'Đến lò để nhận Khế Thử Lò.' : 'Luyện một mẻ đan và rèn hoặc cường hóa một trang bị tại Linh Lô.',
    summary: LINH_LO_TUTORIAL.introduction,
  };
}

function recipeViews(state) {
  return Object.entries(RECIPES).map(([id, recipe]) => {
    const materials = Object.entries(recipe.materials).map(([key, count]) => ({
      id: key, count, name: ITEMS[key].name, owned: state.inventory[key] || 0,
    }));
    return { id, name: ITEMS[id].name, kind: ITEMS[id].kind, slot: ITEMS[id].slot, realm: recipe.realm, coins: recipe.coins,
      materials, questCraft: firstCraftChoice(state, id),
      available: state.realm >= recipe.realm && state.coins >= recipe.coins && materials.every(material => material.owned >= material.count) };
  });
}

function linhLoView(player, catalog, attributes, starter, canWork) {
  const state = player.progress;
  const stationId = LINH_LO_STATIONS[state.mapId];
  if (!stationId) return undefined;
  const sources = {};
  const recipes = catalog.filter(recipe => recipe.realm <= state.realm + 1).map(recipe => {
    const item = ITEMS[recipe.id];
    const equipped = state.equipment[item.slot];
    const preview = item.kind === 'gear'
      ? equipmentPreview(ITEMS[equipped] ?? {}, state.refinements?.[equipped] || 0, item, state.refinements?.[recipe.id] || 0)
      : [{ key: 'heal', before: 0, after: item.heal }];
    const gated = protectsFirstCraft(state) && !recipe.questCraft &&
      (holdsCraftBudget(state, recipe.coins) || recipe.materials.some(material =>
        material.owned - material.count < (CRAFT_RESERVE[material.id] || 0)));
    if (recipe.realm <= state.realm) {
      for (const { id } of recipe.materials) {
        sources[id] ??= linhLoSources(state.mapId, id, state).map(source => ({
          mapId: source.mapId, name: source.name, label: source.label, x: source.x, y: source.y,
          kind: source.type === 'gather' ? 'point' : source.type === 'hunt' ? 'monster' : 'quest',
          id: source.markerId ?? source.monsterId ?? source.questId,
        }));
      }
    }
    return {
      ...recipe, available: recipe.available && !gated, preview,
      characterPreview: characterPreview(attributes, preview, item.kind === 'gear'),
      blockedReason: gated ? 'Hoàn thành món đầu tiên trong nhiệm vụ Dược mầm.' : undefined,
    };
  });
  const upgrades = Object.entries(state.inventory).flatMap(([id, count]) => {
    const item = ITEMS[id];
    if (!count || item?.kind !== 'gear') return [];
    const level = state.refinements?.[id] || 0;
    const capped = level >= 3;
    const coins = capped ? 0 : refineCost(item, level);
    const preview = equipmentPreview(item, level, item, capped ? level : level + 1);
    const gated = !capped && holdsCraftBudget(state, coins);
    return [{
      id, name: item.name, slot: item.slot, level, nextLevel: capped ? null : level + 1, coins, preview,
      available: !capped && preview.length > 0 && state.realm >= (item.realm || 0) && state.coins >= coins && !gated,
      equipped: state.equipment[item.slot] === id,
      characterPreview: characterPreview(attributes, preview, state.equipment[item.slot] === id),
      blockedReason: gated ? 'Hoàn thành món đầu tiên trong nhiệm vụ Dược mầm.' :
        !preview.length ? 'Món này không có chỉ số để cường hóa.' : undefined,
    }];
  });
  return {
    stationId, canWork, recipes, sources, upgrades,
    starter: { ...starter, questId: LINH_LO_TUTORIAL.id, title: LINH_LO_TUTORIAL.title, plans: LINH_LO_TUTORIAL.choices },
    receipt: player.linhLoReceipt ?? linhLoLatestReceipt(state),
    nextOperation: linhLoNextOperation(state),
  };
}

function choosePath(player, target, ctx) {
  const state = player.progress;
  if (!Object.hasOwn(PATHS, target)) return;
  if (state.realm === 0) return ctx.note('Lên Trúc Cơ để chọn đường tu.');
  if (combatPath(player)) return ctx.note('Đường tu đã xác lập.');
  const path = PATHS[target];
  const equippedWeapon = state.equipment.weapon;
  state.path = target;
  if (player.p0c) delete player.trialResult;
  player.pathPreview = null;
  if (!state.inventory[path.weapon]) {
    addItem(state, path.weapon, 1);
    ctx.record?.('item_created', { source: 'path', templateId: path.weapon, count: 1 });
  }
  if (!equippedWeapon || Object.values(PATHS).some(entry => equippedWeapon === entry.weapon)) {
    if (equippedWeapon !== path.weapon) ctx.record?.('item_equipped', { source: 'path', templateId: path.weapon });
    state.equipment.weapon = path.weapon;
  }
  player.basicHold = null;
  player.pendingBasic = null;
  for (const key of Object.keys(player.cooldown)) player.cooldown[key] = Math.max(player.cooldown[key], ctx.now + 900);
  ctx.note('Khai môn · ' + path.name + '.');
  ctx.commit();
}

const TRIAL_EVASION_STEP = 120;
const TRIAL_EVASION_DIRECTIONS = {
  right: { x: 1, y: 0, label: 'sang phải' },
  left: { x: -1, y: 0, label: 'sang trái' },
  down: { x: 0, y: 1, label: 'xuống' },
  up: { x: 0, y: -1, label: 'lên' },
};

function lateTrialHint(player, preferredDirection, theme) {
  const map = MAPS[player.progress.mapId];
  const hazards = player.trial.hazards;
  const dangers = hazards.filter(hazard => !hazard.illusion);
  const circleLabel = theme === 'storm' ? 'vòng sét' : 'vòng';
  const directions = Object.values(TRIAL_EVASION_DIRECTIONS);
  const preferred = TRIAL_EVASION_DIRECTIONS[preferredDirection];
  for (const { x, y, label } of [preferred, ...directions.filter(direction => direction !== preferred)]) {
    const point = { x: player.x + x * TRIAL_EVASION_STEP, y: player.y + y * TRIAL_EVASION_STEP };
    if (point.x < 135 || point.x > map.width - 135 || point.y < 135 || point.y > map.height - 135) continue;
    if (dangers.some(hazard => distance(point, hazard) <= hazard.radius)) continue;
    if (hazards.some(hazard => hazard.illusion && distance(point, hazard) <= hazard.radius)) {
      return 'Né ' + label + ' qua vòng đứt nét.';
    }
    const countLabel = ['', '', 'cả hai ', 'cả ba '][dangers.length];
    return 'Né ' + label + ', tránh ' + countLabel + circleLabel + '.';
  }
  return 'Ra ngoài các ' + circleLabel + '.';
}

function armTrial(player, ctx) {
  const trial = player.trial;
  const span = 1320 - Math.min(340, player.progress.realm * 42);
  trial.strikeAt = ctx.now + span;
  if (player.progress.realm === 2) {
    const rhythm = KET_ANH_RHYTHMS[trial.round - 1];
    trial.hazards = rhythm.offsets.map(([dx, dy, radius]) => ({ x: player.x + dx, y: player.y + dy, radius }));
    ctx.note(rhythm.name + '. ' + rhythm.hint);
    return;
  }
  if (player.progress.realm === 3) {
    const rhythm = THAN_THUC_RHYTHMS[trial.round - 1];
    trial.hazards = rhythm.offsets.map(([dx, dy, radius, illusion]) => ({
      x: Math.max(135, Math.min(MAPS[COAST_MAP].width - 135, player.x + dx)),
      y: Math.max(135, Math.min(MAPS[COAST_MAP].height - 135, player.y + dy)),
      radius, ...(illusion ? { illusion } : {}),
    }));
    ctx.note(rhythm.name + '. ' + rhythm.hint);
    return;
  }
  const late = LATE_TRIALS[player.progress.realm - 4];
  if (late) {
    const [name, preferredDirection, layout] = late.phases[trial.round - 1];
    const map = MAPS[player.progress.mapId];
    trial.hazards = layout.map(([dx, dy, radius, illusion]) => ({
      x: Math.max(135, Math.min(map.width - 135, player.x + dx)),
      y: Math.max(135, Math.min(map.height - 135, player.y + dy)),
      radius, ...(illusion ? { illusion: true } : {}),
    }));
    trial.hint = lateTrialHint(player, preferredDirection, late.theme);
    ctx.note(trial.hint + ' · ' + name);
    return;
  }
  const radius = 80 + player.progress.realm * 3;
  trial.hazards = [{ x: player.x, y: player.y, radius }];
  if (trial.round > 1) {
    const offset = trial.round % 2 === 0 ? -155 : 155;
    trial.hazards.push({ x: player.x + offset, y: player.y - 35, radius: radius - 11 });
  }
  if (player.progress.realm >= 5) {
    trial.hazards.push({ x: player.x, y: player.y + 150, radius: radius - 18 });
  }
  if (player.progress.realm === 1) {
    trial.hint = trial.round === 1 ? 'Ra khỏi vòng sét dưới chân.' : 'Né ra ngoài cả hai vòng sét.';
    if (trial.round > 1) ctx.note(trial.hint);
  }
}

function startTrial(player, target, ctx) {
  const trial = realmOf(player).trial;
  const { status } = breakthroughView(player);
  if (status !== 'ready' || target !== trial.pointId) {
    const reason = status === 'ready' ? 'target' : status;
    ctx.record?.('trial_denied', { reason });
    if (reason === 'path') return ctx.note('Chọn đường tu trước khi đột phá tiếp.');
    if (reason === 'travel' || reason === 'target') return ctx.note('Hãy tới đài đột phá.');
    return ctx.note('Hoàn thành chính tuyến và tu luyện đến viên mãn.');
  }
  player.trial = { name: trial.name, pointId: trial.pointId, round: 1, rounds: trial.rounds, hits: 0 };
  player.trial.attemptId = ctx.record?.('trial_attempt', { pointId: target });
  if (player.p0c && player.progress.realm === 0) {
    delete player.trialResult;
    player.trial.attemptId ??= randomUUID();
  }
  if (player.progress.realm >= 1) player.dialogue = null;
  player.hp = player.maxHp;
  player.energy = PLAYER_LIMITS.energyMax;
  player.destination = null;
  player.direction = { x: 0, y: 0 };
  armTrial(player, ctx);
  const currentRealm = player.progress.realm;
  const earlyGuidance = [
    'Bước khỏi vùng báo trước khi nước dội tới.',
    'Né hết các vòng sét trong ' + trial.rounds + ' đợt. Trúng 2 đợt sẽ phải thử lại.',
    'Giữ nhịp Giếng, Hiên và Thuyền qua ba lượt nước đổi hướng.',
    'Né vòng liền có tâm sáng. Vòng đứt nét là ảnh, bước qua được.',
  ];
  const hasIllusions = LATE_TRIALS[currentRealm - 4]?.phases.some(([, , layout]) =>
    layout.some(([, , , illusion]) => illusion));
  const guidance = earlyGuidance[currentRealm] ?? (hasIllusions
    ? earlyGuidance[3] : 'Né ra ngoài tất cả các vòng báo.');
  ctx.note('Bắt đầu ' + trial.name + '. ' + guidance);
}

// Keep the first trial's feedback on the live session only, never in progress.
export function endTrial(player, result, record) {
  const { attemptId, hits, round } = player.trial;
  const outcome = { attemptId, result };
  if (player.p0c && player.progress.realm === 0) {
    player.trialResult = Object.assign(outcome, { hits, round });
  }
  record?.('trial_result', outcome);
  player.trial = null;
}

function cancelTrial(player, ctx, message, result = 'left') {
  endTrial(player, result, ctx.record);
  ctx.resetPosition();
  ctx.note(message);
}

export function advanceTrial(player, ctx) {
  const trial = player.trial;
  if (!trial) return;
  if (!trial.strikeAt) {
    if (trial.nextRoundAt <= ctx.now) armTrial(player, ctx);
    return;
  }
  if (trial.strikeAt > ctx.now) return;
  if (trial.hazards.some(hazard => !hazard.illusion && distance(player, hazard) <= hazard.radius)) {
    trial.hits++;
    const amount = Math.ceil(player.maxHp * 0.44);
    player.hp = Math.max(1, player.hp - amount);
    ctx.effect('hurt', { x: player.x, y: player.y, actorId: player.id, amount });
    if (trial.hits >= 2) {
      const message = player.p0c && player.progress.realm === 0
        ? 'Trúng 2 đợt nước. Hãy ra khỏi cả hai vòng.'
        : 'Thất bại · Kiếp lực lấn át. Hãy hồi sức rồi thử lại.';
      cancelTrial(player, ctx, message, 'failed');
      return;
    }
  }
  if (trial.round < trial.rounds) {
    trial.round++;
    trial.strikeAt = 0;
    trial.hazards = [];
    trial.nextRoundAt = ctx.now + 600;
    return;
  }
  ctx.effect('heal', { x: player.x, y: player.y, actorId: player.id });
  endTrial(player, 'won', ctx.record);
  const state = player.progress;
  if (state.realm + 1 === REALMS.length) {
    state.finished = true;
    player.dialogue = { speaker: 'Phi Thăng Điện', text: PHAM_GIOI_ENDING };
    ctx.note('Đã vượt Kiếp Phi Thăng · Hoàn thành Phàm giới.');
  } else {
    if (state.realm === 0) state.path = null;
    state.realm++;
    state.xp = 0;
    state.quest = 0;
    state.step = 0;
    state.count = 0;
    ctx.note('Đột phá thành công · ' + realmOf(player).name + ' tầng 1.');
    const nextMap = realmOf(player).mapId;
    ctx.relocate(MAPS[nextMap].townMapId ?? nextMap);
    if (state.realm === 2) {
      player.dialogue = {
        speaker: 'Mộc Tầm',
        text: 'Lam Độ gửi tin bến đã có đường lên bờ. Anh đem sổ vào thôn với em. Mình thử xem vì sao người đứng ngay cạnh trận mà sổ vẫn bỏ trống.',
      };
    }
  }
  ctx.commit();
}

function travelTo(player, target, ctx, gate) {
  const state = player.progress;
  if (target === state.mapId) return;
  if (!openMaps(player).has(target) || !MAPS[target]) return ctx.note('Hoàn thành mục tiêu trước để mở đường.');
  if (player.battleUntil > ctx.now) return ctx.note('Chờ hết giao tranh để chuyển vùng.');
  const pairedGate = gate?.kind === 'teleport' ? undefined
    : gate ?? MAPS[state.mapId].points.find(point => point.travelTo === target && point.kind !== 'teleport');
  if (target === LAM_VU_TOWN && atCoveQuest(state, 1) && state.step === 2 && !state.actOne?.escortHome) {
    const returnGate = nearbyPoint(player, ESCORT_GATE);
    if (!returnGate) return ctx.note('Hãy dẫn Thợ Nêm tới cổng Lam Vụ Thôn.');
    if (!player.escort) advanceEscort(player, 0, ctx);
    const escort = player.escort;
    if (!escort?.following) return ctx.note('Quay lại Cọc trắng đón Thợ Nêm.');
    if (!escortArrived(escort, returnGate)) {
      escort.waitFor = returnGate.id;
      return ctx.note('Đợi Thợ Nêm tới cổng rồi cùng vào thôn.');
    }
    actOne(state).escortHome = true;
  }
  ctx.relocate(target, pairedGate?.arrival);
  recordStep(player, 'travel', target, target, ctx);
  ctx.commit();
}

function teleportTo(player, target, ctx) {
  const state = player.progress;
  if (target === state.mapId) return;
  if (!Object.hasOwn(MAPS, target) || !state.visited.includes(target)) {
    return ctx.note('Chỉ truyền tống tới bản đồ đã từng ghé.');
  }
  const array = MAPS[state.mapId].points.find(point =>
    point.kind === 'teleport' && distance(player, point) <= (point.interactionRange ?? RANGE));
  if (!array) return ctx.note('Hãy tới gần Truyền Tống Trận.');
  if (atCoveQuest(state, 1) && state.step === 2 && !state.actOne?.escortHome) {
    return ctx.note('Hãy dẫn Thợ Nêm tới cổng Lam Vụ Thôn.');
  }
  return travelTo(player, target, ctx, array);
}

export function campaignInput(player, action, target, ctx, operationId) {
  const state = player.progress;
  if (player.trial) {
    if (action === 'leaveTrial') cancelTrial(player, ctx, 'Đã rời ải. Có thể thử lại ở đài đột phá.');
    return;
  }
  switch (action) {
    case 'equipMartial':
    case 'learnManual':
    case 'slotManual':
      martialInput(player, action, target, ctx);
      return;
    case 'chooseDivine':
      chooseDivineVariant(player, target, ctx);
      return;
    case 'interact': {
      const point = nearbyPoint(player, target);
      if (!point) return ctx.note('Hãy đến gần để tương tác.');
      interact(player, point, ctx);
      return;
    }
    case 'travel':
      return travelTo(player, target, ctx);
    case 'teleport':
      return teleportTo(player, target, ctx);
    case 'chooseEscortRoute':
      chooseEscortRoute(player, target, ctx);
      return;
    case 'chooseSpillRoute':
      chooseSpillRoute(player, target, ctx);
      return;
    case 'chooseDuocThuyenRoute':
      chooseDuocThuyenRoute(player, target, ctx);
      return;
    case 'previewPath':
      previewPath(player, target, ctx);
      return;
    case 'leavePathPreview':
      player.pathPreview = null;
      return;
    case 'choosePath':
      choosePath(player, target, ctx);
      return;
    case 'equip': {
      const item = ITEMS[target];
      if (!item || item.kind !== 'gear' || !item.slot || !state.inventory[target]) return;
      if (state.realm < (item.realm || 0)) return ctx.note('Cảnh giới chưa đủ để dùng món này.');
      if (state.equipment[item.slot] !== target) ctx.record?.('item_equipped', { source: 'bag', templateId: target });
      state.equipment[item.slot] = target;
      ctx.note('Đã trang bị ' + item.name + '.');
      ctx.commit();
      return;
    }
    case 'unequip':
      if (!Object.hasOwn(state.equipment, target)) return;
      delete state.equipment[target];
      ctx.commit();
      return;
    case 'use': {
      const item = ITEMS[target];
      if (!item || item.kind !== 'consumable' || !state.inventory[target]) return;
      if (state.realm < (item.realm || 0)) return;
      if (item.poisonCleanse) {
        if (!ctx.cleansePoison?.()) return ctx.note('Chỉ dùng Giải Độc Đan khi đang Trúng Độc.');
        addItem(state, target, -1);
        ctx.record?.('item_used', { source: 'bag', templateId: target, count: 1 });
        ctx.note('Giải Độc Đan đã gỡ Trúng Độc.');
        ctx.commit();
        return;
      }
      if (player.hp >= player.maxHp) return;
      addItem(state, target, -1);
      const previousHp = player.hp;
      player.hp = Math.min(player.maxHp, player.hp + item.heal);
      ctx.record?.('item_used', { source: 'bag', templateId: target, count: 1, healing: player.hp - previousHp });
      if (target === 'ho-mach-dan') ctx.note(item.name + ' · Hồi ' + (player.hp - previousHp) + ' sinh lực.');
      ctx.effect('heal', { x: player.x, y: player.y, actorId: player.id });
      ctx.commit();
      return;
    }
    case 'craft':
    case 'craftQuest':
      craft(player, target, ctx, action === 'craftQuest');
      return;
    case 'refine':
      refine(player, target, ctx);
      return;
    case 'loCraft':
    case 'loRefine':
    case 'loSupply':
      applyLinhLoOperation(player, action, target, ctx, operationId);
      return;
    case 'buy':
    case 'sell':
      trade(player, action, target, ctx);
      return;
    case 'startTrial':
      startTrial(player, target, ctx);
      return;
  }
}

export function campaignKill(player, mapId, kind, species, ctx, story = null) {
  const state = player.progress;
  if (isDuocThuyenStory(story)) {
    duocThuyenKill(player, mapId, kind, story, ctx);
    return;
  }
  if (['water-ledger', 'mirror-practice', 'guard-practice', 'mist-echo-practice'].includes(story) ||
      ACT_THREE_ENCOUNTERS[story] || COAST_ENCOUNTERS[story] || isLateStoryEncounter(story)) {
    if (!recordStep(player, 'kill', kind, mapId, ctx, null, story)) return;
    if (story === 'water-ledger') {
      player.dialogue = { speaker: 'Sổ xả Thủy Lục', text: 'Tọa độ Linh Khê hiện rõ trên tuyến chính. Nét đỏ dự phòng chạy về một bến còn đánh dấu thuyền. Đem sổ về đối chiếu với Lam Độ.' };
      ctx.note('Đã lấy Sổ xả Thủy Lục. Đưa sổ về Thành Vọng Tinh.');
    }
    if (story === 'pham-dang-discharge') {
      ctx.note('Hai cọc vẫn ghi nhịp qua lượt xả. Đem mẫu về Sổ dân sinh để Mộc Tầm đứng tên.');
    }
    if (story === 'coast-true-guard') {
      player.dialogue = { speaker: 'Mảnh hải đồ', text: 'Mảnh bản đồ chỉ một dòng còn nhịp sau khi sóng tắt. Đem về cho Độ Phù ở bến.' };
      ctx.note('Đã giữ bản đồ mạch thật. Quay lại Độ Phù.');
    }
    if (story === 'storm-final') ctx.note('Lối lên đàn đã yên. Trả cổ giản và vạch dẫn lôi cho Lâm Chấn trước khi lên đàn.');
    ctx.commit();
    return;
  }
  state.kills++;
  state.essence += species.sprite === 'spirit' ? 2 : 1;
  state.coins += { 'world-boss': 65, 'regional-boss': 35, boss: 12, elite: 8 }[species.rank] ?? 2;
  const gain = grantXp(player, species.xp, 'monster', kind, ctx);
  ctx.note('Hạ ' + species.name + gain);
  if (story === 'escort') {
    actOne(state).stoneCleared = true;
    ctx.note('Lối ngắn đã thông. Đưa Thợ Nêm tới Cọc trắng.');
  }
  if (story || !['ban-can-moc-anh', 'ham-toa-suong-lang'].includes(kind)) {
    recordStep(player, 'kill', kind, mapId, ctx, null, story);
  }
  recordDuocThuyenHunt(player, mapId, kind, story, ctx);
  ctx.commit();
}

export function receiveGroundLoot(player, items, ctx) {
  for (const item of items) {
    addItem(player.progress, item.itemId, item.count);
    ctx.record?.('item_picked', { source: 'ground', templateId: item.itemId, count: item.count });
  }
  const label = items.map(item => item.name + (item.count > 1 ? ' ×' + item.count : '')).join(', ');
  ctx.note('Nhặt được ' + label + '.');
  ctx.commit();
}

function questRewardView(quest, state) {
  const { xp = 0, coins = 0, items = {} } = quest.reward ?? {};
  const crafted = quest.id === 'clv_main_03' && state.actOne?.craft;
  const rewardItems = crafted ? { ...items, [crafted]: 1 } : items;
  const storedItems = Object.entries(rewardItems).map(([id, count]) => ({ name: ITEMS[id].name, count }));
  if (quest.manualId) storedItems.push({ name: quest.manualName, count: 1 });
  if (quest.variantId) storedItems.push({ name: quest.variantName, count: 1 });
  return { xp, coins, items: storedItems };
}

function actTwoView(player) {
  const state = player.progress;
  if (state.mapId !== STAR_MAP && state.mapId !== STAR_TOWN) return undefined;
  const old = state.realm > 1;
  const count = old || state.quest > 1 || (state.quest === 1 && state.step > 0)
    ? BRIDGE_ORDER.length : state.actTwo?.bridgeCount ?? 0;
  const surveyed = old || state.quest > 0 ? SURVEY_BIA.length : Math.max(0, state.step - 1);
  const hasLedger = old || state.quest > 1 || (state.quest === 1 && state.step >= 2);
  const routeId = state.actTwo?.route ?? null;
  const route = SPILL_ROUTES[routeId];
  const evacStep = state.quest === 2 && !old ? state.step : old || state.quest > 2 ? 5 : 0;
  const stage = old ? 'complete' : state.quest === 0 ? 'survey' : state.quest === 1
    ? (state.step === 0 && count < BRIDGE_ORDER.length ? 'bridge' : hasLedger ? 'ledger' : 'archive')
    : state.quest === 2 ? 'evacuation' : 'trial';
  const board = STAR_POINT('thuy-luc-cac');
  const practiceQuest = SIDE_QUESTS.find(quest => quest.startMapId === STAR_MAP && quest.manualId && quest.requiredPath === combatPath(player));
  const practiceCursor = practiceQuest ? state.side[practiceQuest.id] : null;
  return {
    stage,
    survey: SURVEY_BIA.map((id, index) => {
      const { x, y } = STAR_POINT(id);
      return { id, x, y, read: surveyed > index, active: stage === 'survey' && state.step === index + 1 };
    }),
    bridge: {
      nodes: BRIDGE_ORDER.map((id, index) => {
        const { x, y } = STAR_POINT(id);
        return { id, x, y, lit: count > index };
      }),
      connected: count === BRIDGE_ORDER.length,
    },
    ledger: { x: board.x, y: board.y, visible: hasLedger, read: old || state.quest > 1 },
    evacuation: {
      route: routeId,
      stage: old || state.quest > 2 || evacStep >= 4 ? 'confirmed' : state.quest < 2 ? 'locked'
        : evacStep >= 3 ? 'carried' : route ? 'chosen' : 'pending',
      nodes: ['den-bao-ben', 'neo-ben-so-tan', 'sao-bao-hoi'].map(id => {
        const { x, y } = STAR_POINT(id);
        return { id, x, y, lit: Boolean(route && ((evacStep >= 3 && route.target === id) || (evacStep >= 4 && id === 'sao-bao-hoi'))) };
      }),
      text: !route ? null : evacStep >= 4 ? route.response : evacStep >= 3 ? route.carried : route.text,
    },
    practice: practiceQuest ? {
      id: practiceQuest.id,
      stage: practiceCursor?.done ? 'complete' : practiceCursor?.step ? 'active' : 'ready',
      completed: Boolean(practiceCursor?.done),
      requirement: practiceQuest.steps[practiceCursor?.step ?? 0]?.rule,
      nodes: practiceQuest.id === 'ttm_manual_mage' ? ['den-tap-thuong', 'den-tap-ha'].map((id, index) => {
        const { x, y } = STAR_POINT(id);
        return { id, x, y, lit: (practiceCursor?.step ?? 0) > index + 1 };
      }) : [],
    } : null,
  };
}

function actThreeView(state) {
  if (state.realm < 2 || state.mapId !== VILLAGE_MAP) return undefined;
  const gonePast = state.realm > 2 || state.quest > 0;
  const step = gonePast ? REALMS[2].quests[0].steps.length : state.step;
  const dataAt = id => {
    const { x, y } = MAPS[VILLAGE_MAP].points.find(point => point.id === id);
    return { id, x, y };
  };
  return {
    stage: gonePast ? 'complete' : step < 4 ? 'measurement' : step < 8 ? 'discharge' : step === 8 ? 'register' : 'confront',
    samples: MEASUREMENTS.map((id, index) => ({ ...dataAt(id), read: step > index + 1, active: step === index + 1 })),
    register: { ...dataAt(CIVIL_REGISTER), entered: step >= 9 },
    discharge: {
      ...dataAt(DISCHARGE_GATE), phase: step < 6 ? 'locked' : step === 6 ? 'ready' : step === 7 ? 'active' : 'done',
      nodes: DISCHARGE_POLES.map((id, index) => ({ ...dataAt(id), lit: step > 4 + index, active: step === 4 + index })),
    },
  };
}

function storyView(player, now) {
  const state = player.progress;
  const echo = COVE_POINT('bia-da');
  const toward = COVE_POINT('coc-trang');
  const board = COVE_POINT('cua-xa');
  const valve = COVE_POINT(PRESSURE_VALVE);
  const restored = state.realm > 0 || state.quest > 4 || (state.quest === 4 && state.step >= 4) ? 2
    : state.quest === 4 && state.step >= 2 ? 1 : 0;
  const read = state.realm > 0 || state.quest >= 6;
  const water = player.actOneWater;
  const encounter = player.storyEncounter;
  const pressure = encounter?.story === 'pressure' ? encounter : null;
  const beat = Math.min(2, 1 + Math.floor(state.step / 2));
  const waterPhaseName = waterPhase(water, now);
  return {
    echo: {
      stage: state.realm > 0 || state.quest > 0 ? 'reported' : state.step >= 2 ? 'measured' : 'idle',
      x: echo.x, y: echo.y, toX: toward.x, toY: toward.y, measuredAt: player.echoMeasuredAt ?? null,
    },
    herbs: { restored, beds: [{ x: 1010, y: 732 }, { x: 1027, y: 753 }] },
    tablet: { visible: read || (state.quest === 5 && state.step === 3), read, x: board.x, y: board.y },
    escort: {
      route: escortStep(player) ? escortRoute(state) : null,
      checkpoint: escortStep(player) ? escortCheckpoint(player).id : null,
      returned: state.realm > 0 || state.quest >= 2,
    },
    water: atCoveQuest(state, 4) && state.step < 4 ? {
      beat, phase: waterPhaseName, ...WATER_WAVES[beat - 1],
      startsAt: water?.startsAt ?? 0, until: water?.until ?? 0,
      remainingMs: Math.max(0, (water?.until ?? 0) - now),
    } : null,
    pressure: {
      open: (pressure?.pressureReadyUntil ?? 0) > now,
      released: Boolean(pressure?.pressureOpened),
      until: pressure?.pressureReadyUntil ?? 0,
      x: valve.x, y: valve.y,
    },
  };
}

function actFourView(state) {
  if (state.realm !== 3 || state.mapId !== COAST_MAP) return undefined;
  const { quest, step } = state;
  const stage = quest === 0 ? 'anchor' : quest > 1 ? 'trial'
    : step < 2 ? 'echoes' : step === 2 ? 'guard' : 'report';
  const anchor = COAST_POINT(quest === 0 ? 'bai-coc' : 'moc-thu-anh');
  const evidence = COAST_POINT('dau-mach-ngoai-hai');
  const count = quest === 0 || (quest === 1 && step === 0) ? 0 :
    (quest === 1 && step === 1 ? state.count ?? 0 : COAST_SIGNAL_ORDER.length);
  return {
    stage,
    anchor: { id: anchor.id, x: anchor.x, y: anchor.y, lit: quest > 1 || (quest === 1 ? step > 0 : step > 1) },
    traces: COAST_TRACES.map(id => {
      const trace = COAST_POINT(id);
      const index = COAST_SIGNAL_ORDER.indexOf(id);
      return {
        id, x: trace.x, y: trace.y, real: index !== -1, lit: index !== -1 && index < count,
        active: stage === 'echoes' && step === 1, hint: trace.description,
      };
    }),
    evidence: { x: evidence.x, y: evidence.y, visible: stage === 'report' },
    signals: { count, total: COAST_SIGNAL_ORDER.length },
  };
}

function endgameView(player, now) {
  const state = player.progress;
  if (state.realm < 4) return undefined;
  const region = LATE_REGIONS.find(entry => entry.mapId === state.mapId);
  if (!region) return undefined;
  const regionRealm = LATE_REGIONS.indexOf(region) + 4;
  const complete = state.realm > regionRealm || state.finished;
  const realm = REALMS[regionRealm];
  const step = state.realm === regionRealm && !complete ? realm.quests[state.quest]?.steps[state.step] : undefined;
  const cycle = regionRealm === 5 ? lateBeat(now) : null;
  const recorded = new Set();
  for (const [index, quest] of realm.quests.entries()) {
    const limit = complete || index < state.quest ? quest.steps.length : index === state.quest ? state.step : 0;
    for (const past of quest.steps.slice(0, limit)) {
      for (const id of past.sequence?.order ?? [past.target]) recorded.add(id);
    }
  }
  if (step?.sequence) {
    for (const id of step.sequence.order.slice(0, state.count)) recorded.add(id);
  }
  const nodes = region.points.map(([id, kind]) => {
    const { x, y, name } = MAPS[state.mapId].points.find(point => point.id === id);
    return {
      id, x, y, name, kind, lit: recorded.has(id) || (id === realm.trial.pointId && complete),
      active: step?.target === id || step?.sequence?.candidates.includes(id) ||
        (id === realm.trial.pointId && trialReady(player)),
      ...(step?.target === id && step.lateBeat ? { open: cycle?.key === step.lateBeat } : {}),
    };
  });
  const phase = state.finished && regionRealm === 8 ? 'finished' : step?.story ? 'boss'
    : (!complete && !step) || player.trial ? 'trial' : 'story';
  return {
    mapId: state.mapId, phase, title: region.title, objective: step?.text ?? (phase === 'trial' ? realm.trial.name : undefined),
    nodes, cycle,
    boss: step?.story ? { kind: step.target, story: step.story, private: true } : null,
    ending: phase === 'finished' ? { title: 'Đã vượt Kiếp Phi Thăng', passage: PHAM_GIOI_ENDING } : null,
  };
}

export function campaignView(player, skills, now) {
  const state = player.progress;
  const realm = realmOf(player);
  const path = combatPath(player);
  const pathAvailable = state.realm > 0 && !path;
  const levels = thresholds(player);
  const level = levelOf(player);
  const activeHold = player.questHold;
  const holdPoint = activeHold?.mapId === state.mapId ? MAPS[state.mapId].points.find(point => point.id === activeHold.pointId) : null;
  const holdZone = holdPoint ? {
    x: holdPoint.x, y: holdPoint.y, radius: HOLD_RADIUS, name: holdPoint.name,
    remainingMs: Math.max(0, activeHold.until - now),
  } : null;
  const checkpoint = escortStep(player) && !player.escort?.following ? escortCheckpoint(player) : null;
  const escortRecovery = checkpoint ? {
    id: checkpoint.id,
    name: checkpoint.name,
    x: Math.round(player.escort?.x ?? checkpoint.x),
    y: Math.round(player.escort?.y ?? checkpoint.y),
  } : undefined;
  const quests = questEntries(player).flatMap(({ quest, cursor, side }) => {
    const step = activeQuestStep(state, quest, cursor);
    if (!step) return [];
    const escortAtGate = quest.id === ESCORT_QUEST && cursor.step === 2 && !state.actOne?.escortHome;
    const targetMap = escortAtGate ? TUTORIAL_MAP : step.mapId;
    const holdRemaining = player.questHold?.questId === quest.id
      ? Math.max(0, Math.ceil((player.questHold.until - now) / 250) * 250) : undefined;
    const giver = cursor.step === 0 && step.type === 'interact'
      ? MAPS[step.mapId].points.find(point => point.kind === 'npc' && point.id === step.target) : undefined;
    const routeChoice = quest.id === ESCORT_QUEST && cursor.step === 1;
    const spillRouteChoice = quest.id === EVACUATION_QUEST ? spillChoice(state) : undefined;
    const needsBridge = quest.id === LEDGER_QUEST && bridgePending(state);
    const stoneRoute = routeChoice && escortRoute(state) === 'stone' && !state.actOne?.stoneCleared;
    const lostWedge = quest.id === 'clv_main_05' && [1, 3].includes(cursor.step) &&
      waterPhase(player.actOneWater, now) === 'idle';
    const lock = player.storyEncounter?.story === 'pressure' ? player.storyEncounter : null;
    const needValve = quest.id === 'clv_main_06' && cursor.step === 2 && !lock?.pressureOpened;
    const huntKind = stoneRoute && state.actOne?.stoneStarted ? 'wolf' : step.target;
    const hunt = step.story === 'pham-dang-discharge' ? ACT_THREE_ENCOUNTERS[step.story]
      : LATE_STORY.get(step.story)?.x !== undefined ? LATE_STORY.get(step.story)
      : step.story === 'mist-echo-practice' ? { x: 1765, y: 1110 }
      : huntKind === GUARD_KIND ? { x: 700, y: 884 }
      : stoneRoute && state.actOne?.stoneStarted ? { x: 504, y: 406 }
      : MAPS[step.mapId].sites.find(site => site.kind === huntKind);
    let { type, target, text } = step;
    if (needsBridge) {
      target = BRIDGE_BOARD;
      text = 'Đọc bia đối tuyến rồi nối ba mốc qua khoảng cầu đứt.';
    } else if (escortAtGate) {
      target = ESCORT_GATE;
      text = 'Đưa Thợ Nêm qua cổng Lam Vụ Thôn.';
    } else if (routeChoice && !escortRoute(state)) {
      target = 'tho-nem';
      text = 'Chọn men bờ lau hoặc qua lối ngắn bờ đá với Thợ Nêm.';
    } else if (stoneRoute) {
      type = state.actOne?.stoneStarted ? 'kill' : 'interact';
      target = state.actOne?.stoneStarted ? 'wolf' : STONE_GATE;
      text = 'Né cú vồ và hạ Lang Sương để mở lối ngắn bờ đá.';
    } else if (routeChoice) {
      text = 'Dẫn Thợ Nêm qua Cọc trắng bờ lau.';
    } else if (lostWedge) {
      target = 'van-duoi';
      text = 'Gài lại nêm ở van dưới để tiếp tục nhịp nước đang dở.';
    } else if (needValve) {
      type = 'interact';
      target = PRESSURE_VALVE;
      text = 'Né cú lao rồi mở lại van khi vòng đồng bị vướng.';
    }
    if (state.realm >= 4 && step.sequence) target = step.sequence.order[cursor.count] ?? step.target;
    if (type === 'counter') type = 'kill';
    return [{
      id: quest.id, title: quest.title, side, text, rule: step.rule, mapId: targetMap, target,
      summary: needsBridge ? STAR_POINT(BRIDGE_BOARD).description
        : quest.id === LEDGER_QUEST && cursor.step === 2 ? 'Sổ có hai tuyến xả. Nét đỏ dự phòng đi về bến còn thuyền.'
        : quest.steps.slice(0, cursor.step).map((past, index) => quest.id === EVACUATION_QUEST ? spillStep(state, past, index) : past)
          .reverse().find(past => past.dialogue)?.dialogue,
      choices: routeChoice ? ESCORT_ROUTES : spillRouteChoice,
      choicesMarkerId: routeChoice ? 'tho-nem' : spillRouteChoice ? ROUTE_CHART : undefined,
      escortRecovery: quest.id === ESCORT_QUEST ? escortRecovery : undefined,
      status: giver ? 'available' : 'active', stepNumber: cursor.step + 1, stepTotal: quest.steps.length,
      reward: questRewardView(quest, state),
      type, encounter: step.story,
      huntSite: hunt && type === 'kill' ? { x: hunt.x, y: hunt.y, name: MONSTERS[huntKind]?.name } : undefined,
      progress: needsBridge ? state.actTwo?.bridgeCount ?? 0 : cursor.count,
      count: needsBridge ? BRIDGE_ORDER.length : step.sequence?.order.length ?? step.count,
      countLabel: needsBridge ? 'Mốc đã nối' : huntKind === GUARD_KIND ? 'Nhịp chặn và phản'
        : quest.id === 'na_main_02' && step.sequence ? 'Nhịp thật đã ghi' : undefined,
      alternatives: step.alternatives, markerIds: needsBridge ? BRIDGE_ORDER : step.sequence?.candidates,
      holdRemaining, holdMs: step.holdMs, lateBeat: step.lateBeat,
    }];
  });
  const completion = (quest, side) => ({
    id: quest.id, title: quest.title, side,
    summary: quest.id === EVACUATION_QUEST
      ? [SPILL_ROUTES[state.actTwo?.route]?.response, 'Sổ xả còn phải đối chiếu ở Thôn Phàm Đăng.'].filter(Boolean).join(' ')
      : quest.summary ?? quest.steps.at(-1)?.dialogue,
    reward: questRewardView(quest, state),
  });
  const completedQuests = REALMS.slice(0, state.realm + 1).flatMap((tier, index) => {
    const complete = index === state.realm ? tier.quests.slice(0, state.quest) : tier.quests;
    return complete.map(quest => completion(quest, false));
  });
  for (const quest of SIDE_QUESTS) {
    if (state.side[quest.id]?.done) completedQuests.push(completion(quest, true));
  }
  const duocThuyen = duocThuyenView(player, now);
  if (duocThuyen.quest) quests.push(duocThuyen.quest);
  if (duocThuyen.huntQuest) quests.push(duocThuyen.huntQuest);
  if (duocThuyen.completed) completedQuests.push(duocThuyen.completed);
  if (duocThuyen.masteryCompleted) completedQuests.push(duocThuyen.masteryCompleted);
  const workshopLesson = linhLoLessonProgress(state);
  const workshopStation = LINH_LO_STATIONS[state.mapId];
  const workshopQuest = linhLoQuestView(state, workshopLesson, workshopStation);
  if (workshopQuest) quests.push(workshopQuest);
  if (workshopLesson.status === 'complete' && (workshopStation || state.linhLo?.lesson?.started)) {
    completedQuests.push({
      id: LINH_LO_TUTORIAL.id, title: LINH_LO_TUTORIAL.title, side: true, optional: true,
      summary: LINH_LO_TUTORIAL.complete,
    });
  }
  const marks = new Set(quests.filter(step => step.mapId === state.mapId && step.type === 'interact')
    .flatMap(step => [step.escortRecovery?.id ?? step.target, ...(step.markerIds ?? [])]));
  const questCues = npcQuestCues(quests, state.mapId);
  const open = openMaps(player);
  const trial = player.trial;
  const service = !trial && nearStation(player);
  const canTrade = !trial && nearTradePost(player);
  const attributes = combatStats(player);
  const recipes = recipeViews(state);
  const ready = trialReady(player);
  if (ready && realm.trial.mapId === state.mapId) marks.add(realm.trial.pointId);
  const visiblePoints = MAPS[state.mapId].points
    .filter(point => !point.id.startsWith('duoc-thuyen-') || duocPointVisible(player, point))
    .filter(point => !(player.escort && point.id === 'tho-nem' && !(atCoveQuest(state, 1) && state.step === 1)))
    .filter(point => point.id !== STONE_GATE || (atCoveQuest(state, 1) && escortRoute(state) === 'stone'))
    .filter(point => !(state.realm === 0 && state.quest <= 1 && point.id === 'tho-nem-vong-nghi'))
    .map(point => ({
      ...point, highlight: marks.has(point.id),
      questCue: point.kind === 'npc' ? questCues.get(point.id) : undefined,
      interactionVerb: actOneVerb(state, point) ?? coveObjectGuide(state, point)?.verb ?? point.interactionVerb,
      interactionRange: point.id === realm.trial.pointId && ready ? RANGE :
        atCoveQuest(state, 4) && state.step < 4 && ['van-duoi', 'mieng-muong'].includes(point.id) ? 38 : point.interactionRange,
      ...duocPointMarker(player, point),
    }));
  if (player.escort) {
    visiblePoints.push({
      id: 'tho-nem-di-cung', name: 'Thợ Nêm', role: 'Đi cùng',
      x: Math.round(player.escort.x), y: Math.round(player.escort.y), kind: 'npc', nonInteractive: true,
      highlight: Boolean(escortRecovery),
    });
  }
  return {
    realm: state.realm, realmName: realm.name, level, xp: state.xp, cap: realm.cap,
    tierFloor: levels[level - 1], tierCeiling: levels[level] ?? realm.cap,
    breakthrough: breakthroughView(player),
    ...(player.p0c && { p0c: true }),
    ...(player.p0c && state.realm === 0 && state.actOne?.craft && { firstCraft: state.actOne.craft }),
    ...(player.trialResult && { trialResult: { ...player.trialResult } }),
    coins: state.coins, path, skills, attributes: { ...attributes, ...PLAYER_LIMITS },
    martial: martialView(player, now),
    transmission: transmissionView(player, now),
    pathAvailable, pathLocked: Boolean(path),
    pathPreview: player.pathPreview ? { id: player.pathPreview.id, name: player.pathPreview.name, pointId: PRACTICE_BIA } : null,
    paths: PATH_OPTIONS.map(option => ({ ...option, selected: option.id === path, available: pathAvailable })),
    canRefine: service,
    canTrade,
    merchant: Object.entries(ITEMS).flatMap(([id, item]) => {
      const price = buyPrice(state, id);
      return price ? [{ id, name: item.name, price, count: state.inventory[id] || 0, canBuy: canTrade && price <= state.coins }] : [];
    }),
    inventory: Object.entries(state.inventory).map(([id, count]) => {
      const item = ITEMS[id];
      const refineLevel = state.refinements?.[id] || 0;
      return { id, ...item, count, equipped: state.equipment[item.slot] === id, refineLevel,
        effective: item.kind === 'gear' ? itemBonuses(item, refineLevel) : undefined,
        pveBonuses: pveBonuses(item.slot, refineLevel),
        refineCost: item.kind === 'gear' && refineLevel < 3 ? refineCost(item, refineLevel) : undefined,
        sellPrice: sellPrice(item) };
    }),
    equipment: Object.fromEntries(Object.entries(state.equipment).map(([slot, id]) => [slot, { id, name: ITEMS[id]?.name || id }])),
    recipes,
    linhLo: linhLoView(player, recipes, attributes, workshopLesson, service),
    quests, completedQuests, holdZone: holdZone ?? duocThuyen.scene?.hold ?? null,
    duocThuyen: duocThuyen.scene,
    story: storyView(player, now),
    actTwo: actTwoView(player),
    actThree: actThreeView(state),
    actFour: actFourView(state),
    endgame: endgameView(player, now),
    trialLocked: !state.finished && !ready ? {
      name: realm.trial.name, xpMissing: realm.cap - state.xp,
      questTitle: realm.quests[state.quest]?.title,
    } : undefined,
    markers: visiblePoints,
    homeTownId: state.realm ? STAR_TOWN : LAM_VU_TOWN, practiceMapId: STAR_TOWN,
    regions: Object.values(MAPS).map(map => ({ id: map.id, name: map.name, open: open.has(map.id), visited: state.visited.includes(map.id),
      ...(map.settlement ? { settlement: true } : {}) })),
    dialogue: player.dialogue,
    trial: trial ? {
      name: trial.name, pointId: trial.pointId, status: 'active', round: trial.round, rounds: trial.rounds,
      ...(player.p0c && state.realm === 0 && { hits: trial.hits, attemptId: trial.attemptId }),
      theme: state.realm === 0 || state.realm === 2 ? 'water' : state.realm === 3 ? 'mist' : LATE_TRIALS[state.realm - 4]?.theme,
      rhythm: state.realm === 2 ? KET_ANH_RHYTHMS[trial.round - 1].name
        : state.realm === 3 ? THAN_THUC_RHYTHMS[trial.round - 1].name : LATE_TRIALS[state.realm - 4]?.phases[trial.round - 1]?.[0],
      hint: state.realm === 3 ? THAN_THUC_RHYTHMS[trial.round - 1].hint : trial.strikeAt ? trial.hint : undefined,
      remainingMs: Math.max(0, (trial.strikeAt || trial.nextRoundAt) - now),
      hazards: trial.hazards.map(hazard => ({ ...hazard, remainingMs: Math.max(0, trial.strikeAt - now) })),
    } : ready ? { ...realm.trial, status: 'ready', round: 0, remainingMs: 0 } : null,
    finished: state.finished,
    epilogue: state.finished ? PHAM_GIOI_ENDING : undefined,
  };
}
