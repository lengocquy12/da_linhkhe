// P0b.1 paired measurements. Both players use the same gear, only A changes practice.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createWorld } from '../world.mjs';
import { newProgress } from '../campaign.mjs';
import { REALMS } from '../campaign-data.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';

const map = 'coc-lam-vu', tick = 65;
const gear = 'phan-luu-doan-kiem';
const ids = ['nhap-mon','tu-phong','tan-van'];
const tight = [0,35,-35,70,-70], spread = [0,45,-45,90,-90];
const review = process.argv.includes('--review');
const confirm = process.argv.includes('--confirm');
const variant = process.argv.includes('--p0b1');
const count = confirm ? 100 : 20;
const quests = review ? [3] : [3,4,5,6];
const skills = ['pulse','strike','basic'];
const groups = [];
for (const kind of ['wolf','spirit']) {
  for (const layout of review ? [kind==='wolf' ? tight : spread] : [tight,spread]) {
    for (const order of review ? ['AB','BA','late'] : ['AB','BA','late','idle']) {
      groups.push({kind,layout,order,rotation:'full'});
    }
  }
}
if (!review) {
  for (const kind of ['wolf','spirit','ban-can-moc-anh','ham-toa-suong-lang','lam-giac-trach-thu']) {
    for (const rotation of ['full','conserve']) groups.push({kind,layout:[0],order:'solo',rotation});
  }
  for (const layout of [tight,spread]) groups.push({kind:'wolf',layout,order:'solo',rotation:'full'});
  for (const kind of ['ham-toa-suong-lang','lam-giac-trach-thu']) groups.push({kind,layout:[0],order:'AB',rotation:'full'});
}
function fight({kind,layout,order,rotation},id,weapon,quest,xp,seed) {
  const teamOrder = order==='solo' ? [0] : order==='BA' ? [1,0] : [0,1];
  const stats=teamOrder.map(()=>({damage:0,kills:0,xp:0,casts:0,turns:0,pulse:0,strike:0,basic:0,spent:0}));
  const byProfile=new Map();
  let random=seed;
  const world=createWorld({
    playtest:{practice:true,p0b1:variant},
    simulation:{sites:region=>region.id===map ? layout.map(dy=>({kind,x:824,y:395+dy})) : []},
    random:()=>.99, combatRandom:()=>((random=(Math.imul(random,1664525)+1013904223)>>>0)/2**32),
    onEvent:e=>{
      if(e.type==='connected')byProfile.set(e.profileId,stats[byProfile.size]);
      if(e.type==='impact')byProfile.get(e.profileId).damage+=e.damage;
      if(e.type==='xp_granted')byProfile.get(e.profileId).xp+=e.credited;
    },
  });
  let now=Date.now()+1;
  world.step(now,0);
  const input=(who,cmd)=>world.input(who,{seq:who.lastSequence+1,...cmd});
  const party=stats.map((_,i)=>{
    const progress={...newProgress('Đối chứng',map),xp,quest};
    if(weapon){progress.inventory[gear]=1;progress.equipment.weapon=gear;}
    const p=world.addPlayer('Đối chứng',{progress});
    world.connect(p);
    input(p,{action:'choosePractice',target:i?ids[0]:id});
    Object.assign(p,{x:776,y:395});
    return p;
  });
  const view=p=>world.snapshot(p,{includeCampaign:false}).monsters;
  let foes=view(party[0]), ms=0, outcome='timeout';
  const maxDamage=foes.reduce((sum,m)=>sum+m.hp,0);
  assert.equal(foes.length,layout.length);
  while(ms+tick<=35000){
    for(const i of teamOrder){
      if(i===1 && (order==='idle'||(order==='late'&&ms<260)))continue;
      const foe=foes[0];
      if(!foe)break;
      const p=party[i], s=stats[i];
      if(Math.hypot(p.x-foe.x,p.y-foe.y)>106)input(p,{destination:{x:foe.x,y:foe.y}});
      const before=s.casts;
      for(const skill of skills){
        if((rotation==='conserve'&&skill==='pulse')||p.cooldown[skill]>now)continue;
        const energy=p.energy;
        input(p,{skill,target:foe.id});
        if(p.cooldown[skill]>now){
          s[skill]++;s.casts++;s.spent+=energy-p.energy;
        }
        foes=view(p);
        if(foes[0]?.id!==foe.id)break;
      }
      if(s.casts>before)s.turns++;
    }
    world.step(now+=tick,tick/1000);
    ms+=tick;
    foes=view(party[0]);
    if(party[1])assert.deepEqual(view(party[1]).map(m=>[m.id,m.hp]),foes.map(m=>[m.id,m.hp]));
    if(party.some(p=>p.deadUntil)){outcome='death';break;}
    if(!foes.length){outcome='win';break;}
  }
  for(const [i,p] of party.entries()){
    stats[i].kills=p.progress.kills;
    assert.equal(stats[i].xp,p.progress.xp-xp);
    assert.ok(stats[i].kills<=layout.length);
  }
  if(order==='idle')assert.equal(stats[1].damage+stats[1].kills+stats[1].xp+stats[1].casts,0);
  if(outcome==='win')assert.equal(stats.reduce((sum,s)=>sum+s.damage,0),maxDamage);
  return {seed,outcome,ms,stats};
}
const config=variant?'p0b1':'p0b';
const tag=config+(review?'-review':'')+(confirm?'':'-quick');
const folder='.linh-khe/'+tag;
mkdirSync(folder,{recursive:true});
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
const meta={config,commit:git('rev-parse','HEAD'),status:git('status','--porcelain'),count,quests,groups,map,tick,gear,skills,distance:48};
writeFileSync(folder+'/meta.json',JSON.stringify(meta,null,2));
const rows=[];
const percentile=(batch,p)=>batch.map(r=>r.ms).sort((a,b)=>a-b)[Math.ceil(batch.length*p)-1]??null;
for(const quest of quests){
  const xp=REALMS[0].quests.slice(0,quest).reduce((n,q)=>n+q.reward.xp,0);
  for(const group of groups)for(const weapon of [false,true]){
    const batches=ids.map(()=>[]);
    for(let j=0;j<count;j++){
      const seed=Math.imul(17+j,2654435761);
      for(const [i,id] of ids.entries()){
        try{batches[i].push(fight(group,id,weapon,quest,xp,seed));}
        catch(error){
          if(!process.exitCode)console.error(group,seed,id,error);
          process.exitCode=1;
          batches[i].push({seed,outcome:'error',reason:error.message});
        }
      }
    }
    const wins=batches.map(batch=>batch.filter(r=>r.outcome==='win'));
    const base=percentile(wins[0],.5);
    for(const [i,batch] of batches.entries()){
      const {kind,layout,order,rotation}=group;
      const won=wins[i], p50=percentile(won,.5);
      const row={config,quest,xp,kind,layout:layout.length===1?'single':layout===tight?'tight':'spread',
        order,rotation,gear:weapon?'sword':'none',practice:ids[i],n:count,win:won.length,
        death:0,timeout:0,error:0,p50,p90:percentile(won,.9),gain:base&&p50?+(100*(1-p50/base)).toFixed(2):null};
      for(const trial of batch)if(trial.outcome!=='win')row[trial.outcome]++;
      for(const [k,name] of ['A','B'].entries()){
        const player=won.map(r=>r.stats[k]).filter(Boolean);
        for(const key of ['damage','kills','xp','turns','casts','strike','basic','pulse','spent']){
          row[name+'_'+key]=player.length?+(player.reduce((n,s)=>n+s[key],0)/player.length).toFixed(2):null;
          if(['damage','kills','casts'].includes(key))row[name+'_zero_'+key]=player.length?player.filter(s=>!s[key]).length:null;
        }
      }
      rows.push(row);
      writeFileSync(folder+'/'+[quest,kind,row.layout,order,rotation,row.gear,ids[i]].join('_')+'.json',JSON.stringify(batch));
    }
  }
  console.log(config,quest,rows.length,'groups',rows.reduce((n,r)=>n+r.win,0),'wins');
}
const fields=Object.keys(rows[0]);
writeFileSync(folder+'/summary.csv',[fields.join(','),...rows.map(r=>fields.map(k=>r[k]).join(','))].join('\n')+'\n');
