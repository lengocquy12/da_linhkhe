// Browser-only fixture, no debug routes or test profiles on the shared server.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdirSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {createServer} from '../server.mjs';
import {encounter,interruptedCast} from '../tests/gfx-scene.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const server=createServer();
server.listen(0,'127.0.0.1');
await once(server,'listening');
const browser=await chromium.launch({channel:'chrome',headless:true});
const dir='.linh-khe/gfx';
mkdirSync(dir,{recursive:true});
const errors=[];
try {
  const page=await browser.newPage({viewport:{width:1200,height:675}});
  page.on('pageerror',err=>errors.push(err.message));
  await page.route('**/check',route=>route.fulfill({contentType:'text/html',body:'<style>body{margin:0}#scene{width:100%;height:100%}</style><canvas id="scene"></canvas><canvas id="mini" hidden></canvas>'}));
  await page.goto('http://127.0.0.1:'+server.address().port+'/check');
  const data=encounter();
  const results=await page.evaluate(async map=>{
    const {cameraFor,CAMERA_DEPTHS,screenToWorld}=await import('/motion.mjs');
    const {createGfx}=await import('/gfx-01.mjs');
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
    const layer=createGfx('c',{},()=>{throw Error('GL lost')});
    const rows=[];
    for(const [width,height,pixelRatio] of [[1280,720,1],[390,844,1.25],[897,412,2]]){
      canvas.width=Math.round(width*pixelRatio);
      canvas.height=Math.round(height*pixelRatio);
      for(const depth of CAMERA_DEPTHS){
        const view={width,height,pixelRatio,depth};
        for(const [fx,fy] of [[0,0],[map.width,0],[0,map.height],[map.width,map.height],[932.5,436.1],[1010.75,453.4]]){
          const c=cameraFor(map,view,{x:fx,y:fy});
          const x=c.x+c.width*.46,y=c.y+c.height*.55;
          for(const shake of [-3.93,0,3.78]){
            const X=((x-c.x)*c.zoom+shake)*pixelRatio,Y=(y-c.y)*c.zoom*pixelRatio;
            ctx.setTransform(1,0,0,1,0,0);
            ctx.clearRect(0,0,canvas.width,canvas.height);
            ctx.setTransform(c.zoom*pixelRatio,0,0,c.zoom*pixelRatio,(shake-c.x*c.zoom)*pixelRatio,-c.y*c.zoom*pixelRatio);
            // Keep only the rendered WebGL point. No terrain, labels or actor in readback.
            const original=ctx.drawImage.bind(ctx);
            ctx.drawImage=(surface,...rest)=>{if(surface.getContext('webgl2'))original(surface,...rest)};
            const event={kind:'pulse',id:1,path:null,x,y,fromX:x-30,fromY:y,actorId:'p1',start:0};
            layer.draw(ctx,c,view,shake,100,new Map([[1,event]]),
              new Map([['p1',{actor:{id:'p1',path:null}}]]),'p1',{pulse:900});
            delete ctx.drawImage;
            const size=60,left=Math.floor(X)-30,top=Math.floor(Y)-30;
            const d=ctx.getImageData(left,top,size,size).data;
            let mass=0,sumX=0,sumY=0;
            for(let i=0;i<size*size;i++){
              const a=d[4*i+3];
              mass+=a;sumX+=a*(left+i%size+.5);sumY+=a*(top+Math.floor(i/size)+.5);
            }
            if(!mass)throw Error('Invisible probe');
            const error=Math.hypot(sumX/mass-X,sumY/mass-Y)/pixelRatio;
            const point=screenToWorld({x:sumX/mass/pixelRatio-shake,y:sumY/mass/pixelRatio},c);
            rows.push([width,height,pixelRatio,depth,fx,fy,shake,+error.toFixed(4),+(Math.hypot(point.x-x,point.y-y)*c.zoom).toFixed(4)]);
          }
        }
      }
    }
    layer.dispose();
    return rows;
  },data[0].map);
  const worst=Math.max(...results.map(row=>row[7]));
  console.log('Projected CSS px',results.length,'worst',worst);
  writeFileSync(dir+'/camera.csv','width,height,ratio,depth,focusX,focusY,shake,errorCSS,pointerErrorCSS\n'+results.map(r=>r.join(',')).join('\n')+'\n');
  assert.ok(worst<=2);
  const tests=await page.evaluate(async ([origin,attack,sequence])=>{
    const {createRenderer}=await import('/render.mjs');
    const get=HTMLCanvasElement.prototype.getContext;
    let context;
    HTMLCanvasElement.prototype.getContext=function(type,...rest){
      const out=get.call(this,type,...rest);
      if(type==='webgl2')context=out;
      return out;
    };
    const r=createRenderer(scene,mini);
    const wait=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const loaded=async()=>{
      for(let i=0;i<100;i++){await wait();if(r.graphicsInfo().ready)return;}
      throw Error('WebGL not loaded');
    };
    const counts=[];
    const away={...origin,map:{...origin.map,id:'lam-vu-thon',settlement:true}};
    r.setGraphics('c');
    const pkt={...attack,campaign:origin.campaign,effects:attack.effects.filter(e=>e.kind==='pulse')};
    for(let i=0;i<10;i++){
      r.sync(origin);await loaded();
      r.sync(pkt);r.sync(pkt);await wait();
      const info=r.graphicsInfo();
      counts.push([info.calls,info.effects,info.meshes,info.textures]);
      r.sync(away);
      if(r.graphicsInfo().ready||r.graphicsInfo().effects)throw Error('stale layer');
    }
    const interrupted=[];
    for (const packet of sequence) {
      r.sync(packet);
      if (packet.map.id==='coc-lam-vu') await loaded();
      r.sync(packet);
      await wait();
      interrupted.push(r.graphicsInfo().effects);
    }
    if(r.graphicsInfo().ready)throw Error('village retained trial');
    r.sync(origin);await loaded();
    r.suspendGraphics();if(r.graphicsInfo().ready)throw Error('disconnect');
    r.sync(origin);await loaded();
    context.getExtension('WEBGL_lose_context').loseContext();
    await wait();
    const lost=r.graphicsInfo();
    // Count actual paints on the main 2D canvas. Uploading the texture on an
    // offscreen surface is fine. Drawing the same orb here as well is not.
    const ctx=scene.getContext('2d');
    const draw=ctx.drawImage.bind(ctx);
    const {PIXELFX_ATLASES}=await import('/pixelfx-atlases.mjs');
    const paints={};
    let sample;
    ctx.drawImage=(image,...args)=>{
      if(sample && image===context.canvas){
        const begin=performance.now();
        draw(image,...args);
        sample.compositeMs.push(+(performance.now()-begin).toFixed(4));
        return;
      }
      if(sample && image.src?.endsWith(PIXELFX_ATLASES.player))sample.atlas++;
      draw(image,...args);
    };
    for(const mode of ['base','low','b','c']){
      r.setGraphics(mode);
      if(mode==='b'||mode==='c')await loaded();
      r.sync(origin);await wait();
      sample=paints[mode]={compositeMs:[],atlas:0,orbs:0};
      for(let i=0;i<30;i++){
        r.sync(origin);r.sync(pkt);r.sync(pkt);
        await wait();
        sample.orbs=Math.max(sample.orbs,r.graphicsInfo().orbs??0);
      }
      sample=undefined;
    }
    delete ctx.drawImage;
    r.setGraphics('b');await loaded();
    r.setGraphics('low');await wait();
    const low=r.graphicsInfo();
    r.setGraphics('c'); r.setPixelQuality('economy');await wait();
    const economy=r.graphicsInfo();
    r.setPixelQuality('balanced');await loaded();
    r.setGraphics('base');await wait();
    const original=r.graphicsInfo();
    r.reset();
    HTMLCanvasElement.prototype.getContext=get;
    return {counts,interrupted,lost,low,economy,original,paints};
  },[data[0],data[42],interruptedCast()]);
  writeFileSync(dir+'/compatibility.json',JSON.stringify(tests,null,2));
  for(const [mode,{compositeMs,atlas,orbs}] of Object.entries(tests.paints)){
    const hybrid=mode==='b'||mode==='c';
    console.log(mode,'Canvas atlas draws',atlas,'WebGL composites',compositeMs.length,'peak orbs',orbs);
    assert.equal(compositeMs.length>0,hybrid);
    assert.equal(orbs,hybrid?1:0);
    assert.equal(atlas>0,!hybrid);
  }
  const [miss,cast,dead,respawn,village] = tests.interrupted;
  assert.deepEqual([miss,cast,respawn,village],[0,1,0,0]);
  assert.ok(dead<=1); // an already confirmed wave may still be fading at death
  assert.ok(tests.counts.every(([calls,effects,meshes,textures])=>calls===1&&effects===1&&meshes===1&&textures<=1));
  assert.ok(!tests.lost.ready&&tests.lost.mode==='base'&&!tests.low.ready&&!tests.original.ready&&!tests.economy.ready);
  await page.route('**/vendor/three-0.169.0.mjs',route=>route.abort());
  await page.reload();
  for(const block of [true,false]){
    if(!block){await page.unroute('**/vendor/three-0.169.0.mjs');await page.reload();}
    const fallback=await page.evaluate(async ([origin,block])=>{
      if(!block){
        const get=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(type,...rest){return type==='webgl2'?null:get.call(this,type,...rest)};
      }
      const {createRenderer}=await import('/render.mjs');
      const r=createRenderer(scene,mini);
      r.sync(origin);r.setGraphics('b');
      for(let i=0;i<100&&r.graphicsInfo().mode!=='base';i++)await new Promise(resolve=>setTimeout(resolve,45));
      return r.graphicsInfo();
    },[data[0],block]);
    assert.equal(fallback.mode,'base');
  }
  assert.deepEqual(errors,[]);
  console.log('PASS: camera, duplicate cast, 10 returns, suspend, lost context, low/economy, blocked import and no WebGL.');
}finally{
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
}
