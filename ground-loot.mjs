import { ITEMS } from './campaign-data.mjs';

const LIFETIME = 90_000;
const PICKUP_RANGE = 80;
export const LOOT_RULES = {
  expirySeconds: LIFETIME / 1000, worldBossContributionPercent: 4, regionalBossContributionPercent: 4,
};
export const characterKey = player => player.saveKey || player.id;
const RARITY_SCORE = { common: 0, uncommon: 1, rare: 2 };

function lootRolls(species) {
  const entries = [...(species.drops ?? [])];
  if (species.loot) entries.unshift({ itemId: species.loot, count: species.rank === 'elite' ? 2 : 1, chance: 1 });
  return entries.flatMap(({ itemId, count = 1, chance, rarity }) => {
    const item = ITEMS[itemId];
    if (!Object.hasOwn(ITEMS, itemId) || !Number.isSafeInteger(count) || count <= 0 ||
      !Number.isFinite(chance) || chance <= 0) return [];
    const trophy = item.kind === 'gear' && ['boss', 'regional-boss', 'world-boss'].includes(species.rank);
    return [{ itemId, name: item.name, kind: item.kind, count, chance: Math.min(1, chance),
      rarity: rarity || item.rarity || (trophy ? 'rare' : item.kind === 'gear' ? 'uncommon' : 'common') }];
  });
}

function strongerRarity(a, b) {
  return (RARITY_SCORE[a] ?? 0) >= (RARITY_SCORE[b] ?? 0) ? a : b;
}

export function describeDrops(species) {
  const items = new Map();
  for (const roll of lootRolls(species)) {
    let entry = items.get(roll.itemId);
    if (!entry) {
      entry = { id: roll.itemId, name: roll.name, kind: roll.kind, rarity: roll.rarity, rolls: [] };
      items.set(roll.itemId, entry);
    }
    entry.rarity = strongerRarity(roll.rarity, entry.rarity);
    entry.rolls.push({ chance: roll.chance, count: roll.count });
  }
  return [...items.values()].map(entry => {
    const fixed = entry.rolls.reduce((sum, roll) => sum + (roll.chance === 1 ? roll.count : 0), 0);
    return {
      ...entry,
      chance: 1 - entry.rolls.reduce((remaining, roll) => remaining * (1 - roll.chance), 1),
      min: fixed || Math.min(...entry.rolls.map(roll => roll.count)),
      max: entry.rolls.reduce((sum, roll) => sum + roll.count, 0),
    };
  });
}

function collectStacks(species, random) {
  const stacks = new Map();
  for (const roll of lootRolls(species)) {
    if (roll.chance < 1 && random() >= roll.chance) continue;
    const prior = stacks.get(roll.itemId);
    stacks.set(roll.itemId, { itemId: roll.itemId, name: roll.name, count: roll.count + (prior?.count || 0),
      rarity: strongerRarity(roll.rarity, prior?.rarity) });
  }
  return [...stacks.values()].sort((a, b) => (RARITY_SCORE[b.rarity] ?? 0) - (RARITY_SCORE[a.rarity] ?? 0));
}

export function createGroundLoot(random = Math.random) {
  const drops = new Map();
  const byOwner = new Map();
  let sequence = 0;

  function remove(drop) {
    drops.delete(drop.id);
    const ids = byOwner.get(drop.owner);
    ids.delete(drop.id);
    if (!ids.size) byOwner.delete(drop.owner);
  }

  function create(player, monster, species, now) {
    const items = collectStacks(species, random);
    if (!items.length) return;
    const id = 'loot-' + ++sequence;
    const owner = characterKey(player);
    drops.set(id, {
      id, owner, mapId: monster.mapId, x: Math.round(monster.x), y: Math.round(monster.y),
      items, expiresAt: now + LIFETIME,
    });
    let ids = byOwner.get(owner);
    if (!ids) byOwner.set(owner, ids = new Set());
    ids.add(id);
  }

  function take(player, id, now) {
    const loot = drops.get(id);
    if (!loot || loot.owner !== characterKey(player) || loot.mapId !== player.progress.mapId ||
      loot.expiresAt <= now || player.trial) return null;
    if (Math.hypot(player.x - loot.x, player.y - loot.y) > PICKUP_RANGE) return { tooFar: true };
    remove(loot);
    return { items: loot.items, x: loot.x, y: loot.y };
  }

  function viewFor(player, now) {
    if (player.trial) return [];
    const owner = characterKey(player);
    const markers = [];
    for (const dropId of byOwner.get(owner) ?? []) {
      const drop = drops.get(dropId);
      if (drop.mapId !== player.progress.mapId || drop.expiresAt <= now) continue;
      const { id, x, y, items } = drop;
      const [leading] = items;
      const names = leading.name + (leading.count > 1 ? ' ×' + leading.count : '');
      markers.push({
        id, x, y, kind: 'loot', name: names + (items.length > 1 ? ' +' + (items.length - 1) : ''),
        rarity: leading.rarity, count: items.reduce((total, item) => total + item.count, 0),
      });
    }
    return markers;
  }

  function expire(now) {
    for (const loot of drops.values()) {
      if (loot.expiresAt <= now) remove(loot);
    }
  }

  return { create, take, viewFor, expire };
}
