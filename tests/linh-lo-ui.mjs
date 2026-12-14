import assert from 'node:assert/strict';
import {
  linhLoSelection, linhLoRequirement, linhLoCommand, linhLoSourceRoute,
} from '../public/linh-lo-panel.mjs';

const pill = { id: 'ho-mach-dan', kind: 'consumable', coins: 8, available: false,
  materials: [{ name: 'Lam Diệp Thảo', owned: 1, count: 2 }] };
const sword = { id: 'phan-luu-doan-kiem', kind: 'gear', coins: 12, available: true, materials: [] };
const upgrade = { id: sword.id, level: 0, nextLevel: 1, coins: 15 };
const lo = { canWork: true, recipes: [pill, sword], upgrades: [upgrade] };

assert.deepEqual(linhLoSelection(lo, {}), { tab: 'dan', itemId: pill.id });
assert.deepEqual(linhLoSelection(lo, { tab: 'ren', itemId: pill.id }), { tab: 'ren', itemId: sword.id });
assert.deepEqual(linhLoSelection(lo, { tab: 'nang', itemId: sword.id }), { tab: 'nang', itemId: sword.id });
assert.equal(linhLoRequirement(lo, pill, 'dan', 40), 'Cần thêm 1 Lam Diệp Thảo.');
assert.equal(linhLoRequirement({ ...lo, canWork: false }, sword, 'ren', 40), 'Cần đến lò.');
assert.equal(linhLoRequirement(lo, upgrade, 'nang', 2), 'Cần thêm 13 linh thạch.');
assert.equal(linhLoRequirement(lo, { ...upgrade, level: 3 }, 'nang', 100), 'Đã đạt +3.');
assert.equal(linhLoRequirement(lo, sword, 'ren', 40), '');

const createToken = () => 'safe-unique-token';
const operation = linhLoCommand(null, 4, 'loCraft', sword.id, createToken);
assert.deepEqual(operation, { action: 'loCraft', target: sword.id, operationId: '4:safe-unique-token' });
assert.equal(linhLoCommand(operation, 5, 'loCraft', sword.id, createToken), operation);
assert.equal(linhLoCommand(operation, 5, 'loRefine', sword.id, createToken), undefined);
assert.equal(linhLoCommand(null, undefined, 'loCraft', sword.id, createToken), undefined);

const herb = { id: 'goc-thao', type: 'gather', markerId: 'goc-thao', mapId: 'coc-lam-vu', name: 'Luống thuốc' };
const quarry = { id: 'quai-nham', kind: 'monster', x: 190, y: 800, mapId: 'tram-tinh-mon', name: 'Bãi nham' };
const fields = [{ id: 'tram-tinh-mon', open: true }];
assert.deepEqual(linhLoSourceRoute(herb, 'coc-lam-vu', fields), {
  mapId: 'coc-lam-vu', markerId: 'goc-thao',
});
assert.deepEqual(linhLoSourceRoute(quarry, 'coc-lam-vu', fields), {
  mapId: 'tram-tinh-mon', point: { x: 190, y: 800, name: 'Bãi nham', hunt: true },
});
assert.equal(linhLoSourceRoute(quarry, 'coc-lam-vu', []), undefined);
console.log('Linh Lô chọn đúng công thức, giải thích điều kiện và giữ mã giao dịch khi gửi lại.');
