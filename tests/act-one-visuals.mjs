import assert from 'node:assert/strict';
import { drawActOneGround } from '../public/act-one-scene.mjs';

function paint(story, map = 'coc-lam-vu', options = {}) {
  const labels = [];
  const paths = [];
  const canvas = new Proxy({}, {
    get(target, key) {
      if (key in target) return target[key];
      return (...args) => paths.push([key, ...args]);
    },
  });
  drawActOneGround(canvas, map, story, {
    time: 0,
    lowMotion: true,
    inView: () => true,
    label: (text, x, y) => labels.push({text, x, y}),
    ...options,
  });
  return { labels, paths };
}

const base = {
  echo: { stage: 'measured', x: 712, y: 457, toX: 560, toY: 253 },
  herbs: { restored: 1, beds: [{ x: 1010, y: 732 }, { x: 1032, y: 740 }] },
  tablet: { visible: false, read: false, x: 1197, y: 700 },
};
const partial = paint(base);
assert.ok(partial.labels.some(label => label.text === 'Tiếng vọng về bờ lau'));
assert.equal(partial.labels.filter(label => label.text === 'Nước đã tới luống').length, 1);
assert.equal(partial.labels.filter(label => label.text === 'Luống úa').length, 1);
assert.ok(!partial.labels.some(label => label.text.includes('Cư dân')));
assert.deepEqual(paint(base, 'tram-tinh-mon').labels, []);
assert.ok(!paint(base, 'coc-lam-vu', {inView: () => false}).paths.some(([method]) => method === 'fillRect'));

const end = paint({
  ...base,
  echo: { ...base.echo, stage: 'reported' },
  herbs: { ...base.herbs, restored: 2 },
  tablet: { ...base.tablet, visible: true, read: true },
  pressure: { released: true, x: 1228, y: 775 },
  water: { phase: 'warning', beat: 2, x: 1110, y: 740, radius: 31, safeX: 1141, safeY: 702 },
});
assert.ok(end.labels.some(label => label.text === 'Cư dân: 0'));
assert.ok(end.labels.some(label => label.text === '12 nhà còn sáng đèn'));
assert.ok(end.labels.some(label => label.text === 'Van đã giảm áp'));
assert.ok(end.labels.some(label => label.text === 'Bờ khô'));
assert.ok(end.paths.some(([method, x, y, r]) => method === 'arc' && x === 1110 && y === 740 && r === 31),
  'The visible warning uses the server center and radius.');
assert.ok(!end.labels.some(label => label.text === 'Luống úa'));
console.log('Act I draws private story, visible evidence and exact water warning in low motion.');
