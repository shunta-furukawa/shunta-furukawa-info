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
  await p.keyboard.down('Shift');
  await p.keyboard.down('ArrowRight');
  await p.waitForSelector('[data-task=chip].done');
  await p.waitForSelector('#inspect:enabled');
  await p.keyboard.up('ArrowRight');
  await p.keyboard.up('Shift');
  await p.keyboard.press('f');
  await p.waitForSelector('#lobby:not([hidden])');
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
