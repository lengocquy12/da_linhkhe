const DOT = {
  burn: { ticks: 3, limit: 1 },
  poison: { ticks: 4, limit: 2 },
};

const INTERVAL = 1000;

export function createCombatStatuses() {
  const active = new Map();
  const freezeCooldown = new WeakMap();

  function entriesFor(target) {
    let entries = active.get(target);
    if (!entries) active.set(target, entries = []);
    return entries;
  }

  function remove(target, id, sourceKey) {
    const entries = active.get(target);
    if (!entries) return false;
    const kept = entries.filter(entry => entry.id !== id || (sourceKey !== undefined && sourceKey !== entry.sourceKey));
    if (kept.length) active.set(target, kept);
    else active.delete(target);
    return kept.length !== entries.length;
  }

  function has(target, id, now, sourceKey) {
    return active.get(target)?.some(entry =>
      entry.id === id && entry.expiresAt >= now && (sourceKey === undefined || entry.sourceKey === sourceKey)) ?? false;
  }

  function applyDamage(target, id, source, sourceKey, amount, now) {
    const { ticks, limit } = DOT[id];
    if (!amount || (id === 'burn' && has(target, id, now, sourceKey))) return false;
    const entries = entriesFor(target);
    const owned = entries.filter(entry => entry.id === id && entry.sourceKey === sourceKey);
    const replace = owned.length >= limit ? owned.reduce((oldest, entry) =>
      entry.expiresAt < oldest.expiresAt ? entry : oldest) : undefined;
    const entry = replace ?? { id, source, sourceKey, dueAt: now + INTERVAL };
    if (!replace) entries.push(entry);
    entry.source = source;
    entry.amount = amount;
    entry.ticks = ticks;
    entry.paid = 0;
    entry.expiresAt = entry.dueAt + (ticks - 1) * INTERVAL;
    return true;
  }

  function applyChill(target, sourceKey, now) {
    const refreshed = remove(target, 'chill', sourceKey);
    entriesFor(target).push({ id: 'chill', sourceKey, expiresAt: now + 4000 });
    return !refreshed;
  }

  function consumeChill(target, sourceKey, now, rank) {
    if (!has(target, 'chill', now, sourceKey)) return;
    remove(target, 'chill', sourceKey);
    if (rank === 'elite') return 'slow';
    if (rank !== 'normal' || (freezeCooldown.get(target) ?? 0) > now) return 'resist';
    const expiresAt = now + 600;
    freezeCooldown.set(target, expiresAt + 5000);
    entriesFor(target).push({ id: 'freeze', expiresAt });
    return 'freeze';
  }

  function view(target, now) {
    const entries = active.get(target);
    if (!entries) return;
    const statuses = new Map();
    for (const entry of entries) {
      const remainingMs = Math.ceil(entry.expiresAt - now);
      if (remainingMs <= 0) continue;
      const row = statuses.get(entry.id);
      if (row) {
        row.stacks += 1;
        row.remainingMs = Math.max(row.remainingMs, remainingMs);
      } else statuses.set(entry.id, { id: entry.id, stacks: 1, remainingMs });
    }
    return statuses.size ? [...statuses.values()] : undefined;
  }

  function step(now, validTarget, onDamage, onEnd) {
    for (const [target, entries] of active) {
      if (!validTarget(target)) {
        active.delete(target);
        continue;
      }
      const finished = new Set();
      for (const entry of entries) {
        while (entry.dueAt <= now && entry.ticks > 0) {
          const count = DOT[entry.id].ticks - entry.ticks + 1;
          const cumulative = Math.round(entry.amount * count / DOT[entry.id].ticks);
          onDamage(target, entry, cumulative - entry.paid);
          if (!active.has(target)) break;
          entry.paid = cumulative;
          entry.ticks--;
          entry.dueAt += INTERVAL;
        }
        if (entry.expiresAt <= now) finished.add(entry.id);
        if (!active.has(target)) break;
      }
      if (!active.has(target) || !finished.size) continue;
      const kept = entries.filter(entry => entry.expiresAt > now);
      if (kept.length) active.set(target, kept);
      else active.delete(target);
      for (const id of finished) if (!kept.some(entry => entry.id === id)) onEnd(target, id);
    }
  }

  function clear(target) {
    active.delete(target);
    freezeCooldown.delete(target);
  }

  return { applyDamage, applyChill, consumeChill, has, remove, view, step, clear };
}
