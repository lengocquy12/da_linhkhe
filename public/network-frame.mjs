export const PACKED_ACTORS = 'packed-v1';

export const PLAYER_FIELDS = [
  'id', 'number', 'name', 'x', 'y', 'facing', 'level', 'hp', 'maxHp', 'energy',
  'xp', 'kills', 'essence', 'path', 'shield', 'slowRemaining', 'reviveIn', 'statuses',
];
export const MONSTER_FIELDS = [
  'id', 'kind', 'name', 'x', 'y', 'story', 'facing', 'hp', 'maxHp', 'moving',
  'mirage', 'mirageHidden', 'revealedFor', 'sprite', 'artFamily', 'rank', 'phase',
  'phaseName', 'phaseCount', 'recommendedRealm', 'armored', 'windup', 'radius',
  'intent', 'bossHint', 'exposedFor', 'attackAge', 'slowRemaining', 'statuses',
  'element',
];

// The first entry records which fields are present, including explicit nulls.
// A packed row can be reused across viewers of the same simulated tick.
export function packActor(actor, fields) {
  let mask = 0;
  const row = [0];
  for (const [index, field] of fields.entries()) {
    if (actor[field] === undefined) continue;
    mask |= 1 << index;
    row.push(actor[field]);
  }
  row[0] = mask;
  return row;
}

function unpackActor(row, fields) {
  const actor = {};
  let offset = 1;
  for (const [index, field] of fields.entries()) {
    if (row[0] & (1 << index)) actor[field] = row[offset++];
  }
  return actor;
}

export function expandFrame(frame) {
  if (frame.actorEncoding !== PACKED_ACTORS) return frame;
  return {
    ...frame,
    players: frame.players.map(row => unpackActor(row, PLAYER_FIELDS)),
    monsters: frame.monsters.map(row => unpackActor(row, MONSTER_FIELDS)),
  };
}
