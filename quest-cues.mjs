export function npcQuestCues(quests, mapId) {
  const cues = new Map();
  for (const objective of quests) {
    if (objective.mapId !== mapId || objective.type !== 'interact' ||
        !objective.target || objective.escortRecovery) continue;
    const turnIn = objective.stepNumber > 1 && objective.stepNumber === objective.stepTotal;
    if (turnIn) cues.set(objective.target, 'turnIn');
    else if (objective.stepNumber === 1 && !cues.has(objective.target)) {
      cues.set(objective.target, 'available');
    }
  }
  return cues;
}
