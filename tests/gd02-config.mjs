// Offline GD-02A only. No import from server or shared campaign data.
const sample = new Set(['tinh-sa-linh-mieu', 'ruong-linh-thu', 'dinh-nham-thu',
  'thuy-luc-khoi', 'dang-tam-anh', 'vong-tinh-kinh-khoi']);

function stats(realm, level) {
  if (!realm) return; // use production Luyện Khí
  return {
    maxHp: 240 + 38 * (realm - 1) + 6 + 4 * (level - 1),
    power: 48 + 17 * (realm - 1) + 1 + 2 * (level - 1),
    defense: 0,
  };
}

export const variants = [
  { id: 'base' },
  { id: 'A', stats },
  { id: 'B', stats, monsterHp: (id, hp) => sample.has(id) ? Math.round(hp * 1.55) : hp },
];
