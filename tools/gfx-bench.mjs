// Optional browser measurements. Run from the project root with Playwright + Chrome available.
import { createRequire } from 'node:module';
import { once } from 'node:events';
import { mkdirSync, writeFileSync } from 'node:fs';
import { cpus,totalmem,platform,release } from 'node:os';
import assert from 'node:assert/strict';
import { createServer } from '../server.mjs';
import { encounter } from '../tests/gfx-scene.mjs';
import { createWorld } from '../world.mjs';
import { newProgress } from '../campaign.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const dir='.linh-khe/gfx';
mkdirSync(dir,{recursive:true});
const measure=process.argv.includes('--measure');
const quick=process.argv.includes('--quick');
const crowd=process.argv.includes('--crowd');
const width=1280,height=720;
const server=createServer();
server.listen(0,'127.0.0.1');
await once(server,'listening');
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-precise-memory-info','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
try{
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',err=>{errors.push(err.message);console.log(err.message)});
  page.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,600))});
  const device={browser:browser.version(),cpu:cpus()[0].model,os:platform()+' '+release(),ram:totalmem(),width,height,dpr:1,depth:565};
  await page.route('**/bench',route=>route.fulfill({contentType:'text/html',body:
    '<style>body{margin:0}#scene{width:100%;height:100%;display:block}</style><canvas id="scene"></canvas><canvas width="160" height="90" hidden id="radar"></canvas>'}));
  await page.goto(base+'/bench');
  const frames=encounter(crowd?12:1);
  device.gpu=await page.evaluate(async data=>{
    const gl=document.createElement('canvas').getContext('webgl2');
    const gpu=gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    const { createRenderer }=await import('/render.mjs');
    const scene=document.querySelector('#scene');
    let draws=0;
    const surface=scene.getContext('2d');
    for(const fn of ['fill','fillRect','drawImage','fillText','stroke','strokeRect','strokeText']) {
      const original=surface[fn].bind(surface);
      surface[fn]=(...args)=>{draws++;return original(...args)};
    }
    const renderer=createRenderer(scene,document.querySelector('#radar'));
    renderer.setCameraDepth(565);
    const packet=i=>({...data[i],campaign:data[0].campaign});
    window.show=i=>renderer.sync(packet(i));
    window.r=renderer;
    show(0);
    window.test=async(mode,warmup,ms)=>{
      renderer.reset();
      renderer.setGraphics(mode);
      show(0);
      const begin=performance.now();
      while(mode!=='base'&&!renderer.graphicsInfo().ready){
        if(performance.now()-begin>8000)throw Error('Graphics failed: '+JSON.stringify(renderer.graphicsInfo()));
        await new Promise(r=>setTimeout(r,50));
      }
      const timeline=[];
      const start=performance.now();
      let last=0,step=-1,previous=-1,heapStart,peak=0,peakCalls=0,peakHeap=0,peakActors=0,peakTri=0,peakOrbs=0,peakTextures=0;
      return new Promise(resolve=>{
        function sample(time){
          const elapsed=time-start,info=renderer.graphicsInfo();
          const next=Math.max(0,Math.floor(elapsed/65))%data.length;
          if(next!==step){
            if(next<step)show(0);
            show(next);step=next;
          }
          if(elapsed>=warmup){
            if(previous<0)previous=time;
            const heap=performance.memory.usedJSHeapSize;
            heapStart??=heap;
            peakHeap=Math.max(peakHeap,heap);
            peak=Math.max(peak,info.particles??0);
            peakCalls=Math.max(peakCalls,info.calls??0);
            peakActors=Math.max(peakActors,info.active??0);
            peakTri=Math.max(peakTri,info.triangles??0);
            peakTextures=Math.max(peakTextures,info.textures??0);
            peakOrbs=Math.max(peakOrbs,info.orbs??0);
            if(last)timeline.push([+(time-last).toFixed(3),info.calls??0,info.particles??0,info.effects,draws]);
            last=time;
            if(time-previous>=ms) {
              const sorted=timeline.map(t=>t[0]).sort((a,b)=>a-b);
              const pct=q=>sorted[Math.ceil(sorted.length*q)-1];
              resolve({mode,warmup,ms:time-previous,frames:sorted.length,medianFPS:+(1000/pct(.5)).toFixed(2),
                fps:+(1000*sorted.length/(time-previous)).toFixed(2),p95:pct(.95),peakCalls,peakTri,peak,peakOrbs,peakActors,
                peakTextures,heapStart,heapEnd:heap,peakHeap,gpuBytes:info.gpuBytes??0,timeline});
              return;
            }
          }
          draws=0;
          requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
      });
    };
    return gpu;
  },frames);
  console.log(device);
  if(measure||quick){
    const report={device,population:crowd?12:1,runs:[]};
    const filename=dir+'/'+(quick?'quick-':'')+(crowd?'crowd':'solo')+'.json';
    const order=quick||process.argv.includes('--once')?[['base','b','c']]:[['base','b','c'],['c','base','b'],['b','c','base']];
    for(const modes of order)for(const id of modes){
      const {timeline,...stats}=await page.evaluate(([mode,warm,ms])=>test(mode,warm,ms),[id,quick?1300:15000,quick?8200:60000]);
      console.log(JSON.stringify(stats));
      if(id!=='base')assert.ok(stats.peakCalls && stats.peakOrbs && stats.mode===id);
      if(crowd && id!=='base')assert.equal(stats.peakActors,12);
      report.runs.push({...stats,timeline});
      writeFileSync(filename,JSON.stringify(report));
    }
  }else{
    // Separate each cast so a prior heal, hit or death cannot obscure the next example.
    const shots={};
    for (const skill of ['pulse','heal','strike']) {
      const world=createWorld({combatRandom:()=>.5, random:()=>.99});
      const player=world.addPlayer('Thanh Vân',{progress:{...newProgress('Thanh Vân'),xp:470,quest:3}});
      world.connect(player);
      Object.assign(player,{x:skill==='strike'?923:948,y:423});
      if(skill==='heal')player.hp=Math.floor(player.maxHp/2);
      const start=world.snapshot(player);
      const wolf=start.monsters.find(m=>m.kind==='wolf'&&m.x===824);
      world.input(player,{seq:1,skill,target:skill==='heal'?undefined:wolf.id});
      const cast=world.snapshot(player);
      const event=cast.effects.find(f=>f.kind===skill);
      if(skill==='heal')assert.ok(event.healing>0);
      else assert.equal(event.targetId,wolf.id);
      shots[skill]={start,cast};
    }
    await page.evaluate(shots=>{
      window.resetView=(skill='pulse')=>{r.reset();r.sync(shots[skill].start)};
      window.castView=skill=>r.sync(shots[skill].cast);
    },shots);
    await page.waitForTimeout(1200);
    for (const mode of ['base','b','c']) {
      await page.evaluate(m=>{r.setGraphics(m);resetView()},mode);
      if(mode!=='base')await page.waitForFunction(()=>r.graphicsInfo().ready,null,{timeout:7000});
      await page.waitForTimeout(1000);
      for(const [id,delay] of [['gate',135],['pulse',193],['heal',335],['strike',125]]){
        if(id==='strike'||id==='heal'){
          if(mode!=='c')continue;
          await page.evaluate(id=>resetView(id),id);
          await page.waitForFunction(()=>r.graphicsInfo().ready,null,{timeout:7000});
          await page.waitForTimeout(1000);
        }
        const shot=await page.evaluate(async ([id,delay])=>{
          if(id!=='gate')castView(id);
          await new Promise(done=>setTimeout(done,delay));
          return {image:scene.toDataURL(),stats:r.graphicsInfo()};
        },[id,delay]);
        if(mode!=='base'&&id!=='gate')assert.equal(shot.stats.effects,1);
        console.log(mode,id,shot.stats);
        writeFileSync(dir+'/'+mode+'-'+id+'.png',Buffer.from(shot.image.split(',')[1],'base64'));
      }
    }
  }
  assert.deepEqual(errors,[]);
}finally{
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
}
