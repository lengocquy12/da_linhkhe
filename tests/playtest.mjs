import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { createPlaytest, observer } from '../playtest.mjs';
import { createSaves } from '../saves.mjs';
import { joinGame } from './http-player.mjs';
import { walkTo, self } from './first-item-route.mjs';

const rows = [];
const collect = observer(event => rows.push(event));
const tick = (type,time,extra = {}) => collect({ type,time,profileId:'subject',eventId:type+time,
  name:'Test name', chat:'Test chat', token:'Test token', saveKey:'Test key', ...extra });
tick('connected',0);
tick('activity',1000);
tick('item_created',2000,{source:'craft',templateId:'ho-mach-dan'});
tick('pill_available',3000);
tick('pill_available',3100);
tick('item_used',4000,{templateId:'ho-mach-dan',healing:32});
tick('impact',5000,{damage:58});
tick('disconnected',30000);
tick('connected',40000);
tick('item_used',4000,{templateId:'ho-mach-dan',healing:32});
tick('impact',41000);
assert.equal(rows.filter(r=>r.type==='item_used').length,1);
assert.equal(rows.filter(r=>r.type==='pill_available').length,1);
assert.equal(rows.filter(r=>r.type==='first_hit').length,1);
assert.deepEqual(rows.find(r=>r.type==='first_hit').after,['ho-mach-dan']);
const last = rows.at(-1);
assert.deepEqual([last.activeMs,last.waitMs,last.offlineMs,last.session],[19000,11000,10000,2]);
assert.doesNotMatch(JSON.stringify(rows),/Test |saveKey|chat|token/);
tick('trial_attempt',42000,{attemptId:'attempt-1',pointId:'bia'});
tick('trial_result',43000,{attemptId:'attempt-1',result:'disconnect'});
tick('trial_result',43000,{attemptId:'attempt-1',result:'disconnect'});
assert.equal(rows.filter(e=>e.type==='trial_result').length,1);
assert.equal(rows.at(-1).attemptId,rows.at(-2).attemptId);
assert.equal(rows.at(-1).result,'disconnect');

const directory = await mkdtemp(join(tmpdir(),'linh-khe-playtest-'));
const streams = new Set();
const saveKey = randomUUID();
const name = 'Nhân vật kín';
let run;
async function start(practice) {
  run = createPlaytest({directory,practice});
  await new Promise(resolve=>run.server.listen(0,'127.0.0.1',resolve));
}
async function stop() {
  const done = once(run.stream,'close');
  for (const stream of streams) stream.destroy();
  await new Promise(resolve=>run.server.close(resolve));
  await done;
  const text = await readFile(run.file,'utf8');
  assert.ok(!text.includes(name) && !text.includes(saveKey));
  assert.doesNotMatch(text,/saveKey|token|chat|Bearer/i);
  const events=text.trim().split('\n').map(line=>JSON.parse(line));
  assert.equal(new Set(events.map(e=>e.eventId)).size,events.length);
  assert.equal(new Set(events.map(e=>e.profileId)).size,1);
  return events;
}
async function login() {
  const client=await joinGame('http://127.0.0.1:'+run.server.address().port,streams,{saveKey});
  await client.until(s=>s.campaign,'login');
  return client;
}
try {
  await start(true);
  const saves = createSaves(run.saveDirectory);
  const progress = saves.create(saveKey,name);
  Object.assign(progress,{quest:2,step:4,xp:250,inventory:{'thanh-thiet':2,'lang-nha':1,'ho-mach-dan':1}});
  saves.changed(saveKey);
  await saves.flush();
  const a = await login();
  assert.ok(a.latest().campaign.practice.reason);
  await walkTo(a,'ban-ren');
  const craft = {action:'loCraft',target:'phan-luu-doan-kiem',
    operationId:a.latest().campaign.linhLo.nextOperation+':playtest'};
  await a.input(craft);
  await a.until(s=>s.campaign.xp===470,'craft and unlock');
  assert.equal(a.latest().campaign.practice.selected,'nhap-mon');
  assert.equal(a.latest().campaign.playtest.swordHint,false);
  const choose={action:'choosePractice',target:'tu-phong'};
  await a.input(choose);
  await a.input(choose);
  await a.input({action:'equip',target:'phan-luu-doan-kiem'});
  await a.input({action:'startTrial',target:'invalid'});
  const b=await login();
  assert.equal(b.latest().campaign.practice.selected,'tu-phong');
  await walkTo(b,'ban-ren');
  await b.input(craft);
  await b.input(choose);
  await b.input({action:'equip',target:'phan-luu-doan-kiem'});
  await b.input({action:'use',target:'ho-mach-dan'}); // full HP
  await walkTo(b,'cong-ra-coc');
  const wolf=b.latest().monsters.find(m=>m.kind==='wolf' && m.x<505);
  await b.input({destination:{x:wolf.x,y:wolf.y}});
  await b.until(s=>Math.hypot(self(s).x-wolf.x,self(s).y-wolf.y)<63,'reach wolf');
  await b.input({skill:'pulse',target:wolf.id});
  const c=await login();
  assert.ok(c.latest().cooldowns.pulse > 0);
  await c.input({action:'choosePractice',target:'tan-van'});
  await c.until(s=>s.campaign.practice.reason,'combat lock after reconnect');
  assert.equal(c.latest().campaign.practice.selected,'tu-phong');
  // A critical pulse can kill the first wolf before reconnect.
  const field = c.latest();
  const distance = m => Math.hypot(self(field).x-m.x,self(field).y-m.y);
  const next = field.monsters.filter(m=>m.kind==='wolf' && !m.story).sort((a,b)=>distance(a)-distance(b))[0];
  await c.input({destination:{x:next.x,y:next.y}});
  await c.until(s=>self(s).hp<self(s).maxHp,'injury');
  await c.input({action:'use',target:'ho-mach-dan'});
  await c.until(s=>!s.campaign.inventory.some(i=>i.id==='ho-mach-dan'),'consume');
  const events=await stop();
  const crafted = events.filter(e=>e.type==='item_created' && e.source==='craft');
  assert.equal(crafted.length,1);
  assert.equal(crafted[0].firstCraft,true);
  assert.equal(crafted[0].branch,craft.target);
  assert.equal(events.find(e=>e.type==='first_hit').branch,craft.target);
  assert.equal(events.find(e=>e.type==='item_equipped').firstUse,true);
  assert.ok(events.some(e=>e.type==='xp_granted' && e.credited===220));
  for(const type of ['practice_selected','item_equipped','item_used','trial_denied','first_hit','pill_available']) {
    assert.equal(events.filter(e=>e.type===type).length,1,type);
  }
  assert.equal(events.find(e=>e.type==='trial_denied').reason,'quest');
  assert.deepEqual(events.find(e=>e.type==='first_hit').after,['phan-luu-doan-kiem']);
  assert.equal(events.find(e=>e.type==='first_hit').session,2);
  assert.ok(events.find(e=>e.type==='item_used').healing>0);
  const p0b = run.saveDirectory;
  await start(true);
  const restored = (await login()).latest().campaign;
  assert.equal(restored.practice.selected,'tu-phong');
  assert.equal(restored.equipment.weapon.id,'phan-luu-doan-kiem');
  const restarted = await stop();
  assert.notEqual(restarted[0].profileId,events[0].profileId);
  assert.notEqual(restarted[0].runId,events[0].runId);
  await start(false);
  assert.notEqual(run.saveDirectory,p0b);
  assert.equal(createSaves(run.saveDirectory).open(saveKey),null);
  createSaves(run.saveDirectory).create(saveKey,name);
  const base = await login();
  await base.input(choose);
  assert.equal(base.latest().campaign.practice,undefined);
  await stop();
} finally {
  if (run?.server.listening) {
    for (const stream of streams) stream.destroy();
    await new Promise(resolve=>run.server.close(resolve));
  }
  await rm(directory,{recursive:true,force:true});
}
console.log('Playtest: time accounting, privacy, control isolation, reconnect, item events and restart passed.');
