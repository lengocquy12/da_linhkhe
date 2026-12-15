// Server-generated replay. Each run begins from a fresh, isolated world, no profile IO.
import { createWorld } from '../world.mjs';
import { newProgress } from '../campaign.mjs';
import { MAPS } from '../campaign-data.mjs';

// Actual server packets for a forced miss, a cast, death, respawn and taking the village gate.
export function interruptedCast() {
  const world = createWorld({ combatRandom: () => .999, random: () => .99 });
  let now = Date.now() + 1;
  world.step(now, 0);
  const player = world.addPlayer('QA', { progress: { ...newProgress('QA', 'coc-lam-vu'), quest: 3, xp: 470 } });
  world.connect(player);
  Object.assign(player, { x: 822, y: 394, hp: 90 });
  const packet = () => JSON.parse(JSON.stringify(world.snapshot(player)));
  const wolf = packet().monsters.find(m => m.kind === 'wolf' && m.x === 824);
  world.input(player, { seq: 1, skill: 'basic', target: wolf.id });
  for (let i = 0; i < 9; i++) world.step(now += 60, .06);
  const miss = packet();
  player.hp = 1;
  world.input(player, { seq: 2, skill: 'pulse', target: wolf.id });
  const cast = packet();
  for (let i = 0; i < 120 && !player.deadUntil; i++) world.step(now += 60, .06);
  const dead = packet();
  for (let i = 0; i < 100 && player.deadUntil; i++) world.step(now += 60, .06);
  const revived = packet();
  const gate = MAPS['coc-lam-vu'].points.find(m => m.kind === 'gate' && m.travelTo === 'lam-vu-thon');
  Object.assign(player, { x: gate.x, y: gate.y });
  world.input(player, { seq: 3, action: 'interact', target: gate.id });
  return [miss, cast, dead, revived, packet()];
}

export function encounter(population = 1, seed = 381, observe) {
  const random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 2**32);
  const map='coc-lam-vu';
  const world=createWorld({ combatRandom:random, random });
  let now=Date.now()+1;
  world.step(now,0);
  const party=Array.from({length:population},(_,i)=>{
    const p=world.addPlayer(i?'Đạo hữu '+i:'Thanh Vân',{ progress:{...newProgress('QA',map),quest:3,xp:470} });
    world.connect(p);
    Object.assign(p,{ x:883+(i%4)*31,y:402+Math.floor(i/4)*31 });
    return p;
  });
  const hero=party[0];
  const frames=[];
  const issue=(p,data)=>world.input(p,{seq:p.lastSequence+1,...data});
  for(let i=0;i<120;i++){
    if(population===1){
      if(i===6)issue(hero,{skill:'heal'}); // denied at full HP
      if(i===10)issue(hero,{destination:{x:980,y:401}});
      if(i===24)issue(hero,{skill:'strike'});
      if(i===42)issue(hero,{skill:'pulse'});
      if(i===47)issue(hero,{destination:{x:902,y:365}});
      if(i===64)issue(hero,{skill:'heal'});
      if(i===81)issue(hero,{skill:'strike'});
      if(i===95)issue(hero,{destination:{x:867,y:436}});
      if(i===115)issue(hero,{skill:'pulse'});
    }else{
      for(const p of party) {
        if(i===10||i===90)issue(p,{skill:'pulse'});
        if(i===39||i===71)issue(p,{skill:'strike'});
        if(i===61)issue(p,{skill:'heal'});
      }
    }
    world.step(now+=65,.065);
    const snap=world.snapshot(hero);
    observe?.(snap);
    if(i)delete snap.campaign;
    frames.push(JSON.parse(JSON.stringify(snap)));
  }
  return frames;
}
