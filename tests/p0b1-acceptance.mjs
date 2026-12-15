// Run after both --confirm matrices. No changes to the simulator or actor stats here.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const file=(group,name)=>readFileSync('.linh-khe/'+group+'/'+name,'utf8');
function rows(group) {
  const [header,...lines]=file(group,'summary.csv').trim().split(/\r?\n/);
  const fields=header.split(',');
  return lines.map(line=>{
    const values=line.split(',');
    return Object.fromEntries(fields.map((k,i)=>[k, values[i]!==''&&Number.isFinite(+values[i])?+values[i]:values[i]]));
  });
}
const key=r=>[r.quest,r.kind,r.layout,r.order,r.rotation,r.gear,r.practice].join('_');
const old=rows('p0b'), current=rows('p0b1');
assert.equal(current.length,720);
assert.deepEqual(old.map(key),current.map(key));
const seeds=Array.from({length:100},(_,j)=>Math.imul(17+j,2654435761));
for(const r of [...old,...current]) {
  const name=key(r)+'.json';
  assert.equal(r.win,100,name);
  const raw=JSON.parse(file(r.config,name));
  assert.deepEqual(raw.map(t=>t.seed),seeds,name);
  if(r.config==='p0b1' && r.practice==='nhap-mon')assert.equal(file('p0b',name),file('p0b1',name),name);
  if(r.order==='idle')for(const t of raw){
    const b=t.stats[1];
    assert.equal(b.kills+b.damage+b.xp+b.casts,0,name);
  }
}
const solo=current.filter(r=>r.quest===3&&r.order==='solo'&&r.rotation==='full');
const wind=solo.filter(r=>r.practice==='tu-phong');
assert.ok(wind.some(r=>r.layout==='single'&&r.gain>=8));
assert.ok(wind.some(r=>r.layout!=='single'&&r.gain<0));
assert.ok(solo.some(r=>r.practice==='tan-van'&&r.layout==='spread'&&r.gain>=8));
for(const order of ['AB','BA','late']){
  const group=current.filter(r=>r.quest===3&&r.gear==='sword'&&r.kind==='wolf'&&r.layout==='tight'&&r.order===order);
  const base=group.find(r=>r.practice==='nhap-mon');
  const cloud=group.find(r=>r.practice==='tan-van');
  const previous=old.find(r=>key(r)===key(cloud));
  assert.equal(previous.B_zero_kills,order==='BA'?0:100);
  assert.equal(base.B_kills,({AB:3.75,BA:5,late:2.86})[order]);
  for(const k of ['B_zero_damage','B_zero_kills','B_zero_casts'])assert.ok(Math.abs(cloud[k]-base[k])<=5,order+' '+k);
  console.log(order,previous.B_zero_kills,'->',cloud.B_zero_kills,'control',base.B_zero_kills);
}
console.log('Verified 144000 paired runs, including 24000 identical control pairs and 19200 idle peers.');
