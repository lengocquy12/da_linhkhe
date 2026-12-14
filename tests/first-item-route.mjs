import assert from 'node:assert/strict';

export const mainQuest = scene => scene.campaign.quests.find(quest => !quest.side);
export const self = scene => scene.players.find(actor => actor.id === scene.self);

export async function walkTo(client, id) {
  const point = client.latest().campaign.markers.find(marker => marker.id === id);
  assert.ok(point, id);
  await client.input({ destination: { x: point.x, y: point.y } });
  const at = await client.until(scene => scene.map.id === point.travelTo ||
    Math.hypot(self(scene).x - point.x, self(scene).y - point.y) <= 24, 'Walk to ' + id);
  if (!point.travelTo || at.map.id === point.travelTo) return at;
  // A bite on the way back from the ore vein can block automatic travel.
  const retryAt = Date.now() + 2450;
  const waited = await client.until(scene => scene.map.id === point.travelTo || Date.now() >= retryAt, 'Wait for gate');
  if (waited.map.id !== point.travelTo) await client.input({ action: 'interact', target: id });
  return client.until(scene => scene.map.id === point.travelTo, 'Enter ' + point.travelTo);
}

// Drive the public movement and interaction commands. The clock includes waiting
// for snapshots and the escort, but no time for a human to read or decide.
export async function firstItemRoute(client, mark) {
  const first = await client.until(scene => scene.campaign, 'First snapshot');
  assert.equal(first.map.id, 'lam-vu-thon');
  assert.equal(mainQuest(first).id, 'clv_main_01');
  assert.equal(first.campaign.inventory.length, 0);
  mark('join');
  for (const id of ['moc-tam', 'cong-ra-coc', 'bia-da', 'cong-ve-lam-vu', 'moc-tam',
    'cong-ra-coc', 'tho-nem', 'coc-trang', 'cong-ve-lam-vu', 'moc-tam', 'ba-lien',
    'cong-ra-coc', 'luong-thao', 'via-da', 'cong-ve-lam-vu', 'ban-ren']) {
    const at = await walkTo(client, id);
    if (!id.startsWith('cong-')) {
      const step = mainQuest(at);
      assert.equal(step.target, id);
      await client.input({ action: 'interact', target: id });
      await client.until(scene => mainQuest(scene).id !== step.id ||
        mainQuest(scene).stepNumber !== step.stepNumber, 'Interact with ' + id);
      if (id === 'tho-nem') {
        await client.input({ action: 'chooseEscortRoute', target: 'reed' });
        await client.until(scene => scene.campaign.story.escort.route === 'reed', 'Choose reed');
      }
    }
    mark(id);
  }
  const scene = client.latest();
  assert.equal(mainQuest(scene).id, 'clv_main_03');
  assert.equal(mainQuest(scene).type, 'craft');
  assert.equal(scene.campaign.xp, 250);
  assert.equal(scene.campaign.linhLo.canWork, true);
  return scene;
}
