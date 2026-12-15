// Two independent browser sessions against an ephemeral server, with real movement and skill input.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { once } from 'node:events';
import { mkdtemp,mkdir,rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { setTimeout as wait } from 'node:timers/promises';
import { createServer } from '../server.mjs';
import { createSaves } from '../saves.mjs';
import { expandFrame } from '../public/network-frame.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const dir=await mkdtemp(join(tmpdir(),'gfx-linh-khe-'));
const out='.linh-khe/gfx';
await mkdir(out,{recursive:true});
const saves=createSaves(dir);
const server=createServer({saveDirectory:dir,playtest:{practice:true}});
server.listen(0,'127.0.0.1');
await once(server,'listening');
const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
const errors=[];
const desktop={width:1366,height:768};
async function start(name,mobile,video) {
  const saveKey=randomUUID();
  const progress=saves.create(saveKey,name);
  Object.assign(progress,{mapId:'coc-lam-vu',xp:470,quest:3,visited:['lam-vu-thon','coc-lam-vu']});
  saves.changed(saveKey);await saves.flush();
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:desktop,
    deviceScaleFactor:mobile?2:1,isMobile:mobile,hasTouch:mobile,
    recordVideo:video?{dir:out,size:desktop}:undefined});
  page.setDefaultTimeout(9000);
  page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
  await page.addInitScript(({saveKey,name,mobile})=>{
    localStorage.setItem('linh-khe-characters-v1',JSON.stringify([{saveKey,name}]));
    localStorage.setItem('linh-khe-camera-depth',mobile?'900':'565');
    const Original=window.EventSource;
    window.EventSource=class extends Original {
      constructor(...args) {
        super(...args);
        this.addEventListener('message',e=>{window.frame=e.data});
      }
    };
  },{saveKey,name,mobile});
  const client={page};
  let seq=0;
  await page.route('**/api/input',route=>route.continue({postData:JSON.stringify({...route.request().postDataJSON(),seq:++seq})}));
  const read=async()=>{
    const packet=await page.evaluate(()=>window.frame);
    if(packet)client.last=expandFrame(JSON.parse(packet));
    return client.last;
  };
  client.until=async (predicate,tag)=>{
    const deadline=Date.now()+6500;
    do {
      const s=await read();
      if(s&&predicate(s))return s;
      await wait(35);
    }while(Date.now()<deadline);
    throw Error(tag+' '+client.last?.map?.id+' '+client.last?.feed?.at(-1)?.text);
  };
  const press=sel=>mobile?page.locator(sel).tap():page.locator(sel).click();
  const login=async()=>{
    const response=page.waitForResponse(r=>r.url().endsWith('/api/join'));
    await press('#resume');
    const {id,token}=await (await response).json();
    client.id=id;
    client.send=async message=>assert.equal(await page.evaluate(async ({message,token})=>
      (await fetch('/api/input',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(message)})).status,
    {message,token}),204);
    const first=await client.until(s=>s.self===id&&s.campaign,'resume');
    assert.equal(first.map.id,'coc-lam-vu');
    assert.equal(first.campaign.practice.selected,'nhap-mon');
  };
  client.login=login;
  client.press=press;
  client.move=(x,y)=>client.send({destination:{x,y}});
  client.skill=async slot=>{
    await press('#skill-hud [data-skill="'+slot+'"]');
    const snapshot=await client.until(s=>s.effects.some(f=>f.actorId===client.id&&f.kind===slot&&f.age<1200),slot);
    const event=snapshot.effects.find(f=>f.actorId===client.id&&f.kind===slot&&f.age<1200);
    console.log(name,slot,event.id,event.healing??event.targets?.length??event.targetId);
    return event;
  };
  await page.goto(url+'/?gfx='+(mobile?'b':'c'));
  await login();
  return client;
}
try{
  const peer=await start('Linh An',true,false);
  const main=await start('Thanh Vân',false,true);
  const {page}=main;
  const video=page.video();
  await main.until(s=>s.players.length===2,'join');
  await wait(920);
  assert.equal(await page.locator('#gfx-mode').inputValue(),'c');
  await main.move(936,427);
  await main.until(s=>s.players.find(p=>p.id===main.id).x>920,'approach');
  await wait(450);
  const slash=await main.skill('strike');
  const both=await Promise.all([main,peer].map(p=>p.until(s=>s.effects.some(f=>f.id===slash.id),'peer strike')));
  const damage=both.map(s=>s.effects.find(f=>f.kind==='damage'&&f.actorId===slash.targetId&&f.skill==='strike')?.amount);
  assert.ok(damage[0]&&damage[0]===damage[1]);
  console.log('Strike damage on both clients',damage);
  await wait(725);
  await main.move(855,352);
  await wait(590);
  const wave=await main.skill('pulse');
  await peer.until(s=>s.effects.some(f=>f.id===wave.id),'pulse on mobile');
  await wait(930);
  await main.move(948,432);
  await wait(640);
  const heal=await main.skill('heal');
  assert.ok(heal.healing>0);
  await wait(1230);
  await main.move(1017,404);
  await wait(580);
  await main.skill('strike');
  await wait(900);
  await main.move(920,463);
  await wait(630);
  await main.skill('pulse');
  await wait(1250);
  await main.move(746,548);
  await wait(1700);
  await page.keyboard.press('F8');
  assert.equal(await page.locator('#gfx-mode').inputValue(),'base');
  await wait(1100);
  await page.keyboard.press('F8');
  await wait(1450);
  assert.equal(await page.locator('#gfx-mode').inputValue(),'b');
  await page.close();
  await video.saveAs(out+'/gameplay.webm');
  console.log('Gameplay recorded');
  await peer.press('#open-path-choice');
  await peer.page.locator('#gfx-mode').selectOption('c');
  await wait(500);
  await peer.page.screenshot({path:out+'/mobile.png'});
  assert.equal(await peer.page.locator('#gfx-mode').inputValue(),'c');
  await peer.press('#close-journey');
  await peer.move(869,401);
  await wait(1300);
  await peer.skill('pulse');
  await peer.page.screenshot({path:out+'/mobile-cast.png'});
  await peer.page.reload();
  await peer.login();
  await wait(500);
  assert.equal(await peer.page.locator('#gfx-mode').inputValue(),'b');
  console.log('Mobile: mode switch, tap skill, real reconnect, P0b preserved');
  assert.deepEqual(errors,[]);
}finally{
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
  await rm(dir,{recursive:true,force:true});
}
