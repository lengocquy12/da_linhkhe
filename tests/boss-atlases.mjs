import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { get } from 'node:http';
import { MONSTERS } from '../campaign-data.mjs';
import { createServer } from '../server.mjs';

const server = createServer();
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const root = 'http://127.0.0.1:' + server.address().port;

function readRoute(path) {
  return new Promise((resolve, reject) => {
    get(root + path, response => {
      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => resolve({
        status: response.statusCode, mime: response.headers['content-type'], body: Buffer.concat(chunks),
      }));
      response.on('error', reject);
    }).on('error', reject);
  });
}

try {
  const bossIds = Object.keys(MONSTERS).filter(id => MONSTERS[id].rank === 'regional-boss');
  assert.equal(bossIds.length, 11);
  for (const name of ['regional-boss-art.mjs', 'regional-boss-effects.mjs']) {
    const response = await readRoute('/' + name);
    assert.equal(response.status, 200, name);
    assert.match(response.mime, /javascript/);
  }
  const fingerprints = new Set();
  for (const id of bossIds) {
    const response = await readRoute('/art/region-bosses/' + id + '.png');
    assert.equal(response.status, 200, id);
    assert.equal(response.mime, 'image/png', id);
    assert.equal(response.body.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', id);
    assert.equal(response.body.readUInt32BE(16), 640, id);
    assert.equal(response.body.readUInt32BE(20), 264, id);
    assert.equal(response.body[25], 6, 'RGBA sprites for ' + id);
    fingerprints.add(createHash('sha256').update(response.body).digest('hex'));
  }
  assert.equal(fingerprints.size, 11);
  assert.equal((await readRoute('/art/region-bosses/unknown.png')).status, 404);
  console.log('All 11 regional bosses serve unique 8-frame transparent atlases.');
} finally {
  await new Promise(resolve => server.close(resolve));
}
