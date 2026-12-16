// Two isolated browser contexts, real server inputs, unmodified map sites and combat.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createServer } from '../server.mjs';
import { createSaves } from '../saves.mjs';
import { MAPS } from '../campaign-data.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const mapId = 'coc-lam-vu', patrol = 'clv_duoc_thuyen_patrol';
const hud = '#open-journey';
const args = process.argv.slice(2);
const mobile = args.includes('--touch');
const out = '.linh-khe/quest-race/' + (mobile ? 'touch' : 'desktop');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({channel:'chrome', headless:true,
  args:['--disable-renderer-backgrounding','--disable-background-timer-throttling']});

// Forward calls without modifying frames or decisions. Sample after the game updates
// the DOM, then again at the next animation frame, on the server's local wall clock.
async function observe(page, key, name, questId) {
  await page.addInitScript(({key,name,questId}) => {
    localStorage.setItem('linh-khe-characters-v1', JSON.stringify([{name,saveKey:key}]));
    window.qa = {questId, rows:[], commands:[], gestures:[], seq:0};
    for (const type of ['pointerdown','pointerup','pointercancel','click','keydown','keyup']) {
      document.addEventListener(type, e=>{
        if (!e.target.closest?.('#open-journey')) return;
        const row=qa.rows.at(-1);
        qa.gestures.push({at:Date.now(),type,detail:e.detail,key:e.key,pointer:e.pointerType,
          kind:document.querySelector('#open-journey').dataset.kind,id:row?.id,x:row?.x,y:row?.y,seq:qa.seq});
      },true);
    }
    const send = window.fetch;
    window.fetch = (url, options) => {
      if (url === '/api/input') {
        const cmd = JSON.parse(options.body);
        cmd.seq = ++qa.seq;
        qa.commands.push({at:Date.now(), ...cmd});
        options = {...options, body:JSON.stringify(cmd)};
      }
      return send(url, options);
    };
  }, {key,name,questId});
  await page.route('**/render.mjs', r=>r.fulfill({contentType:'text/javascript',body:`
    import { createRenderer as original } from '/render.mjs?original';
    export * from '/render.mjs?original';
    export function createRenderer(...args) {
      const renderer = original(...args);
      const {sync, select, guideQuest} = renderer;
      renderer.sync = frame => { qa.received=Date.now(); qa.frame=frame; return sync(frame); };
      renderer.select = id => { qa.selected=id; return select(id); };
      renderer.guideQuest = point => {
        guideQuest(point);
        const s=qa.frame;
        if (!s) return;
        const q=s.campaign.quests.find(q=>q.id===qa.questId);
        const me=s.players.find(p=>p.id===s.self);
        const button=document.querySelector('#open-journey');
        const row={tick:s.tick,received:qa.received,at:Date.now(),label:document.querySelector('#quest-cta').textContent,
          kind:button.dataset.kind,disabled:button.disabled,visible:!!button.getClientRects().length,
          id:point?.id??null,species:point?.kind,story:point?.story,waiting:!!point?.respawning,
          selected:qa.selected??null,x:me.x,y:me.y,hp:me.hp,xp:me.xp,kills:me.kills,
          progress:q?.progress,step:q?.stepNumber,quest:q?.id,
          alive:s.monsters.filter(m=>m.hp>0&&!m.story&&['spirit','wolf'].includes(m.kind)).map(m=>m.id),
          gone:s.effects.filter(f=>f.kind==='vanish').map(f=>f.actorId)};
        qa.rows.push(row);
        requestAnimationFrame(()=>{row.raf=Date.now();});
      };
      return renderer;
    }`}));
}

// Record the browser's actual click (including detail === 0 for keyboard).
// A gesture that never produces a click must not make a stale-click test pass.
async function holdHud(b) {
  const box = await b.p.locator(hud).boundingBox();
  const x = box.x + 25, y = box.y + 25;
  if (mobile) {
    const cdp = await b.p.context().newCDPSession(b.p);
    await cdp.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[{x,y}]});
    return async (cancel = false) => {
      await cdp.send('Input.dispatchTouchEvent', {type:cancel?'touchCancel':'touchEnd', touchPoints:[]});
      await cdp.detach();
    };
  }
  await b.p.mouse.move(x,y);
  await b.p.mouse.down();
  return async (cancel = false) => {
    if (cancel) {
      // The mouse API has no cancel primitive. Deliver pointercancel, then release off the card.
      await b.p.locator(hud).dispatchEvent('pointercancel', {pointerType:'mouse',pointerId:1});
      await b.p.mouse.move(1,1);
    }
    await b.p.mouse.up();
  };
}

const gestures = b => b.p.evaluate(() => qa.gestures);
const moves = b => b.p.evaluate(() => qa.commands.filter(c => c.destination));
async function controls(b, result) {
  await b.move(210,930);
  result.before = await b.current();
  assert.equal(result.before.kind,'walk');
  const release = await holdHud(b);
  await release(true);
  await b.p.waitForTimeout(380);
  const cancelled = await gestures(b);
  assert.ok(cancelled.some(e => e.type==='pointercancel'));
  assert.ok(!cancelled.some(e => e.type==='click'));
  assert.equal((await moves(b)).length,1,'Cancelling the pointer must not start travel');
  result.cancelled = await b.current();

  // Exercise the normal pointer path, then Enter and Space on the focused button.
  for (const keyboard of [false,true]) {
    const start = await b.current();
    assert.equal(start.kind,'walk');
    const count = (await moves(b)).length;
    if (keyboard) await b.p.locator(hud).press('Enter');
    else await b.press(hud);
    await b.p.waitForFunction(y => qa.rows.at(-1).kind==='stop' && qa.rows.at(-1).y<y, start.y);
    const during = await b.current();
    assert.equal(during.id,start.id);
    if (keyboard) await b.p.locator(hud).press('Space');
    else await b.press(hud);
    await b.p.waitForFunction(() => qa.rows.at(-1).kind!=='stop');
    await b.p.waitForTimeout(380);
    const after = await b.current();
    const clicks = (await gestures(b)).filter(e=>e.type==='click').slice(-2);
    assert.deepEqual(clicks.map(e=>e.kind),['walk','stop']);
    assert.ok(clicks.every(e=>keyboard ? e.detail===0 : e.detail>0));
    const commands = (await moves(b)).slice(count);
    assert.equal(commands.length,2,'Exactly one start and one stop');
    assert.deepEqual(commands[1].destination,{x:clicks[1].x,y:clicks[1].y});
    assert.ok(after.alive.includes(start.id));
    assert.equal(after.selected,null);
    result[keyboard?'keyboard':'pointer'] = {start,during,after};
  }
  result.after = await b.current();
  await b.shot('after');
}

async function scenario(mode) {
  const isElite = mode === 'elite';
  const dir = await mkdtemp(join(tmpdir(),'linh-khe-race-'));
  const saves = createSaves(dir);
  const events = [], accounts = new Map(), contexts = [], errors = [];
  const server = createServer({saveDirectory:dir,playtest:{practice:true,p0b1:true},onEvent(e) {
    if (e.type === 'connected') accounts.set(e.profileId, accounts.size === 0 ? 'A' : 'B');
    if (e.type === 'xp_granted' || e.type === 'impact') {
      const {type, sourceId, requested, credited, overflow, skill, species, damage, hpAfter} = e;
      events.push({at:Date.now(),tickTime:e.time,who:accounts.get(e.profileId),type,
        sourceId,requested,credited,overflow,skill,species,damage,hpAfter});
    }
  }});
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  const url = 'http://127.0.0.1:' + server.address().port + '/?gfx=c';
  const prefix = out + '/' + mode;
  const result = {mode, chrome:browser.version(), mobile, events};
  let a,b;
  async function enter(who) {
    const first = who==='A', touch=!first&&mobile, key=randomUUID();
    const name = first?'Thanh An':'Lam Bình';
    const questId = first ? null : isElite ? 'clv_main_04' : patrol;
    const progress = saves.create(key,name);
    Object.assign(progress,{mapId, visited:['lam-vu-thon',mapId]},
      first ? {realm:8,path:'phap_tu'} : isElite ? {quest:3,step:1,xp:470}
        : {realm:1,path:'kiem_tu',duocThuyen:{stage:'done',route:'people',survey:3,practice:0,hunt:{count:0}}});
    saves.changed(key);
    await saves.flush();
    const ctx = await browser.newContext({viewport:touch?{width:390,height:844}:{width:1366,height:768},
      hasTouch:touch,isMobile:touch,deviceScaleFactor:1});
    contexts.push(ctx);
    const p=await ctx.newPage();
    p.setDefaultTimeout(9000);
    p.on('pageerror',err=>{ errors.push(err.message);console.error(who,err.message); });
    const press = sel=>touch?p.locator(sel).tap():p.locator(sel).click();
    await observe(p,key,name,questId);
    await p.goto(url);
    const login=p.waitForResponse(res=>res.url().endsWith('/api/join'));
    await press('#resume');
    const {token,id}=await (await login).json();
    await p.waitForFunction(id=>window.qa.frame?.self===id && qa.rows.length>0,id);
    const input=async cmd=>assert.equal(await p.evaluate(async ({token,cmd})=>
      (await fetch('/api/input',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
        body:JSON.stringify(cmd)})).status,{token,cmd}),204);
    const move=async (x,y)=>{
      await input({destination:{x,y}});
      await p.waitForFunction(([x,y])=>Math.hypot(qa.rows.at(-1).x-x,qa.rows.at(-1).y-y)<4,[x,y]);
    };
    const current=()=>p.evaluate(()=>qa.rows.at(-1));
    const monsters=()=>p.evaluate(()=>qa.frame.monsters);
    const shot=label=>p.screenshot({path:prefix+'-'+label+'.png'});
    return {p,press,move,input,current,monsters,shot,id,key};
  }
  try {
    a=await enter('A');
    b=await enter('B');
    assert.notEqual(a.id,b.id);
    const sites=MAPS[mapId].sites.filter(s=>['wolf','spirit'].includes(s.kind));
    const naturals=(await b.monsters()).filter(m=>['wolf','spirit'].includes(m.kind)&&!m.story);
    assert.equal(naturals.length,9);
    for (const site of sites) assert.ok(naturals.some(m=>m.kind===site.kind&&m.x===site.x&&m.y===site.y));
    result.sites=naturals.map(({id,kind,x,y})=>({id,kind,x,y}));
    if(!isElite){
      await b.press('#quest-journal');
      await b.press('#panel-journal .side-quests > summary');
      const row='#panel-journal .quest-row[data-detail="row:'+patrol+'"]';
      await b.press(row+' > summary');
      await b.press(row+' button:has-text("Ghim mục tiêu")');
      await b.press('#close-journey');
      await b.p.waitForFunction(()=>document.querySelector('#quest-objective').textContent.includes('Lang Sương'));
    }
    await b.p.waitForTimeout(400);
    result.start=await b.current();
    console.log(mode,'pinned',result.start.quest,result.start.id,result.start.kind);
    await b.shot('pinned');
    assert.ok(['walk','select'].includes(result.start.kind),'Missing hunt controls on a pinned live quest');
    const observeDelay=async (target, kill, empty=false)=>{
      await b.p.waitForFunction(id=>qa.rows.some(r=>r.gone.includes(id)),target);
      await b.p.waitForFunction(({target,empty})=>qa.rows.some(r=>r.gone.includes(target)&&r.raf&&r.visible&&
        (empty ? r.waiting&&!r.id : r.id!==target&&r.alive.includes(r.id)&&['walk','select'].includes(r.kind))),
        {target,empty});
      const rows=await b.p.evaluate(id=>qa.rows.filter(r=>r.gone.includes(id)),target);
      const first=rows[0];
      const next=rows.find(r=>r.raf&&r.visible&&(empty?r.waiting&&!r.id:
        r.id!==target&&r.alive.includes(r.id)&&['walk','select'].includes(r.kind)));
      result.first=first;
      result.next=next;
      result.timing={serverToSnapshot:first.received-kill.at, serverToMarker:first.at-kill.at,
        serverToButton:next.at-kill.at,serverToAnimationFrame:next.raf-kill.at,frames:next.tick-first.tick};
      console.log(mode,'lost',target,'=>',next.id,next.kind,result.timing);
      assert.equal(next.selected,null);
      assert.equal(next.progress,0);
      assert.equal(next.xp,0);
      assert.ok(!next.alive.includes(target));
    };
    const beforeSkill=async()=>{
      const commands=await b.p.evaluate(()=>qa.commands);
      assert.ok(!commands.some(c=>c.skill||c.basicMode),'B attacked without a skill input');
      assert.ok(!events.some(e=>e.who==='B'));
    };
    const victim=async(id,skill='strike')=>{
      const n=events.length;
      await a.input({skill,target:id});
      await a.p.waitForFunction(id=>qa.frame.effects.some(f=>f.kind==='vanish'&&f.actorId===id),id);
      const award=events.slice(n).find(e=>e.who==='A'&&e.type==='xp_granted');
      assert.ok(award,'No server credit for A');
      return award;
    };
    if(isElite){
      const pub=(await a.monsters()).find(m=>m.kind==='ban-can-moc-anh'&&!m.story);
      const privateId=result.start.id;
      assert.equal(result.start.story,'upper-valve');
      assert.ok(!(await a.monsters()).some(m=>m.id===privateId));
      assert.ok(!(await b.monsters()).some(m=>m.id===pub.id));
      await a.move(934,415);
      await b.shot('before');
      result.publicId=pub.id;
      await victim(pub.id,'pulse');
      await b.p.waitForTimeout(350);
      result.after=await b.current();
      assert.equal(result.after.id,privateId);
      assert.equal(result.after.step,2);
      assert.equal(result.after.xp,470);
      assert.equal((await b.monsters()).find(m=>m.id===privateId).hp,pub.hp);
      await b.shot('after');
      await beforeSkill();
    }else if(mode==='empty'){
      // Clear all nine eligible natural spawns with single-target server casts.
      // Group the route by position, not by the server's allocation order.
      const focus=async(x,y,ids)=>{
        await a.move(x,y);
        for(const i of ids){
          const site=sites[i];
          const monster=naturals.find(m=>m.x===site.x&&m.y===site.y);
          await a.p.waitForFunction(()=>qa.frame.cooldowns.strike<=0);
          if(i===6){
            await b.p.waitForFunction(id=>qa.rows.at(-1).id===id&&qa.rows.at(-1).alive.length===1,monster.id);
            result.before=await b.current();
            await b.shot('before');
          }
          const kill=await victim(monster.id);
          if(i===6)await observeDelay(monster.id,kill,true);
        }
      };
      await focus(470,488,[4,7,3]);
      await focus(679,670,[8]);
      await focus(937,493,[0,1,2,5,6]);
      assert.equal(result.next.alive.length,0);
      assert.ok((await b.monsters()).some(m=>m.rank==='elite'));
      if(result.next.kind==='walk')await b.press(hud);
      await b.p.waitForFunction(()=>qa.rows.at(-1).waiting&&qa.rows.at(-1).kind==='wait');
      result.empty=await b.current();
      assert.ok(result.empty.disabled);
      await b.shot('after');
      await b.p.waitForFunction(()=>qa.rows.at(-1).alive.length>0,null,{timeout:12000});
      result.respawn=await b.p.evaluate(tick=>qa.rows.find(r=>r.tick>tick&&r.alive.length>0),result.empty.tick);
      assert.ok(result.respawn.alive.includes(result.respawn.id));
      assert.ok(!naturals.some(m=>m.id===result.respawn.id));
      assert.ok(['walk','select'].includes(result.respawn.kind));
      await b.shot('returned');
      await beforeSkill();
    }else if(mode==='controls'){
      await controls(b,result);
      await beforeSkill();
    }else{
      await a.move(573,411);
      const heldStop=mode==='held-stop', heldWalk=mode==='held-walk';
      const walking=mode==='walk'||heldStop;
      const pressed=mode==='pressed'||heldStop||heldWalk;
      // Start far enough from m5 for a real long press, outside the 350 ms click guard.
      if(heldStop||heldWalk)await b.move(210,930);
      else if(walking)await b.move(627,535);
      else if(mode==='select')await b.move(411,368);
      else await b.move(475,619);
      await b.p.waitForFunction(kind=>qa.rows.at(-1).kind===kind,walking||heldWalk?'walk':'select');
      const target=await b.current();
      assert.ok(target.alive.includes(target.id));
      assert.ok((await a.monsters()).some(m=>m.id===target.id));
      if(mode==='chosen'){
        await b.press(hud);
        await b.p.waitForFunction(id=>qa.rows.at(-1).selected===id,target.id);
      }
      await b.shot('before');
      if(walking){
        await b.press(hud);
        await b.p.waitForFunction(({x,y})=>{
          const row=qa.rows.at(-1);
          return row.kind==='stop' && Math.hypot(row.x-x,row.y-y)>4;
        },target);
      }
      const release=pressed ? await holdHud(b) : null;
      if(pressed)await b.p.waitForTimeout(390);
      result.before=await b.current();
      assert.equal(result.before.id,target.id);
      assert.equal(result.before.kind,walking?'stop':heldWalk?'walk':mode==='chosen'?'wait':'select');
      const kill=await victim(target.id);
      await observeDelay(target.id,kill);
      if(pressed){
        const down=(await gestures(b)).filter(e=>e.type==='pointerdown').at(-1);
        assert.equal(down.id,target.id);
        assert.equal(down.kind,result.before.kind);
        assert.equal(result.next.kind,'walk');
        result.holdToKillMs=kill.at-down.at;
        assert.ok(result.holdToKillMs>350);
        await release();
        await b.p.waitForFunction(at=>qa.gestures.some(e=>e.type==='click'&&e.at>=at&&e.detail>0),kill.at);
        const click=(await gestures(b)).filter(e=>e.type==='click').at(-1);
        assert.equal(click.id,result.next.id);
        assert.equal(click.kind,'walk');
      }
      await b.p.waitForTimeout(390);
      result.after=await b.current();
      await b.shot('after');
      await beforeSkill();
      if(pressed){
        assert.equal(result.after.selected,null);
        assert.equal(result.after.kind,result.next.kind,'Releasing an obsolete press started a new action');
        assert.equal((await moves(b)).length,heldStop?3:1,'No movement toward the replacement on release');
      }
      if(walking){
        assert.equal(result.first.kind,result.next.kind,'HUD still directing B to a defeated target');
        const commands=await moves(b);
        assert.equal(commands.length,3,'Setup, walk, cancel exactly once');
        assert.deepEqual(commands[2].destination,{x:result.first.x,y:result.first.y});
        if(heldStop)assert.ok(commands[2].at<=(await gestures(b)).filter(e=>e.type==='pointerup').at(-1).at);
      }
      if(heldStop||heldWalk){
        const count=(await moves(b)).length;
        await b.press(hud);
        await b.p.waitForFunction(()=>qa.rows.at(-1).kind==='stop');
        result.retry=await b.current();
        assert.equal(result.retry.id,result.next.id);
        assert.equal(result.retry.selected,null);
        const commands=await moves(b);
        assert.equal(commands.length,count+1,'Fresh press must start a new route once');
        assert.notDeepEqual(commands.at(-1).destination,{x:result.after.x,y:result.after.y});
        await beforeSkill();
      }
      if(mode==='chosen'){
        if(result.after.kind==='walk')await b.press(hud);
        await b.p.waitForFunction(()=>qa.rows.at(-1).kind==='select');
        await b.p.waitForTimeout(380);
        await b.press(hud);
        await b.p.waitForFunction(()=>!!qa.selected&&qa.rows.at(-1).selected===qa.selected);
        await beforeSkill();
        const chosen=await b.current();
        result.chosen=chosen;
        assert.notEqual(chosen.selected,target.id);
        assert.ok(chosen.alive.includes(chosen.selected));
        await b.press('#skill-hud [data-skill="strike"]');
        await b.p.waitForFunction(id=>qa.frame.effects.some(f=>f.kind==='strike'&&f.actorId===qa.frame.self&&f.targetId===id),chosen.selected);
        if(!(await b.current()).progress)await b.press('#skill-hud [data-skill="pulse"]');
        await b.p.waitForFunction(id=>qa.rows.at(-1).progress>0 && qa.frame.effects.some(f=>f.kind==='vanish'&&f.actorId===id),chosen.selected);
        result.contribution=await b.current();
        assert.equal(result.contribution.kills,result.contribution.progress);
        assert.ok(result.contribution.xp>0);
        await b.shot('earned');
      }
    }
    result.progress={};
    for(const [who,c] of [['A',a],['B',b]]){
      const saved=createSaves(dir).open(c.key);
      const live=await c.current();
      const credited=events.filter(e=>e.type==='xp_granted'&&e.who===who).reduce((sum,e)=>sum+e.credited,0);
      const count=saved.duocThuyen?.hunt?.count;
      result.progress[who]={xp:saved.xp,kills:saved.kills,quest:saved.quest,step:saved.step,count,credited};
      assert.equal(saved.xp,credited+(isElite&&who==='B'?470:0));
      assert.equal(live.xp,saved.xp);
      assert.equal(live.kills,saved.kills);
      if(who==='B'){
        if(isElite)assert.equal(saved.step,1);
        else assert.equal(live.progress,count);
      }
    }
    console.log(mode,'verified',result.progress);
    assert.deepEqual(errors,[]);
    result.ok=true;
  }catch(e){
    result.error=e.message;
    if(b)await b.shot('error');
    throw e;
  }finally{
    if(b){
      result.commands=await b.p.evaluate(()=>qa.commands);
      result.gestures=await gestures(b);
    }
    await writeFile(prefix+'.json',JSON.stringify(result,null,2)+'\n');
    await Promise.all(contexts.map(c=>c.close()));
    await new Promise(resolve=>server.close(resolve));
    await rm(dir,{recursive:true,force:true});
  }
}
try {
  const cases = args.filter(a=>!a.startsWith('--'));
  const modes=['walk','select','pressed','chosen','empty','elite','held-stop','held-walk','controls'];
  for(const mode of cases.length?cases:modes){
    assert.ok(modes.includes(mode),'Unknown case: '+mode);
    await scenario(mode);
  }
}finally{await browser.close()}
