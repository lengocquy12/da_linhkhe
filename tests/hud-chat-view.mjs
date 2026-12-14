import assert from 'node:assert/strict';
import { createChatLog } from '../public/hud-chat.mjs';

const log = createChatLog();
const message = (id, mapId) => ({ id: String(id), mapId, author: 'Mộc An', text: '<b>nhìn như chữ</b>' });

log.enter('coc-lam-vu');
assert.equal(log.receive(message(1, 'tram-tinh-mon')), false);
assert.equal(log.receive(message(2, 'coc-lam-vu')), true);
assert.equal(log.receive(message(2, 'coc-lam-vu')), false);
assert.deepEqual(log.lines('region'), [message(2, 'coc-lam-vu')]);

assert.equal(log.record([{ id: 7, text: 'Đã nhận nhiệm vụ.' }]), true);
assert.equal(log.record([{ id: 7, text: 'Đã nhận nhiệm vụ.' }]), false);
assert.deepEqual(log.lines('system'), [{ id: 7, text: 'Đã nhận nhiệm vụ.' }]);

for (let id = 3; id <= 80; id++) log.receive(message(id, 'coc-lam-vu'));
assert.equal(log.lines('region').length, 40);
assert.equal(log.lines('region')[0].id, '41');
assert.equal(log.enter('coc-lam-vu'), false);
assert.equal(log.enter('tram-tinh-mon'), true);
assert.deepEqual(log.lines('region'), [message(1, 'tram-tinh-mon')], 'A regional chat arriving ahead of its view is shown only after the map changes.');
assert.deepEqual(log.lines('system'), []);
assert.equal(log.receive(message(80, 'coc-lam-vu')), false);
assert.equal(log.receive(message(81, 'tram-tinh-mon')), true);
log.reset();
assert.equal(log.receive(message(82, 'tram-tinh-mon')), false);

console.log('HUD chat separates messages by area and bounds each display channel.');
