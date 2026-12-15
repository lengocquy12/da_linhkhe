// Read-only counters in the test tab. Forward each call to the original ES module.
import assert from 'node:assert/strict';

export async function watchGraphics(page) {
  await page.addInitScript(() => {
    const counts = window.paintLog = { sluice: 0, composites: 0, c: [], pixel: [], cue: 0, circles: 0, echo: 0 };
    const layers = new WeakSet();
    const context = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (...args) {
      const result = context.apply(this, args);
      if (args[0] === 'webgl2' && result) layers.add(this);
      return result;
    };
    const canvas = CanvasRenderingContext2D.prototype;
    for (const key of ['drawImage', 'fillText', 'stroke']) {
      const original = canvas[key];
      canvas[key] = function (...args) {
        if (this.canvas.id === 'scene') {
          if (key === 'drawImage' && layers.has(args[0])) counts.composites++;
          if (key === 'fillText' && args[0] === 'Tán Vân · nhịp 2') counts.cue++;
          if (key === 'fillText' && String(args[0]).startsWith('Ⅱ -')) counts.echo++;
          if (key === 'stroke' && this.strokeStyle === '#8cffe0' && this.getLineDash().length) counts.circles++;
        }
        return original.apply(this, args);
      };
    }
  });
  async function observe(name, fn, body) {
    const source = '/' + name + '.mjs?original';
    await page.route('**/' + name + '.mjs', route => route.fulfill({ contentType: 'text/javascript',
      body: `export * from '${source}';
        import { ${fn} as run } from '${source}';
        export function ${fn}(...args) { const log = window.paintLog; ${body} }` }));
  }
  await observe('gfx-sluice', 'createSluice', `
    const draw = run(...args);
    return (...input) => { draw(...input); log.sluice++; };`);
  await observe('gfx-spells', 'paintSpell', `
    const fx = args[1];
    if (fx.kind === 'pulse' && args[5] && !log.c.includes(fx.id)) log.c.push(fx.id);
    return run(...args);`);
  await observe('pixel-effects', 'drawPixelSkill', `
    const fx = args[1];
    if (fx.kind === 'pulse' && !log.pixel.includes(fx.id)) log.pixel.push(fx.id);
    return run(...args);`);
}

export async function checkGraphics(page, { pixel = false, wave } = {}) {
  const mode = await page.locator('#gfx-mode').inputValue();
  const paint = await page.evaluate(() => window.paintLog);
  console.log('paint', mode, JSON.stringify(paint));
  assert.equal(mode, pixel ? 'base' : 'c');
  assert.ok(paint.sluice > 0, 'Thiếu cảnh B ở Thềm cống');
  if (!pixel) assert.ok(paint.composites > 0, 'Chưa ghép lớp WebGL lên cảnh');
  const ids = pixel ? paint.pixel : paint.c;
  assert.ok(wave == null ? ids.length > 0 : ids.includes(wave), 'Thiếu Tụ Khí Chưởng trong chế độ ' + mode);
  assert.ok(!paint.c.some(id => paint.pixel.includes(id)), 'Cùng một chiêu được vẽ ở cả hai lớp');
  if (wave != null) {
    assert.ok(paint.cue > 0 && paint.circles > 0, 'Thiếu cảnh báo nhịp hai Tán Vân');
    assert.ok(paint.echo > 0, 'Thiếu số sát thương nhịp hai');
  }
  return { mode, ...paint };
}
