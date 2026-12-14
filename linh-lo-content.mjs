import { MAPS, MONSTERS, RECIPES } from './campaign-data.mjs';
import { describeDrops } from './ground-loot.mjs';

const COC_LAM_VU = 'coc-lam-vu';
const LAM_VU_THON = 'lam-vu-thon';
const THANH_VONG_TINH = 'thanh-vong-tinh';
const FIRST_POTION = 'ho-mach-dan';
const sourceIndex = new Map();

export const LINH_LO_STATIONS = Object.freeze({
  [LAM_VU_THON]: 'ban-ren',
  [THANH_VONG_TINH]: 'lo-ren-vong-tinh',
});

// Khế Thử Lò và lời Thợ Nêm là nội dung Linh Khê theo hồ sơ BA Linh Lô.
export const LINH_LO_TUTORIAL = {
  id: 'clv_linh_lo_khe_thu',
  title: 'Khế Thử Lò',
  introduction: 'Thợ Nêm dặn luyện một Hộ Mạch Đan rồi chọn rèn kiếm để tăng Công hoặc rèn áo để tăng Thủ.',
  ready: 'Nếu đang làm Dược mầm mùa ngược, luyện đan hoặc rèn kiếm theo chính tuyến trước. Sau đó thử món vừa làm ở bãi Lang Sương.',
  complete: 'Thợ Nêm đã ghi lượt thử lò. Đem món vừa chuẩn bị ra bãi thử sức.',
  choices: [
    { id: 'offense', label: 'Rèn vũ khí', itemId: 'phan-luu-doan-kiem', detail: 'Chuẩn bị Hộ Mạch Đan và Phân Lưu Đoản Kiếm để hạ quái nhanh hơn.' },
    { id: 'defense', label: 'Rèn áo', itemId: 'lam-vu-y', detail: 'Chuẩn bị Hộ Mạch Đan và Lam Vụ Y để giữ HP trước đòn của quái.' },
  ],
};

function addSource(materialId, source) {
  if (!sourceIndex.has(materialId)) sourceIndex.set(materialId, []);
  sourceIndex.get(materialId).push(source);
}

function sourceLocation(type, map, point, name, label) {
  return { type, kind: type, mapId: map.id, mapName: map.name, name, label, x: point.x, y: point.y };
}

const dropTables = new Map();
for (const map of Object.values(MAPS)) {
  for (const point of map.points) {
    if (point.kind !== 'resource' || !point.material) continue;
    addSource(point.material, {
      ...sourceLocation('gather', map, point, point.name, 'Thu thập tại ' + point.name),
      markerId: point.id, guaranteed: true,
    });
  }

  const speciesSeen = new Set();
  for (const site of map.sites) {
    if (speciesSeen.has(site.kind)) continue;
    speciesSeen.add(site.kind);
    const monster = MONSTERS[site.kind];
    if (!dropTables.has(site.kind)) dropTables.set(site.kind, describeDrops(monster));
    for (const drop of dropTables.get(site.kind)) {
      addSource(drop.id, {
        ...sourceLocation('hunt', map, site, monster.name, 'Săn ' + monster.name),
        monsterId: site.kind, guaranteed: drop.chance === 1,
      });
    }
  }
}

const patrolMap = MAPS[COC_LAM_VU];
const patrolPoint = patrolMap.points.find(point => point.id === 'duoc-thuyen-tram');
const patrolSource = {
  ...sourceLocation('quest', patrolMap, patrolPoint, 'Tế Dược Tuần Canh', 'Nhận Tuần Canh tại ' + patrolPoint.name),
  markerId: patrolPoint.id, questId: 'clv_duoc_thuyen_patrol', guaranteed: true,
};

const SOURCE_ORDER = { gather: 0, quest: 1, hunt: 2 };
const HUNT_ORDER = { normal: 0, elite: 1 };

export function linhLoSources(mapId, materialId, state = {}) {
  const sources = [...(sourceIndex.get(materialId) ?? [])];
  if (materialId === 'lam-diep-thao' && state.duocThuyen?.stage === 'done') sources.push(patrolSource);
  const fieldMapId = MAPS[mapId]?.huntMapId ?? mapId;
  return sources.sort((a, b) =>
    Number(b.mapId === fieldMapId) - Number(a.mapId === fieldMapId) ||
    SOURCE_ORDER[a.type] - SOURCE_ORDER[b.type] ||
    Number(b.guaranteed) - Number(a.guaranteed) ||
    (HUNT_ORDER[MONSTERS[a.monsterId]?.rank] ?? 2) - (HUNT_ORDER[MONSTERS[b.monsterId]?.rank] ?? 2));
}

export function linhLoTutorialAvailable(state) {
  return state.realm > 0 || (state.realm === 0 && state.quest >= 2);
}

export function linhLoSupply(state, choice) {
  const plan = LINH_LO_TUTORIAL.choices.find(option => option.id === choice);
  if (!plan) return null;
  const required = {};
  let coins = 0;
  for (const id of [FIRST_POTION, plan.itemId]) {
    const recipe = RECIPES[id];
    coins += recipe.coins;
    for (const [material, count] of Object.entries(recipe.materials)) {
      required[material] = (required[material] ?? 0) + count;
    }
  }

  // During Dược mầm, either package covers the assigned potion first.
  // The main quest's existing craft checks still protect its reserved stock.
  const materials = {};
  for (const [material, requiredCount] of Object.entries(required)) {
    const missing = requiredCount - (state.inventory?.[material] ?? 0);
    if (missing > 0) materials[material] = missing;
  }
  return { coins: Math.max(0, coins - (state.coins ?? 0)), materials };
}
