import assert from 'node:assert/strict';
import { createWorld } from '../world.mjs';

// Fix hit rolls here to isolate windup and hold timing.
const world = createWorld({ combatRandom: () => .5 });
const first = world.addPlayer('Mộc Viêm');
const second = world.addPlayer('Lam Thanh');
world.connect(first);
world.connect(second);
let now = Date.now();
let seq = 0;

function advance(milliseconds) {
  const until = now + milliseconds;
  while (now < until) {
    const step = Math.min(50, until - now);
    now += step;
    world.step(now, step / 1000);
  }
}

const view = player => world.snapshot(player);
const target = view(first).monsters[0];
const lookup = player => view(player).monsters.find(monster => monster.id === target.id);
const send = fields => world.input(first, { seq: ++seq, ...fields });

assert.ok(view(first).campaign.skills.basic, 'The default move list must include a basic attack.');
send({ skill: 'basic', target: target.id });
advance(300);
assert.equal(lookup(first).hp, target.hp, 'The sanctuary must block basic attacks.');

send({ destination: { x: target.x, y: target.y + 22 } });
advance(780);
send({ skill: 'basic', target: target.id });
const windup = view(second).effects.find(event => event.kind === 'basic');
assert.equal(windup.targetId, target.id);
assert.ok(windup.windup > 0);
assert.equal(lookup(first).hp, target.hp, 'Damage begins after the attack windup.');
advance(windup.windup + 50);

const damaged = lookup(first).hp;
assert.ok(damaged < target.hp);
assert.equal(lookup(second).hp, damaged);
const damage = view(second).effects.find(event => event.kind === 'damage' && event.skill === 'basic');
assert.equal(damage.actorId, target.id);
assert.equal(view(first).players.find(player => player.id === first.id).energy, 100);

send({ skill: 'basic', target: target.id });
advance(200);
assert.equal(lookup(first).hp, damaged, 'Cooldown prevents a second immediate basic attack.');

send({ basicMode: 'start', target: target.id });
for (let i = 0; i < 5; i++) {
  advance(220);
  send({ basicMode: 'keep' });
}
assert.ok(lookup(first).hp < damaged, 'Holding the key sustains attacks on the same target.');
send({ basicMode: 'stop' });
advance(240);
const released = lookup(first).hp;
advance(800);
assert.equal(lookup(first).hp, released, 'Releasing the attack key cancels further swings.');

send({ basicMode: 'start', target: target.id });
advance(850);
const reached = lookup(first)?.hp;
advance(800);
assert.equal(lookup(first)?.hp, reached, 'Clients that stop renewing basic attacks release their hold.');

const approachWorld = createWorld({ combatRandom: () => .5 });
const walker = approachWorld.addPlayer('Mộc Tiến');
approachWorld.connect(walker);
const distantWolf = approachWorld.snapshot(walker).monsters[0];
Object.assign(walker, { x: distantWolf.x - 162, y: distantWolf.y - 115 });
let approachTime = Date.now();
approachWorld.input(walker, { seq: 1, basicMode: 'start', target: distantWolf.id });
approachWorld.input(walker, { seq: 2, destination: { x: distantWolf.x - 54, y: distantWolf.y - 45 } });
let sequence = 2;
for (let tick = 1; tick <= 25; tick++) {
  approachTime += 50;
  approachWorld.step(approachTime, 0.05);
  if (tick % 5 === 0) approachWorld.input(walker, { seq: ++sequence, basicMode: 'keep' });
}
assert.ok(approachWorld.snapshot(walker).monsters.find(monster => monster.id === distantWolf.id).hp < distantWolf.hp,
  'A held command on a selected target starts swinging when the player enters range.');
console.log('Basic attack windup, damage, approach, release and network expiry passed.');
