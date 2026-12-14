import assert from 'node:assert/strict';
import { cameraFor, CAMERA_DEPTHS, screenToWorld, actorFrame, animationFor, creatureAnimationFor, isWalkGate, mapInteractionAt } from '../public/motion.mjs';
import { creatureFamily, HERO_PATHS } from '../public/actor-art.mjs';
import { wheelZoomStep } from '../public/field-hud.mjs';
import { regionalTrails, valleyTrails } from '../public/terrain.mjs';
import { MAPS } from '../campaign-data.mjs';

// The stone ring and the two southern exits are part of valley-pixel.png.
// A trail may start there or at a junction already connected to that artwork.
const valley = MAPS['coc-lam-vu'];
const trails = valleyTrails(valley.districts);
const reached = new Set(['852,440', '684,850', '682,915']);
for (let pass = 0; pass < trails.length; pass++) {
  for (const route of trails) {
    if (reached.has(route[0].join())) reached.add(route.at(-1).join());
  }
}
for (const route of trails) {
  assert.ok(reached.has(route[0].join()), 'Detached valley trail');
  assert.ok(route.every(([x, y]) => x >= 0 && x < valley.width && y >= 0 && y < valley.height));
}
for (const point of [...valley.districts, ...valley.points.filter(p => p.kind === 'teleport')]) {
  assert.ok(reached.has([point.x, point.y].join()), 'Missing trail to ' + point.name);
}

// Follow shared junctions in either direction, including an arena's approach.
for (const map of Object.values(MAPS)) {
  if (map === valley || map.settlement) continue;
  const routes = regionalTrails(map);
  const key = p => [p.x, p.y].join();
  const connected = new Set([key(map.sanctuary)]);
  for (const route of routes) {
    assert.ok(route.length >= 2);
    assert.ok(route.every(([x,y]) => x >= 0 && x < map.width && y >= 0 && y < map.height));
  }
  for (let pass = 0; pass < routes.length; pass++) {
    for (const route of routes) {
      if (route.some(p => connected.has(p.join()))) {
        for (const p of route) connected.add(p.join());
      }
    }
  }
  assert.ok(routes.flat().every(p => connected.has(p.join())), map.name + ' has an isolated road');
  const targets = [...map.districts, ...map.points.filter(p => p.kind === 'teleport')];
  for (const target of targets) {
    assert.ok(connected.has(key(target)), 'Missing trail to ' + target.name);
    if (target.approach) assert.ok(connected.has(key(target.approach)), 'Missing approach to ' + target.name);
  }
}

const step = wheelZoomStep();
const scroll = (deltaY, timeStamp, deltaMode = 0) => step({ deltaY, timeStamp, deltaMode });
assert.equal(scroll(-100, 0), 1);
assert.equal(scroll(200, 5), -1, 'A large wheel delta advances only one level');
assert.equal(scroll(1, 10, 1), -1, 'Line scroll');
assert.equal(scroll(-1, 15, 2), 1, 'Page scroll');
assert.equal(scroll(-20, 20), 0);
assert.equal(scroll(25, 30), 0, 'Direction change discards the previous partial step');
assert.equal(scroll(20, 35), -1);
assert.equal(scroll(25, 90), 0);
assert.equal(scroll(20, 300), 0, 'Separate trackpad gestures start fresh');

const world = { width: 1440, height: 960 };
const view = { width: 960, height: 640 };
const center = { x: 720, y: 480 };
const camera = cameraFor(world, view, center);
const landscapeZoom = CAMERA_DEPTHS.map(depth => cameraFor({ width: 2304, height: 1536 },
  { width: 667, height: 320, depth }, center).zoom);
assert.equal(new Set(landscapeZoom).size, CAMERA_DEPTHS.length);
assert.equal(camera.height, 900);
assert.ok(cameraFor(world, { ...view, depth: 565 }, center).zoom > 1);
for (const depth of CAMERA_DEPTHS) {
  for (const [width, height] of [[1280, 720], [390, 844], [2560, 1080]]) {
    const map = { width: 2304, height: 1536 };
    const cam = cameraFor(map, { width, height, depth }, { x: 2150, y: 1500 });
    const corner = screenToWorld({ x: width, y: height }, cam);
    assert.ok(cam.x >= 0 && cam.y >= 0 && corner.x <= map.width + 1e-6 && corner.y <= map.height + 1e-6);
    const point = screenToWorld({ x: (2150 - cam.x) * cam.zoom, y: (1500 - cam.y) * cam.zoom }, cam);
    assert.deepEqual(point, { x: 2150, y: 1500 });
  }
}
assert.deepEqual(screenToWorld({ x: 480, y: 320 }, camera), center);
const corner = cameraFor(world, view, { x: 0, y: 0 });
assert.equal(corner.x, 0);
assert.equal(corner.y, 0);
const far = cameraFor(world, view, { x: 1440, y: 960 });
assert.ok(Math.abs(far.x + view.width / far.zoom - world.width) < .001);

const idle = { id: 'p1', moving: false };
const walker = { ...idle, moving: true };
assert.ok(actorFrame(idle, 0) < 4);
assert.ok(actorFrame(walker, 0) >= 4);
assert.notEqual(actorFrame(walker, 0), actorFrame(walker, 130));
assert.ok(actorFrame({ ...walker, castAt: 1000 }, 1150) >= 8);
assert.ok(actorFrame({ ...walker, castAt: 1000 }, 1450) < 8);
assert.notEqual(actorFrame({ kind: 'wolf', moving: true }, 0), actorFrame({ kind: 'wolf', moving: true }, 150));

const basic = animationFor({ path: 'kiem_tu', actionAt: 1000, action: 'basic', windupMs: 180 }, 1060);
const hit = animationFor({ path: 'kiem_tu', actionAt: 1000, action: 'basic', windupMs: 180 }, 1180);
assert.equal(basic.state, 'basic');
assert.ok(basic.index === 8 || basic.index === 9);
assert.equal(hit.index, 10, 'Impact begins when the server windup expires.');
assert.equal(animationFor({ actionAt: 1000, action: 'pulse' }, 1150).state, 'ability');
assert.ok(animationFor({ actionAt: 1000, action: 'pulse' }, 1150).index >= 12);
assert.notEqual(animationFor({ path: 'the_tu', moving: true }, 101).index,
  animationFor({ path: 'ngu_thu', moving: true }, 101).index);
assert.equal(creatureAnimationFor({ moving: false, intent: { remainingMs: 200, durationMs: 800 } }, 500), 9);
assert.equal(creatureAnimationFor({ moving: true }, 0), 4);
assert.notEqual(creatureAnimationFor({}, 0), creatureAnimationFor({}, 350));
assert.equal(creatureAnimationFor({ attackAge: 150 }, 900), 11);
assert.notEqual(creatureAnimationFor({ family: 'stone', moving: true }, 125),
  creatureAnimationFor({ family: 'storm', moving: true }, 125));
assert.equal(new Set(HERO_PATHS).size, 6);
const starterFamilies = ['wolf', 'spirit', 'ban-can-moc-anh', 'ham-toa-suong-lang'].map(kind => creatureFamily(kind));
assert.equal(new Set(starterFamilies).size, 4);
console.log('Camera coordinates, walk cycles, basic strikes, and cast animation transitions passed.');

const signs = [
  { id: 'moc-tam', kind: 'npc', x: 410, y: 300 },
  { id: 'quarry', kind: 'resource', x: 500, y: 330 },
  { id: 'escort', kind: 'npc', x: 580, y: 330, nonInteractive: true },
  { id: 'return-array', kind: 'teleport', x: 650, y: 330, travelTo: 'lam-vu-thon', returnArray: true },
];
const displayedLabels = [
  { id: 'moc-tam', left: 378, right: 444, top: 189, bottom: 210 },
  { id: 'quarry', left: 454, right: 547, top: 272, bottom: 294 },
];
assert.equal(mapInteractionAt({ x: 409, y: 196 }, signs, displayedLabels), 'moc-tam');
assert.equal(mapInteractionAt({ x: 537, y: 284 }, signs, displayedLabels), 'quarry');
assert.equal(mapInteractionAt({ x: 413, y: 233 }, signs, []), 'moc-tam', 'NPC head and hat are clickable.');
assert.equal(mapInteractionAt({ x: 509, y: 312 }, signs, []), 'quarry', 'The resource itself remains clickable.');
assert.equal(mapInteractionAt({ x: 580, y: 311 }, signs, []), undefined, 'An escort is not an interactive NPC.');
assert.equal(mapInteractionAt({ x: 375, y: 233 }, signs, []), undefined, 'Empty ground remains a movement target.');
assert.equal(mapInteractionAt({ x: 672, y: 325 }, signs, []), 'return-array', 'A return array platform is clickable.');
assert.equal(mapInteractionAt({ x: 683, y: 325 }, signs, []), undefined, 'Beside the array, ground click remains movement.');
assert.ok(isWalkGate({ kind: 'gate', travelTo: 'lam-vu-thon', walkRadius: 26 }), 'A connected gate supports walking through.');
assert.equal(isWalkGate({ kind: 'gate', id: 'coc-trang' }), false, 'Scripted gates stay interactive.');
assert.equal(isWalkGate(signs.at(-1)), false, 'Return arrays require deliberate interaction.');
