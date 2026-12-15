// Matched Luyện Khí controls. Only the tested player's practice varies across a triplet.
import assert from 'node:assert/strict';
import { createWorld } from '../world.mjs';
import { newProgress } from '../campaign.mjs';
import { REALMS } from '../campaign-data.mjs';
import { execFileSync } from 'node:child_process';

const map = 'coc-lam-vu';
const gear = 'phan-luu-doan-kiem';
const ids = ['nhap-mon','tu-phong','tan-van'];
const tests = [
  ['wolf','wolf',[0],1],
  ['spirit','spirit',[0],1],
  ['elite','ban-can-moc-anh',[0],1],
  ['story-boss','ham-toa-suong-lang',[0],1],
  ['boss','lam-giac-trach-thu',[0],1],
  ['pack','wolf',[0,35,-35,70,-70],1],
  ['spread','wolf',[0,45,-45,90,-90],1],
  ['pair','lam-giac-trach-thu',[0],2],
  ['pair-story','ham-toa-suong-lang',[0],2],
  ['pair-pack','spirit',[0,45,-45,90,-90],2],
];
const tick = 65;
const quest = Number(process.argv.find(arg=>arg.startsWith('--quest='))?.slice(8) ?? 3);
assert.ok(Number.isInteger(quest) && quest >= 3 && quest <= REALMS[0].quests.length);
// Minimum XP from completed main quests alone, never override the reward table.
const xp = REALMS[0].quests.slice(0,quest).reduce((n,q)=>n+q.reward.xp,0);
const runs = process.argv.includes('--confirm') ? 100 : 20;
const log = row => console.log(JSON.stringify(row));
// Paired second rotation conserves energy for recovery instead of opening with pulse.
const skills = process.argv.includes('--conserve') ? ['strike','basic'] : ['pulse','strike','basic'];
const percentile = (numbers, p) => [...numbers].sort((a,b)=>a-b)[Math.ceil(numbers.length*p)-1] ?? null;
log({ commit: execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),
  dirty: Boolean(execFileSync('git',['status','--porcelain'],{encoding:'utf8'}).trim()), runs,
  realm:0, xp, quest, map, tick, skills, tests, gear:[null,gear], distance:48 });
function fight(id,kind,offsets,players,weapon,seed) {
  let random = seed;
  const damage = Array.from({length:players},()=>({basic:0,strike:0,pulse:0}));
  const indices = new Map();
  const world = createWorld({ playtest:{practice:true}, simulation:{ sites: region =>
    region.id === map ? offsets.map(y=>({kind,x:824,y:395+y})) : [] },
    random:()=>.99,combatRandom:()=>((random=(Math.imul(1664525,random)+1013904223)>>>0)/2**32),
    onEvent:e=>{
      if(e.type==='connected') indices.set(e.profileId,indices.size);
      if(e.type==='impact') damage[indices.get(e.profileId)][e.skill]+=e.damage;
    },
  });
  // Start the first cooldown on the simulated clock, excluding world setup and OS scheduling.
  let now = Date.now() + 1;
  world.step(now, 0);
  const input = (who, command) => world.input(who,{seq:who.lastSequence+1,...command});
  const team = damage.map((_,i)=>{
    const progress = {...newProgress('Đối chứng',map),xp,quest};
    if(weapon){progress.inventory[weapon]=1;progress.equipment.weapon=weapon;}
    const who=world.addPlayer('Đối chứng',{progress});
    world.connect(who);
    input(who,{action:'choosePractice',target:i ? ids[0] : id});
    Object.assign(who,{x:776,y:395});
    return who;
  });
  const view = who=>world.snapshot(who,{includeCampaign:false});
  let elapsed=0, outcome='timeout';
  let foes=view(team[0]).monsters;
  assert.equal(foes.length,offsets.length);
  const energy=team.map(()=>0);
  const hp=team.map(p=>p.hp);
  while (elapsed+tick<=35000) {
    for(const [i,who] of team.entries()){
      const foe=foes[0];
      if(!foe)break;
      if(Math.hypot(who.x-foe.x,who.y-foe.y)>106) input(who,{destination:{x:foe.x,y:foe.y}});
      for(const skill of skills){
        if(who.cooldown[skill]>now) continue;
        const before=who.energy;
        input(who,{skill,target:foe.id});
        energy[i]+=before-who.energy;
        foes=view(who).monsters;
        if(!foes.length || foes[0].id!==foe.id)break;
      }
    }
    world.step(now+=tick,tick/1000);
    elapsed+=tick;
    foes=view(team[0]).monsters;
    if(team.length===2)assert.deepEqual(view(team[1]).monsters.map(m=>[m.id,m.hp]),foes.map(m=>[m.id,m.hp]));
    if(team.some(p=>p.deadUntil)){outcome='death';break;}
    if(!foes.length){outcome='win';break;}
  }
  return {outcome,ms:elapsed,damage,energy,kills:team.map(p=>p.progress.kills),
    lost:team.map(p=>p.maxHp-p.hp), tierHp:team.map((p,i)=>p.maxHp-hp[i])};
}
for(const [scenario,kind,offsets,players] of tests)for(const weapon of [null,gear]){
  const batches = ids.map(()=>[]);
  for(let j=0;j<runs;j++){
    const seed=Math.imul(17+j,2654435761);
    for(const [i,id] of ids.entries()){
      let row;
      try {row=fight(id,kind,offsets,players,weapon,seed);}
      catch(error){row={outcome:'error',reason:error.message};process.exitCode=1;}
      batches[i].push(row);
      if(process.argv.includes('--raw')||row.outcome!=='win')log({quest,xp,scenario,weapon,id,seed,...row});
    }
  }
  const medians=batches.map(batch=>percentile(batch.filter(r=>r.outcome==='win').map(r=>r.ms),.5));
  for(const [i,batch] of batches.entries()){
    const wins=batch.filter(r=>r.outcome==='win');
    const bySkill=['pulse','strike','basic'].map(s=>wins.reduce((n,r)=>n+r.damage[0][s],0));
    const sum=bySkill.reduce((a,b)=>a+b,0);
    const diff=batch.map((r,j)=>r.outcome==='win'&&batches[0][j].outcome==='win'?r.ms-batches[0][j].ms:null);
    const avg=fn=>wins.length?+(wins.reduce((n,r)=>n+fn(r),0)/wins.length).toFixed(2):null;
    log({quest,xp,scenario,weapon,id:ids[i],n:runs,wins:wins.length,
      deaths:batch.filter(r=>r.outcome==='death').length,timeouts:batch.filter(r=>r.outcome==='timeout').length,
      errors:batch.filter(r=>r.outcome==='error').length,p50:medians[i],p90:percentile(wins.map(r=>r.ms),.9),
      gain:medians[i]&&medians[0]?+(100*(1-medians[i]/medians[0])).toFixed(2):null,
      faster:diff.filter(d=>d<0).length,slower:diff.filter(d=>d>0).length,
      hpLost:avg(r=>r.lost[0]),tierHp:avg(r=>r.tierHp[0]),spent:avg(r=>r.energy[0]),damage:avg(r=>Object.values(r.damage[0]).reduce((a,b)=>a+b,0)),
      peer:players===2?avg(r=>Object.values(r.damage[1]).reduce((a,b)=>a+b,0)):null,
      kills:avg(r=>r.kills[0]),peerKills:players===2?avg(r=>r.kills[1]):null,
      pulsePct:sum?+(100*bySkill[0]/sum).toFixed(1):null,strikePct:sum?+(100*bySkill[1]/sum).toFixed(1):null});
  }
}
