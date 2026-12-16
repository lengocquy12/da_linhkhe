import { createHmac, randomUUID } from 'node:crypto';
import { choosePractice, currentPractice, practiceFactor, practiceTargets, practiceView } from './early-practice.mjs';
import { MAPS, MONSTERS, PATHS } from './campaign-data.mjs';
import { incomingImpact, MONSTER_ELEMENT, rollImpact } from './pve-attributes.mjs';
import { duocThuyenDamageFloor } from './duoc-thuyen-combat.mjs';
import { isDuocThuyenStory } from './duoc-thuyen.mjs';
import {
  bossMinimumContribution, createCrowdPacks, crowdBossMaxHealth, crowdHuntExtras, crowdHuntRespawn,
  CROWD_BOSS_RADIUS, CROWD_HUNT_RADIUS, CROWD_REFRESH_MS,
} from './crowd-hunting.mjs';
import { createAdvancedCombat } from './advanced-combat.mjs';
import { createCombatStatuses } from './combat-status.mjs';
import {
  advancedSkillFor, baseMartialSlot, EXTRA_SLOTS, getMartialConfig, healRestriction, martialSkills,
  PHAN_CHAN_WARD_DURATION, usesDivine,
} from './martial.mjs';
import { consumeDivineMark, createDivineCombat, recordDivine } from './transmission.mjs';
import { encounterPhase, encounterPhaseCount, encounterPhaseName, encounterRange, inEncounterZone, planEncounter } from './encounters.mjs';
import { characterKey, createGroundLoot, LOOT_RULES } from './ground-loot.mjs';
import {
  advanceEscort, advancePathPreview, advanceQuestMechanics, advanceTrial, campaignEncounterCounter, campaignInput, campaignKill,
  campaignPracticeResolved, endTrial, protectActTwoEncounter, isLateStoryEncounter,
  campaignView, combatPath, combatStats, levelOf, newProgress, PLAYER_LIMITS, receiveGroundLoot, skillIcon,
  storyEncounterFor,
} from './campaign.mjs';

export const MAP = MAPS['coc-lam-vu'];
export const SESSION_GRACE = 30_000;

const ENTRY_OFFSETS = [
  [-48, 14], [48, 14], [0, -44], [0, 48],
  [-43, -34], [43, -34], [-32, 44], [32, 44],
];
const SKILLS = {
  basic: { name: 'Đánh thường', technique: 'Đoản Kích', cost: 0, range: 108, cooldown: 650, damage: 18, windup: 145 },
  strike: { name: 'Lạc Diệp', range: 112, cost: 0, cooldown: 680, damage: 34, description: 'Chém một kẻ địch ở gần.' },
  pulse: { name: 'Tụ Khí Chưởng', range: 300, cost: 20, cooldown: 4600, damage: 63, description: 'Tung chưởng vào mục tiêu, gây sát thương cho cả những kẻ địch xung quanh.' },
  heal: { name: 'Dưỡng Tức', cost: 20, cooldown: 6000, description: 'Hồi ngay cho bạn một lượng bằng 50% sinh lực tối đa. Chỉ dùng khi chưa đầy sinh lực.' },
};

const BASIC_BY_PATH = {
  kiem_tu: { technique: 'Kiếm Kích', range: 112, cooldown: 590, damage: 19, windup: 130 },
  phap_tu: { technique: 'Pháp Đạn', range: 220, cooldown: 690, damage: 20, windup: 205 },
  the_tu: { technique: 'Quyền Kích', range: 96, cooldown: 665, damage: 24, windup: 190 },
  phu_tu: { technique: 'Phù Kích', range: 203, cooldown: 680, damage: 23, windup: 170 },
  tran_tu: { technique: 'Kỳ Kích', range: 180, cooldown: 690, damage: 27, windup: 205 },
  ngu_thu: { technique: 'Linh Nha', range: 158, cooldown: 680, damage: 21, windup: 170 },
};
const BASIC_HOLD_MS = 760;
const KILL_REWARD_RANGE = 580;
const SPLASH_RADIUS = 84;
const CROWD_CELL = 330;
const CROWD_RADIUS = 650;
const CROWD_PEERS = 12;
const LARGE_CROWD = 400;
const LARGE_CROWD_PEERS = 6;
const LARGE_CROWD_HUNT_CELL = 128;
const LARGE_CROWD_HUNT_RADIUS = 640;
const LARGE_CROWD_NORMALS = 12;
const CROWD_EFFECTS_PER_CELL = 40;
const CROWD_COSMETICS = 36;
const LARGE_CROWD_COSMETICS = 14;
const HUYEN_GIAO = 'bach-cot-huyen-giao';
const BOSS_GATHER_MS = 800;
const PRIVATE_PRACTICE = new Set([
  'mirror-practice', 'guard-practice', 'water-ledger', 'transmission',
  'pham-dang-discharge', 'cuu-trieu-proof', 'hai-tram-evacuation', 'mist-echo-practice', 'coast-anchor-guard', 'coast-true-guard',
]);
const isPersonalTrialEncounter = story => PRIVATE_PRACTICE.has(story) || isLateStoryEncounter(story) || isDuocThuyenStory(story);
const isHuntBoss = species => ['world-boss', 'regional-boss'].includes(species.rank);

function armorMultiplier(monster, now) {
  if (monster.kind === HUYEN_GIAO && encounterPhase(monster) >= 2 && !(monster.staggerUntil > now)) return .38;
  return monster.intent?.brace ?? 1;
}

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const distanceSquared = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
const integer = value => Math.round(value);
const point = value => value && Number.isFinite(value.x) && Number.isFinite(value.y);
const mapOf = player => MAPS[player.progress.mapId];
const inSanctuary = player => mapOf(player).settlement || distance(player, mapOf(player).sanctuary) <= mapOf(player).sanctuary.radius;

function combatRestriction(player) {
  if (player.trial) return { code: 'trial', message: 'Đang độ kiếp' };
  if (player.pathPreview) return;
  const map = mapOf(player);
  if (map.settlement) return { code: 'settlement', message: 'Qua cổng đến ' + MAPS[map.huntMapId].name + ' để chiến đấu.' };
  if (inSanctuary(player)) return { code: 'rest', message: 'Ra khỏi vòng nghỉ để tấn công.' };
}

function append(index, key, value) {
  let entries = index.get(key);
  if (!entries) index.set(key, entries = []);
  entries.push(value);
}

function crowdCell(point) {
  return Math.floor(point.x / CROWD_CELL) + ':' + Math.floor(point.y / CROWD_CELL);
}

function* crowdNeighbors(cells, center) {
  const x = Math.floor(center.x / CROWD_CELL);
  const y = Math.floor(center.y / CROWD_CELL);
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -2; dy <= 2; dy++) {
      const entries = cells.get((x + dx) + ':' + (y + dy));
      if (entries) yield entries;
    }
  }
}

function skillOf(player, kind) {
  const path = player.pathPreview?.id ?? combatPath(player);
  const custom = kind === 'basic' ? BASIC_BY_PATH[path] : PATHS[path]?.skills[kind];
  return { ...SKILLS[kind], ...custom, id: kind, icon: skillIcon(path, kind) };
}

function skillDamage(player, kind, skill) {
  const power = kind === 'basic' ? Math.round(player.power * 0.78) : player.power;
  return skill.damage + power;
}

const healingFor = (player, skill) => skill.recover == null
  ? Math.ceil(player.maxHp / 2) : skill.recover + player.progress.realm * 21;
const shieldFor = (player, skill) => skill.shield + player.progress.realm * 5;
const splashRadiusFor = skill => skill.splashRadius ?? SPLASH_RADIUS;

function visibleSkills(player, now, canRecast) {
  const practice = currentPractice(player);
  const base = Object.fromEntries(Object.keys(SKILLS).map(kind => [kind, skillOf(player, kind)]));
  return Object.fromEntries(Object.entries(martialSkills(player, base, now)).map(([slot, skill]) => {
    const kind = skill.id;
    const recast = !player.pathPreview && canRecast(player, kind, now);
    const pointedRecast = recast && (kind === 'luu_ky_tran' || kind === 'dan_lo_lenh');
    const damage = skill.damage > 0 ? skillDamage(player, kind, skill) : undefined;
    const factor = practiceFactor(practice, kind, 1);
    return [slot, {
      ...skill,
      ...(recast ? { recast: true, cost: 0 } : {}),
      ...(pointedRecast ? { aim: 'target' } : {}),
      hitDamage: damage === undefined || factor === 1 ? damage : Math.round(damage * factor),
      ...(kind === 'strike' && practice.repeatStrike ? {
        repeatDamage: Math.round(damage * practice.repeatStrike), focusMs: practice.focusMs } : {}),
      ...(kind === 'pulse' && practice.echoMs ? { echoMs: practice.echoMs } : {}),
      ...(kind === 'pulse' && practice.minimum ? { groupDamage: Math.round(damage * practice.pulse),
        groupMinimum: practice.minimum } : {}),
      healing: kind === 'heal'
        ? (skill.aim === 'ally' ? Math.round(healingFor(player, skill) * .56) : healingFor(player, skill)) : undefined,
      shield: skill.shield ? shieldFor(player, skill) : undefined,
      wardDuration: skill.shield
        ? (kind === 'heal' && getMartialConfig(player).manual === 'phan_chan_quyen_kinh' && !player.pathPreview
          ? PHAN_CHAN_WARD_DURATION : skill.wardDuration ?? 3400) : undefined,
      splashRadius: kind === 'pulse' && skill.damage > 0 ? splashRadiusFor(skill) * practice.radius : skill.splashRadius,
    }];
  }));
}

function moveTo(actor, destination, speed, seconds) {
  const span = distance(actor, destination);
  if (span < 1) return;
  const ratio = Math.min(1, speed * seconds / span);
  const delta = (destination.x - actor.x) * ratio;
  if (Math.abs(delta) > 0.4) actor.facing = Math.sign(delta);
  actor.x += delta;
  actor.y += (destination.y - actor.y) * ratio;
}

function bounded(pos, map) {
  return { x: clamp(pos.x, 130, map.width - 130), y: clamp(pos.y, 130, map.height - 130) };
}

function resetPosition(player, arrival = mapOf(player).sanctuary) {
  const [x, y] = ENTRY_OFFSETS[(player.number - 1) % ENTRY_OFFSETS.length];
  Object.assign(player, bounded({ x: arrival.x + x, y: arrival.y + y }, mapOf(player)));
  player.hp = player.maxHp;
  player.energy = PLAYER_LIMITS.energyMax;
  player.deadUntil = 0;
  player.direction = { x: 0, y: 0 };
  player.destination = null;
  player.lastDirection = 0;
  player.battleUntil = 0;
  player.slowUntil = 0;
  player.purifyWard = null;
  player.purityUntil = 0;
  player.escort = null;
  player.questHold = null;
  player.actOneWater = null;
  player.duocActivity = null;
  player.pathPreview = null;
  player.basicHold = null;
  player.pendingBasic = null;
  player.shield = 0;
  player.shieldUntil = 0;
  player.ownWard = false;
  player.tanKhiWard = false;
}

export function createWorld({ onProgress = () => {}, onEvent, random = Math.random, combatRandom = Math.random, simulation, playtest } = {}) {
  const salt = onEvent && randomUUID();
  const players = new Map();
  const monsters = new Map();
  const groundLoot = createGroundLoot(random);
  const combatStatuses = createCombatStatuses();
  // Only the offline benchmark supplies these functions. No input, save or HTTP option selects them.
  const slots = Object.values(MAPS).flatMap(map => (simulation?.sites?.(map) ?? map.sites)
    .map(site => ({ ...site, mapId: map.id, respawnAt: 0 })));
  const measure = simulation?.measure;
  const walkGates = new Map(Object.values(MAPS).map(map =>
    [map.id, map.points.filter(point => point.kind === 'gate' && point.travelTo && point.walkRadius > 0)]));
  const huntPacks = createCrowdPacks(MAP, slots);
  let nextHuntDensityCheck = 0;
  let effects = [];
  let reports = [];
  let tick = 0;
  let now = Date.now();
  let playerSerial = 0;
  let monsterSerial = 0;
  let eventSerial = 0;
  let crowdIndex;

  function note(text, audience = null, mapId = null, code) {
    reports = [...reports.slice(-95), { id: ++eventSerial, text, audience, mapId, code }];
  }

  function blockSkill(player, restriction) {
    if (!restriction) return false;
    note(restriction.message, player.id, null, 'skill-blocked');
    return true;
  }

  function effect(mapId, kind, data, audience = null, lifetime = 1400) {
    const sourceSpecies = monsters.get(data.actorId)?.kind ?? data.species ?? monsters.get(data.targetId)?.kind;
    const id = ++eventSerial;
    effects.push({ id, mapId, kind, ...data, audience, sourceSpecies, startedAt: now, expiresAt: now + lifetime });
    crowdIndex = undefined;
    return id;
  }

  function statusEffect(target, statusId, stage) {
    effect(target.mapId ?? target.progress.mapId, 'status', {
      targetId: target.id, x: target.x, y: target.y, statusId, stage,
    }, target.owner, 700);
  }

  function clearCombat(player) {
    if (player.p0b1) player.practiceFocus = player.practiceEcho = null;
    advanced.clear(player);
    divine.clear(player);
    player.martialWard = null;
    player.actTwoCounter = null;
  }

  const martialWorld = {
    players, monsters, visibleMonster, findTarget, supportTarget, bounded, mapOf, inSanctuary, hit, note, effect,
    endEffect: id => {
      effects = effects.filter(entry => entry.id !== id);
      crowdIndex = undefined;
    },
  };
  const advanced = createAdvancedCombat({
    ...martialWorld, record: recordDivine,
    energyMax: PLAYER_LIMITS.energyMax,
  });
  const divine = createDivineCombat({
    ...martialWorld, changed: player => context(player).commit(),
    retireFlags: (player, key) => advanced.retireFlags(player, key),
  });

  function refreshStats(player) {
    const stats = combatStats(player);
    const level = levelOf(player);
    const realm = player.progress.realm;
    const advanced = realm > player.effectiveRealm || (realm === player.effectiveRealm && level > player.effectiveLevel);
    const bonusHp = advanced ? Math.max(0, stats.maxHp - player.maxHp) : 0;
    if (bonusHp) measure?.({ tierHp: bonusHp });
    player.hp = Math.min(stats.maxHp, player.hp + bonusHp);
    player.effectiveRealm = realm;
    player.effectiveLevel = level;
    player.maxHp = stats.maxHp;
    player.power = stats.power;
    player.defense = stats.defense;
    player.pve = stats.pve;
  }

  function context(player) {
    return {
      now,
      record: player.record,
      note: text => note(text, player.id),
      effect: (kind, data) => effect(player.progress.mapId, kind, data, player.trial || kind === 'pickup' ? player.id : null),
      cleansePoison: () => {
        if (!combatStatuses.remove(player, 'poison')) return false;
        statusEffect(player, 'poison', 'cleanse');
        return true;
      },
      hurtDuocThuyen: amount => hurt(player, amount, {
        id: 'duoc-thuyen-current', owner: player.id, x: player.x, y: player.y,
      }),
      commit: () => {
        refreshStats(player);
        onProgress(player);
      },
      resetPosition: () => {
        clearCombat(player);
        combatStatuses.clear(player);
        resetPosition(player);
      },
      openPressureValve: () => {
        const monster = player.storyEncounter;
        if (monster?.story !== 'pressure' || !(monster.pressureReadyUntil > now)) return false;
        monster.pressureReadyUntil = 0;
        monster.pressureOpened = true;
        monster.staggerUntil = now + 3400;
        monster.countered = new Set();
        monster.bossHint = 'Áp đã hạ. Hàm Tỏa đang khuỵu, áp sát để phản công.';
        note(monster.bossHint, player.id);
        return true;
      },
      relocate: (mapId, arrival) => {
        if (player.progress.mapId !== mapId) player.dialogue = null;
        player.huntReconnect = null;
        player.progress.mapId = mapId;
        if (!player.progress.visited.includes(mapId)) player.progress.visited.push(mapId);
        refreshStats(player);
        clearCombat(player);
        combatStatuses.clear(player);
        resetPosition(player, arrival);
      },
    };
  }

  function spawn(slot, owner = null, story = null) {
    const species = MONSTERS[slot.kind];
    const baseHp = simulation?.monsterHp?.(slot.kind, species.hp) ?? species.hp;
    const returning = slot.respawnAt > 0;
    const monster = {
      id: 'm' + ++monsterSerial, kind: slot.kind, mapId: slot.mapId, name: species.name,
      hp: baseHp, maxHp: baseHp, baseHp, x: slot.x, y: slot.y, facing: -1,
      nextBite: now + 700, slot, owner, story, contributors: new Set(), moving: false,
      contribution: isHuntBoss(species) ? new Map() : null,
    };
    slot.respawnAt = 0;
    if (slot.extraHunt) slot.live = monster;
    monsters.set(monster.id, monster);
    if (returning) effect(slot.mapId, 'respawn', {
      x: monster.x, y: monster.y, actorId: monster.id, species: monster.kind, rank: species.rank,
    });
    return monster;
  }
  for (const slot of slots) spawn(slot);
  for (const { extras } of huntPacks) {
    for (const slot of extras) {
      slot.extraHunt = true;
      slots.push(slot);
    }
  }

  function forgetMirage(phantom) {
    monsters.delete(phantom.id);
    phantom.body.mirages.delete(phantom.id);
  }

  function clearMirages(body) {
    for (const id of body.mirages ?? []) {
      monsters.delete(id);
    }
    body.mirages?.clear();
    body.revealUntil = 0;
    body.revealEpochUntil = 0;
    body.revealBy?.clear();
  }

  function createMirages(body, target, plan) {
    clearMirages(body);
    body.mirages = new Set();
    const map = MAPS[body.mapId];
    const heading = Math.atan2(target.y - body.y, target.x - body.x);
    const positions = plan.miragePoints ?? [-.88, .88].map(angle => ({
      x: body.x + Math.cos(heading + angle) * 106,
      y: body.y + Math.sin(heading + angle) * 106,
    }));
    for (const [index, spot] of positions.entries()) {
      const id = 'm' + ++monsterSerial;
      const side = index % 2 ? 1 : -1;
      const start = bounded(spot, map);
      const destination = bounded({
        x: start.x + (Math.cos(heading) + side * Math.sin(heading)) * 110,
        y: start.y + (Math.sin(heading) - side * Math.cos(heading)) * 110,
      }, map);
      const phantom = {
        id, ...start, destination, body, mirage: true, kind: body.kind, name: body.name, mapId: body.mapId,
        owner: body.owner, facing: body.facing, expiresAt: now + plan.windup + 1600, hp: body.hp, maxHp: body.maxHp,
      };
      body.mirages.add(id);
      monsters.set(id, phantom);
    }
  }

  function advanceMirage(phantom, seconds) {
    if (now >= phantom.expiresAt || !monsters.has(phantom.body.id)) {
      forgetMirage(phantom);
      return;
    }
    phantom.moving = distance(phantom, phantom.destination) > 1;
    if (phantom.moving) moveTo(phantom, phantom.destination, 72, seconds);
  }

  function removeStoryEncounter(player) {
    if (!player.storyEncounter) return;
    clearMirages(player.storyEncounter);
    monsters.delete(player.storyEncounter.id);
    player.storyEncounter = null;
  }

  function syncStoryEncounter(player) {
    const encounter = player.active && !player.deadUntil && !player.trial ? storyEncounterFor(player) : null;
    if (encounter && player.storyEncounter?.story === encounter.story && player.storyEncounter?.kind === encounter.kind &&
        player.storyEncounter?.mapId === player.progress.mapId) return;
    removeStoryEncounter(player);
    if (!encounter) return;
    const mapId = player.progress.mapId;
    const { kind, story, x, y } = encounter;
    const site = x === undefined ? MAPS[mapId].sites.find(site => site.kind === kind) : { x, y, kind };
    player.storyEncounter = spawn({ ...site, mapId, respawnAt: 0 }, player.id, story);
  }

  function hidesPublicMonster(player, kind) {
    const personal = player.storyEncounter;
    return personal?.kind === kind && personal?.story && personal.story !== 'escort';
  }

  function visibleMonster(player, monster) {
    if (monster.mapId !== player.progress.mapId) return false;
    if (monster.owner) return monster.owner === player.id;
    return !hidesPublicMonster(player, monster.kind);
  }

  function addPlayer(name, { progress = newProgress(name), saveKey = null, previousPlayer = null } = {}) {
    const number = ++playerSerial;
    const player = {
      id: 'p' + number, number, name, progress, saveKey, hp: 128, maxHp: 128, facing: 1,
      gathered: Object.create(null), trial: null, dialogue: null,
      cooldown: { basic: 0, strike: 0, pulse: 0, heal: 0 },
      martialCooldown: Object.create(null),
      martialPassiveCooldown: Object.create(null),
      active: false, welcomed: false, lastSequence: 0, lastDirection: 0,
      huntReconnect: saveKey && previousPlayer?.saveKey === saveKey ? previousPlayer.huntReconnect : null,
    };
    if (simulation?.stats) player.simulatedStats = simulation.stats;
    if (playtest?.practice) player.practiceEnabled = true;
    if (playtest?.practice && playtest.p0b1) player.p0b1 = true;
    if (player.p0b1 && playtest.p0c) player.p0c = true;
    if (onEvent) {
      const profileId = createHmac('sha256', salt).update(saveKey || player.id).digest('hex');
      const config = player.p0c ? 'p0c' : player.p0b1 ? 'p0b1' : playtest?.practice ? 'p0b' : simulation?.id ?? 'base';
      player.record = (type, data) => {
        const eventId = randomUUID();
        const event = { type, eventId, profileId, time: now, config, realm: progress.realm,
          level: levelOf(player), ...data };
        if (type.startsWith('item_')) Object.assign(event, { version: 1, quality: null });
        if (playtest && type === 'item_refined') {
          event.refinement = data.level;
          event.level = levelOf(player);
        }
        if (playtest && type === 'item_created' && data.templateId === 'ho-mach-dan' &&
            player.hp > 0 && player.hp < player.maxHp) event.canUse = true;
        if (type === 'trial_attempt') event.attemptId = eventId;
        try { onEvent(event); } catch { /* Diagnostics cannot interrupt an award. */ }
        if (event.canUse) player.record('pill_available');
        return eventId;
      };
    }
    if (saveKey && previousPlayer?.saveKey === saveKey) {
      if (player.p0c && previousPlayer.trialResult?.result === 'disconnect') {
        player.trialResult = previousPlayer.trialResult;
      }
      Object.assign(player.cooldown, previousPlayer.cooldown);
      Object.assign(player.martialCooldown, previousPlayer.martialCooldown);
      Object.assign(player.martialPassiveCooldown, previousPlayer.martialPassiveCooldown);
    }
    refreshStats(player);
    resetPosition(player);
    if (player.practiceEnabled && saveKey && previousPlayer?.saveKey === saveKey) {
      player.battleUntil = previousPlayer.battleUntil;
    }
    players.set(player.id, player);
    return player;
  }

  function connect(player) {
    crowdIndex = undefined;
    if (playtest && !player.active) player.record?.('connected', { quest: player.progress.quest });
    if (player.huntReconnect?.playerId === player.id) player.huntReconnect = null;
    player.active = true;
    syncStoryEncounter(player);
    if (!player.welcomed) {
      player.welcomed = true;
      const map = mapOf(player);
      note(player.name + ' bước vào ' + map.name + '.', null, map.id);
    }
  }

  function disconnect(player, expiresAt = now + SESSION_GRACE) {
    crowdIndex = undefined;
    const wasActive = player.active;
    if (player.trial) player.huntReconnect = null;
    // A saved profile restarts at the entrance. Repeated drops there keep the original deadline.
    else if (player.active && !(player.huntReconnect?.expiresAt > now)) {
      player.huntReconnect = { playerId: player.id, x: player.x, y: player.y, mapId: player.progress.mapId, expiresAt };
    }
    player.active = false;
    clearCombat(player);
    player.direction = { x: 0, y: 0 };
    player.destination = null;
    player.basicHold = null;
    player.pendingBasic = null;
    player.questHold = null;
    player.actOneWater = null;
    player.duocActivity = null;
    player.pathPreview = null;
    removeStoryEncounter(player);
    if (player.p0c && wasActive) delete player.trialResult;
    if (player.trial) {
      endTrial(player, 'disconnect', player.record);
      resetPosition(player);
    }
    if (playtest && wasActive) player.record?.('disconnected');
  }

  function canReceiveKill(player, monster) {
    if (player.trial || player.progress.mapId !== monster.mapId) return false;
    if (player.active && distance(player, monster) <= KILL_REWARD_RANGE) return true;
    const reconnect = player.huntReconnect;
    return Boolean(monster.contribution && reconnect?.mapId === monster.mapId &&
      reconnect.expiresAt > now && distance(reconnect, monster) <= KILL_REWARD_RANGE);
  }

  function kill(monster) {
    combatStatuses.clear(monster);
    clearMirages(monster);
    monsters.delete(monster.id);
    const species = MONSTERS[monster.kind];
    const delay = species.respawnMs ?? ({ 'world-boss': 120_000, 'regional-boss': 80_000, boss: 5200, elite: 15_000 }[species.rank] ?? 10_500);
    if (!monster.owner) monster.slot.respawnAt = now + (monster.slot.crowdDelay ?? delay);
    if (monster.slot.extraHunt) monster.slot.live = null;
    effect(monster.mapId, 'vanish', {
      x: monster.x, y: monster.y, actorId: monster.id,
      species: monster.kind, rank: species.rank, sprite: species.sprite, artFamily: species.artFamily, facing: monster.facing,
      phase: species.phaseCount ? encounterPhase(monster) : undefined,
    }, monster.owner);
    for (const player of players.values()) {
      if ((monster.owner && monster.owner !== player.id) || !canReceiveKill(player, monster)) continue;
      const key = characterKey(player);
      if (!monster.contributors.has(key)) continue;
      const percent = species.rank === 'regional-boss' ? LOOT_RULES.regionalBossContributionPercent : LOOT_RULES.worldBossContributionPercent;
      if (monster.contribution && (monster.contribution.get(key) || 0) < bossMinimumContribution(monster.baseHp, percent)) continue;
      monster.contributors.delete(key);
      if (monster.story !== 'transmission') campaignKill(player, monster.mapId, monster.kind, species, context(player), monster.story);
      if (!isPersonalTrialEncounter(monster.story)) groundLoot.create(player, monster, species, now);
      if (monster.owner) player.storyEncounter = null;
    }
  }

  function strikingDistance(player, monster) {
    return Math.max(0, distance(player, monster) - (monster.contribution ? 30 : 0));
  }

  function findTarget(player, range, targetId, strictSelection = false) {
    const selected = monsters.get(targetId);
    if (selected) return visibleMonster(player, selected) && strikingDistance(player, selected) <= range ? selected : undefined;
    if (strictSelection && targetId) return undefined;
    let nearest = range;
    let result;
    for (const monster of monsters.values()) {
      if (monster.mirage || !visibleMonster(player, monster)) continue;
      const span = strikingDistance(player, monster);
      if (span <= nearest) { result = monster; nearest = span; }
    }
    return result;
  }

  function supportTarget(player, targetId, range) {
    const ally = players.get(targetId);
    if (!ally || ally === player) return player;
    if (!ally.active || ally.deadUntil || ally.trial || player.trial || player.storyEncounter || ally.storyEncounter ||
        ally.progress.mapId !== player.progress.mapId || distance(player, ally) > range) return undefined;
    return ally;
  }

  function gatherBossAttackers(monster, contributor) {
    if (!monster.contribution || monster.owner) return false;
    const baseHp = monster.baseHp;
    if (monster.crowdUntil === undefined) {
      let nearby = 0;
      for (const player of players.values()) {
        if (player.active && !player.trial && !player.deadUntil && player.progress.mapId === monster.mapId &&
            distanceSquared(player, monster) <= CROWD_BOSS_RADIUS ** 2 && ++nearby > 8) break;
      }
      monster.crowdUntil = nearby > 8 ? now + BOSS_GATHER_MS : 0;
      if (monster.crowdUntil) monster.crowdAttackers = new Set();
    }
    if (monster.crowdUntil <= now) return false;
    if (!monster.crowdAttackers.has(contributor)) {
      monster.crowdAttackers.add(contributor);
      const scaledMax = crowdBossMaxHealth(baseHp, monster.crowdAttackers.size);
      monster.hp += scaledMax - monster.maxHp;
      monster.maxHp = scaledMax;
    }
    return true;
  }

  function damageFloorFor(player, monster, gathering) {
    const protectedStory = (monster.story === 'pressure' && !monster.pressureOpened) ||
      (monster.story === 'escort' && !monster.storyDodged) || protectActTwoEncounter(player, monster);
    return Math.max(Number(protectedStory || gathering), duocThuyenDamageFloor(monster));
  }

  function recordMonsterDamage(player, monster, contributor, damage, kind, armored, statusId, directContext, impact, echo = false) {
    const beforePhase = encounterPhase(monster);
    monster.hp -= damage;
    if (playtest && (directContext?.type === 'hit' || echo) && damage > 0) {
      player.record?.('impact', { skill: kind, species: monster.kind, damage, hpAfter: monster.hp,
        critical: Boolean(impact?.critical), practice: currentPractice(player).id,
        weapon: player.progress.equipment.weapon });
    }
    if (statusId) measure?.({ dot: damage });
    if (directContext) recordDivine(player, directContext, now);
    const phase = encounterPhase(monster);
    if (phase !== beforePhase && monster.hp > 0) {
      clearMirages(monster);
      monster.phaseReached = phase;
      effect(monster.mapId, 'phase', {
        x: monster.x, y: monster.y, actorId: monster.id, phase, species: monster.kind, facing: monster.facing,
      }, monster.owner);
      note(monster.name + ' chuyển sang ' + encounterPhaseName(monster) + '.', monster.owner, monster.mapId);
    }
    monster.contributors.add(contributor);
    if (monster.contribution) monster.contribution.set(contributor, (monster.contribution.get(contributor) || 0) + damage);
    effect(monster.mapId, 'damage', {
      x: monster.x, y: monster.y, amount: damage, actorId: monster.id, sourcePlayerId: player.id, skill: kind, armored, statusId,
      ...(echo ? { echo: true } : {}),
      critical: impact?.critical || undefined, advantage: impact?.advantage || undefined,
    }, monster.owner);
    if (monster.hp === 0) kill(monster);
  }

  function applySkillStatus(player, monster, kind, skill, contributor, center) {
    if (skill.id !== kind) return;
    if (kind === 'strike' && player.progress.path === 'phap_tu') {
      if (combatStatuses.applyChill(monster, contributor, now)) statusEffect(monster, 'chill', 'apply');
    }
    if (kind !== 'pulse' || player.progress.path !== 'phap_tu' || center !== monster) return;
    const result = combatStatuses.consumeChill(monster, contributor, now, MONSTERS[monster.kind].rank);
    if (result === 'slow') {
      monster.slowUntil = Math.max(monster.slowUntil || 0, now + 850);
      statusEffect(monster, 'chill', 'end');
    } else if (result) statusEffect(monster, 'freeze', result === 'freeze' ? 'apply' : 'resist');
  }

  // A single outstanding pulse per caster (390 ms versus a 4600 ms cooldown).
  // Consume it before applying damage so a kill, replay or disconnect cannot pay twice.
  function stepPracticeEcho(player) {
    const echo = player.practiceEcho;
    if (now < echo.due) return;
    player.practiceEcho = null;
    if (!player.active || player.deadUntil || player.progress.mapId !== echo.mapId ||
        !currentPractice(player).echoMs || inSanctuary(player)) return;
    for (const { id, bonus, armored } of echo.hits) {
      const monster = monsters.get(id);
      if (!monster || monster.mirage || !visibleMonster(player, monster) ||
          distance(monster, echo) > echo.radius) continue;
      const floor = damageFloorFor(player, monster, monster.crowdUntil > now);
      const damage = Math.min(bonus, monster.hp - floor);
      if (damage <= 0) continue;
      recordMonsterDamage(player, monster, characterKey(player), damage, 'pulse', armored,
        undefined, undefined, undefined, true);
    }
  }

  function hit(player, monster, kind, skill, { direct = kind === 'basic' || kind === 'strike', factor = 1, castKey, center, primary = false, echo } = {}) {
    if (monster.mirage) return 0;
    // Only the initial impacts of basic, strike and pulse roll here. Procs, allies and DoTs do not reroll.
    const impact = primary && !player.pathPreview
      ? rollImpact(player.pve, MONSTER_ELEMENT[monster.kind], kind === 'basic' && !monster.story, combatRandom)
      : undefined;
    if (impact?.miss) {
      effect(monster.mapId, 'miss', { x: monster.x, y: monster.y, actorId: monster.id, sourcePlayerId: player.id }, monster.owner);
      return 0;
    }
    const contributor = characterKey(player);
    const gathering = gatherBossAttackers(monster, contributor);
    if (skill.slow) monster.slowUntil = Math.max(monster.slowUntil || 0, now + skill.slow);
    const exposed = monster.staggerUntil > now;
    const prepared = advanced.prepareHit(player, monster, direct, now, kind);
    const baseDamage = skillDamage(player, kind, skill) * factor * (prepared.charge ? 1.18 : 1) *
      (prepared.flank ? 1.22 : 1) * (prepared.reading ? 1.18 : 1) * (prepared.lateScale ?? 1) * consumeDivineMark(player, monster, direct, now);
    const armor = armorMultiplier(monster, now);
    const armored = armor < 1;
    const multiplier = exposed ? (monster.kind === HUYEN_GIAO ? 1.5 : 1.3) : armor + (1 - armor) * (prepared.pierce || 0);
    const damageFloor = damageFloorFor(player, monster, gathering);
    const availableHp = Math.max(0, monster.hp - damageFloor);
    const fullDamage = Math.max(1, Math.round(baseDamage * multiplier));
    const baseStrike = direct && kind === 'strike' && skill.id === 'strike';
    const burn = baseStrike && player.progress.path === 'phu_tu' && !combatStatuses.has(monster, 'burn', now, contributor);
    const venom = baseStrike && player.progress.path === 'ngu_thu' && getMartialConfig(player).manual === 'doc_linh_an';
    const dotKind = burn ? 'burn' : venom ? 'poison' : undefined;
    const deferred = dotKind && fullDamage < availableHp ? Math.round(skillDamage(player, kind, skill) * (burn ? .15 : .20)) : 0;
    const potential = Math.max(1, Math.round((baseDamage - deferred) * (impact?.factor ?? 1) * multiplier));
    const damage = Math.min(availableHp, potential);
    measure?.({ direct: damage, deferred, overkill: Math.max(0, potential - monster.hp),
      blocked: Math.min(potential, monster.hp) - damage, exposed: Number(exposed && damage > 0) });
    if (exposed && !monster.countered.has(contributor) && (damage > 0 || isPersonalTrialEncounter(monster.story))) {
      monster.countered.add(contributor);
      campaignEncounterCounter(player, monster.mapId, monster.kind, context(player), monster.lastPattern, monster.story);
    }
    if (damage <= 0) return 0;
    // Freeze the old total before HP/XP changes. No second roll, proc or rounding of a percentage of rounded damage.
    if (echo && damage < availableHp) {
      const total = Math.round(baseDamage * echo.factor * (impact?.factor ?? 1) * multiplier);
      if (total > potential) echo.hits.push({ id: monster.id, bonus: total - potential, armored });
    }
    if (damage < monster.hp) {
      if (deferred && combatStatuses.applyDamage(monster, dotKind, player, contributor, deferred, now)) {
        statusEffect(monster, dotKind, 'apply');
      }
      applySkillStatus(player, monster, kind, skill, contributor, center);
    }
    recordMonsterDamage(player, monster, contributor, damage, kind, armored, undefined,
      { type: 'hit', target: monster, skill: kind, castKey, exposed, center }, impact);
    advanced.finishHit(player, monster, prepared, now, kind, direct);
    return damage;
  }

  function queueBasic(player, skill, target) {
    if (player.cooldown.basic > now || player.pendingBasic || advanced.rooted(player, now)) return;
    if (player.p0b1 && player.practiceFocus?.id !== target.id) player.practiceFocus = null;
    player.cooldown.basic = now + skill.cooldown;
    player.battleUntil = now + 2300;
    player.facing = target.x < player.x ? -1 : 1;
    const windup = advanced.adjustWindup(player, skill.id, skill.windup, target, now);
    player.pendingBasic = { targetId: target.id, skill, readyAt: now + windup };
    effect(target.mapId, 'basic', {
      x: target.x, y: target.y, fromX: player.x, fromY: player.y,
      actorId: player.id, targetId: target.id, windup, path: combatPath(player),
    }, target.owner);
  }

  function updateBasicMode(player, mode, targetId) {
    if (mode === 'stop') {
      player.basicHold = null;
      return;
    }
    if (mode === 'keep' && player.basicHold) {
      player.basicHold.expiresAt = now + BASIC_HOLD_MS;
      return;
    }
    if (mode !== 'start' || player.trial) return;
    if (player.pathPreview) {
      cast(player, 'basic', targetId);
      return;
    }
    const skill = skillOf(player, 'basic');
    const target = targetId ? monsters.get(targetId) : findTarget(player, skill.range);
    if (targetId && (!target || !visibleMonster(player, target))) return note('Chọn một mục tiêu trong vùng.', player.id);
    player.basicHold = { targetId: target?.id || null, expiresAt: now + BASIC_HOLD_MS };
    if (blockSkill(player, combatRestriction(player))) return;
    if (!target || strikingDistance(player, target) > skill.range) return note('Đến gần mục tiêu để đánh thường.', player.id);
    queueBasic(player, skill, target);
  }

  function stepBasic(player) {
    if (player.trial || player.basicHold?.expiresAt <= now) player.basicHold = null;
    if (player.trial || inSanctuary(player)) {
      player.pendingBasic = null;
      return;
    }
    if (player.pendingBasic && player.pendingBasic.readyAt <= now) {
      const pending = player.pendingBasic;
      player.pendingBasic = null;
      const target = findTarget(player, pending.skill.range + 28, pending.targetId, true);
      if (target) hit(player, target, 'basic', pending.skill, { primary: true });
    }
    const held = player.basicHold;
    if (!held) return;
    if (held.targetId && !monsters.has(held.targetId)) {
      player.basicHold = null;
      return;
    }
    const skill = skillOf(player, 'basic');
    const target = findTarget(player, skill.range, held.targetId, true);
    if (target) {
      held.targetId = target.id;
      queueBasic(player, skill, target);
    }
  }

  function applySkillShield(player, skill) {
    if (!skill.shield) return;
    const amount = shieldFor(player, skill);
    if (player.shieldUntil > now && player.shield > amount) return;
    player.shield = amount;
    player.shieldUntil = now + (skill.wardDuration ?? 3400);
    player.ownWard = true;
    player.tanKhiWard = false;
    advanced.applyManualWard(player, skill, now);
  }

  function pulseTargets(player, center, target, radius, limit) {
    const personal = player.storyEncounter;
    const audience = target ? target.owner ?? null
      : personal && distance(center, personal) <= radius ? player.id : null;
    const nearby = [...monsters.values()].filter(monster =>
      (monster === target || !monster.mirage) && (monster.owner ?? null) === audience &&
        visibleMonster(player, monster) && distance(center, monster) <= radius);
    if (!limit || !target) return limit ? nearby.slice(0, limit) : nearby;
    const others = nearby.filter(monster => monster !== target)
      .sort((first, second) => distance(center, first) - distance(center, second));
    return [target, ...others.slice(0, limit - 1)];
  }

  function castPreview(player, kind) {
    const preview = player.pathPreview;
    const skill = skillOf(player, kind);
    if (preview.cooldown[kind] > now) return;
    preview.cooldown[kind] = now + skill.cooldown;
    const selfCentered = kind === 'heal' || skill.selfCentered;
    const origin = selfCentered ? player : preview;
    effect(player.progress.mapId, kind, {
      actorId: player.id, path: preview.id, fromX: player.x, fromY: player.y, x: origin.x, y: origin.y,
      radius: kind === 'pulse' ? splashRadiusFor(skill) : undefined,
      splashStyle: kind === 'pulse' ? (selfCentered ? 'self' : 'target') : undefined,
      ward: Boolean(skill.shield),
      windup: skill.windup,
    }, player.id);
  }

  function cast(player, slot, targetId, aim) {
    if (slot === 'divine') {
      if (!player.pathPreview && !player.trial && !advanced.rooted(player, now) && usesDivine(player, now)) {
        if (!blockSkill(player, combatRestriction(player))) divine.cast(player, targetId, aim, now);
      }
      return;
    }
    if (!Object.hasOwn(SKILLS, slot) && !EXTRA_SLOTS.includes(slot)) return;
    if (advanced.rooted(player, now)) return;
    advancePathPreview(player);
    if (player.pathPreview) {
      if (EXTRA_SLOTS.includes(slot)) return;
      const target = monsters.get(targetId);
      if (!target || !visibleMonster(player, target)) return castPreview(player, slot);
      player.pathPreview = null;
    }
    if (slot === 'slot5' && usesDivine(player, now)) return;
    const available = advancedSkillFor(player, slot);
    if (available) {
      if (!blockSkill(player, combatRestriction(player))) advanced.cast(player, available, targetId, aim, now);
      return;
    }
    const kind = baseMartialSlot(player, slot);
    if (!Object.hasOwn(SKILLS, kind)) return;
    const skill = skillOf(player, kind);
    if (kind !== 'heal' && blockSkill(player, combatRestriction(player))) return;
    if (player.progress.realm >= 3 && advanced.castManual(player, skill, targetId, aim, now, healingFor(player, skill))) return;
    if (player.energy < skill.cost || player.cooldown[kind] > now) return;
    const mapId = player.progress.mapId;
    const visual = { actorId: player.id, path: combatPath(player), fromX: player.x, fromY: player.y };
    if (kind === 'heal') {
      if (blockSkill(player, healRestriction(player, skill, now))) return;
      if (skill.cleanseSlow) advanced.cleanse(player, player, now);
      const before = integer(player.hp);
      player.hp = Math.min(player.maxHp, player.hp + healingFor(player, skill));
      applySkillShield(player, skill);
      effect(mapId, kind, { ...visual, x: player.x, y: player.y, ward: Boolean(skill.shield),
        healing: integer(player.hp) - before }, player.trial ? player.id : null);
    } else {
      const target = skill.selfCentered ? undefined : findTarget(player, skill.range, targetId, kind === 'basic');
      if (!target && !skill.selfCentered) {
        note('Hãy đến gần mục tiêu hơn.', player.id);
        return;
      }
      if (kind === 'basic') {
        queueBasic(player, skill, target);
        return;
      }
      player.battleUntil = now + 2300;
      if (target) player.facing = target.x < player.x ? -1 : 1;
      const center = target || player;
      const practice = currentPractice(player);
      const radius = kind === 'pulse' ? splashRadiusFor(skill) * practice.radius : undefined;
      const variant = kind === 'pulse' ? advanced.manualPulse(player, skill, target, now) : null;
      const candidates = variant?.victims ?? (kind === 'pulse'
        ? pulseTargets(player, center, target, radius, skill.splashLimit)
        : [target]);
      const victims = kind === 'pulse' && practice.minimum
        ? practiceTargets(candidates, m => monsters.get(m.id) === m && visibleMonster(player, m) &&
          m.hp > damageFloorFor(player, m, m.crowdUntil > now))
        : candidates;
      if (player.p0b1 && player.practiceFocus?.id !== target?.id) player.practiceFocus = null;
      const repeat = practice.repeatStrike && kind === 'strike' && player.practiceFocus?.until > now;
      const factor = (variant?.factor ?? 1) * practiceFactor(practice, kind, victims.length, repeat);
      const echo = practice.echoMs && kind === 'pulse' && victims.length >= practice.minimum
        ? { mapId, x: center.x, y: center.y, radius, due: now + practice.echoMs, factor: practice.pulse, hits: [] }
        : undefined;
      if (kind === 'pulse' && combatPath(player) === 'tran_tu') advanced.formFlags(player, center, now);
      if (!variant) effect(mapId, kind, {
        ...visual, x: center.x, y: center.y, targetId: target?.id, radius,
        ...(echo ? { echoMs: practice.echoMs } : {}),
        ...(repeat ? { repeatStrike: true } : {}),
        splashStyle: kind === 'pulse' ? (skill.selfCentered ? 'self' : 'target') : undefined,
        ward: Boolean(skill.shield),
        targets: kind === 'pulse' ? victims.map(monster => ({ id: monster.id, x: monster.x, y: monster.y })) : undefined,
      }, target?.owner ?? (victims.some(monster => monster.owner) ? player.id : null));
      applySkillShield(player, skill);
      let count = 0;
      for (const monster of victims) {
        if (hit(player, monster, kind, skill, { factor, center, echo, primary: kind === 'strike' || kind === 'pulse' })) count++;
      }
      if (echo?.hits.length) player.practiceEcho = echo;
      if (practice.repeatStrike && kind === 'strike') {
        player.practiceFocus = count && target.hp > 0 ? { id: target.id, until: now + practice.focusMs } : null;
      }
      player.energy -= skill.cost;
      if (kind === 'pulse') advanced.bonusForArea(player, count, center, now);
    }
    if (kind === 'heal') {
      player.energy = Math.min(PLAYER_LIMITS.energyMax, player.energy - skill.cost + (skill.restoreEnergy ?? 0));
      advanced.supportSucceeded(player, now);
    }
    measure?.({ energySpent: skill.cost });
    player.cooldown[kind] = now + advanced.cooldownFor(player, kind, skill.cooldown);
  }

  function input(player, message) {
    if (!message || !Number.isSafeInteger(message.seq) || message.seq <= player.lastSequence) return;
    player.lastSequence = message.seq;
    crowdIndex = undefined;
    if (playtest && (message.action || message.skill || message.basicMode || point(message.destination) ||
        (point(message.direction) && (message.direction.x || message.direction.y)))) player.record?.('activity');
    if (player.deadUntil) return;
    const rooted = advanced.rooted(player, now);
    if (!rooted && point(message.direction)) {
      const length = Math.max(1, Math.hypot(message.direction.x, message.direction.y));
      player.direction = { x: message.direction.x / length, y: message.direction.y / length };
      player.lastDirection = now;
      if (player.direction.x || player.direction.y) player.destination = null;
    }
    if (!rooted && point(message.destination)) {
      player.destination = bounded(message.destination, mapOf(player));
      player.direction = { x: 0, y: 0 };
    }
    if (player.practiceEnabled && message.action === 'choosePractice') {
      choosePractice(player, message.target, context(player));
      return;
    }
    if (message.action === 'pickup' && typeof message.target === 'string') {
      const found = groundLoot.take(player, message.target, now);
      if (found?.tooFar) note('Đến gần để nhặt đồ.', player.id);
      else if (found) {
        receiveGroundLoot(player, found.items, context(player));
        effect(player.progress.mapId, 'loot', { x: found.x, y: found.y, rarity: found.items[0].rarity }, player.id);
      }
    } else if (typeof message.action === 'string' && (typeof message.target === 'string' || message.action === 'leaveTrial')) {
      campaignInput(player, message.action, message.target || '', context(player), message.operationId);
      syncStoryEncounter(player);
      if (player.trial) player.huntReconnect = null;
    }
    if (typeof message.basicMode === 'string') updateBasicMode(player, message.basicMode, message.target);
    if (typeof message.skill === 'string') cast(player, message.skill, message.target, message.aim);
  }

  function losePlayerHp(target, damage, audience, data, directSource) {
    const actual = Math.min(target.hp, Math.max(0, damage));
    target.hp -= actual;
    if (playtest && actual && target.hp > 0 && target.progress.inventory['ho-mach-dan']) target.record?.('pill_available');
    measure?.({ taken: actual });
    if (directSource) advanced.afterHurt(target, actual, directSource, now);
    effect(target.progress.mapId, 'hurt', {
      x: target.x, y: target.y, amount: actual, actorId: target.id, ...data,
    }, audience);
    if (target.hp > 0) return actual;
    combatStatuses.clear(target);
    target.basicHold = null;
    target.pendingBasic = null;
    clearCombat(target);
    target.questHold = null;
    target.duocActivity = null;
    target.deadUntil = now + 4200;
    note('Bạn tỉnh lại tại lối vào sau vài giây.', target.id);
    return actual;
  }

  function hurt(target, amount, source, contact = false, venom = false) {
    const canEvade = contact && !source.story && MONSTERS[source.kind]?.rank === 'normal';
    const impact = incomingImpact(target.pve, MONSTER_ELEMENT[source.kind], amount - target.defense, canEvade, combatRandom);
    if (impact.evaded) {
      target.battleUntil = now + 2300;
      effect(target.progress.mapId, 'evade', { actorId: target.id, x: target.x, y: target.y }, source.owner);
      return 0;
    }
    const raw = impact.damage;
    const deferred = venom ? Math.round(raw * .2) : 0;
    const upfront = raw - deferred;
    const guarded = advanced.reduceHit(target, source, upfront, now);
    const shieldedByDivine = divine.reduceIncoming?.(target, source, upfront - guarded, now) ?? 0;
    const remainder = upfront - guarded - shieldedByDivine;
    const absorbed = target.shieldUntil > now ? Math.min(remainder, target.shield) : 0;
    target.shield -= absorbed;
    measure?.({ absorbed, guarded: guarded + shieldedByDivine });
    advanced.absorbWard(target, source, absorbed, now, remainder);
    const damage = Math.max(0, Math.min(target.hp, remainder - absorbed));
    target.pathPreview = null;
    target.battleUntil = now + 2300;
    // A released zone already owns its impact animation.
    losePlayerHp(target, damage, source?.owner,
      { ...(contact ? { species: source.kind, fromX: integer(source.x), fromY: integer(source.y) } : {}),
        resistance: impact.resistance || undefined }, source);
    if (damage > 0 && !target.deadUntil && deferred && combatStatuses.applyDamage(target, 'poison', source, source.id, deferred, now)) {
      statusEffect(target, 'poison', 'apply');
    }
    return absorbed + guarded + shieldedByDivine;
  }

  function tickStatusDamage(target, entry, amount) {
    if (amount <= 0) return;
    const source = entry.source;
    if (target.progress) {
      const absorbed = target.shieldUntil > now ? Math.min(amount, target.shield) : 0;
      target.shield -= absorbed;
      if (amount > absorbed) losePlayerHp(target, amount - absorbed, source.owner, { statusId: entry.id });
      return;
    }
    if (!canReceiveKill(source, target)) return;
    const gathering = target.crowdUntil > now;
    const armor = armorMultiplier(target, now);
    const damage = Math.min(target.hp - damageFloorFor(source, target, gathering), Math.max(1, Math.round(amount * armor)));
    if (damage > 0) recordMonsterDamage(source, target, entry.sourceKey, damage, undefined, armor < 1, entry.id);
  }

  function resolveEncounter(monster, species, eligible) {
    const plan = monster.intent;
    effect(monster.mapId, 'monsterCast', {
      actorId: monster.id, x: monster.x, y: monster.y, zones: plan.zones,
      species: monster.kind, artFamily: species.artFamily, phase: plan.phase, facing: monster.facing, pattern: plan.name,
    }, monster.owner);
    const damage = Math.round(species.attack * plan.damageScale);
    let landed = false;
    let absorbed = 0;
    for (const player of eligible) {
      const grazed = plan.zones.some(zone => inEncounterZone(zone, player));
      const dodged = player.id === plan.targetId && plan.threatened && !grazed && distance(plan.targetStart, player) >= 14;
      advanced.finishWarning(player, monster, plan, dodged, now);
      if (dodged && plan.dodgeMirage) {
        let closest;
        for (const id of monster.mirages ?? []) {
          const image = monsters.get(id);
          if (image && (!closest || distance(plan.targetStart, image) < distance(plan.targetStart, closest))) closest = image;
        }
        const { x, y } = closest ?? plan.targetStart;
        recordDivine(player, { type: 'evadeMirage', source: monster, at: { x, y } }, now);
      }
      if (!grazed) continue;
      measure?.({ zonesHit: 1 });
      landed = true;
      absorbed += hurt(player, damage, monster, false, plan.poison === true);
      if (player.deadUntil) continue;
      if (plan.energyDrain) player.energy = Math.max(0, player.energy - plan.energyDrain);
      if (plan.slowMs && !divine.blockAffliction?.(player, 'slow', now)) {
        player.lateWarningSlow = now + plan.slowMs;
        advanced.applySlow(player, plan.slowMs, now);
      }
      if (plan.knockback) {
        const span = distance(monster, player);
        const dx = span > 1 ? (player.x - monster.x) / span : monster.facing;
        const dy = span > 1 ? (player.y - monster.y) / span : 0;
        const knockback = advanced.reduceKnockback(player, plan.knockback, now);
        Object.assign(player, bounded({ x: player.x + dx * knockback, y: player.y + dy * knockback }, mapOf(player)));
        player.destination = null;
        player.direction = { x: 0, y: 0 };
      }
    }
    if (landed && plan.healPercent && monster.hp < monster.maxHp) {
      const recovered = Math.min(monster.maxHp - monster.hp, Math.round(monster.maxHp * plan.healPercent));
      monster.hp += recovered;
      effect(monster.mapId, 'heal', { actorId: monster.id, x: monster.x, y: monster.y }, monster.owner);
    }
    if (plan.dash) {
      const home = monster.slot;
      const span = distance(home, plan.dash);
      const limit = isHuntBoss(species) ? 282 : 233;
      const ratio = span > limit ? limit / span : 1;
      Object.assign(monster, bounded({
        x: home.x + (plan.dash.x - home.x) * ratio,
        y: home.y + (plan.dash.y - home.y) * ratio,
      }, MAPS[monster.mapId]));
    }
    monster.staggerUntil = now + plan.staggerMs;
    monster.lastResolvedAt = now;
    if (monster.story && plan.dash && !landed && eligible.some(player => player.id === monster.owner)) {
      if (monster.story === 'pressure') {
        monster.pressureReadyUntil = now + 4550;
        monster.staggerUntil = Math.max(monster.staggerUntil, monster.pressureReadyUntil);
        plan.hint = 'Vòng đồng mắc rồi. Mở van giảm áp ở bờ khô.';
        note(plan.hint, monster.owner);
      } else if (monster.story === 'escort' && !monster.storyDodged) {
        monster.storyDodged = true;
        note('Đã né cú vồ. Hạ Lang Sương để mở đường.', monster.owner);
      }
    }
    monster.countered = new Set();
    monster.attackAt = now;
    monster.lastPattern = plan.name;
    if (monster.owner && isPersonalTrialEncounter(monster.story)) {
      const owner = eligible.find(player => player.id === monster.owner);
      if (owner && !owner.deadUntil) {
        const missedByMovement = plan.dodgeMirage && plan.targetId === owner.id && plan.threatened &&
          distance(plan.targetStart, owner) >= 14 && !landed;
        campaignPracticeResolved(owner, monster, plan.name,
          monster.story === 'mist-echo-practice' ? !missedByMovement : landed, absorbed, context(owner));
      }
    }
    monster.bossHint = plan.hint;
    monster.nextBite = monster.staggerUntil + 320;
    monster.patternIndex = (monster.patternIndex || 0) + 1;
    monster.intent = null;
  }

  function actMonster(monster, candidates, seconds) {
    const species = MONSTERS[monster.kind];
    const patternSpecies = monster.story === 'escort' ? { ...species, behavior: 'charged' } : species;
    const eligible = candidates.filter(player => visibleMonster(player, monster) &&
      !player.deadUntil && !player.trial && !inSanctuary(player));
    monster.moving = false;
    if (monster.intent) {
      if (monster.intent.resolvesAt <= now) resolveEncounter(monster, species, eligible);
      return;
    }
    if (monster.staggerUntil > now) return;
    if (monster.swingAt) {
      if (monster.swingAt <= now) {
        for (const player of eligible) {
          if (distance(monster, player) <= monster.radius) hurt(player, species.attack, monster, true);
        }
        monster.swingAt = 0;
        monster.attackAt = now;
        monster.nextBite = now + 1500;
      }
      return;
    }
    if (combatStatuses.has(monster, 'freeze', now)) return;
    let target;
    let closest = Infinity;
    const patternRange = encounterRange(monster.kind, patternSpecies);
    const awareness = Math.max(species.rank === 'boss' ? 195 : 167, patternRange + 22);
    const leash = isHuntBoss(species) ? 310 : 254;
    if (distance(monster, monster.slot) < leash) {
      for (const player of eligible) {
        const span = distance(monster, player);
        const reach = monster.contributors.has(characterKey(player)) ? 330 : awareness;
        if (span < closest && span < reach) { closest = span; target = player; }
      }
    }
    if (target && patternRange && closest <= patternRange && monster.nextBite <= now) {
      const plan = planEncounter(monster, target, patternSpecies);
      if (isDuocThuyenStory(monster.story)) target.dialogue = null;
      monster.facing = target.x < monster.x ? -1 : 1;
      const threatened = plan.zones.some(zone => inEncounterZone(zone, target));
      monster.intent = { ...plan, targetId: target.id, targetStart: { x: target.x, y: target.y },
        threatened, resolvesAt: now + plan.windup };
      if (plan.mirage) createMirages(monster, target, plan);
    } else if (target && closest > 43) {
      const slowScale = monster.slowUntil > now ? .5 : combatStatuses.has(monster, 'chill', now) ? .85 : 1;
      const speed = species.speed * slowScale;
      moveTo(monster, target, speed, seconds);
      monster.moving = true;
    } else if (target && !patternRange && monster.nextBite <= now) {
      if (species.rank === 'boss' || species.rank === 'elite') {
        monster.swingAt = now + (species.rank === 'boss' ? 970 : 760);
        monster.radius = species.rank === 'boss' ? 105 : 80;
      } else {
        monster.nextBite = now + 1390;
        monster.attackAt = now;
        hurt(target, species.attack, monster, true);
      }
    } else if (!target && distance(monster, monster.slot) > 3) {
      moveTo(monster, monster.slot, 82, seconds);
      monster.moving = true;
    } else if (!target && (monster.contributors.size || monster.patternIndex)) {
      combatStatuses.clear(monster);
      clearMirages(monster);
      monster.contributors.clear();
      monster.contribution?.clear();
      monster.crowdUntil = undefined;
      monster.crowdAttackers = undefined;
      monster.maxHp = monster.baseHp;
      monster.hp = monster.maxHp;
      monster.patternIndex = 0;
      monster.phaseReached = undefined;
      if (isDuocThuyenStory(monster.story)) monster.lastPattern = null;
      monster.bossHint = null;
      monster.nextBite = now + 620;
    }
  }

  function updateHuntDensity(fighters) {
    for (const { home, extras } of huntPacks) {
      const population = fighters.filter(player => !inSanctuary(player) &&
        distanceSquared(player, home) <= CROWD_HUNT_RADIUS ** 2).length;
      const needed = crowdHuntExtras(population);
      const delay = crowdHuntRespawn(population);
      home.crowdDelay = delay;
      for (const [index, slot] of extras.entries()) {
        slot.crowdDelay = delay;
        const enabled = index < needed;
        if (enabled && !slot.enabled && !slot.live && !slot.respawnAt) {
          slot.respawnAt = now + 250 * (index + 1);
        }
        slot.enabled = enabled;
        if (!enabled && population === 0 && slot.live?.contributors.size === 0 &&
            !(slot.live.attackAt > now - 5000)) {
          monsters.delete(slot.live.id);
          slot.live = null;
        }
      }
    }
  }

  function step(time, seconds) {
    now = time;
    tick++;
    crowdIndex = undefined;
    groundLoot.expire(now);
    effects = effects.filter(entry => entry.expiresAt > now);
    combatStatuses.step(now, target => target.progress
      ? target.active && !target.deadUntil && !inSanctuary(target)
      : monsters.get(target.id) === target,
    tickStatusDamage, (target, statusId) => statusEffect(target, statusId, 'end'));
    const nearby = new Map();
    for (const player of players.values()) {
      if (!player.active) continue;
      if (player.deadUntil) {
        removeStoryEncounter(player);
        if (player.deadUntil <= now) {
          measure?.({ reviveHp: player.maxHp });
          resetPosition(player);
          effect(player.progress.mapId, 'respawn', { x: player.x, y: player.y, actorId: player.id });
        }
        continue;
      }
      const map = mapOf(player);
      const beforeX = player.x;
      const beforeY = player.y;
      player.energy = Math.min(PLAYER_LIMITS.energyMax, player.energy + PLAYER_LIMITS.energyRegen * seconds);
      const safe = inSanctuary(player) && !player.trial;
      if (safe) player.hp = Math.min(player.maxHp, player.hp + 40 * seconds);
      const speed = PLAYER_LIMITS.moveSpeed * (!safe && player.slowUntil > now ? .7 : 1) * advanced.moveScale(player, now);
      let destination;
      if (!advanced.rooted(player, now) && now - player.lastDirection < 950 && (player.direction.x || player.direction.y)) {
        const { x, y } = player.direction;
        Object.assign(player, bounded({ x: player.x + x * speed * seconds, y: player.y + y * speed * seconds }, map));
        if (x) player.facing = Math.sign(x);
      } else if (!advanced.rooted(player, now) && player.destination) {
        destination = player.destination;
        moveTo(player, destination, speed, seconds);
        if (distance(player, destination) < 1) player.destination = null;
      }
      if (!player.trial && (player.x !== beforeX || player.y !== beforeY)) {
        const gate = walkGates.get(map.id).find(point => {
          const radiusSquared = point.walkRadius ** 2;
          return distanceSquared(player, point) <= radiusSquared &&
            (beforeX - point.x) ** 2 + (beforeY - point.y) ** 2 > radiusSquared &&
            (!destination || distanceSquared(destination, point) <= radiusSquared);
        });
        if (gate) campaignInput(player, 'interact', gate.id, context(player));
      }
      advancePathPreview(player);
      if (player.trial) advanceTrial(player, context(player));
      else if (player.progress.realm === 0 && player.progress.quest === 1) advanceEscort(player, seconds, context(player));
      else player.escort = null;
      if (player.questHold || player.actOneWater || player.duocActivity) advanceQuestMechanics(player, context(player));
      syncStoryEncounter(player);
      advanced.step(player, now);
      if ((player.progress.mapId === map.id ? safe : inSanctuary(player)) || player.trial) divine.clear(player);
      else divine.step(player, now);
      stepBasic(player);
      if (player.trial) continue;
      const list = nearby.get(player.progress.mapId);
      if (list) list.push(player);
      else nearby.set(player.progress.mapId, [player]);
    }

    for (const monster of monsters.values()) {
      if (monster.mirage) advanceMirage(monster, seconds);
      else actMonster(monster, nearby.get(monster.mapId) || [], seconds);
    }
    for (const player of players.values()) {
      if (player.practiceEcho) stepPracticeEcho(player);
      if (player.active && !player.deadUntil && player.martialCombat?.zone) advanced.stepZone(player, now);
      if (player.active && !player.deadUntil && player.martialCombat?.awake) advanced.stepAwakeZones(player, now);
      if (player.active && !player.deadUntil && player.martialCombat?.late) advanced.stepLateZones(player, now);
    }
    if (now >= nextHuntDensityCheck) {
      updateHuntDensity(nearby.get(MAP.id) ?? []);
      nextHuntDensityCheck = now + CROWD_REFRESH_MS;
    }
    for (const slot of slots) {
      if (slot.respawnAt && slot.respawnAt <= now && (!slot.extraHunt || slot.enabled)) spawn(slot);
    }
  }

  function playerView(player) {
    return {
      id: player.id, number: player.number, name: player.name, x: integer(player.x), y: integer(player.y), facing: player.facing,
      level: levelOf(player), hp: integer(player.hp), maxHp: player.maxHp, energy: integer(player.energy),
      xp: player.progress.xp, kills: player.progress.kills, essence: player.progress.essence, path: combatPath(player),
      shield: player.shieldUntil > now ? player.shield : 0,
      slowRemaining: Math.max(0, player.slowUntil - now),
      statuses: combatStatuses.view(player, now),
      reviveIn: Math.max(0, player.deadUntil - now),
    };
  }

  // Only the owner needs the timing of passive effects, including on frames without campaign data.
  function conditionView(player) {
    if (player.deadUntil > now) return;
    const state = player.martialCombat;
    const late = state?.late;
    const safe = !player.trial && inSanctuary(player);
    const active = {};
    const timed = (id, end) => {
      if (end > now) active[id] = Math.ceil(end - now);
    };
    if (safe) active.rest = true;
    if (!safe) timed('slow', player.slowUntil);
    if (player.shield > 0) {
      timed('shield', player.shieldUntil);
      timed('counter', player.martialWard?.expiresAt);
    }
    timed('purity', player.purityUntil);
    const ward = player.purifyWard;
    if (ward?.caster.active && ward.caster.progress.mapId === player.progress.mapId) timed('cleanse', ward.expires);
    timed('protection', player.divineAffliction?.expires);
    timed('earth', player.divineState?.ward?.expires);
    if (state) {
      timed('guard', Math.max(state.guard?.expiresAt ?? 0, late?.guard?.expiresAt ?? 0));
      timed('charge', state.charge?.expiresAt);
      timed('breath', state.breath?.expiresAt);
      timed('wardCut', late?.wardCut?.expiresAt);
      timed('focus', state.awake?.focusUntil);
      timed('haste', Math.max(state.hasteUntil ?? 0, late?.hasteUntil ?? 0));
      if (advanced.rooted(player, now)) {
        timed('root', Math.max(state.awake?.rootUntil ?? 0, state.guard?.expiresAt ?? 0, late?.guard?.expiresAt ?? 0,
          state.pending?.skill.id === 'chan_bo_khai_lo' ? state.pending.readyAt : 0));
      }
    }
    return Object.keys(active).length ? active : undefined;
  }

  function monsterView(monster, viewerId) {
    const species = MONSTERS[monster.kind];
    return {
      id: monster.id, kind: monster.kind, name: monster.name, x: integer(monster.x), y: integer(monster.y), story: monster.story || undefined,
      element: MONSTER_ELEMENT[monster.kind],
      facing: monster.facing, hp: monster.body?.hp ?? monster.hp, maxHp: monster.maxHp, moving: monster.moving,
      mirage: monster.mirage || undefined,
      mirageHidden: monster.mirages?.size > 0 || undefined,
      revealedFor: Math.max(0, Math.max(monster.revealUntil ?? 0, monster.revealBy?.get(viewerId) ?? 0) - now) || undefined,
      sprite: species.sprite, artFamily: species.artFamily, rank: species.rank,
      phase: encounterPhase(monster), phaseName: encounterPhaseName(monster),
      phaseCount: encounterPhaseCount(monster) ?? species.phaseCount,
      recommendedRealm: species.recommendedRealm,
      armored: armorMultiplier(monster, now) < 1,
      slowRemaining: monster.slowUntil > now ? Math.ceil(monster.slowUntil - now) : undefined,
      statuses: combatStatuses.view(monster, now),
      windup: Math.max(0, (monster.intent?.resolvesAt || monster.swingAt || 0) - now), radius: monster.radius,
      intent: monster.intent ? {
        name: monster.intent.name, hint: monster.intent.hint, phaseName: monster.intent.phaseName,
        remainingMs: Math.max(0, monster.intent.resolvesAt - now),
        windup: monster.intent.windup, zones: monster.intent.zones,
      } : null,
      bossHint: monster.bossHint || species.bossHint,
      exposedFor: Math.max(0, (monster.staggerUntil || 0) - now),
      attackAge: monster.attackAt && now - monster.attackAt < 590 ? now - monster.attackAt : null,
    };
  }

  function effectView({ expiresAt, startedAt, audience, mapId, sourceSpecies, sourcePlayerId, ...event }) {
    return { ...event, age: now - startedAt };
  }

  function crowdRegion(mapId) {
    if (!crowdIndex) {
      const byRegion = new Map();
      const regionFor = id => {
        let region = byRegion.get(id);
        if (!region) byRegion.set(id, region = {
          players: [], playerCells: new Map(), playerViews: new Map(),
          monsters: [], normalMonsters: [], normalMonsterCells: new Map(), normalHuntViews: new Map(),
          soloMonsters: new Map(), monsterViews: new Map(),
          effects: new Map(), personalEffects: new Map(), warnings: [], effectViews: new Map(),
        });
        return region;
      };
      for (const player of players.values()) {
        if (!player.active || player.trial) continue;
        const region = regionFor(player.progress.mapId);
        region.players.push(player);
        region.playerViews.set(player.id, playerView(player));
        append(region.playerCells, crowdCell(player), player);
      }
      for (const monster of monsters.values()) {
        const region = regionFor(monster.mapId);
        if (monster.owner) append(region.soloMonsters, monster.owner, monster);
        else if (MONSTERS[monster.kind].rank === 'normal') {
          region.normalMonsters.push(monster);
          append(region.normalMonsterCells, crowdCell(monster), monster);
        }
        else region.monsters.push(monster);
        region.monsterViews.set(monster.id, monsterView(monster));
      }
      for (const event of effects) {
        const region = regionFor(event.mapId);
        if (event.audience) {
          append(region.personalEffects, event.audience, event);
          continue;
        }
        if (event.kind === 'monsterCast' || event.kind === 'phase') {
          region.warnings.push(event);
          continue;
        }
        const { actorId, targetId, sourcePlayerId } = event;
        if (players.has(actorId)) append(region.personalEffects, actorId, event);
        if (targetId !== actorId && players.has(targetId)) append(region.personalEffects, targetId, event);
        if (sourcePlayerId !== actorId && sourcePlayerId !== targetId && players.has(sourcePlayerId)) {
          append(region.personalEffects, sourcePlayerId, event);
        }
        if (point(event)) append(region.effects, crowdCell(event), event);
      }
      crowdIndex = byRegion;
    }
    return crowdIndex.get(mapId);
  }

  function crowdPlayers(self, region) {
    if (self.trial || !region) return [self];
    const limit = region.players.length >= LARGE_CROWD ? LARGE_CROWD_PEERS : CROWD_PEERS;
    if (region.players.length <= limit) {
      return self.active ? region.players : [self, ...region.players];
    }
    const nearby = [];
    for (const group of crowdNeighbors(region.playerCells, self)) {
      // Rotate the starting offset by viewer so a packed cell has bounded,
      // stable views without showing the same dozen neighbors to everyone.
      const start = self.number % group.length;
      for (let offset = 0; offset < Math.min(group.length, limit + 1); offset++) {
        const player = group[(start + offset) % group.length];
        if (player === self) continue;
        const span = distanceSquared(self, player);
        if (span <= CROWD_RADIUS ** 2) nearby.push({ player, span });
      }
    }
    nearby.sort((a, b) => a.span - b.span || a.player.number - b.player.number);
    return [self, ...nearby.slice(0, limit).map(({ player }) => player)];
  }

  function localCrowdNormals(self, region) {
    const local = [];
    for (const cell of crowdNeighbors(region.normalMonsterCells, self)) {
      for (const monster of cell) if (distanceSquared(self, monster) <= CROWD_RADIUS ** 2) local.push(monster);
    }
    return local;
  }

  function nearestCrowdNormals(self, region) {
    const cellX = Math.floor(self.x / LARGE_CROWD_HUNT_CELL);
    const cellY = Math.floor(self.y / LARGE_CROWD_HUNT_CELL);
    const key = cellX + ':' + cellY;
    let neighborhood = region.normalHuntViews.get(key);
    if (!neighborhood) {
      const center = {
        x: (cellX + .5) * LARGE_CROWD_HUNT_CELL,
        y: (cellY + .5) * LARGE_CROWD_HUNT_CELL,
      };
      const sorted = region.normalMonsters.map(monster => ({ monster, fromCenter: distance(monster, center) }))
        .sort((a, b) => a.fromCenter - b.fromCenter);
      neighborhood = { center, sorted };
      region.normalHuntViews.set(key, neighborhood);
    }
    const offset = distance(self, neighborhood.center);
    const nearest = [];
    let cutoff = LARGE_CROWD_HUNT_RADIUS;
    for (const { monster, fromCenter } of neighborhood.sorted) {
      // Once the lower-bound distance is outside the cutoff, every
      // remaining candidate is farther away than the current twelve.
      if (fromCenter > cutoff + offset) break;
      const span = distanceSquared(self, monster);
      if (span > cutoff ** 2) continue;
      const index = nearest.findIndex(candidate => span < candidate.span);
      if (index < 0) nearest.push({ monster, span });
      else nearest.splice(index, 0, { monster, span });
      if (nearest.length >= LARGE_CROWD_NORMALS) {
        nearest.length = LARGE_CROWD_NORMALS;
        cutoff = Math.sqrt(nearest.at(-1).span);
      }
    }
    return nearest.map(({ monster }) => monster);
  }

  function crowdMonsters(self, region) {
    if (!region) return [];
    const normals = region.players.length >= LARGE_CROWD ?
      nearestCrowdNormals(self, region) : localCrowdNormals(self, region);
    // The hunt guide uses public boss IDs and the owner needs their entire
    // private encounter, even while moving toward it from outside the view.
    return [...region.monsters, ...(region.soloMonsters.get(self.id) ?? []), ...normals];
  }

  function crowdMonsterView(monster, region, viewerId) {
    const shared = region.monsterViews.get(monster.id);
    const privateReveal = (monster.revealBy?.get(viewerId) ?? 0) - now;
    return privateReveal > (shared.revealedFor ?? 0) ? { ...shared, revealedFor: privateReveal } : shared;
  }

  function crowdEffectView(event, region) {
    let view = region.effectViews.get(event.id);
    if (!view) region.effectViews.set(event.id, view = effectView(event));
    return view;
  }

  function crowdEffects(self, region) {
    if (!region) return [];
    const personal = region.personalEffects.get(self.id) ?? [];
    if (self.trial) return personal.filter(event => event.audience === self.id);
    const visible = event => !hidesPublicMonster(self, event.sourceSpecies);
    const limit = region.players.length >= LARGE_CROWD ? LARGE_CROWD_COSMETICS : CROWD_COSMETICS;
    const cellLimit = region.players.length >= LARGE_CROWD ? LARGE_CROWD_COSMETICS : CROWD_EFFECTS_PER_CELL;
    const cosmetic = [];
    for (const cell of crowdNeighbors(region.effects, self)) {
      for (let index = Math.max(0, cell.length - cellLimit); index < cell.length; index++) {
        const event = cell[index];
        if (visible(event) && distanceSquared(self, event) <= CROWD_RADIUS ** 2) cosmetic.push(event);
      }
    }
    cosmetic.sort((a, b) => a.id - b.id);
    const selected = new Set([...cosmetic.slice(-limit), ...region.warnings.filter(visible),
      ...personal.filter(event => event.audience === self.id || visible(event))]);
    return [...selected].sort((a, b) => a.id - b.id);
  }

  function snapshot(self, { crowded = false, includeCampaign = true } = {}) {
    const map = mapOf(self);
    const { id, name, theme, width, height, sanctuary, districts, city, settlement, huntMapId, townMapId } = map;
    const skills = visibleSkills(self, now, advanced.canRecast);
    const campaign = includeCampaign ? campaignView(self, skills, now) : undefined;
    if (campaign && playtest) {
      campaign.playtest = { swordHint: Boolean(playtest.swordHint) };
      if (self.practiceEnabled) campaign.practice = practiceView(self, now,
        skillDamage(self, 'strike', SKILLS.strike), skillDamage(self, 'pulse', SKILLS.pulse), splashRadiusFor(SKILLS.pulse));
    }
    if (campaign) campaign.markers.push(...groundLoot.viewFor(self, now));
    const region = crowded ? crowdRegion(id) : undefined;
    const visiblePlayers = crowded ? crowdPlayers(self, region) : [...players.values()].filter(p =>
      p === self || (p.active && !p.trial && !self.trial && p.progress.mapId === id));
    const heal = Object.values(skills).find(skill => skill.id === 'heal');
    const selfHeal = heal && !self.pathPreview ? healRestriction(self, heal, now) : undefined;
    const healTargets = heal?.aim === 'ally' ? visiblePlayers.filter(player =>
      supportTarget(self, player.id, heal.range) && !healRestriction(self, heal, now, player)).map(player => player.id) : undefined;
    const visibleMonsters = self.trial ? [] : (crowded ? crowdMonsters(self, region) : [...monsters.values()])
      .filter(monster => visibleMonster(self, monster));
    const visibleEffects = crowded ? crowdEffects(self, region) : effects.filter(event => event.mapId === id && (
      event.audience === self.id ||
      (!event.audience && !self.trial && !hidesPublicMonster(self, event.sourceSpecies))
    ));
    return {
      tick, map: { id, name, theme, width, height, sanctuary, districts,
        ...(city ? { city } : {}), ...(settlement ? { settlement, huntMapId } : {}), ...(townMapId ? { townMapId } : {}) }, self: self.id,
      ...(crowded ? { playerCount: self.trial ? 1 : (region?.players.length ?? 0) + Number(!self.active) } : {}),
      conditions: conditionView(self),
      skillRestrictions: { combat: combatRestriction(self), selfHeal, healTargets },
      players: visiblePlayers.map(player => region?.playerViews.get(player.id) ?? playerView(player)),
      monsters: visibleMonsters.map(monster =>
        region ? crowdMonsterView(monster, region, self.id) : monsterView(monster, self.id)),
      cooldowns: Object.fromEntries(Object.entries(skills).map(([slot, skill]) => {
        const cooldown = self.pathPreview ? self.pathPreview.cooldown[slot] :
          skill.advanced ? self.martialCooldown[skill.id] : self.cooldown[skill.id];
        return [slot, !self.pathPreview && self.progress.realm >= 3 && advanced.canRecast(self, skill.id, now) ? 0 : Math.max(0, (cooldown ?? 0) - now)];
      })),
      effects: visibleEffects.map(event => region ? crowdEffectView(event, region) : effectView(event)),
      feed: reports.filter(entry => entry.audience === self.id || (!entry.audience && (!entry.mapId || entry.mapId === id))).slice(-5)
        .map(({ id: reportId, text, code }) => code ? { id: reportId, text, code } : { id: reportId, text }),
      ...(includeCampaign ? { campaign } : {}),
    };
  }

  function remove(player) {
    crowdIndex = undefined;
    clearCombat(player);
    combatStatuses.clear(player);
    removeStoryEncounter(player);
    return players.delete(player.id);
  }

  return { addPlayer, connect, disconnect, input, snapshot, step, remove };
}
