// UI-03. Use disposable servers, real inputs and real snapshots. No progress injection.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir, writeFile} from 'node:fs/promises';
import {once} from 'node:events';
import {createServer} from '../server.mjs';
import { watchGraphics, checkGraphics } from './playtest-graphics.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const args=process.argv.slice(2);
const before=args.includes('--before');
const live=args.includes('--live'), combined=live||args.includes('--combined');
assert.ok(!live||args.includes('--checks'),'Use --live only for the two-character check');
const out=combined?'.linh-khe/ui03-p0b1'+(live?'/live':''):'.linh-khe/ui03';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const screens=[[1366,768],[360,740],[390,844]];
async function run([width,height]) {
  const touch=width<720;
  const server=live?null:createServer({playtest:{practice:true,p0b1:combined}});
  if(server){
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
  }
  const url='http://127.0.0.1:'+(live?4178:server.address().port);
  const viewport={width,height};
  const record=!before&&args.includes('--video')&&!touch;
  const context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,deviceScaleFactor:1,
    ...(record?{recordVideo:{dir:out,size:viewport}}:{})});
  const page=await context.newPage();
  // Record only effect IDs, without copying addresses, profiles or session keys.
  const listen=()=>{
    window.heals=[];
    window.deaths=0;
    let dead=false;
    new MutationObserver(()=>{
      const defeat=document.getElementById('defeat');
      if(!defeat)return;
      if(!dead&&!defeat.hidden)window.deaths++;
      dead=!defeat.hidden;
    }).observe(document,{subtree:true,attributes:true,attributeFilter:['hidden']});
    window.pulses=[];
    window.EventSource=class extends EventSource {
      constructor(...args){
        super(...args);
        this.addEventListener('message',event=>{
          const data=JSON.parse(event.data);
          window.heroId=data.self;
          const choices=data.campaign?.practice?.choices;
          if(choices)window.echoMs=choices.find(c=>c.id==='tan-van')?.echoMs;
          for(const fx of data.effects||[])if(fx.kind==='heal'&&fx.actorId===data.self&&!heals.includes(fx.id))heals.push(fx.id);
          for(const fx of data.effects||[])if(fx.kind==='pulse'&&!window.pulses.includes(fx.id))window.pulses.push(fx.id);
        });
      }
    };
  };
  if(combined||args.includes('--checks'))await page.addInitScript(listen);
  if(combined)await watchGraphics(page);
  const press=async selector=>touch?page.locator(selector).tap():page.locator(selector).click();
  const shot=async label=>page.screenshot({path:out+'/'+width+'-'+label+'.png'});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  page.setDefaultTimeout(9000);
  try {
    await page.goto(url+(combined?'/?gfx=c':args.includes('--checks')?'/?gfx=compare':''));
    const suffix=live?' '+String(Date.now()).slice(-5):'';
    await page.fill('#name','Thanh Vân'+suffix);
    await press('#join-form button[type=submit]');
    await page.waitForSelector('#open-journey:visible');
    await page.waitForTimeout(650);
    console.log(width,browser.version());
    if(!args.includes('--checks')&&!args.includes('--side'))await shot(before?'before':'after');
    if(before) {
      await press('#open-journey');
      await page.waitForSelector('#panel-journal:visible');
      await shot('journal-before');
      return;
    }
    const start=Date.now(), steps=[], inputs=[], layout=[];
    let dodgeHint;
    async function measure(label) {
      const result=await page.evaluate(()=>{
        const box=selector=>document.querySelector(selector)?.getBoundingClientRect();
        const card=box('#quest-card');
        const hits=['#field-navigation','#skill-hud','#game-chat','#side-shortcuts','#open-path-choice','#first-gear','#field-feedback']
          .filter(s=>{const r=box(s);return r?.width&&r.left<card.right&&r.right>card.left&&r.bottom>card.top&&r.top<card.bottom});
        const buttons=['#open-journey','#quest-journal'].map(s=>[box(s).width,box(s).height]);
        return {hits,buttons};
      });
      assert.deepEqual(result.hits,[],label);
      assert.ok(result.buttons.flat().every(n=>n>=44));
      layout.push({label,...result});
    }
    await measure('start');
    page.on('request',req=>{
      if(req.url().endsWith('/api/input')) {
        const {action,skill,target,destination}=req.postDataJSON();
        inputs.push({ms:Date.now()-start,action,skill,target,destination});
      }
    });
    await page.evaluate(()=>{
      window.opened=0;
      const journal=document.querySelector('#panel-journal');
      new MutationObserver(()=>{if(journal.getClientRects().length) window.opened++})
        .observe(document.querySelector('#journey-panel'),{attributes:true,subtree:true,attributeFilter:['hidden','data-view']});
    });
    const hud='#open-journey';
    const wait=async (title,kinds)=>page.waitForFunction(([title,kinds])=>{
      const button=document.querySelector('#open-journey');
      return document.querySelector('#quest-objective').textContent.includes(title) && kinds.includes(button.dataset.kind);
    },[title,kinds]);
    const note=async()=>{
      const label=await page.locator(hud).innerText();
      steps.push({ms:Date.now()-start,label});
      console.log(width,steps.at(-1).ms,label.replaceAll('\n',' · '));
    };
    const step=async (title,kind='interact')=>{
      await wait(title,[kind,'travel','walk']);
      await page.waitForTimeout(title.includes('Gạt Van') ? 130 : 435);
      const type=await page.locator(hud).getAttribute('data-kind');
      await note();
      if(type==='walk'||type==='travel'){
        const old=inputs.length;
        await press(hud);
        if(title==='Đến bàn rèn'){
          await page.waitForTimeout(3000);
          if(await page.locator(hud).getAttribute('data-kind')==='travel'){
            await note();
            await press(hud);
          }
        }
        await wait(title,[kind]);
        await page.waitForTimeout(440);
        await note();
        assert.ok(!inputs.slice(old).some(i=>i.skill||i.action==='interact'),title+' auto');
      }
      if(kind==='select') {
        await measure('elite');await shot('elite');
        if(combined){
          const hint=page.locator('#quest-hint');
          console.log('dodge hint',await hint.innerText(),'visible',await hint.isVisible());
          dodgeHint=await hint.innerText();
          assert.ok(await hint.isVisible());
          assert.match(dodgeHint,/Né vệt báo/);
        }
      }
      if(title.includes('Thềm cống')){await measure('arrived');await shot('arrived');}
      if(title.includes('Gạt Van'))await shot('valve');
      await press(hud);
    };
    if(args.includes('--checks')){
      const journal='#panel-journal';
      if(!touch){
        await page.locator(hud).focus();
        await page.keyboard.press('Tab');
        assert.equal(await page.evaluate(()=>document.activeElement.id),'quest-journal');
        await page.keyboard.press('Enter');
      }else await press('#quest-journal');
      await page.waitForSelector(journal+':visible');
      await shot('journal-after');
      const controls=journal+' .objective[data-pinned="true"] .quest-card-controls';
      assert.equal(await page.locator(controls+' .action-primary').count(),1);
      // Hold one request open while changing the pin. Arrival must not
      // accidentally interact or restart the previous objective.
      let unlock;
      const pending=new Promise(resolve=>{unlock=resolve});
      await page.route('**/api/input',async r=>{await pending;await r.continue()},{times:1});
      try {
        await press(controls+' .action-primary');
        await wait('Đang đến',['stop']);
        await press('#quest-journal');
        await press(controls+' button:has-text("Gỡ ghim")');
        await wait('Chưa ghim',['details']);
      }finally{unlock()}
      await page.waitForTimeout(450);
      assert.equal(inputs.filter(i=>i.destination).length,2);
      assert.ok(!inputs.some(i=>i.action));
      await press(journal+' button:has-text("Theo chính tuyến")');
      await press('#close-journey');
      await press(hud);
      await wait('Đang đến',['stop']);
      await page.keyboard.down('a');await page.waitForTimeout(240);await page.keyboard.up('a');
      await wait('Gặp Mộc Tầm',['walk']);
      await press('#quest-journal');
      console.log(width,'unpin during walk and manual movement cancelled');
      await press(controls+' button:has-text("Gỡ ghim")');
      await wait('Chưa ghim',['details']);
      await press(journal+' button:has-text("Theo chính tuyến")');
      await press(controls+' .action-primary');
      await wait('Mộc Tầm',['interact']);
      await page.waitForTimeout(410);
      const prompt=await page.locator('#quest-hint').evaluate(e=>getComputedStyle(e,'::before').content);
      assert.equal(prompt.includes('E'),!touch);
      assert.equal(await page.locator('#interact').isVisible(),false);
      if(!touch)await page.keyboard.press('e');
      else { await press(hud); await press(hud); }
      await wait('Bia đá',['travel']);
      await page.waitForTimeout(480);
      assert.equal(inputs.filter(i=>i.action==='interact').length,1);
      assert.equal(inputs.filter(i=>i.action==='travel').length,0);
      // Delay delivery of one real command. Cancelling cannot undo the transfer,
      // but must discard the continuation on the next map.
      let release;
      const gate=new Promise(resolve=>{release=resolve});
      await page.route('**/api/input',async route=>{
        if(route.request().postDataJSON().action==='travel')await gate;
        await route.continue();
      });
      const index=inputs.length;
      try{
        await press(hud);
        await wait('Đang đến',['stop']);
        await press(hud);
        await wait('Bia đá',['travel']);
      }finally{release()}
      await wait('Bia đá',['walk']);
      await page.waitForTimeout(700);
      assert.equal(inputs.slice(index).filter(i=>i.destination).length,0);
      const peer=await context.newPage();
      await peer.addInitScript(listen);
      peer.on('pageerror',e=>errors.push(e.message));
      await peer.goto(url+(live?'/?gfx=c':'/?gfx=low'));
      await peer.fill('#name','Hạ Lam'+suffix);
      await peer.click('#join-form button[type=submit]');
      await peer.waitForSelector('#open-journey:visible');
      await peer.click('#settlement-travel');
      await peer.waitForFunction(()=>document.querySelector('#region-name').textContent==='Cốc Lam Vụ');
      assert.equal(await peer.locator('#gfx-mode').inputValue(),live?'c':'low');
      await page.waitForFunction(()=>document.querySelector('#player-count').textContent.includes('2'));
      if(!touch){
        for(const mode of combined?['base','b','c']:['b','c','base']){
          await page.keyboard.press('F8');
          await page.waitForTimeout(800);
          console.log('graphics requested',mode,'reported',await page.locator('#gfx-mode').inputValue());
          assert.equal(await page.locator('#gfx-mode').inputValue(),mode);
          await shot('mode-'+mode);
        }
      }
      const pages=[page,peer];
      await Promise.all(pages.map(async p=>{
        await p.locator('#scene').focus();
        await p.keyboard.down('w');await p.keyboard.down('d');
        await p.waitForTimeout(835);
        await p.keyboard.up('w');await p.keyboard.up('d');
        await p.click('#skill-hud [data-skill="pulse"]',{timeout:2400});
      }));
      await Promise.all(pages.map(p=>p.waitForFunction(()=>window.pulses.length>=2)));
      const casts=await Promise.all(pages.map(p=>p.evaluate(()=>window.pulses)));
      assert.deepEqual(casts[0],casts[1]);
      const ids=await Promise.all(pages.map(p=>p.evaluate(()=>window.heroId)));
      assert.ok(ids.every(Boolean)&&ids[0]!==ids[1]);
      console.log('Two distinct characters',url,live?'B+C / B+C':'including low');
      console.log('shared pulses',casts);
      console.log(width,'journal, pin, prompt, cancel across maps, two sessions passed');
      assert.deepEqual(errors,[]);
      return;
    }
    await step('Gặp Mộc Tầm');
    await step('Bia đá');
    await step('Về gặp Mộc Tầm');
    await step('Tìm Thợ Nêm');
    await step('Chọn lối','choices');
    await page.waitForTimeout(450);
    await shot('choice');
    await press('#dialogue-choices button:has-text("Men bờ lau")');
    await step('Dẫn Thợ Nêm');
    await wait('Đưa Thợ Nêm',['walk','interact']);
    await page.waitForTimeout(520);
    await note();
    await press(hud);
    await page.waitForFunction(()=>document.querySelector('#map-location').innerText.includes('Lam Vụ Thôn'));
    await step('Đưa Thợ Nêm');
    await step('Gặp Bà Liên');
    await step('Hái Lam Diệp');
    await step('Lấy Thanh Thiết');
    await step('Đến bàn rèn');
    await wait('Chọn món',['craft']);
    await page.waitForTimeout(500);
    await note();
    await press('[data-lo-focus="tab-ren"]');
    await press('[data-lo-focus="item-phan-luu-doan-kiem"]');
    await page.waitForTimeout(380);
    await shot('forge');
    await press('[data-lo-focus="commit"]');
    await wait('Thềm cống',['travel']);
    await press('#close-journey');
    await page.waitForTimeout(700);
    if(args.includes('--side')){
      await press('#quest-journal');
      await page.waitForTimeout(310);
      await shot('journal-rich');
      const sides='#panel-journal .side-quests';
      await press(sides+' > summary');
      await press(sides+' .quest-row > summary:has-text("Phù tín bờ lau")');
      await press(sides+' .quest-row[open] button:has-text("Ghim mục tiêu")');
      await press('#close-journey');
      await step('Gặp Thợ Nêm ở Lam Vụ Thôn');
      await wait('Đọc Bia Phù Tín',['travel']);
      await page.waitForTimeout(500);
      await press(hud);
      await wait('Đọc Bia Phù Tín',['interact']);
      await shot('runes');
      await press('#quest-journal');
      await press('#panel-journal summary:has-text("Xem gợi ý")');
      await shot('rune-hint');
      await press('#panel-journal button:has-text("Theo chính tuyến")');
      await wait('Thềm cống',['walk']);
      assert.equal(inputs.filter(i=>['phu-phong','phu-dinh','phu-luu'].includes(i.target)).length,0);
      assert.deepEqual(errors,[]);
      console.log(width,'side pin, optional clue and return to main without rune input passed');
      return;
    }
    await measure('village');
    await shot('village');
    await note();
    const travelIndex=inputs.length;
    await press(hud);
    await wait('Đang đến',['stop']);
    await page.waitForFunction(()=>document.querySelector('#map-location').innerText.includes('Cốc Lam Vụ'));
    await press(hud);
    await wait('Thềm cống',['walk']);
    await page.waitForTimeout(700);
    await shot('cancel');
    assert.equal(inputs.slice(travelIndex).filter(i=>i.action==='travel').length,1);
    await press('#settlement-travel');
    await wait('Thềm cống',['travel']);
    await page.waitForTimeout(600);
    const uninterrupted=inputs.length;
    await step('Thềm cống');
    assert.equal(inputs.slice(uninterrupted).filter(i=>i.action==='travel').length,1);
    await step('Bàn Căn','select');
    await page.waitForTimeout(250);
    assert.equal(inputs.filter(i=>i.action==='interact'&&i.target==='them-cong').length,1);
    assert.equal(inputs.filter(i=>i.skill).length,0);
    for(const slot of ['heal','pulse','strike','basic','strike','basic','strike','basic','strike']){
      if((await page.locator('#quest-objective').innerText()).includes('Gạt Van'))break;
      const btn='#skill-hud [data-skill="'+slot+'"]';
      if(await page.locator(btn).isEnabled())await press(btn);
      await page.waitForTimeout(slot==='heal'?100:290);
    }
    const combat=combined?await page.evaluate(dodgeHint=>({deathsBeforeValve:window.deaths,heals:window.heals.length,
      echoMs:window.echoMs,dodgeHint}),dodgeHint):undefined;
    await step('Gạt Van');
    await wait('Gài nêm',['walk','interact']);
    await page.waitForTimeout(600);
    await shot('completed');
    const journalOpens=await page.evaluate(()=>window.opened);
    assert.equal(journalOpens,0);
    assert.equal(inputs.filter(i=>i.action==='interact'&&i.target==='van-tren').length,1);
    assert.equal(inputs.slice(uninterrupted).filter(i=>i.destination && i.ms<inputs.find(i=>i.target==='them-cong').ms).length,1);
    const paint=combined?await checkGraphics(page):undefined;
    if(combined){
      assert.equal(combat.echoMs,390);
      console.log('combat',JSON.stringify(combat));
    }
    await writeFile(out+'/'+width+'-journey.json',JSON.stringify({viewport,steps,inputs,journalOpens,combat,paint,layout,completedMs:Date.now()-start},null,2));
    console.log(width,'completed, no journal, no duplicate interactions, HUD fits');
    assert.deepEqual(errors,[]);
  } catch (e) {
    await shot('failure');
    console.error((await page.locator('body').innerText()).slice(0,1050));
    throw e;
  } finally {
    await context.close();
    if(record)await page.video().saveAs(out+'/ui03.webm');
    server?.close();
  }
}
try {
  for(const screen of screens)if(!args.some(s=>/^\d+$/.test(s))||args.includes(String(screen[0])))await run(screen);
} finally { await browser.close(); }
