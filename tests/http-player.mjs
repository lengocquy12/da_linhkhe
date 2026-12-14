import assert from 'node:assert/strict';
import { request } from 'node:http';
import { setTimeout as delay } from 'node:timers/promises';

function open(origin, path, body, token) {
  return new Promise((resolve, reject) => {
    const headers = { 'content-type': 'application/json' };
    if (token) headers.authorization = 'Bearer ' + token;
    const connection = request(origin + path, { method: body ? 'POST' : 'GET', headers, agent: false }, resolve);
    connection.once('error', reject);
    if (body) connection.setTimeout(6000, () => connection.destroy(new Error('Test request timed out')));
    connection.end(body ? JSON.stringify(body) : undefined);
  });
}

export async function joinGame(origin, streams, body) {
  const joined = await open(origin, '/api/join', body);
  assert.equal(joined.statusCode, 201);
  let json = '';
  for await (const chunk of joined.setEncoding('utf8')) json += chunk;
  const { id, token, saveKey } = JSON.parse(json);
  const stream = await open(origin, '/api/events?token=' + token);
  assert.equal(stream.statusCode, 200);
  streams.add(stream);
  stream.once('close', () => streams.delete(stream));
  let data = '';
  let scene;
  let seq = 0;
  stream.setEncoding('utf8').on('data', block => {
    data += block;
    let end;
    while ((end = data.indexOf('\n\n')) !== -1) {
      if (data.startsWith('data: ')) scene = JSON.parse(data.slice(6, end));
      data = data.slice(end + 2);
    }
  });
  async function until(predicate, message) {
    const deadline = Date.now() + 6500;
    while (Date.now() < deadline) {
      if (scene?.self === id && predicate(scene)) return scene;
      await delay(45);
    }
    throw new Error(message + ' · ' + (scene?.feed?.at(-1)?.text ?? 'No scene'));
  }
  return {
    stream, saveKey,
    until,
    latest: () => scene,
    input: async message => {
      const response = await open(origin, '/api/input', { seq: ++seq, ...message }, token);
      assert.equal(response.statusCode, 204);
      response.resume();
    },
  };
}
