// Run independently. Each route gets a fresh process, character and world.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { PATHS } from '../campaign-data.mjs';

const script = fileURLToPath(new URL('./campaign.mjs', import.meta.url));
let completed = 0;
for (const path of Object.keys(PATHS)) {
  for (const escort of ['reed', 'stone']) {
    for (const craft of ['phan-luu-doan-kiem', 'ho-mach-dan']) {
      const run = spawnSync(process.execPath, [script], { encoding: 'utf8', env: {
        ...process.env, LINH_KHE_TEST_PATH: path, LINH_KHE_TEST_ESCORT: escort,
        LINH_KHE_TEST_CRAFT: craft, LINH_KHE_TEST_AUDIT: '1',
      } });
      if (run.status === 0) {
        completed++;
        console.log(run.stdout.split('\n')[0]);
      } else {
        console.error(path, escort, craft, run.error ?? run.stderr);
        process.exitCode = 1;
      }
    }
  }
}
console.log(completed + '/24 campaigns passed');
