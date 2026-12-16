import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PATHS } from '../campaign-data.mjs';

const script = fileURLToPath(new URL('./campaign.mjs', import.meta.url));
function run(escort, firstCraft, practice, path, interact = false) {
  const args = [script, '--p0c'];
  if (interact) args.push('--use-craft');
  const child = spawnSync(process.execPath, args, { encoding: 'utf8', env: {
    ...process.env, LINH_KHE_TEST_PATH: path, LINH_KHE_TEST_ESCORT: escort,
    LINH_KHE_TEST_CRAFT: firstCraft, LINH_KHE_TEST_PRACTICE: practice,
  } });
  if (child.error) throw child.error;
  assert.equal(child.status, 0, [escort, firstCraft, practice, path, child.stderr].join(' '));
  const result = JSON.parse(child.stdout);
  assert.deepEqual([result.escort, result.firstCraft, result.practice, result.path], [escort, firstCraft, practice, path]);
  assert.equal(Boolean(result.interaction), interact);
  console.log(child.stdout.trim());
  return result;
}

// Exercise both inventory actions on fresh characters in the regular test suite.
run('reed', 'phan-luu-doan-kiem', 'tu-phong', 'phap_tu', true);
run('stone', 'ho-mach-dan', 'tan-van', 'phap_tu', true);
if (!process.argv.includes('--items-only')) {
  const csv = new URL('../docs/game-design/P0c_Ma_tran_72.csv', import.meta.url);
  const [header, ...rows] = readFileSync(csv, 'utf8').trim().split(/\r?\n/);
  assert.equal(header, 'commit,escort,craftQuest,practice,path,trial_1,trial_2,status');
  assert.equal(rows.length, 72);
  const remaining = new Set();
  for (const escort of ['reed', 'stone']) {
    for (const craft of ['ho-mach-dan', 'phan-luu-doan-kiem']) {
      for (const practice of ['nhap-mon', 'tu-phong', 'tan-van']) {
        for (const path of Object.keys(PATHS)) remaining.add([escort, craft, practice, path].join(','));
      }
    }
  }
  for (const row of rows) {
    const [, escort, craft, practice, path, trial1, trial2, status] = row.split(',');
    assert.ok(remaining.delete([escort, craft, practice, path].join(',')), 'Duplicate or unexpected CSV case ' + row);
    const { trials } = run(escort, craft, practice, path);
    assert.deepEqual([...trials, 'ok'], [trial1, trial2, status]);
  }
  assert.equal(remaining.size, 0);
  console.log('P0c: 72/72 deterministic solo routes matched the CSV, plus 2/2 item interaction routes.');
}
