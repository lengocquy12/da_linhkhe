import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir, mkdtemp, readFile, readdir, rmdir, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createSaves } from '../saves.mjs';

const directory = await mkdtemp(join(tmpdir(), 'linh-khe-crowd-saves-'));
try {
  const saves = createSaves(directory);
  const profiles = Array.from({ length: 30 }, (_, index) => {
    const key = randomUUID();
    const progress = saves.create(key, 'Hộp thử ' + index);
    progress.coins = index;
    saves.changed(key);
    return { key, progress };
  });
  const bulk = saves.flush();
  assert.equal(typeof bulk?.then, 'function', 'Burst writes are asynchronous.');

  const { key, progress } = profiles[0];
  const acknowledged = saves.flushKey(key);
  await Promise.resolve();
  progress.coins = 811;
  saves.changed(key);
  assert.ok(saves.hasPending(key));
  assert.throws(() => saves.release(key), /chưa|pending/i);
  await acknowledged;
  await bulk;
  assert.equal(saves.hasPending(key), false);
  assert.equal(createSaves(directory).open(key).coins, 811, 'A queued or in-flight update retains the newer revision.');
  for (const [index, entry] of profiles.entries()) {
    const onDisk = JSON.parse(await readFile(join(directory, entry.key + '.json'), 'utf8'));
    assert.equal(onDisk.character.coins, index === 0 ? 811 : index);
    saves.release(entry.key);
  }

  const faultKey = randomUUID();
  const faulty = saves.create(faultKey, 'Lỗi đĩa tạm');
  const obstruction = join(directory, faultKey + '.json.tmp');
  await mkdir(obstruction);
  try {
    faulty.coins = 72;
    saves.changed(faultKey);
    await assert.rejects(saves.flushKey(faultKey));
    assert.ok(saves.hasPending(faultKey), 'A failed write remains pending for a retry.');
    assert.equal(createSaves(directory).open(faultKey).coins, 18, 'The previous atomic version is readable.');
  } finally {
    await rmdir(obstruction);
  }
  await saves.flush();
  assert.equal(createSaves(directory).open(faultKey).coins, 72);
  assert.equal(saves.hasPending(faultKey), false);

  const memory = createSaves(null);
  const memoryKey = randomUUID();
  const memoryProgress = memory.create(memoryKey, 'Trong bộ nhớ');
  memoryProgress.coins++;
  memory.changed(memoryKey);
  await memory.flush();
  await memory.flushKey(memoryKey);
  assert.equal(memory.hasPending(memoryKey), false);
  assert.equal(memory.open(memoryKey).coins, 19);
  console.log('Asynchronous crowded saves preserve revisions, handle failed writes, and remain readable after restart.');
} finally {
  for (const file of await readdir(directory)) await unlink(join(directory, file));
  await rmdir(directory);
}
