import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { newProgress } from '../campaign.mjs';
import { createServer } from '../server.mjs';

const saveDirectory = await mkdtemp(join(tmpdir(), 'linh-khe-hud-chat-'));
const server = createServer({ saveDirectory });
const connections = new Set();
const chatPrefix = 'event: chat\ndata: ';
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const origin = 'http://127.0.0.1:' + server.address().port;

function open(path, body) {
  return new Promise((resolve, reject) => {
    const headers = { 'Content-Type': 'application/json' };
    const connection = request(origin + path, {
      method: body === undefined ? 'GET' : 'POST', headers, agent: false,
    }, resolve);
    connection.once('error', reject);
    connection.setTimeout(4000, () => connection.destroy(new Error('Chat QA request timed out')));
    connection.end(body === undefined ? undefined : JSON.stringify(body));
  });
}

async function post(path, body, status) {
  const response = await open(path, body);
  assert.equal(response.statusCode, status, path + ' should return ' + status);
  let raw = '';
  for await (const chunk of response.setEncoding('utf8')) raw += chunk;
  const result = JSON.parse(raw);
  if (status >= 400) assert.ok(typeof result.error === 'string' && result.error.length > 0);
  return result;
}

async function until(predicate) {
  const deadline = Date.now() + 3500;
  while (Date.now() < deadline) {
    if (predicate()) return;
    await delay(15);
  }
  throw new Error('Chat QA state was not received');
}

async function watch(token) {
  const stream = await open('/api/events?token=' + token);
  assert.equal(stream.statusCode, 200);
  connections.add(stream);
  stream.once('close', () => connections.delete(stream));
  const view = { messages: [], snapshot: undefined };
  let buffer = '';
  stream.setEncoding('utf8').on('data', chunk => {
    buffer += chunk;
    let boundary;
    while ((boundary = buffer.indexOf('\n\n')) !== -1) {
      const event = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);
      if (event.startsWith(chatPrefix)) view.messages.push(JSON.parse(event.slice(chatPrefix.length)));
      if (event.startsWith('data: ')) view.snapshot = JSON.parse(event.slice(6));
    }
  });
  await until(() => view.snapshot);
  return view;
}

function send(token, text, status = 200, mapId = 'lam-vu-thon') {
  return post('/api/chat', { token, text, mapId, author: 'Giả danh' }, status);
}

async function joinSecondMap() {
  const saveKey = randomUUID();
  const progress = { ...newProgress('Mộc Nhi'), realm: 1, mapId: 'tram-tinh-mon' };
  await writeFile(join(saveDirectory, saveKey + '.json'), JSON.stringify({ version: 1, character: progress }));
  return post('/api/join', { saveKey }, 201);
}

try {
  const [sender, peer, unopened] = await Promise.all([
    post('/api/join', { name: 'Mộc An' }, 201),
    post('/api/join', { name: 'Vân Mai' }, 201),
    post('/api/join', { name: 'Khuyết Vân' }, 201),
  ]);
  const remote = await joinSecondMap();
  const [senderView, peerView, remoteView] = await Promise.all([
    watch(sender.token), watch(peer.token), watch(remote.token),
  ]);
  assert.equal(senderView.snapshot.map.id, 'lam-vu-thon');
  assert.equal(peerView.snapshot.map.id, 'lam-vu-thon');
  assert.equal(remoteView.snapshot.map.id, 'tram-tinh-mon');

  await send(remote.token, 'Tin soạn từ vùng trước', 409);
  assert.deepEqual(await send(sender.token, '  Chào\r\n đạo hữu!\t  '), { ok: true });
  await send(sender.token, 'Kiểm giới hạn lặp', 429);
  const replacement = await post('/api/join', { saveKey: sender.saveKey }, 201);
  const replacementView = await watch(replacement.token);
  await send(sender.token, 'Phiên cũ', 401);
  await send(replacement.token, 'Kiểm giới hạn sau khi nối lại', 429);

  await until(() => senderView.messages.length && peerView.messages.length);
  const [message] = senderView.messages;
  assert.ok(typeof message.id === 'string' && message.id.length > 0);
  assert.equal(message.mapId, 'lam-vu-thon');
  assert.equal(message.author, 'Mộc An');
  assert.ok(message.text === 'Chào đạo hữu!', 'Chat must trim text and collapse lines');
  assert.ok(JSON.stringify(peerView.messages[0]) === JSON.stringify(message), 'Both clients should see the same chat event');
  assert.equal(replacementView.messages.length, 0, 'A fresh stream should have no chat history');

  await send('missing', 'Kiểm phiên không tồn tại', 401);
  await send(unopened.token, 'Kiểm phiên chưa mở luồng', 401);
  await send(peer.token, '\n \t', 400);
  await send(peer.token, null, 400);
  await send(peer.token, '🪷'.repeat(161), 400);
  assert.deepEqual(await send(peer.token, '🪷'.repeat(160)), { ok: true });
  await until(() => peerView.messages.length === 2 && replacementView.messages.length === 1);
  assert.ok(peerView.messages[1].text === '🪷'.repeat(160), 'Limit counts Unicode code points');
  assert.notEqual(peerView.messages[1].id, message.id);
  const remoteTick = remoteView.snapshot.tick;
  await until(() => remoteView.snapshot.tick > remoteTick);
  assert.equal(remoteView.messages.length, 0, 'Another map must not receive the chat');

  await delay(1100);
  assert.deepEqual(await send(replacement.token, 'Tin sau hồi chiêu'), { ok: true });
  await until(() => peerView.messages.length === 3 && replacementView.messages.length === 2);

  const visitors = await Promise.all(Array.from({ length: 8 }, joinSecondMap));
  await Promise.all(visitors.map(visitor => watch(visitor.token)));
  const burst = await Promise.all([remote, ...visitors].map(({ token }) =>
    open('/api/chat', { token, mapId: 'tram-tinh-mon', text: 'Kiểm giới hạn kênh vùng' })));
  assert.deepEqual(burst.map(response => response.statusCode).sort(), [200, 200, 200, 200, 200, 200, 200, 200, 429]);
  for (const response of burst) response.resume();
  await until(() => remoteView.messages.length === 8);
  assert.deepEqual(await send(peer.token, 'Tin ở vùng kế bên'), { ok: true });
  await until(() => peerView.messages.length === 4);
  console.log('Regional chat validates sessions and text and reaches only the sender’s region.');
} finally {
  for (const stream of connections) stream.destroy();
  await new Promise(resolve => server.close(resolve));
  await rm(saveDirectory, { recursive: true, force: true });
}
