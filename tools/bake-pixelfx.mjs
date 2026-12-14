import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';

const checkout = process.argv[2];
if (!checkout) throw new Error('Usage: node tools/bake-pixelfx.mjs <PixelFX checkout>');

const load = file => import(pathToFileURL(resolve(checkout, file)).href);
const { createFrame, clearFrame, createFx, composite } = await load('src/core/index.js');
const { encodePNG } = await load('tools/lib/png.mjs');

const jade = ['#234236', '#2f6951', '#439773', '#73cba2', '#b9efce', '#e6ffeb', '#fff9df'];
const starlight = ['#102138', '#1f3f66', '#2b5f94', '#3d8db4', '#65cddd', '#a6eff5', '#dcfcf2', '#ffffff'];
const healing = ['#0b2b24', '#18543c', '#24784d', '#39995d', '#67c988', '#a4e9aa', '#ddfacc', '#ffffe7'];
const amber = ['#311b1a', '#663924', '#9d572a', '#c67e39', '#efac58', '#ffd687', '#fff1b9', '#fffce4'];
const vermilion = ['#36192b', '#632539', '#a03947', '#d55a55', '#ef8069', '#ffc58a', '#ffe5b0', '#fff6db'];
const lilac = ['#261e43', '#433368', '#654b95', '#8a68bf', '#ab89dc', '#d5baf8', '#efe0ff', '#fff8ed'];
const wind = ['#2b4760', '#426a82', '#6aa1ae', '#9dd1d2', '#c4e6e1', '#effcf1'];
const pearl = ['#3b2e2d', '#705b46', '#b29a69', '#dec393', '#eed5a0', '#fff0c2', '#fff9da', '#ffffff'];
// Blink and beam particles use the actor's height even when its silhouette is empty.
const emptyBody = { x: -14, y: -52, w: 28, h: 52, mask: { w: 28, h: 52, data: new Uint8Array(28 * 52) } };

// Sample the useful portion of each animation in upstream seconds. Pivot offsets are relative to meta.origin.
const sheets = {
  player: {
    slash: { id: 'melee/sword-slash', time: [.022, .445], pivot: [26, -29], options: { palette: jade, light: .38 } },
    orb: { id: 'arcane/arcane-orb', time: [0, .765], pivot: [0, -52], options: { palette: starlight, light: .35 }, layer: 'front' },
    pulse: { id: 'arcane/mana-burst', time: [.231, 1.464], options: { palette: starlight, light: .4 } },
    heal: { id: 'holy/heal-aoe', time: [.36, 2.565], options: { palette: healing, reach: 65, light: .42 } },
    hit: { id: 'impacts/hit-spark', time: [.019, .424], pivot: [0, -20], options: { light: .45 } },
    bladeWheel: { id: 'melee/spin-slash', time: [.08, .72], options: { palette: jade, radius: 59, light: .35 } },
    swordWard: { id: 'holy/divine-shield', time: [.05, 1.45], options: { palette: jade, radius: 36, light: .32 }, layer: 'front' },
    frostLance: { id: 'ice/ice-lance', time: [0, .73], options: { length: 37, light: .34 } },
    thunderclap: { id: 'lightning/thunderclap', time: [.133, 1.4], options: { palette: starlight, reach: 88, light: .32 } },
    charge: { id: 'arcane/spell-charge', time: [.15, 1.48], pivot: [15, -22], options: { palette: starlight, light: .35 } },
    blunt: { id: 'impacts/blunt-hit', time: [.027, .83], pivot: [0, -22], options: { palette: amber, light: .43 } },
    slam: { id: 'impacts/ground-slam', time: [.05, 1.8], options: { palette: amber, reach: 91, light: .38 } },
    bracer: { id: 'impacts/shield-block', time: [.04, .94], pivot: [3, -24], options: { palette: amber, light: .33 } },
    sealFire: { id: 'fire/flame-pillar', time: [.59, 1.9], options: { palette: vermilion, height: 69, light: .38 } },
    seal: { id: 'shadow/hex-sigil', time: [1.35, 3.45], pivot: [0, -50], options: { palette: vermilion, light: .45 } },
    purify: { id: 'holy/holy-pillar', time: [.67, 2.86], options: { palette: amber, shafts: 4, light: .31 } },
    flagFlash: { id: 'holy/smite', time: [.52, 1.74], options: { palette: lilac, light: .42 } },
    formation: { id: 'arcane/magic-circle-cast', time: [1.09, 3.16], options: { palette: lilac, light: .4 } },
    rune: { id: 'arcane/rune-circle', time: [0, 2.6], options: { palette: lilac, light: .34 } },
    claw: { id: 'melee/claw-swipe', time: [.055, .72], pivot: [26, -31], options: { palette: healing, light: .33 } },
    feathers: { id: 'holy/feather-burst', time: [.08, 2.45], options: { palette: ['#33423c', '#58795b', '#8fba78', '#bfd793', '#eff1c1', '#ffffe4'], light: .38 } },
    bloom: { id: 'nature/healing-bloom', time: [.9, 2.89], options: { palette: healing, light: .45 } },
    thrust: { id: 'melee/thrust', time: [.046, .64], pivot: [42, -20], options: { palette: jade, reach: 69, light: .34 } },
    starFall: { id: 'arcane/star-fall', time: [.45, 2.18], options: { palette: starlight, light: .42 } },
    zap: { id: 'lightning/zap-hit', time: [.06, .82], options: { palette: starlight, light: .38 } },
  },
  terrain: {
    splash: { id: 'water/splash', time: [.17, 1.95], options: { stone: false, light: .44 } },
    waterJet: { id: 'water/water-jet', time: [.03, .92], options: { light: .37 } },
    whirlpool: { id: 'water/whirlpool', time: [.1, 1.6], options: { light: .4 } },
    wave: { id: 'water/wave-crash', time: [1.05, 2.67], options: { light: .4 } },
    roots: { id: 'nature/root-snare', time: [.27, 2.41], options: { light: .44 } },
    vine: { id: 'nature/vine-whip', time: [.41, 1.26], options: { light: .44 } },
    spores: { id: 'nature/spore-burst', time: [.74, 2.59], options: { palette: vermilion, light: .4 } },
    quake: { id: 'nature/quake', time: [.073, 2.05], options: { light: .35 } },
    spikes: { id: 'nature/earth-spike', time: [.44, 2.63], options: { light: .34 } },
    sweep: { id: 'melee/spear-sweep', time: [.065, .94], options: { palette: amber, light: .4 } },
  },
  energy: {
    shards: { id: 'ice/ice-shatter', time: [.69, 2.38], options: { palette: lilac, light: .44 } },
    beam: { id: 'arcane/arcane-beam', time: [.12, 1.0], options: { palette: lilac, light: .4 } },
    darkBurst: { id: 'shadow/dark-explosion', time: [.53, 2.65], options: { palette: lilac, light: .38 } },
    tendrils: { id: 'shadow/shadow-tendrils', time: [.38, 2.74], options: { light: .42 } },
    acid: { id: 'nature/acid-splash', time: [.31, 1.99], options: { light: .4 } },
    gale: { id: 'nature/leaf-storm', time: [.1, 2.15], options: { palette: wind, leaves: [...wind, ...wind], light: .48 } },
    lightning: { id: 'lightning/lightning-strike', time: [.764, 1.82], options: { light: .45 }, layer: 'front' },
    chain: { id: 'lightning/chain-lightning', time: [.36, 1.29], options: { light: .41 } },
    spiritFlame: { id: 'fire/spirit-flame', time: [.1, 2.05], options: { light: .39 } },
    frostGust: { id: 'ice/frost-breath', time: [.08, 1.14], options: { power: .88, light: .38 } },
  },
  hunt: {
    rake: { id: 'melee/claw-swipe', time: [.058, .63], pivot: [26, -24], options: { light: .38 } },
    thorn: { id: 'impacts/crit-hit', time: [.03, .68], pivot: [0, -26], options: { palette: healing, light: .4 } },
    crossCut: { id: 'melee/double-slash', time: [.06, .68], pivot: [34, -23], options: { palette: vermilion, light: .36 } },
    shade: { id: 'melee/scythe-reap', time: [.2, 1.35], pivot: [14, -22], options: { palette: lilac, light: .46 } },
    crush: { id: 'melee/hammer-smash', time: [.16, 1.42], options: { palette: amber, light: .45 } },
    frostRing: { id: 'ice/frost-nova', time: [.52, 2.28], options: { reach: 76, light: .38 } },
    fireBreath: { id: 'fire/fire-breath', time: [.08, 1.36], options: { light: .44 } },
    emberRing: { id: 'fire/fire-ring', time: [.46, 2.25], options: { reach: 68, light: .41 } },
    poof: { id: 'spawn/poof', time: [.025, 1.25], options: { palette: wind, light: .38 } },
    scatter: { id: 'arcane/blink-out', time: [.29, 1.24], options: { actor: emptyBody, palette: amber, light: .51 } },
    gather: { id: 'arcane/blink-in', time: [.052, 1.14], options: { actor: emptyBody, palette: starlight, light: .46 } },
    portal: { id: 'spawn/spawn-portal', time: [.095, 2.7], options: { palette: lilac, width: 36, light: .41 } },
    // Stop before the final burst, which needs a non-empty sprite outline.
    revive: { id: 'spawn/respawn-beam', time: [.25, 1.33], options: { actor: emptyBody, light: .43 } },
    collect: { id: 'pickups/collect-burst', time: [.025, 1.12], options: { palette: pearl, light: .42 } },
    collectJade: { id: 'pickups/collect-burst', time: [.025, 1.12], options: { palette: starlight, light: .48 } },
    collectGold: { id: 'pickups/collect-burst', time: [.025, 1.12], options: { palette: amber, light: .54 } },
  },
};

const filenames = { player: 'pixelfx-atlas.png', terrain: 'pixelfx-terrain.png', energy: 'pixelfx-energy.png', hunt: 'pixelfx-hunt.png' };
const FRAME_COUNT = 10;
const FRAME_GAP = 2;
const ATLAS_WIDTH = 1920;
const anchor = { x: 220, y: 265 };
const frame = createFrame(440, 384);
const rgba = new Uint8Array(frame.w * frame.h * 4);
const blankActor = { x: 0, y: 0, mask: { w: 0, h: 0, data: [] } };

function trimFrame(bounds) {
  for (let y = 0; y < frame.h; y++) {
    for (let x = 0; x < frame.w; x++) {
      const alpha = (y * frame.w + x) * 4 + 3;
      if (rgba[alpha] < 7) {
        rgba.fill(0, alpha - 3, alpha + 1);
        continue;
      }
      bounds.left = Math.min(bounds.left, x);
      bounds.right = Math.max(bounds.right, x);
      bounds.top = Math.min(bounds.top, y);
      bounds.bottom = Math.max(bounds.bottom, y);
    }
  }
  return rgba.slice();
}

async function bakeClip(name, { id, time, pivot = [0, 0], options, layer }) {
  const module = await load('src/fx/' + id + '.js');
  const effect = createFx(module, { actor: blankActor, ...options, x: anchor.x - pivot[0], y: anchor.y - pivot[1] });
  const bounds = { left: frame.w, top: frame.h, right: -1, bottom: -1 };
  const pixels = [];
  const tick = 1 / 120;
  let ticks = 0;
  for (let index = 0; index < FRAME_COUNT; index++) {
    const sample = time[0] + (time[1] - time[0]) * index / (FRAME_COUNT - 1);
    const end = Math.round(sample / tick);
    while (ticks < end) {
      effect.update(tick);
      ticks++;
    }
    clearFrame(frame);
    effect.draw(frame, layer);
    composite(frame, rgba);
    pixels.push(trimFrame(bounds));
  }
  if (bounds.right < 0) throw new Error(name + ' did not produce any pixels.');
  const width = bounds.right - bounds.left + 1;
  const height = bounds.bottom - bounds.top + 1;
  const columns = Math.min(5, Math.floor(ATLAS_WIDTH / (width + FRAME_GAP)));
  return { name, pixels, bounds, width, height, columns,
    originX: anchor.x - bounds.left, originY: anchor.y - bounds.top,
    blockWidth: columns * (width + FRAME_GAP),
    blockHeight: Math.ceil(FRAME_COUNT / columns) * (height + FRAME_GAP) };
}

function packBlocks(clips) {
  const shelves = [];
  for (const clip of clips.sort((a, b) => b.blockHeight - a.blockHeight || b.blockWidth - a.blockWidth)) {
    let shelf = shelves.find(item => item.used + clip.blockWidth <= ATLAS_WIDTH);
    if (!shelf) {
      const last = shelves.at(-1);
      shelf = { y: last ? last.y + last.height : 0, height: clip.blockHeight, used: 0 };
      shelves.push(shelf);
    }
    clip.x = shelf.used;
    clip.y = shelf.y;
    shelf.used += clip.blockWidth;
  }
  const last = shelves.at(-1);
  return { width: Math.max(...shelves.map(shelf => shelf.used)), height: last.y + last.height };
}

function placeClip(atlas, atlasWidth, clip) {
  const { width, height, columns, bounds, x, y, pixels } = clip;
  for (let index = 0; index < FRAME_COUNT; index++) {
    const column = x + (index % columns) * (width + FRAME_GAP);
    const row = y + Math.floor(index / columns) * (height + FRAME_GAP);
    for (let line = 0; line < height; line++) {
      const source = ((bounds.top + line) * frame.w + bounds.left) * 4;
      const destination = ((row + line) * atlasWidth + column) * 4;
      atlas.set(pixels[index].subarray(source, source + width * 4), destination);
    }
  }
}

const recordLiteral = record => '{ ' + Object.entries(record)
  .map(([key, value]) => key + ': ' + JSON.stringify(value)).join(', ') + ' }';
const clipLines = [];
for (const [sheet, recipes] of Object.entries(sheets)) {
  const clips = [];
  for (const [name, recipe] of Object.entries(recipes)) clips.push(await bakeClip(name, recipe));
  const { width, height } = packBlocks(clips);
  if (height > 4096) throw new Error(sheet + ' exceeds the atlas height limit.');
  const pixels = new Uint8Array(width * height * 4);
  for (const clip of clips) {
    placeClip(pixels, width, clip);
    const { name, x, y, width: w, height: h, columns, originX, originY } = clip;
    clipLines.push('  ' + name + ': ' + recordLiteral({ sheet, x, y, width: w, height: h, columns, originX, originY }) + ',');
  }
  const png = encodePNG(width, height, pixels);
  writeFileSync(new URL('../public/art/' + filenames[sheet], import.meta.url), png);
  console.log(filenames[sheet], width + '×' + height, png.length + ' bytes');
}

const atlasUrls = Object.fromEntries(Object.entries(filenames).map(([sheet, file]) => [sheet, '/art/' + file]));
const manifest = [
  '// Generated by tools/bake-pixelfx.mjs.',
  'export const PIXELFX_FRAME_COUNT = ' + FRAME_COUNT + ';',
  'export const PIXELFX_FRAME_GAP = ' + FRAME_GAP + ';',
  'export const PIXELFX_ATLASES = ' + recordLiteral(atlasUrls) + ';',
  'export const PIXELFX_CLIPS = {',
  ...clipLines,
  '};',
  '',
].join('\n');
writeFileSync(new URL('../public/pixelfx-atlases.mjs', import.meta.url), manifest);
