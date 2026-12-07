import assert from 'node:assert/strict';
import { cameraFor, screenToWorld, actorFrame } from '../public/motion.mjs';

const world = { width: 1440, height: 960 };
const view = { width: 960, height: 640 };
const center = { x: 720, y: 480 };
const camera = cameraFor(world, view, center);
assert.ok(camera.zoom > 1);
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
console.log('Camera coordinates, walk cycles, and cast animation transitions passed.');
