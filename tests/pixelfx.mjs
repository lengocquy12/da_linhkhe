import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MONSTERS, PATHS } from '../campaign-data.mjs';
import { encounterPhaseCount, planEncounter } from '../encounters.mjs';
import {
  drawContactPixelFx, drawMartialPixelFx, drawMonsterZonePixelFx, drawPickupPixelFx, drawRespawnPixelFx,
  drawVanishPixelFx, monsterZonePixelFx, SCHOOL_FX,
} from '../public/combat-pixelfx.mjs';
import { drawPixelSkill } from '../public/pixel-effects.mjs';
import { PIXELFX_ATLASES, PIXELFX_CLIPS, PIXELFX_FRAME_COUNT, PIXELFX_FRAME_GAP } from '../public/pixelfx-atlases.mjs';

const atlases = {};
for (const [sheet, route] of Object.entries(PIXELFX_ATLASES)) {
  const png = readFileSync(new URL('../public' + route, import.meta.url));
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(png[25], 6, sheet + ' uses transparency');
  atlases[sheet] = { sheet, complete: true, naturalWidth: png.readUInt32BE(16), naturalHeight: png.readUInt32BE(20) };
}

for (const [name, { sheet, columns, x, y, width, height }] of Object.entries(PIXELFX_CLIPS)) {
  assert.ok(width > 0 && height > 0 && columns > 0, name);
  const lastRow = Math.floor((PIXELFX_FRAME_COUNT - 1) / columns);
  assert.ok(x + columns * (width + PIXELFX_FRAME_GAP) <= atlases[sheet].naturalWidth, name);
  assert.ok(y + (lastRow + 1) * (height + PIXELFX_FRAME_GAP) <= atlases[sheet].naturalHeight, name);
}

function canvas() {
  const calls = [];
  const stack = [];
  const ctx = { globalAlpha: 1 };
  ctx.save = () => stack.push(ctx.globalAlpha);
  ctx.restore = () => { ctx.globalAlpha = stack.pop(); };
  for (const method of ['beginPath', 'moveTo', 'lineTo', 'closePath', 'translate', 'rotate', 'scale', 'fillRect',
    'arc', 'ellipse', 'fill', 'stroke', 'clip', 'drawImage']) {
    ctx[method] = (...args) => calls.push([method, ...args]);
  }
  return { ctx, calls, stack };
}

const common = { x: 540, y: 429, fromX: 460, fromY: 382, radius: 85, id: 4 };
assert.deepEqual(Object.keys(SCHOOL_FX), Object.keys(PATHS));
const classClips = new Set();
for (const path of Object.keys(PATHS)) {
  for (const [kind, age, life] of [['strike', 120, 480], ['pulse', 235, 900], ['heal', 190, 1080]]) {
    const { ctx, stack } = canvas();
    const sprites = [];
    drawPixelSkill(ctx, { ...common, kind }, age, life, path, '#e3eaca', false, (...args) => sprites.push(args));
    assert.equal(sprites.length, 1, path + ' ' + kind);
    const [clip, progress, x, y] = sprites[0];
    assert.equal(clip, SCHOOL_FX[path][kind].clip);
    assert.equal(PIXELFX_CLIPS[clip].sheet, 'player');
    assert.ok(progress >= 0 && progress < 1);
    assert.equal(x, common.x);
    assert.ok(Math.abs(y - common.y) <= 65);
    assert.equal(stack.length, 0);
    classClips.add(clip);
  }

  const stamps = [];
  drawMartialPixelFx({ ...common, path, shape: 'circle', stage: 'impact', duration: 500,
    centers: [{ x: 484, y: 410 }, { x: 557, y: 468 }] }, 90, (...args) => stamps.push(args));
  assert.deepEqual(stamps.map(([, , x]) => x), [484, 557], path + ' uses the points supplied by the cast');
  for (const [name] of stamps) assert.equal(PIXELFX_CLIPS[name].sheet, 'player');

  drawMartialPixelFx({ ...common, path, stage: 'windup' }, 90, () => assert.fail('Impact art must await release'));
  drawMartialPixelFx({ ...common, path, stage: 'false' }, 90, () => assert.fail('A mirage keeps its own tell'));
}
assert.equal(classClips.size, 18);

const bossClips = new Set();
const huntClips = new Set();
const shapes = new Set();
function firstClip(calls) {
  const [, atlas, sx, sy] = calls.find(([method]) => method === 'drawImage');
  const match = Object.entries(PIXELFX_CLIPS).find(([, clip]) =>
    clip.sheet === atlas.sheet && clip.x === sx && clip.y === sy);
  assert.ok(match, 'Expected the first frame of a clip');
  huntClips.add(match[0]);
  return match[0];
}

for (const [species, stats] of Object.entries(MONSTERS)) {
  const { rank } = stats;
  const subject = { ...common, species, rank };
  const particles = [];
  drawVanishPixelFx(subject, .1, () => assert.fail('Death particles should follow the strike'));
  drawVanishPixelFx(subject, .35, name => particles.push(name));
  assert.deepEqual(particles, [rank === 'normal' ? 'poof' : 'scatter']);
  huntClips.add(particles[0]);
  const spawn = canvas();
  assert.ok(drawRespawnPixelFx(spawn.ctx, atlases, subject, 0));
  assert.equal(firstClip(spawn.calls), rank === 'normal' ? 'gather' : 'portal');
  assert.equal(drawRespawnPixelFx(spawn.ctx, {}, subject, .3), false);
  const caster = { kind: species, x: 400, y: 400, hp: stats.hp, maxHp: stats.hp };
  const phaseCount = encounterPhaseCount(caster) || 1;
  for (let phaseReached = 1; phaseReached <= phaseCount; phaseReached++) {
    for (let patternIndex = 0; patternIndex < 2; patternIndex++) {
      const plan = planEncounter({ ...caster, phaseReached, patternIndex }, { x: 534, y: 427 }, stats);
      if (!plan && rank === 'normal') {
        const { ctx, calls, stack } = canvas();
        const fx = { ...common, species, kind: 'hurt' };
        assert.equal(drawContactPixelFx(ctx, atlases, fx, 0), true, species);
        firstClip(calls);
        assert.equal(drawContactPixelFx(ctx, atlases, fx, 340), false);
        assert.equal(drawContactPixelFx(ctx, {}, fx, 0), false);
        assert.equal(stack.length, 0);
        break;
      }
      assert.ok(plan?.zones?.length, species);
      for (const zone of plan.zones) {
        const name = monsterZonePixelFx(species, zone, stats.artFamily);
        assert.ok(PIXELFX_CLIPS[name], species + ' ' + plan.name + ' ' + zone.shape);
        if (rank.includes('boss')) bossClips.add(name);
        else huntClips.add(name);
        shapes.add(zone.shape);

        const { ctx, calls, stack } = canvas();
        assert.equal(drawMonsterZonePixelFx(ctx, atlases, name, zone, .2), true, species);
        assert.deepEqual(calls[0], ['clip', 'evenodd'], 'Any safe space inside the warning remains clear');
        const [draw, atlas, , , , , x, y, width, height] = calls[1];
        assert.equal(draw, 'drawImage');
        assert.equal(atlas.sheet, PIXELFX_CLIPS[name].sheet);
        assert.ok(width > 0 && height > 0 && y < 0);
        if (zone.shape === 'lane') assert.deepEqual([x, y, width, height], [0, -zone.width / 2, zone.length, zone.width]);
        if (zone.shape === 'ring') assert.deepEqual([x, y, width, height], [-zone.radius, -zone.radius, 2 * zone.radius, 2 * zone.radius]);
        assert.equal(stack.length, 0);
        assert.equal(ctx.globalAlpha, 1);
      }
    }
  }
}
assert.deepEqual(shapes, new Set(['circle', 'cone', 'lane', 'ring']));
assert.ok(bossClips.size >= 18, 'Boss themes should produce distinct attacks');
const unloaded = canvas();
assert.equal(drawMonsterZonePixelFx(unloaded.ctx, {}, 'whirlpool', { shape: 'ring', radius: 90 }, .3), false);
assert.equal(drawContactPixelFx(unloaded.ctx, atlases, { kind: 'hurt', x: 2, y: 5 }, 30), false,
  'Zone and trial damage should not trigger a second direct hit');
assert.equal(drawPickupPixelFx(unloaded.ctx, {}, common, .2), false);
assert.ok(!unloaded.calls.some(([method]) => method === 'drawImage'));

const revived = canvas();
assert.ok(drawRespawnPixelFx(revived.ctx, atlases, { ...common, kind: 'respawn' }, 0));
assert.equal(firstClip(revived.calls), 'revive');
for (const [rarity, name] of Object.entries({ common: 'collect', uncommon: 'collectJade', rare: 'collectGold' })) {
  const { ctx, calls } = canvas();
  const collector = { x: common.x + 42, y: common.y };
  const fx = { ...common, kind: 'loot', rarity };
  assert.ok(drawPickupPixelFx(ctx, atlases, fx, 0, collector));
  assert.equal(firstClip(calls), name);
  assert.ok(drawPickupPixelFx(ctx, atlases, fx, .8, collector));
  assert.deepEqual(calls.filter(([method]) => method === 'translate').map(([, x]) => x), [common.x, collector.x]);
}
for (const [name, clip] of Object.entries(PIXELFX_CLIPS)) {
  if (clip.sheet === 'hunt') assert.ok(huntClips.has(name), 'Unused hunt animation ' + name);
}
console.log('PixelFX covers all schools, monster attacks, deaths, respawns and three pickup rarities.');
