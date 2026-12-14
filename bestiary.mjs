import { MAPS, MONSTERS, REALMS } from './campaign-data.mjs';
import { bossMinimumContribution } from './crowd-hunting.mjs';
import { describeDrops, LOOT_RULES } from './ground-loot.mjs';

export function buildBestiary() {
  const tiers = new Map();
  function addRegion(mapId, realm) {
    if (!tiers.has(mapId)) tiers.set(mapId, realm);
  }
  REALMS.forEach((realm, index) => {
    addRegion(realm.mapId, index);
    for (const quest of realm.quests) {
      for (const step of quest.steps) addRegion(step.mapId, index);
    }
    addRegion(realm.trial.mapId, index);
  });

  const sightings = new Map();
  const regions = Object.values(MAPS).filter(map => !map.settlement).map(map => {
    const realm = tiers.get(map.id) ?? 0;
    const region = { id: map.id, name: map.name, realm, realmName: REALMS[realm].name };
    for (const site of map.sites) {
      let available = sightings.get(site.kind);
      if (!available) {
        available = new Map();
        sightings.set(site.kind, available);
      }
      if (available.has(map.id)) continue;
      const district = map.districts?.find(area => area.bossId === site.kind ||
        (area.style === 'arena' && area.x === site.x && area.y === site.y));
      const entrance = district?.approach || (district && map.points.find(point => point.id === district.id + '-bia'));
      const { x, y } = entrance || site;
      available.set(map.id, { ...region, x, y, locationName: district?.name });
    }
    return region;
  });
  const monsters = [...sightings].map(([id, entries]) => {
    const spec = MONSTERS[id];
    const present = [...entries.values()];
    const realm = spec.recommendedRealm ?? Math.min(...present.map(region => region.realm));
    const contributionPercent = spec.rank === 'world-boss' ? LOOT_RULES.worldBossContributionPercent
      : spec.rank === 'regional-boss' ? LOOT_RULES.regionalBossContributionPercent : undefined;
    return {
      lootMinimumDamage: contributionPercent && bossMinimumContribution(spec.hp, contributionPercent),
      id, name: spec.name, rank: spec.rank, hp: spec.hp, attack: spec.attack,
      realm, realmName: REALMS[realm].name, regions: present,
      hint: spec.bossHint, mechanic: spec.bossMechanic || spec.bossHint,
      phases: spec.phaseCount ?? (spec.rank === 'world-boss' ? 3 : undefined),
      drops: describeDrops(spec),
    };
  });
  return { regions, monsters, rules: LOOT_RULES };
}
