// UI integration on a disposable playtest server. Requires Playwright, Chrome and Edge.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createPlaytest } from '../playtest.mjs';
import { createSaves } from '../saves.mjs';
import { expandFrame } from '../public/network-frame.mjs';
const { chromium }=createRequire(import.meta.url)('playwright');
const directory=await mkdtemp(join(tmpdir(),'p0b1-ui-'));
const out='.linh-khe/p0b1-ui';
await mkdir(out,{recursive:true});
const {server,saveDirectory,stream}=createPlaytest({directory,p0b1:true});
const saves=createSaves(saveDirectory);
server.listen(0,'127.0.0.1');
await once(server,'listening');
const url='http://127.0.0.1:'+server.address().port;
const clients=[],errors=[];
async function enter(channel,practice,mobile) {
  const browser=await chromium.launch({channel,headless:true,args:['--disable-renderer-backgrounding']});
  clients.push(browser);
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1366,height:768},
    hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1});
  page.setDefaultTimeout(9500);
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  const saveKey=randomUUID(), name=mobile?'Minh Phong':'Lam Vân';
  const progress=saves.create(saveKey,name);
  Object.assign(progress,{mapId:'coc-lam-vu',visited:['lam-vu-thon','coc-lam-vu'],quest:3,xp:470});
  saves.changed(saveKey);await saves.flush();
  await page.addInitScript(({name,saveKey})=>{
    localStorage.setItem('linh-khe-characters-v1',JSON.stringify([{name,saveKey}]));
    const Original=EventSource;
    window.EventSource=class extends Original {
      constructor(...args){
        super(...args);
        this.addEventListener('message',e=>{
          window.packet=JSON.parse(e.data);
          if (!window.signal && packet.effects.some(f=>f.echoMs && f.age<f.echoMs)) {
            requestAnimationFrame(()=>requestAnimationFrame(()=>{
              window.signal ??= document.getElementById('scene').toDataURL();
            }));
          }
        });
      }
    };
  },{name,saveKey});
  let seq=0,id,token;
  const press=sel=>mobile?page.locator(sel).tap():page.locator(sel).click();
  await page.route('**/api/input',route=>route.continue({
    postData:JSON.stringify({...route.request().postDataJSON(),seq:++seq})}));
  async function login(){
    const join=page.waitForResponse(r=>r.url().endsWith('/api/join'));
    await press('#resume');
    ({id,token}=await (await join).json());
    await page.waitForFunction(id=>window.packet?.self===id&&window.packet.campaign?.practice,id);
  }
  const move=async(x,y)=>assert.equal(await page.evaluate(async({x,y,token})=>
    (await fetch('/api/input',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
      body:JSON.stringify({destination:{x,y}})})).status,{x,y,token}),204);
  await page.goto(url);
  await login();
  await press('#open-path-choice');
  await press('[data-practice="'+practice+'"]');
  await page.waitForFunction(choice=>window.packet.campaign?.practice?.selected===choice,practice);
  await page.locator('[data-practice="'+practice+'"][aria-pressed="true"]').waitFor();
  assert.ok(await page.locator('.early-practice').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await page.screenshot({path:out+'/'+practice+'.png'});
  await press('#close-journey');
  await page.reload();await login();
  assert.equal(await page.evaluate(()=>window.packet.campaign.practice.selected),practice);
  console.log(channel,browser.version(),practice,'restored');
  return {page,id,move,skill:slot=>press('#skill-hud [data-skill="'+slot+'"]'),
    snap:async()=>expandFrame(await page.evaluate(()=>window.packet))};
}
try {
  const a=await enter('chrome','tan-van',false);
  const b=await enter('msedge','tu-phong',true);
  await a.page.waitForFunction(()=>packet.players.length===2);
  await a.move(936,427);
  await a.page.waitForFunction(async id=>{
    const {expandFrame}=await import('/network-frame.mjs');
    return Math.abs(expandFrame(packet).players.find(p=>p.id===id)?.x-936)<18;
  },a.id);
  // Let the pack converge on A. Moving the peer first splits its aggro.
  await a.page.waitForTimeout(1000);
  await a.page.waitForFunction(async id=>{
    const {expandFrame}=await import('/network-frame.mjs');
    const {players,monsters}=expandFrame(packet);
    const self=players.find(p=>p.id===id);
    const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
    // Require three enemies near the caster so a last-tick change of nearest
    // enemy does not put the edge of the pack outside the target circle.
    return monsters.filter(m=>dist(m,self)<48).length>=3;
  },a.id);
  await a.skill('pulse');
  const wave=await Promise.all([a,b].map(async c=>{
    await c.page.waitForFunction(id=>packet.effects.some(f=>f.kind==='pulse'&&f.actorId===id),a.id);
    const state=await c.snap();
    return state.effects.find(f=>f.kind==='pulse'&&f.actorId===a.id);
  }));
  console.log('pulse',wave.map(w=>[w.id,w.targets.length,w.echoMs]));
  assert.equal(wave[0].id,wave[1].id);
  assert.equal(wave[0].echoMs,390);
  await a.page.waitForFunction(()=>Boolean(window.signal));
  await writeFile(out+'/signal.png',Buffer.from((await a.page.evaluate(()=>window.signal)).split(',')[1],'base64'));
  const compare=async (predicate,id)=>{
    const frames=await Promise.all([a,b].map(async c=>{
      await c.page.waitForFunction(predicate,id);
      const s=await c.snap();
      return {hits:s.effects.filter(f=>f.echo).map(e=>[e.id,e.actorId,e.amount]),
        hp:s.monsters.map(m=>[m.id,m.hp]).sort()};
    }));
    assert.deepEqual(frames[0],frames[1]);
    return frames[0].hits;
  };
  const hits=await compare(()=>packet.effects.some(f=>f.echo));
  assert.ok(hits.length);
  console.log('shared echo',hits);
  await a.page.waitForTimeout(85);
  await Promise.all([a,b].map(c=>c.page.screenshot({path:out+'/echo-'+(c===a?'chrome':'edge')+'.png'})));
  await b.move(936,427);
  await b.page.waitForTimeout(1650);
  await b.skill('strike');
  const slashes=await Promise.all([a,b].map(async c=>{
    await c.page.waitForFunction(id=>packet.effects.some(f=>f.actorId===id&&f.kind==='strike'),b.id);
    return (await c.snap()).effects.find(f=>f.kind==='strike'&&f.actorId===b.id).id;
  }));
  assert.equal(slashes[0],slashes[1]);
  assert.deepEqual(errors,[]);
  console.log('Both browsers saw the same strike',slashes);
  await writeFile(out+'/shared.json',JSON.stringify({wave:wave.map(w=>[w.id,w.targets.length,w.echoMs]),hits,slashes},null,2));
}finally{
  await Promise.all(clients.map(b=>b.close()));
  const done=once(stream,'close');
  await new Promise(resolve=>server.close(resolve));
  await done;
  await rm(directory,{recursive:true,force:true});
}
