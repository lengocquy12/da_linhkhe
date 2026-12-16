// Opt-in loopback entry point. No path or switch is shared with npm start.
import { randomUUID } from 'node:crypto';
import { mkdirSync, createWriteStream } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from './server.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const fields = {
  connected: ['quest'], disconnected: [], activity: [],
  xp_granted: ['source','sourceId','requested','credited','overflow'],
  trial_denied: ['reason'], trial_attempt: ['attemptId','pointId'], trial_result: ['attemptId','result'],
  item_created: ['source','templateId','count'], item_equipped: ['source','templateId'],
  item_refined: ['source','templateId','refinement'], item_picked: ['source','templateId','count'],
  item_used: ['source','templateId','healing','count'], pill_available: [],
  practice_selected: ['practice'], impact: ['skill','species','damage','hpAfter','critical','weapon','practice'],
};

// A subject is anonymous within one world. A reconnect resumes its counters. Idle
// time after 15 s without an action and time offline are separate from play.
export function observer(write, runId = randomUUID()) {
  const profiles = new Map();
  return event => {
    const { type, profileId, eventId, time, realm, level, config } = event;
    if (!Object.hasOwn(fields, type)) return;
    if (!profiles.has(profileId)) profiles.set(profileId, {
      start: time, last: time, until: time, online: false, activeMs: 0, waitMs: 0, offlineMs: 0,
      events: new Set(), milestones: new Set(), pending: new Set(), session: 0,
    });
    const p = profiles.get(profileId);
    if (p.events.has(eventId)) return;
    // High-frequency activity and hits have their own milestone deduplication below.
    if (type !== 'activity' && type !== 'impact') p.events.add(eventId);
    const delta = Math.max(0, time - p.last);
    if (p.online) {
      const active = Math.max(0, Math.min(time, p.until) - p.last);
      p.activeMs += active;
      p.waitMs += delta - active;
    } else p.offlineMs += delta;
    p.last = time;
    if (type === 'connected') {
      if (p.online) return;
      p.online = true;
      p.session++;
    }
    if (type === 'disconnected') {
      if (!p.online) return;
      p.online = false;
      p.until = time;
    }
    if (type === 'activity' || type === 'impact') p.until = time + 15000;
    if (type === 'activity') return;
    const row = { runId, profileId, eventId, type, config, realm, level, session: p.session,
      elapsedMs: time - p.start, activeMs: p.activeMs, waitMs: p.waitMs, offlineMs: p.offlineMs };
    if (type.startsWith('item_')) Object.assign(row, { version: event.version, quality: null });
    if (config === 'p0c' && realm === 0 && type === 'trial_result') {
      if (Number.isInteger(event.hits) && event.hits >= 0 && event.hits <= 2) row.hits = event.hits;
      if (Number.isInteger(event.round) && event.round >= 1 && event.round <= 3) row.round = event.round;
    }
    // Never spread an input, character, chat message, token or arbitrary event payload.
    for (const key of fields[type]) {
      const value = event[key];
      if (typeof value === 'boolean' || Number.isFinite(value) ||
          (typeof value === 'string' && /^[a-z0-9_-]{1,80}$/i.test(value))) row[key] = value;
    }
    const mark = label => {
      if (p.milestones.has(label)) return false;
      p.milestones.add(label);
      return true;
    };
    if (type === 'pill_available' && !mark(type)) return;
    if (type === 'item_created' && event.source === 'craft' && mark('craft')) {
      p.branch = event.templateId;
      row.firstCraft = true;
    }
    if (type === 'item_equipped' || type === 'item_used') {
      if (mark('use-' + event.templateId)) {
        row.firstUse = true;
        p.pending.add(event.templateId);
      }
    }
    if (type === 'impact') {
      const first = mark('hit');
      const after = [...p.pending].filter(id => id !== 'phan-luu-doan-kiem' || row.weapon === id);
      if (!first && !after.length) return;
      p.events.add(eventId);
      for (const id of after) p.pending.delete(id);
      row.type = 'first_hit';
      row.firstOverall = first;
      row.after = after;
    }
    if (p.branch) row.branch = p.branch;
    write(row);
  };
}

export function createPlaytest({ directory = join(root, '.linh-khe-playtest'), practice = false, p0b1 = false, p0c = false, swordHint = false } = {}) {
  p0b1 ||= p0c;
  if (p0b1 && swordHint) throw new Error((p0c ? 'P0c' : 'P0b.1') + ' thử riêng, không kết hợp --hint.');
  const group = p0c ? 'p0c' : p0b1 ? 'p0b1' : (practice ? 'p0b' : 'control') + (swordHint ? '-hint' : '');
  const folder = join(directory, group);
  const runId = randomUUID();
  mkdirSync(join(folder, 'events'), { recursive: true });
  const file = join(folder, 'events', runId + '.jsonl');
  const stream = createWriteStream(file, { flags: 'wx', mode: 0o600 });
  stream.on('error', error => console.error('Playtest không thể ghi sự kiện', error.code));
  const saveDirectory = join(folder, 'saves');
  const server = createServer({ saveDirectory, playtest: { practice: practice || p0b1, p0b1, p0c, swordHint },
    onEvent: observer(row => stream.write(JSON.stringify(row) + '\n'), runId) });
  // The HTTP server can close before the last SSE response emits 'close'.
  // Wait for its disconnect handler instead of assuming an event-loop delay.
  let closing = false, pending = 0;
  server.on('request', (request, response) => {
    if (!request.url.startsWith('/api/events?')) return;
    pending++;
    response.once('close', () => {
      pending--;
      if (closing && !pending) queueMicrotask(() => stream.end());
    });
  });
  server.once('close', () => {
    closing = true;
    if (!pending) queueMicrotask(() => stream.end());
  });
  return { server, file, saveDirectory, stream };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const practice = process.argv.includes('--p0b');
  const p0b1 = process.argv.includes('--p0b1');
  const p0c = process.argv.includes('--p0c');
  if ([practice, p0b1, p0c].filter(Boolean).length > 1) throw new Error('Chỉ chọn một phiên bản công pháp.');
  const swordHint = process.argv.includes('--hint');
  const { server, file } = createPlaytest({ practice, p0b1, p0c, swordHint });
  const port = p0c ? 4179 : p0b1 ? 4178 : (practice ? 4175 : 4174) + (swordHint ? 2 : 0);
  const sockets = new Set();
  server.on('connection', socket => {
    sockets.add(socket);
    socket.on('close', () => sockets.delete(socket));
  });
  server.listen(port, '127.0.0.1', () => console.log('Playtest nội bộ http://127.0.0.1:' + port + '/\n' + file));
  const stop = () => {
    server.close();
    for (const socket of sockets) socket.destroy();
  };
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
}
