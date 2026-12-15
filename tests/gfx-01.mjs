import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { encounter, interruptedCast } from './gfx-scene.mjs';
import { eligible, paintSpell, atlasFrame } from '../public/gfx-spells.mjs';
import { PIXELFX_CLIPS, PIXELFX_FRAME_COUNT, PIXELFX_FRAME_GAP } from '../public/pixelfx-atlases.mjs';

const vendor = readFileSync(new URL('../public/vendor/three-0.169.0.mjs',import.meta.url));
assert.equal(createHash('sha256').update(vendor).digest('hex'),'f7cee3c7533449a1505cc12cb5128b89e3d4fd3d7ea62b05f9f5464a217472ee');
assert.equal(Object.keys(PIXELFX_CLIPS).length,61);
const orb = PIXELFX_CLIPS.orb;
const w=orb.width+PIXELFX_FRAME_GAP,h=orb.height+PIXELFX_FRAME_GAP;
for(let i=0;i<PIXELFX_FRAME_COUNT;i++){
  const [u,v,s,t]=atlasFrame(orb,i,orb.columns*w,Math.ceil(PIXELFX_FRAME_COUNT/orb.columns)*h);
  assert.ok(u>0&&s<1&&v>0&&t<1);
  assert.equal(Math.floor(u*orb.columns*w),i%orb.columns*w);
  assert.ok(Math.abs((s-u)*orb.columns*w-(orb.width-1))<.001);
}
function run(mode,count=1) {
  const state=[];
  const seen=new Set();
  const record=encounter(count,381,frame=>{
    const actors=new Map(frame.players.map(p=>[p.id,p]));
    const pen={
      point(...coords){assert.ok(coords.every(Number.isFinite));},
      glow(...coords){assert.ok(coords.every(Number.isFinite));},
      stats:{particles:0},sprite(){},
    };
    if(mode!=='base')for(const fx of frame.effects) {
      const who=actors.get(fx.actorId);
      if(!eligible(fx,who) || seen.has(fx.id)) continue;
      seen.add(fx.id);
      paintSpell(pen,Object.freeze(fx),Object.freeze(who),.2,2,mode==='c');
    }
    state.push(JSON.stringify([frame.tick,frame.players,frame.monsters.map(m=>[m.id,m.hp,m.x,m.y,m.intent]),
      frame.effects,frame.cooldowns,frame.campaign.xp,frame.campaign.inventory,
      frame.campaign.markers.filter(m=>m.kind==='loot').map(m=>[m.name,m.x,m.y])]));
  });
  return {state,record,seen};
}
const control=run('base');
const {record,seen,state}=run('c');
assert.deepEqual(state,control.state);
assert.deepEqual(run('b').state,state);
assert.equal(seen.size,5);
const player=record[0].players[0];
assert.ok(!record[6].effects.some(f=>f.kind==='heal'));
const heal=record[64].effects.find(f=>f.kind==='heal');
assert.ok(heal.healing>0);
assert.ok(!eligible({...heal,healing:0},player));
assert.ok(!eligible(heal,{...player,reviveIn:1}));
assert.ok(!eligible({...heal,fromX:undefined},player));
const pulse=record[42].effects.find(f=>f.kind==='pulse');
assert.ok(pulse.targets.length>1 && pulse.radius===84);
assert.equal(record[42].effects.filter(f=>eligible(f,player)&&f.kind==='pulse').length,1);
for(const kind of ['damage','miss','evade','hurt','monsterCast','vanish','basic','respawn','martial']){
  assert.ok(!eligible({...pulse,kind},player));
}
assert.ok(!eligible(pulse,{...player,id:'p2'}));
assert.ok(!eligible({...pulse,path:'kiem_tu'},player));
assert.ok(!eligible(pulse,{...player,path:'kiem_tu'}));
let dots=0;
paintSpell({glow(){dots++},point(){},stats:{particles:0}}, {...pulse,radius:undefined},player,.25,2,true);
assert.equal(dots,2); // contact glow only, no area, projectile or inferred radius
assert.equal(run('c',12).record[10].effects.filter(f=>f.kind==='pulse').length,12);
const [miss,cast,dead,revived,village] = interruptedCast();
assert.ok(miss.effects.some(f=>f.kind==='miss'));
assert.equal(cast.effects.filter(f=>eligible(f,cast.players[0])).length,1);
assert.ok(dead.players[0].reviveIn>0);
assert.ok(revived.effects.some(f=>f.kind==='respawn'));
assert.equal(village.map.id,'lam-vu-thon');
for(const snap of [miss,revived,village])assert.ok(!snap.effects.some(f=>eligible(f,snap.players[0])));
console.log('GFX-01: 120 server ticks identical in 3 modes, 4 targets, one cast, refusal, healing, UV, peer and school guards passed.');
