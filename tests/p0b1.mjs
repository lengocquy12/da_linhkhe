import assert from 'node:assert/strict';
import { createWorld } from '../world.mjs';
import { newProgress } from '../campaign.mjs';
import { createPlaytest } from '../playtest.mjs';
import { createSaves } from '../saves.mjs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { joinGame } from './http-player.mjs';

const map = 'coc-lam-vu', sword = 'phan-luu-doan-kiem';
const enabled = {practice:true, p0b1:true};
function fixture(offsets=[0,35,-35], kind='wolf', playtest=enabled, random=()=>.5) {
  const events=[];
  const world=createWorld({playtest, combatRandom:random, random:()=>.99, onEvent:e=>events.push(e),
    simulation:{sites:m=>m.id===map?offsets.map(dy=>({kind,x:824,y:395+dy})):[]}});
  let now=Date.now()+1;
  world.step(now,0);
  function advance(ms) {
    while(ms>0){
      const d=Math.min(65,ms);
      world.step(now+=d,d/1000);
      ms-=d;
    }
  }
  function add(practice='tan-van',weapon=false) {
    const progress={...newProgress('Đạo hữu',map),quest:3,xp:470,earlyPractice:practice};
    if(weapon){progress.inventory[sword]=1;progress.equipment.weapon=sword;}
    const p=world.addPlayer('Đạo hữu',{progress});
    world.connect(p);
    Object.assign(p,{x:776,y:395});
    const view=()=>world.snapshot(p);
    const cast=(skill='pulse',target=view().monsters[0]?.id)=>world.input(p,{skill,target,seq:p.lastSequence+1});
    return {p,view,cast};
  }
  return {world,advance,add,events};
}
const hits=c=>c.view().effects.filter(f=>f.kind==='damage');
for (const [flags,damage] of [[{},87],[{p0b1:true},87],[{practice:true},97],[enabled,87]]) {
  const f=fixture(undefined,'wolf',flags), a=f.add();
  a.cast();
  assert.deepEqual(hits(a).map(e=>e.amount),[damage,damage,damage]);
  f.advance(390);
  assert.equal(hits(a).filter(e=>e.echo).length,flags===enabled?3:0);
  assert.equal(f.events[0].config,flags===enabled?'p0b1':flags.practice?'p0b':'base');
}
for(const size of [1,2,3,5]){
  const f=fixture([0,35,-35,70,-70].slice(0,size));
  const a=f.add(), b=f.add('nhap-mon');
  const preview=a.view().campaign.skills.pulse;
  assert.deepEqual([preview.hitDamage,preview.groupDamage,preview.splashRadius,preview.echoMs],[87,97,96.6,390]);
  a.cast();
  f.world.input(a.p,{seq:a.p.lastSequence,skill:'pulse'});
  assert.equal(a.view().effects.filter(e=>e.kind==='pulse').length,1);
  assert.equal(a.p.energy,80);
  assert.equal(a.view().cooldowns.pulse,4600);
  f.advance(389);
  assert.equal(hits(a).length,size);
  f.advance(1);
  const expected=size>=3?size:0;
  assert.equal(hits(a).filter(e=>e.echo&&e.amount===10).length,expected);
  assert.deepEqual(hits(a),hits(b));
  f.advance(300);
  assert.equal(hits(a).length,size+expected);
}
{
  // The northern wolf leaves the original circle. The fourth enters it from outside.
  const f=fixture([0,-90,90,101]), a=f.add();
  Object.assign(a.p,{x:824,y:221});
  // An idle peer attracts the unhit southern wolf within its normal awareness.
  Object.assign(f.add('nhap-mon').p,{x:824,y:416});
  const targets=a.view().monsters.map(m=>m.id);
  a.cast();
  f.advance(390);
  const mobs=a.view().monsters;
  assert.ok(mobs[1].y<395-96.6 && mobs[3].y<395+96.6);
  assert.deepEqual(hits(a).filter(e=>e.echo).map(e=>e.actorId),[targets[0],targets[2]]);
  assert.equal(mobs[3].hp,106);
}
{
  const f=fixture(), a=f.add('tan-van',true), b=f.add('nhap-mon',true), idle=f.add('nhap-mon');
  a.cast();
  f.advance(260);
  b.cast('strike');
  assert.equal(b.p.progress.kills,1);
  f.advance(130);
  assert.equal(hits(a).filter(h=>h.echo).length,2);
  assert.deepEqual(hits(a),hits(b));
  f.advance(500);
  for(const [actor,count] of [[a,3],[b,1],[idle,0]]){
    assert.equal(actor.p.progress.kills,count);
    assert.equal(actor.p.progress.xp,470+24*count);
    assert.equal(actor.view().campaign.markers.filter(m=>m.kind==='loot').length,count);
  }
}
for(const stop of ['disconnect','travel','trial','realm','dead']){
  const f=fixture(), a=f.add('tan-van',true);
  a.cast();
  if(stop==='disconnect'){f.world.disconnect(a.p);f.world.connect(a.p);}
  if(stop==='travel')a.p.progress.mapId='lam-vu-thon';
  if(stop==='trial')a.p.trial={};
  if(stop==='realm')a.p.progress.realm=1;
  if(stop==='dead')a.p.deadUntil=Infinity;
  f.advance(455);
  assert.equal(a.p.progress.kills,0,stop);
  assert.equal(a.p.progress.xp,470);
}
{
  let rolls=0;
  const f=fixture([0,35,-35],'spirit',enabled,()=>{rolls++;return .5;});
  const a=f.add();a.cast();
  assert.equal(rolls,3);
  f.advance(390);
  assert.equal(rolls,3);
}
for(const [gap,change,expected] of [[715,false,84],[715,true,67],[2015,false,67]]){
  // A normal target avoids the elite's 1.3x exposure window at two seconds.
  const f=fixture([0,35],gap>2000?'spirit':'ban-can-moc-anh');
  const a=f.add('tu-phong');
  a.cast('strike');
  f.advance(gap);
  a.cast('strike',a.view().monsters[Number(change)].id);
  assert.equal(hits(a).at(-1).amount,expected);
  assert.equal(Boolean(a.view().effects.filter(e=>e.kind==='strike').at(-1).repeatStrike),expected===84);
  assert.equal(a.view().campaign.skills.strike.repeatDamage,84);
}
for(const size of [2,3]){
  const f=fixture([0,35,-35].slice(0,size)), a=f.add('tu-phong');
  a.cast();
  assert.deepEqual(hits(a).map(e=>e.amount),Array(size).fill(size===3?65:78));
}
const directory=await mkdtemp(join(tmpdir(),'p0b1-check-'));
const key=randomUUID();
async function check(p0b1,restart=false){
  const run=createPlaytest({directory,practice:true,p0b1});
  const streams=new Set();
  try {
    const saves=createSaves(run.saveDirectory);
    if(!restart){
      assert.equal(saves.open(key),null);
      const state=saves.create(key,'Thử');
      Object.assign(state,{quest:3,xp:470,mapId:map});
      saves.changed(key);await saves.flush();
    }
    run.server.listen(0,'127.0.0.1');
    await once(run.server,'listening');
    const session=await joinGame('http://127.0.0.1:'+run.server.address().port,streams,{saveKey:key});
    await session.until(s=>s.campaign?.practice,'resume');
    const state=session.latest().campaign.practice;
    assert.equal(state.selected,restart?'tan-van':'nhap-mon');
    assert.equal(state.choices.some(c=>c.echoMs),p0b1);
    if(!restart&&p0b1){
      await session.input({action:'choosePractice',target:'tan-van'});
      await session.until(s=>s.campaign?.practice.selected==='tan-van','choose practice');
    }
    return run.saveDirectory;
  }finally{
    const closed=once(run.stream,'close');
    for (const stream of streams) stream.destroy();
    await new Promise(resolve=>run.server.close(resolve));
    await closed;
    const log=(await readFile(run.file,'utf8')).trim().split('\n').map(s=>JSON.parse(s));
    assert.equal(log.filter(e=>e.type==='disconnected').length,1);
    assert.ok(log.every(e=>e.config===(p0b1?'p0b1':'p0b')));
  }
}
try{
  const before=await check(false);
  const after=await check(true);
  assert.notEqual(after,before);
  assert.equal(after,join(directory,'p0b1','saves'));
  assert.equal(await check(true,true),after);
}finally{await rm(directory,{recursive:true,force:true});}
console.log('P0b.1: isolation, restart, target identity, delay, HP/XP/loot, replay, interruption, idle, focus and costs passed.');
