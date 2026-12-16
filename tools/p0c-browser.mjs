// Disposable v1 profiles for visual checks. The 72 full journeys run separately.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { createPlaytest } from '../playtest.mjs';
import { newProgress } from '../campaign.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2);
const before = args.includes('--before');
const edges = args.includes('--edges');
const pin = args.includes('--pin');
const out = '.linh-khe/p0c-browser';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
console.log('Chrome', browser.version());

async function scenario(width, height, stage) {
  const touch = width < 700;
  const viewport = { width, height };
  const record = !before && !touch && args.includes('--video');
  const directory = await mkdtemp(out + '/temp-');
  const { server, saveDirectory, file, stream } = createPlaytest({ directory, p0b1: before, p0c: !before });
  const name = 'Lam Khê', saveKey = randomUUID();
  const character = { ...newProgress(name, 'coc-lam-vu'), quest: 6, xp: 1240,
    inventory: { 'an-thu-mach': 1, 'ho-mach-dan': 1, 'phan-luu-doan-kiem': 1 },
    equipment: { weapon: 'phan-luu-doan-kiem' }, earlyPractice: 'tan-van' };
  if (pin) character.side.clv_side_phu_tin = { step: 1, count: 0 };
  if (stage === 'story') {
    Object.assign(character, { quest: 5, step: 3 });
    delete character.inventory['an-thu-mach'];
  } else if (stage === 'xp') {
    character.xp -= 10;
  } else if (stage) {
    const craft = stage === 'sword' ? 'phan-luu-doan-kiem' : 'ho-mach-dan';
    Object.assign(character, { quest: 3, xp: 470, mapId: 'lam-vu-thon', actOne: { craft },
      visited: ['lam-vu-thon', 'coc-lam-vu'], inventory: { [craft]: 1 }, equipment: {} });
  }
  if (edges) {
    character.mapId = 'lam-vu-thon';
    character.visited.push(character.mapId);
  }
  await writeFile(join(saveDirectory, saveKey + '.json'), JSON.stringify({ version: 1, character }));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const mode = edges ? 'low' : width === 360 ? 'base' : 'c';
  const url = 'http://127.0.0.1:' + server.address().port + '/?gfx=' + mode;
  const context = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1,
    reducedMotion: width === 390 ? 'reduce' : 'no-preference',
    ...(record ? { recordVideo: { dir: directory, size: viewport } } : {}) });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', err => { errors.push(err.message); console.error(err.message); });
  page.setDefaultTimeout(9000);
  await page.addInitScript(profile => {
    localStorage.setItem('linh-khe-characters-v1', JSON.stringify([profile]));
    window.EventSource = class extends EventSource {
      constructor(...args) {
        super(...args);
        this.addEventListener('message', event => {
          const frame = JSON.parse(event.data);
          if (frame.campaign) window.latest = frame.campaign;
        });
      }
    };
  }, { name, saveKey });
  const press = selector => touch ? page.locator(selector).tap() : page.locator(selector).click();
  const shot = async label => {
    const path = out + '/' + (pin ? 'pin-' : before ? 'before-' : 'after-') + width + '-' + label + '.png';
    await page.screenshot({ path });
    console.log(width, label, (await page.locator(['low', 'wave'].includes(label) ? '#trial-band' : '#quest-card').innerText()).replaceAll('\n', ' · '));
  };
  const wait = test => page.waitForFunction(test);
  const cta = '#open-journey';
  const enter = '#open-journey[data-kind=enter]';
  const walk = async () => {
    if (before) {
      await press('[data-open-profile=character]');
      await press('#profile-advance');
      await wait(() => latest.breakthrough.status === 'ready');
      await page.waitForTimeout(250);
      return;
    }
    await press(cta);
    await page.locator(enter).waitFor();
    assert.equal(await page.locator('#journey-panel').isVisible(), false);
    assert.equal(await page.locator('#interact').isVisible(), false);
  };
  const start = async () => {
    if (before || width === 390) await page.keyboard.press('e');
    else await press(enter);
    await wait(() => latest.trial?.status === 'active');
  };
  try {
    await page.goto(url);
    await press('#resume');
    await page.locator('#quest-card').waitFor();
    await page.waitForTimeout(650);
    assert.equal(await page.evaluate(() => Boolean(latest.p0c)), !before);
    if (mode !== 'base') assert.equal(await page.locator('#gfx-mode').inputValue(), mode);
    if (stage) {
      if (stage === 'story') {
        assert.equal(await page.evaluate(() => latest.breakthrough.status), 'quest');
        await press(cta);
        await page.locator('#open-journey[data-kind=interact]').waitFor();
        await press(cta);
        await page.locator('#dialogue').waitFor();
        assert.match(await page.locator('#dialogue-text').innerText(), /mười hai ngọn đèn/);
        await shot('dialogue');
        await press('#dismiss-dialogue');
        await page.locator('#open-journey[data-kind=walk]').waitFor();
        assert.match(await page.locator('#quest-objective').innerText(), /Bia Thử Mạch/);
        await shot(stage);
        await press(cta);
        console.log('After pressing the story card', await page.locator(cta).getAttribute('data-kind'));
        await page.locator(enter).waitFor();
        assert.equal(await page.locator('#journey-panel').isVisible(), false);
      } else if (stage === 'xp') {
        assert.match(await page.locator(cta).innerText(), /Thiếu 10 tu vi/);
        assert.equal(await page.locator('#quest-cta').innerText(), 'Tới bãi');
        const attacks = [];
        page.on('request', req => {
          if (req.url().endsWith('/api/input') && req.postDataJSON().skill) attacks.push(req.postDataJSON().skill);
        });
        await press(cta);
        await page.locator('#open-journey[data-kind=wait]').waitFor();
        assert.deepEqual(attacks, []);
        await shot(stage);
      } else {
        await page.locator('#craft-reminder').waitFor();
        assert.equal(await page.locator('#first-gear').isVisible(), false);
        await press('#craft-reminder');
        assert.match(await page.locator('#first-gear').innerText(), stage === 'sword' ? /So sánh/ : /Đã đầy sinh lực · Giữ đan để dùng sau/);
        await shot(stage);
        await press('#first-gear');
        await page.locator('#panel-bag').waitFor();
        if (stage === 'pill') assert.match(await page.locator('#panel-bag').innerText(), /Giữ đan để dùng sau/);
        assert.equal(await page.evaluate(() => Boolean(latest.equipment.weapon)), false);
      }
      assert.deepEqual(errors, []);
      console.log('Stage passed', width, stage);
      return;
    }
    if (edges) {
      assert.equal(await page.locator(cta).getAttribute('data-kind'), 'travel');
      await press(cta);
      await page.locator(enter).waitFor();
      // The normal spawn can be less than 250 ms from the shrine. Move away with real controls,
      // and record what was under the pointer instead of assuming it was still Stop.
      const retreat = async () => {
        await page.keyboard.down('ArrowDown');
        await page.waitForTimeout(850);
        await page.keyboard.up('ArrowDown');
        await page.locator('#open-journey[data-kind=walk]').waitFor();
      };
      await retreat();
      await page.evaluate(() => {
        window.pressed = [];
        const card = document.getElementById('open-journey');
        for (const type of ['pointerdown', 'pointerup']) {
          card.addEventListener(type, () => pressed.push(card.dataset.kind));
        }
      });
      await press(cta);
      await page.locator('#open-journey[data-kind=stop]').waitFor();
      const rect = await page.locator(cta).boundingBox();
      // The rest buff row may appear above the card during the trip.
      const x = rect.x + rect.width * 0.75, y = rect.y + rect.height * 0.7;
      const cdp = touch && await context.newCDPSession(page);
      if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      else {
        await page.mouse.move(x, y);
        await page.mouse.down();
      }
      await page.locator(enter).waitFor();
      if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      else await page.mouse.up();
      const trace = await page.evaluate(() => pressed);
      console.log('Card pointer events', trace);
      assert.deepEqual(trace.slice(-2), ['stop', 'enter']);
      await page.waitForTimeout(450);
      assert.equal(await page.evaluate(() => latest.breakthrough.status), 'ready');
      console.log('Tự đi across regions, held stop and release on arrival: no entry');
      await start();
      if (!touch) await shot('low');
      await press('#leave-trial');
      await wait(() => latest.trialResult?.result === 'left');
      assert.equal(await page.locator('#quest-cta').innerText(), 'Tự đi');
      await retreat();
      await press(cta);
      await page.keyboard.press('ArrowLeft');
      await page.locator('#open-journey[data-kind=walk]').waitFor();
      // UI-03 debounces quest clicks for 350 ms, including a manually interrupted walk.
      await page.waitForTimeout(400);
      if (touch) await press('#toggle-functions');
      await press('[data-open-journey=paths]');
      await press('#panel-paths .detail-row:first-child button');
      await page.locator(enter).waitFor();
      await start();
      await page.reload();
      await press('#resume');
      await wait(() => window.latest?.breakthrough.status === 'travel');
      assert.equal(await page.locator('#quest-cta').innerText(), 'Tự đi');
      assert.equal(await page.locator('#ascension').isVisible(), false);
      assert.deepEqual(errors, []);
      console.log('Voluntary leave, manual stop, Đường tu routing, active reload, resume passed');
      return;
    }
    if (pin) {
      await press('#quest-journal');
      const sides = '#panel-journal .side-quests';
      await press(sides + ' > summary');
      await press(sides + ' .quest-row > summary:has-text("Phù tín bờ lau")');
      await press(sides + ' .quest-row[open] button:has-text("Ghim mục tiêu")');
      await press('#close-journey');
      if (touch) await press('#toggle-functions');
      await press('[data-open-journey=paths]');
      await press('#panel-paths .detail-row:first-child button');
      await wait(() => latest.breakthrough.status === 'ready');
      assert.match(await page.locator('#quest-step').innerText(), /Việc phụ/);
      await page.waitForTimeout(450);
      if (touch) await press('#toggle-functions');
      await press('[data-open-journey=paths]');
      await press('#panel-paths .detail-row:first-child button:has-text("Vào ải")');
      await wait(() => latest.trial?.status === 'active');
    } else {
      await shot('guide');
      await walk();
      await shot('ready');
      await start();
    }
    await wait(() => latest.trial?.round === 2 && latest.trial.hazards.length === 2);
    if (!before) {
      assert.match(await page.locator('#trial-warning').innerText(), /thêm 1/);
      assert.match(await page.locator('#trial-name').innerText(), /Trúng 1\/2/);
    }
    await shot('wave');
    await wait(() => latest.breakthrough.status === 'travel');
    if (!before) assert.equal(await page.evaluate(() => latest.trialResult.result), 'failed');
    await page.waitForTimeout(350);
    await shot('loss');
    if (pin) {
      assert.match(await page.locator('#quest-step').innerText(), /Việc phụ/);
      assert.match(await page.locator('#field-feedback:visible').innerText(), /Trúng 2 đợt nước/);
      await press('#quest-journal');
      await press('#panel-journal button:has-text("Gỡ ghim")');
      await press('#close-journey');
      assert.equal(await page.locator('#quest-cta').innerText(), 'Về bia');
      console.log('Side objective preserved through failure, reason visible, unpin returns to guide');
    }
    await walk();
    if (!before) assert.equal(await page.locator('#quest-cta').innerText(), 'Thử lại');
    await page.waitForTimeout(380);
    await start();
    for (const round of [1, 2, 3]) {
      await page.waitForFunction(r => latest.trial?.round === r && latest.trial.hazards.length, round);
      if (touch) await page.touchscreen.tap(width / 2, height / 2 + (round === 2 ? -135 : 135));
      else {
        const key = round === 2 ? 'ArrowUp' : 'ArrowDown';
        await page.keyboard.down(key);
        await page.waitForTimeout(640);
        await page.keyboard.up(key);
      }
    }
    await wait(() => latest.pathAvailable);
    if (before) {
      await page.locator('#panel-paths').waitFor();
      await shot('paths');
      await press('#close-journey');
      await shot('win');
    } else {
      await page.locator('#ascension').waitFor();
      assert.equal(await page.locator('#journey-panel').isVisible(), false);
      await page.waitForTimeout(580);
      await shot('win');
      await press(cta);
      await page.locator('[data-school]').first().waitFor();
      await shot('paths');
      const schools = await page.evaluate(() => latest.paths.map(p => [p.id, p.description]));
      assert.equal(schools.length, 6);
      for (const [id, description] of schools) {
        await press('[data-school="' + id + '"]');
        assert.equal(await page.locator('.path-row > p').first().innerText(), description);
        assert.equal(await page.locator('[data-path-choice]').getAttribute('data-path-choice'), id);
      }
      await press('[data-path-choice]');
      await page.locator('[data-path-confirm]').waitFor();
      assert.equal(await page.evaluate(() => latest.pathAvailable), true);
      await press('[data-path-confirm]');
      await wait(() => latest.pathLocked);
      await page.locator('#journey-panel').waitFor({ state: 'hidden' });
      assert.match(await page.locator('#quest-objective').innerText(), /Lam Độ/);
      await shot('lam-do');
      const check = () => page.evaluate(() => [latest.realm, latest.xp, latest.path, latest.equipment.weapon?.id,
        latest.inventory.map(i => [i.id, i.count]).sort()]);
      const hero = await check();
      assert.equal(hero[0], 1);
      assert.equal(hero[3], 'phan-luu-doan-kiem');
      await page.reload();
      await press('#resume');
      await wait(() => window.latest?.pathLocked);
      assert.deepEqual(await check(), hero);
      await press(cta);
      await page.locator('#dialogue').waitFor();
      assert.match(await page.locator('#dialogue-speaker').innerText(), /Lam Độ/);
      assert.equal(await page.locator('#ascension').isVisible(), false);
    }
    assert.deepEqual(errors, []);
  } catch (err) {
    console.error(await page.evaluate(() => [window.latest?.breakthrough.status, window.latest?.trial?.status, window.latest?.trialResult?.result]));
    await shot('error').catch(() => {});
    throw err;
  } finally {
    await context.close();
    if (record) await page.video().saveAs(out + '/thu-mach.webm');
    server.close();
    server.closeIdleConnections?.();
    await once(stream, 'close');
  }
  const results = (await readFile(file, 'utf8')).trim().split('\n').map(line => JSON.parse(line))
    .filter(e => e.type === 'trial_result').map(e => e.result);
  assert.deepEqual(results, ['failed', 'won']);
  console.log(width, 'finished', mode, results);
}
try {
  for (const [w, h] of [[1366, 768], [360, 740], [390, 844]]) {
    if (args.some(a => Number(a)) && !args.includes(String(w))) continue;
    const stages = ['sword', 'pill', 'story', 'xp'].filter(s => args.includes('--' + s));
    if (stages.length) for (const stage of stages) await scenario(w, h, stage);
    else await scenario(w, h);
  }
} finally {
  await browser.close();
}
