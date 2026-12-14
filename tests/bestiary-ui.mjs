import assert from 'node:assert/strict';
import { filterBestiary, formatDropChance, formatDropQuantity } from '../public/bestiary.mjs';

const valley = { id: 'coc-lam-vu', name: 'Cốc Lam Vụ' };
const gate = { id: 'thien-mon', name: 'Thiên Môn' };
const monsters = [
  { id: 'dragon', name: 'Huyền Giao', rank: 'world-boss', regions: [valley], drops: [{ name: 'Giao Cốt' }] },
  { id: 'warden', name: 'Đà Sơn', rank: 'regional-boss', regions: [gate], drops: [] },
  { id: 'chief', name: 'Sơn Quân', rank: 'boss', regions: [valley, gate], drops: [] },
  { id: 'deer', name: 'Linh Lộc', rank: 'normal', regions: [valley], drops: [] },
  { id: 'spirit', name: 'Tinh Binh', rank: 'elite', regions: [gate], drops: [] },
];

function ids(filters) {
  return filterBestiary(monsters, filters).map(monster => monster.id);
}

assert.deepEqual(ids({ rank: 'boss' }), ['dragon', 'warden', 'chief']);
assert.deepEqual(ids({ rank: 'boss', region: gate.id }), ['warden', 'chief']);
assert.deepEqual(ids({ search: 'da son' }), ['warden']);
assert.deepEqual(ids({ search: ' GIAO COT ' }), ['dragon']);
assert.deepEqual(ids({ search: 'Linh Lộc', rank: 'elite' }), []);
assert.equal(formatDropChance(1), '100%');
assert.equal(formatDropChance(0.125), '12,5%');
assert.equal(formatDropChance(0), '0%');
assert.equal(formatDropChance(0.0000000001), '<0,000001%');
assert.equal(formatDropQuantity({ min: 2, max: 8 }), '2–8');
assert.equal(formatDropQuantity({ min: 1, max: 1 }), '1');

console.log('Bách khoa: tìm theo tên quái, đồ rơi, vùng và cấp bậc; hiển thị xác suất và số lượng chính xác.');
