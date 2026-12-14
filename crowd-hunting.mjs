const COVE = 'coc-lam-vu';
const PATROL_KINDS = new Set(['wolf', 'spirit']);
const RINGS = [86, 116, 146, 176, 206];
const SAFE_MARGIN = 130;
const SPACE_BETWEEN = 76;
const EXTRA_LIMIT = 4;
const PLAYERS_PER_LEVEL = 12;
const BOSS_BASE_PLAYERS = 8;
const BOSS_PLAYER_LIMIT = 1_000;
const MINIMUM_RESPAWN = 1_500;

export const CROWD_HUNT_RADIUS = 320;
export const CROWD_BOSS_RADIUS = 360;
export const CROWD_REFRESH_MS = 1_000;

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function createCrowdPacks(map, publicSlots) {
  if (map.id !== COVE) return [];
  const occupied = publicSlots.filter(slot => slot.mapId === map.id);
  const homes = occupied.filter(slot => PATROL_KINDS.has(slot.kind));
  return homes.map((home, index) => {
    const extras = [];
    for (const radius of RINGS) {
      for (let step = 0; step < 12 && extras.length < EXTRA_LIMIT; step++) {
        const angle = (step * 5 + index * 2) * Math.PI / 6;
        const x = Math.round(home.x + radius * Math.cos(angle));
        const y = Math.round(home.y + radius * Math.sin(angle));
        const site = { x, y, kind: home.kind, mapId: home.mapId, respawnAt: 0 };
        if (x < SAFE_MARGIN || x > map.width - SAFE_MARGIN ||
            y < SAFE_MARGIN || y > map.height - SAFE_MARGIN ||
            distance(site, map.sanctuary) <= map.sanctuary.radius + 50 ||
            occupied.some(point => distance(site, point) < SPACE_BETWEEN)) continue;
        occupied.push(site);
        extras.push(site);
      }
      if (extras.length === EXTRA_LIMIT) break;
    }
    return { home, extras };
  });
}

export function crowdHuntExtras(fighters) {
  return Math.max(0, Math.min(EXTRA_LIMIT, Math.ceil(fighters / PLAYERS_PER_LEVEL) - 1));
}

export function crowdHuntRespawn(fighters, normalMs = 10_500) {
  const levels = crowdHuntExtras(fighters);
  const floor = Math.min(normalMs, MINIMUM_RESPAWN);
  return normalMs - Math.round((normalMs - floor) * levels / EXTRA_LIMIT);
}

export function crowdBossMaxHealth(baseHp, fighters) {
  const extraFighters = Math.max(0, Math.min(BOSS_PLAYER_LIMIT, Math.floor(fighters)) - BOSS_BASE_PLAYERS);
  return baseHp + Math.round(baseHp * extraFighters / 4);
}

export function bossMinimumContribution(baseHp, percent) {
  return Math.ceil(baseHp * percent / 100);
}
