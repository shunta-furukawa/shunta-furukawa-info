import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const url = process.env.ROOMS_TEST_URL;
test('visitor journeys in the built portfolio', { skip: !url }, async (t) => {
  const require = createRequire(import.meta.url);
  const { chromium } = require('playwright-core');
  const binary = (await import(require.resolve('@sparticuz/chromium'))).default;
  const browser = await chromium.launch({
    args: binary.args,
    executablePath: await binary.executablePath(),
  });
  t.after(() => browser.close());
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  const errors = [],
    requests = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.route('**/*', (route) => {
    const u = new URL(route.request().url());
    requests.push(u.pathname);
    return u.origin === new URL(url).origin ? route.continue() : route.abort();
  });
  await p.goto(url);
  await p.waitForSelector('#viewport canvas');
  assert.deepEqual(
    await p.evaluate(() =>
      Array.from(document.querySelectorAll('a[href^="#"]'))
        .filter((a) => !document.getElementById(a.hash.slice(1)))
        .map((a) => a.hash),
    ),
    [],
  );
  assert.deepEqual(
    await p
      .locator('#career,#works,#skills')
      .evaluateAll((rs) => rs.map((r) => r.querySelectorAll('article').length)),
    [5, 6, 6],
  );
  assert.equal(
    await p.locator('.rail').evaluate((el) => el.scrollWidth <= el.clientWidth),
    true,
  );
  const accent = () =>
    p.evaluate(() =>
      getComputedStyle(document.body).getPropertyValue('--accent').trim(),
    );
  assert.equal(await accent(), '#ff3b8d');
  await p.tap('#expand');
  await p.waitForSelector('body.wide');
  await p.keyboard.press('Escape');
  await p.waitForSelector('body:not(.wide)');
  const view = await p.locator('#viewport').boundingBox();
  const cx = view.x + view.width / 2,
    cy = view.y + view.height / 2;
  await p.mouse.move(cx, cy);
  await p.mouse.down();
  await p.mouse.move(cx + 70, cy - 28);
  await p.waitForSelector('[data-task=look].done');
  await p.mouse.move(cx, cy);
  await p.mouse.up();
  const stick = await p.locator('#stick').boundingBox();
  await p.mouse.move(stick.x + stick.width / 2, stick.y + stick.height * 0.26);
  await p.mouse.down();
  await p.waitForSelector('[data-task=move].done');
  await p.mouse.up();
  await p.keyboard.down('Shift');
  await p.keyboard.down('ArrowUp');
  await p.waitForSelector('[data-task=chip].done');
  await p.waitForSelector('#inspect:enabled');
  await p.keyboard.up('ArrowUp');
  await p.keyboard.up('Shift');
  await p.keyboard.press('f');
  await p.waitForSelector('#lobby:not([hidden])');
  await p.evaluate(() => {
    localStorage.setItem(
      'shunta-save-slots-v1',
      JSON.stringify({
        active: 1,
        slots: [
          { color: '#aaaaaa' },
          { color: '#ff3b8d', coins: [7, 11] },
          null,
        ],
      }),
    );
  });
  await p.tap('#theme summary');
  await p.locator('#theme-color').fill('#42ccff');
  await p.locator('#theme-color').dispatchEvent('change');
  assert.equal(await accent(), '#42ccff');
  await p.tap('#theme summary');
  await p.tap('.directory [href="#works"]');
  await p.tap('#works .tabs [href="#works-scale"]');
  await p.tap('#works-scale [href="#skills-backend"]');
  await p.waitForSelector('#skills-backend:visible');
  await p.goBack();
  await p.waitForSelector('#works-scale:visible');
  await p.tap('#reading');
  requests.length = 0;
  await p.reload();
  await p.waitForSelector('body.reading');
  assert.equal(
    requests.some((r) => r.endsWith('.glb') || r.includes('room-stage')),
    false,
  );
  assert.equal(await accent(), '#42ccff');
  await p.tap('#theme summary');
  await p.tap('#reset-pink');
  assert.equal(await accent(), '#ff3b8d');
  assert.deepEqual(
    await p.evaluate(() =>
      JSON.parse(localStorage.getItem('shunta-save-slots-v1')),
    ),
    {
      active: 1,
      slots: [{ color: '#aaaaaa' }, { color: '#ff3b8d', coins: [7, 11] }, null],
    },
  );
  await p.tap('#theme summary');
  await p.tap('.rail [href="#feed"]');
  assert.equal(
    await p
      .locator('#feed-x a')
      .first()
      .getAttribute('href')
      .then((s) => s.startsWith('https://')),
    true,
  );
  assert(!requests.includes('/widgets.js'));
  await p.tap('.rail [href="#playroom"]');
  await p.tap('#hit');
  assert.equal(await p.locator('#lane i').count(), 12);
  await p.tap('#playroom a[href="#contact"]');
  await p.waitForSelector('#contact a[href^="mailto:"]:visible');
  assert.equal(await p.locator('#lane i').count(), 0);
  await p.evaluate(() => localStorage.clear());
  await p.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (k, ...args) {
      return k.startsWith('webgl') ? null : get.call(this, k, ...args);
    };
  });
  await p.goto(url + '?fallback#career-201811');
  await p.waitForSelector('#notice:visible');
  await p.waitForSelector('#career-201811:visible');
  await p.goto(url + '?A=example');
  await p.waitForURL('**/harbor/**');
  assert(await p.locator('script[src*="avatar-world"]').count());
  assert.deepEqual(errors, []);
});
