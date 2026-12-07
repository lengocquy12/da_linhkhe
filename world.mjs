export const MAP = {
  width: 1440, height: 960, name: 'Cốc Lam Vụ',
  sanctuary: { x: 728, y: 538, radius: 78 },
};

const SITES = [
  [773, 406, 'wolf'], [872, 495, 'wolf'], [920, 325, 'spirit'],
  [520, 353, 'wolf'], [459, 613, 'spirit'], [1000, 651, 'wolf'],
  [1136, 530, 'spirit'], [313, 462, 'wolf'], [726, 738, 'wolf'],
];
const ENTRY_OFFSETS = [
  [-48, 14], [48, 14], [0, -44], [0, 48],
  [-43, -34], [43, -34], [-32, 44], [32, 44],
];
const SPECIES = {
  wolf: { name: 'Lang Sương', hp: 106, speed: 86, attack: 10, xp: 24 },
  spirit: { name: 'Mộc Ảnh', hp: 144, speed: 62, attack: 15, xp: 33 },
};
const SKILLS = {
  strike: { name: 'Lạc Diệp', range: 112, cost: 0, cooldown: 680, damage: 34 },
  pulse: { name: 'Tinh Xuyên', range: 300, cost: 20, cooldown: 4600, damage: 63 },
  heal: { name: 'Dưỡng Tức', cost: 25, cooldown: 7600 },
};

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const integer = value => Math.round(value);
const point = value => value && Number.isFinite(value.x) && Number.isFinite(value.y);
const inSanctuary = actor => distance(actor, MAP.sanctuary) <= MAP.sanctuary.radius;

function moveTo(actor, destination, speed, seconds) {
  const span = distance(actor, destination);
  if (span < 1) return;
  const ratio = Math.min(1, speed * seconds / span);
  const delta = (destination.x - actor.x) * ratio;
  if (Math.abs(delta) > 0.4) actor.facing = Math.sign(delta);
  actor.x += delta;
  actor.y += (destination.y - actor.y) * ratio;
}

function bounded(pos) {
  return { x: clamp(pos.x, 130, MAP.width - 130), y: clamp(pos.y, 130, MAP.height - 130) };
}

function resetPosition(player) {
  const [x, y] = ENTRY_OFFSETS[(player.number - 1) % ENTRY_OFFSETS.length];
  player.x = MAP.sanctuary.x + x;
  player.y = MAP.sanctuary.y + y;
  player.hp = player.maxHp;
  player.energy = 100;
  player.deadUntil = 0;
  player.direction = { x: 0, y: 0 };
  player.destination = null;
}

export function createWorld() {
  const players = new Map();
  const monsters = new Map();
  const slots = SITES.map(([x, y, kind]) => ({ x, y, kind, respawnAt: 0 }));
  let effects = [];
  let reports = [];
  let tick = 0;
  let now = Date.now();
  let playerSerial = 0;
  let monsterSerial = 0;
  let eventSerial = 0;

  function note(text, audience = null) {
    reports = [...reports.slice(-19), { id: ++eventSerial, text, audience }];
  }

  function effect(kind, data) {
    effects.push({ id: ++eventSerial, kind, ...data, expiresAt: now + 1400 });
  }

  function spawn(slot) {
    const species = SPECIES[slot.kind];
    const returning = slot.respawnAt > 0;
    const monster = {
      id: 'm' + ++monsterSerial, kind: slot.kind, name: species.name,
      hp: species.hp, maxHp: species.hp, x: slot.x, y: slot.y, facing: -1,
      nextBite: now + 700, slot, contributors: new Set(), moving: false,
    };
    slot.respawnAt = 0;
    monsters.set(monster.id, monster);
    if (returning) effect('respawn', { x: monster.x, y: monster.y, actorId: monster.id });
  }
  for (const slot of slots) spawn(slot);

  function addPlayer(name) {
    const number = ++playerSerial;
    const player = {
      id: 'p' + number, number, name, level: 1, xp: 0, kills: 0,
      essence: 0, maxHp: 128, facing: 1,
      cooldown: { strike: 0, pulse: 0, heal: 0 },
      active: false, welcomed: false, lastSequence: 0, lastDirection: 0,
    };
    resetPosition(player);
    players.set(player.id, player);
    return player;
  }

  function connect(player) {
    player.active = true;
    if (!player.welcomed) {
      player.welcomed = true;
      note(player.name + ' bước vào Cốc Lam Vụ.');
    }
  }

  function disconnect(player) {
    player.active = false;
    player.direction = { x: 0, y: 0 };
    player.destination = null;
  }

  function kill(monster) {
    monsters.delete(monster.id);
    monster.slot.respawnAt = now + 10500;
    effect('vanish', { x: monster.x, y: monster.y, actorId: monster.id, species: monster.kind, facing: monster.facing });
    for (const id of monster.contributors) {
      const player = players.get(id);
      if (!player?.active) continue;
      player.xp += SPECIES[monster.kind].xp;
      player.kills++;
      player.essence += monster.kind === 'spirit' ? 2 : 1;
      note('Hạ ' + monster.name + ' · +' + SPECIES[monster.kind].xp + ' kinh nghiệm', id);
      const goal = player.level * 58;
      if (player.xp >= goal) {
        player.xp -= goal;
        player.level++;
        player.maxHp += 14;
        player.hp = Math.min(player.maxHp, player.hp + 28);
        note(player.name + ' đạt tầng ' + player.level + ' Luyện Khí.');
        effect('heal', { x: player.x, y: player.y, actorId: player.id });
      }
      if (player.kills === 5) note('Đã hoàn thành nhiệm vụ Trấn cốc.', id);
    }
  }

  function cast(player, kind, targetId) {
    if (!Object.hasOwn(SKILLS, kind)) return;
    const skill = SKILLS[kind];
    if (player.energy < skill.cost || player.cooldown[kind] > now) return;
    if (kind === 'heal') {
      if (player.hp >= player.maxHp) return;
      player.hp = Math.min(player.maxHp, player.hp + 54);
      effect('heal', { x: player.x, y: player.y, actorId: player.id });
    } else {
      if (inSanctuary(player)) {
        note('Rời vòng nghỉ để bắt đầu chiến đấu.', player.id);
        return;
      }
      let target = monsters.get(targetId);
      if (!target) {
        let nearest = skill.range;
        for (const monster of monsters.values()) {
          const span = distance(player, monster);
          if (span <= nearest) { target = monster; nearest = span; }
        }
      }
      if (!target || distance(player, target) > skill.range) {
        note('Hãy đến gần mục tiêu hơn.', player.id);
        return;
      }
      player.facing = target.x < player.x ? -1 : 1;
      effect(kind, { x: target.x, y: target.y, fromX: player.x, fromY: player.y, actorId: player.id, targetId: target.id });
      const victims = kind === 'pulse'
        ? [...monsters.values()].filter(monster => distance(target, monster) <= 84)
        : [target];
      for (const monster of victims) {
        const damage = skill.damage + (player.level - 1) * 6;
        monster.hp = Math.max(0, monster.hp - damage);
        monster.contributors.add(player.id);
        effect('damage', { x: monster.x, y: monster.y, amount: damage, actorId: monster.id, skill: kind });
        if (monster.hp === 0) kill(monster);
      }
    }
    player.energy -= skill.cost;
    player.cooldown[kind] = now + skill.cooldown;
  }

  function input(player, message) {
    if (!message || !Number.isSafeInteger(message.seq) || message.seq <= player.lastSequence) return;
    player.lastSequence = message.seq;
    if (player.deadUntil) return;
    if (point(message.direction)) {
      const length = Math.max(1, Math.hypot(message.direction.x, message.direction.y));
      player.direction = { x: message.direction.x / length, y: message.direction.y / length };
      player.lastDirection = now;
      if (player.direction.x || player.direction.y) player.destination = null;
    }
    if (point(message.destination)) {
      player.destination = bounded(message.destination);
      player.direction = { x: 0, y: 0 };
    }
    if (typeof message.skill === 'string') cast(player, message.skill, message.target);
  }

  function step(time, seconds) {
    now = time;
    tick++;
    effects = effects.filter(entry => entry.expiresAt > now);
    const nearby = [...players.values()].filter(player => player.active);
    for (const player of nearby) {
      if (player.deadUntil) {
        if (player.deadUntil <= now) {
          resetPosition(player);
          effect('respawn', { x: player.x, y: player.y, actorId: player.id });
        }
        continue;
      }
      player.energy = Math.min(100, player.energy + 11 * seconds);
      if (now - player.lastDirection < 950 && (player.direction.x || player.direction.y)) {
        const { x, y } = player.direction;
        Object.assign(player, bounded({ x: player.x + x * 234 * seconds, y: player.y + y * 234 * seconds }));
        if (x) player.facing = Math.sign(x);
      } else if (player.destination) {
        moveTo(player, player.destination, 234, seconds);
        if (distance(player, player.destination) < 1) player.destination = null;
      }
    }

    for (const monster of monsters.values()) {
      const species = SPECIES[monster.kind];
      let target;
      let closest = 167;
      if (distance(monster, monster.slot) < 254) {
        for (const player of nearby) {
          if (player.deadUntil || inSanctuary(player)) continue;
          const span = distance(monster, player);
          if (span < closest) { closest = span; target = player; }
        }
      }
      monster.moving = false;
      if (target && closest > 43) {
        moveTo(monster, target, species.speed, seconds);
        monster.moving = true;
      } else if (target && monster.nextBite <= now) {
        monster.nextBite = now + 1390;
        target.hp = Math.max(0, target.hp - species.attack);
        effect('hurt', { x: target.x, y: target.y, amount: species.attack, actorId: target.id });
        if (target.hp === 0) {
          target.deadUntil = now + 4200;
          note('Bạn tỉnh lại tại lối vào sau vài giây.', target.id);
        }
      } else if (!target && distance(monster, monster.slot) > 3) {
        moveTo(monster, monster.slot, 82, seconds);
        monster.moving = true;
      }
    }
    for (const slot of slots) {
      if (slot.respawnAt && slot.respawnAt <= now) spawn(slot);
    }
  }

  function snapshot(self) {
    return {
      tick, map: MAP, self: self.id,
      players: [...players.values()].filter(p => p.active).map(p => ({
        id: p.id, number: p.number, name: p.name, x: integer(p.x), y: integer(p.y), facing: p.facing,
        level: p.level, hp: integer(p.hp), maxHp: p.maxHp, energy: integer(p.energy),
        xp: p.xp, kills: p.kills, essence: p.essence,
        reviveIn: Math.max(0, p.deadUntil - now),
      })),
      monsters: [...monsters.values()].map(m => ({
        id: m.id, kind: m.kind, name: m.name, x: integer(m.x), y: integer(m.y),
        facing: m.facing, hp: m.hp, maxHp: m.maxHp, moving: m.moving,
      })),
      cooldowns: Object.fromEntries(Object.entries(self.cooldown).map(([key, value]) => [key, Math.max(0, value - now)])),
      effects: effects.map(({ expiresAt, ...event }) => ({ ...event, age: 1400 - (expiresAt - now) })),
      feed: reports.filter(entry => !entry.audience || entry.audience === self.id).slice(-5)
        .map(({ id, text }) => ({ id, text })),
    };
  }

  return { addPlayer, connect, disconnect, input, snapshot, step, remove: player => players.delete(player.id) };
}
