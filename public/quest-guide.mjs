const interactionRange = 70;

export function pinnedQuest(quests, pin) {
  if (pin === null) return undefined;
  return quests.find(quest => quest.id === pin) ?? quests.find(quest => !quest.side && !quest.optional);
}

export function questTarget(quest, scene, self) {
  if (!quest || (quest.mapId && quest.mapId !== scene.map.id)) return undefined;
  const markers = scene.campaign.markers;
  if (quest.escortRecovery) {
    const checkpoint = quest.escortRecovery;
    const escort = markers.find(marker => marker.id === 'tho-nem-di-cung');
    const name = checkpoint.name ?? markers.find(marker => marker.id === checkpoint.id)?.name ?? 'bờ lau';
    return { ...checkpoint, id: escort?.id ?? checkpoint.id, name, nonInteractive: true,
      label: 'Đón Thợ Nêm ở ' + name };
  }
  if (quest.choices?.length && (fixedChoicePoint(quest) || !scene.campaign.story?.escort?.route)) return questChoicePoint(quest, scene, self);
  if (quest.type !== 'kill') return markers.find(marker => marker.id === quest.target);
  const targets = quest.huntTargets ?? [quest.target];
  const enemies = scene.monsters.filter(monster => {
    const matchesEncounter = quest.encounter ? monster.story === quest.encounter : !quest.huntTargets || !monster.story;
    return matchesEncounter && (targets.includes(monster.species ?? monster.kind) || targets.includes(monster.kind));
  });
  if (enemies.some(monster => (monster.mirage || monster.mirageHidden) && !(monster.revealedFor > 0))) {
    const revealed = enemies.find(monster => monster.revealedFor > 0);
    if (revealed) return { ...revealed, hunt: true };
    return quest.huntSite && { ...quest.huntSite, hunt: true, label: 'Chỉ đường tới đấu trường' };
  }
  const enemy = enemies.reduce((nearest, monster) => !nearest || span(self, monster) < span(self, nearest) ? monster : nearest, undefined);
  if (enemy) return { ...enemy, hunt: true };
  if (quest.huntSite) return { ...quest.huntSite, hunt: true, respawning: true };
  return undefined;
}

export function fixedChoicePoint(quest) {
  return quest.choices?.some(choice => choice.action === 'chooseSpillRoute' || choice.action === 'chooseDuocThuyenRoute');
}

export function questChoicePoint(quest, scene, self) {
  if (!quest?.choices?.length || quest.mapId !== scene.map.id) return undefined;
  if (fixedChoicePoint(quest)) return scene.campaign.markers.find(marker => marker.id === quest.choicesMarkerId);
  const points = scene.campaign.markers.filter(marker =>
    marker.id === quest.choicesMarkerId || marker.id === 'coc-trang');
  return points.reduce((nearest, marker) => !nearest || span(self, marker) < span(self, nearest) ? marker : nearest, undefined)
    ?? scene.campaign.markers.find(marker => marker.id === 'tho-nem-di-cung');
}

export function guideMove(self, target, {
  range = target?.interactionRange ?? interactionRange,
  stopDistance = Math.min(50, Math.max(0, range - 6)),
} = {}) {
  if (!self || !Number.isFinite(target?.x) || !Number.isFinite(target?.y)) return undefined;
  const gap = span(self, target);
  if (gap <= range) return undefined;
  const ratio = stopDistance / gap;
  return { destination: { x: target.x + (self.x - target.x) * ratio, y: target.y + (self.y - target.y) * ratio } };
}

function span(from, to) {
  return Math.hypot(from.x - to.x, from.y - to.y);
}
