import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { newProgress, validateXp } from './campaign.mjs';

export const isSaveKey = value => typeof value === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(value);

const MAX_WRITES = 6;
const FILE_OPTIONS = { encoding: 'utf8', mode: 0o600 };

export function createSaves(directory) {
  const active = new Map();
  const dirty = new Map();
  const inFlight = new Map();
  const queue = [];
  let revision = 0;
  let running = 0;
  if (directory) mkdirSync(directory, { recursive: true });
  const fileFor = key => join(directory, key + '.json');

  function read(key) {
    if (!isSaveKey(key)) return null;
    if (active.has(key)) return active.get(key);
    if (!directory) return null;
    try {
      const { version, character } = JSON.parse(readFileSync(fileFor(key), 'utf8'));
      if (version !== 1 || typeof character?.name !== 'string') throw new Error('Định dạng hồ sơ không hợp lệ.');
      validateXp(character);
      return character;
    } catch (error) {
      if (error.code === 'ENOENT') return null;
      throw error;
    }
  }

  function startWrites() {
    while (running < MAX_WRITES && queue.length) {
      const { task, resolve, reject } = queue.shift();
      running++;
      Promise.resolve().then(task).then(resolve, reject).finally(() => {
        running--;
        startWrites();
      });
    }
  }

  function schedule(task) {
    return new Promise((resolve, reject) => {
      queue.push({ task, resolve, reject });
      startWrites();
    });
  }

  function hasPending(key) {
    return dirty.has(key);
  }

  function flushKey(key) {
    const previous = inFlight.get(key);
    if (previous) return previous;
    if (!hasPending(key)) return Promise.resolve();
    // Register the job before starting it. Each key writes to one temp file.
    const work = Promise.resolve().then(async () => {
      try {
        while (hasPending(key)) {
          await schedule(async () => {
            const version = dirty.get(key);
            const file = fileFor(key);
            const buffer = JSON.stringify({ version: 1, character: active.get(key) });
            await writeFile(file + '.tmp', buffer, FILE_OPTIONS);
            await rename(file + '.tmp', file);
            // A change made while the I/O was pending queues a later write.
            if (dirty.get(key) === version) dirty.delete(key);
          });
        }
      } finally {
        inFlight.delete(key);
      }
    });
    inFlight.set(key, work);
    return work;
  }

  function create(key, name) {
    if (hasPending(key)) throw new Error('Hồ sơ đang chờ được ghi.');
    const progress = newProgress(name, 'lam-vu-thon');
    active.set(key, progress);
    try {
      if (directory) {
        const file = fileFor(key);
        const buffer = JSON.stringify({ version: 1, character: progress });
        writeFileSync(file + '.tmp', buffer, FILE_OPTIONS);
        renameSync(file + '.tmp', file);
      }
    } catch (error) {
      active.delete(key);
      throw error;
    }
    return progress;
  }

  function open(key) {
    const progress = read(key);
    if (progress) active.set(key, progress);
    return progress;
  }

  async function flush() {
    const results = await Promise.allSettled(Array.from(dirty.keys(), key => flushKey(key)));
    const failed = results.find(result => result.status === 'rejected');
    if (failed) throw failed.reason;
  }

  return {
    create, open, flush, flushKey, hasPending,
    changed(key) {
      if (directory && active.has(key)) dirty.set(key, ++revision);
    },
    release(key) {
      if (hasPending(key)) throw new Error('Hồ sơ chưa được ghi.');
      if (directory) active.delete(key);
    },
  };
}
