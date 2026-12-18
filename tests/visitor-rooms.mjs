import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { itemIds } from '../themes/shunta-furukawa-info/assets/js/room-items.js';

const url = process.env.ROOMS_TEST_URL;
test(
  'explore, collect, save and read in the built portfolio',
  { skip: !url },
  async (t) => {
    const require = createRequire(import.meta.url);
    const { chromium } = require('playwright-core');
    const binary = (await import(require.resolve('@sparticuz/chromium')))
      .default;
    const browser = await chromium.launch({
      args: [...binary.args, '--enable-unsafe-swiftshader'],
      executablePath: await binary.executablePath(),
    });
    t.after(() => browser.close());
    const phone = { width: 390, height: 844 };
    const desktop = { width: 1360, height: 850 };
    const p = await browser.newPage({ viewport: phone, hasTouch: true });
    await p.addInitScript(() => {
      const proto = CanvasRenderingContext2D.prototype;
      const draw = proto.fillText;
      window.signFonts = [];
      proto.fillText = function (text, ...args) {
        if (/^[A-Z]$/.test(text)) window.signFonts.push(this.font);
        return draw.call(this, text, ...args);
      };
    });
    const errors = [],
      requests = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.route('**/*', (route) => {
      const u = new URL(route.request().url());
      requests.push(u.pathname);
      return u.origin === new URL(url).origin
        ? route.continue()
        : route.abort();
    });
    const shot = async (name) => {
      if (process.env.ROOM_SHOTS)
        await p.screenshot({ path: process.env.ROOM_SHOTS + name + '.png' });
    };
    const loaded = (id) =>
      p.waitForSelector('#stage[data-loaded="' + id + '"]');
    const visit = (id) =>
      p.evaluate((key) => {
        location.hash = key;
      }, id);
    const accent = () =>
      p.evaluate(() =>
        getComputedStyle(document.body).getPropertyValue('--accent').trim(),
      );
    const saved = () =>
      p.evaluate(() =>
        JSON.parse(localStorage.getItem('shunta-save-slots-v1')),
      );
    const run = async () => {
      await p.keyboard.down('ArrowUp');
      await p.waitForSelector('#inspect:enabled');
      await p.keyboard.up('ArrowUp');
    };
    const task = (key) =>
      p.waitForSelector('[data-task="' + key + '"].done', {
        state: 'attached',
      });
    const accept = async () => {
      await p.tap('#take');
      await p.tap('#examine');
    };
    await p.goto(url);
    await p.waitForSelector('#title-screen:visible');
    assert.equal(
      await p
        .locator('.title-content > :not(h1, #title-actions, #title-status)')
        .count(),
      0,
    );
    await shot('title390');
    assert(
      !requests.some((r) => r.endsWith('.glb') || r.includes('room-stage')),
    );
    assert(await p.isDisabled('#title-load'));
    await p.tap('#title-new');
    await p.tap('#file-list button:first-child');
    await loaded('tutorial');
    await shot('tutorial390');
    assert.deepEqual(
      await p
        .locator('#profile,article[data-stop]:not([id^="playroom-"])')
        .evaluateAll((nodes) => nodes.map((n) => n.id).sort()),
      [...itemIds].sort(),
    );
    assert.equal(
      requests.some((r) => r.includes('/lobby.')),
      false,
    );
    assert.equal(await accent(), '#ff3b8d');
    assert.equal(await p.locator('nav,.rail,aside').count(), 0);
    assert.deepEqual(await p.locator('#viewport').boundingBox(), {
      x: 0,
      y: 0,
      ...phone,
    });
    assert.equal(await p.locator('[data-key="run"]').count(), 0);
    assert(
      await p.evaluate(() =>
        Array.from(document.fonts).some(
          (face) =>
            face.family.toLowerCase().includes('unbounded') &&
            face.weight === '800' &&
            face.status === 'loaded',
        ),
      ),
    );
    const jump = await p.locator('[data-key="jump"]').boundingBox();
    assert(jump.width >= 72 && jump.height >= 72);
    await p.tap('[data-key="jump"]');
    await task('jump');
    await p.mouse.move(160, 320);
    await p.mouse.down();
    await p.mouse.move(220, 300);
    await task('look');
    await p.mouse.move(160, 320);
    await p.mouse.up();
    const stick = await p.locator('#stick').boundingBox();
    assert(stick.width >= 136 && stick.height >= 136);
    await p.mouse.move(
      stick.x + stick.width / 2,
      stick.y + stick.height * 0.25,
    );
    await p.mouse.down();
    await task('move');
    await task('chip');
    await p.evaluate(() => {
      window.signFonts.length = 0;
    });
    await loaded('lobby');
    await p.mouse.up();
    await task('door');
    const fonts = await p.evaluate(() => window.signFonts);
    assert(fonts.length >= 24 && fonts.every((f) => /unbounded/i.test(f)));
    await shot('lobby390');
    assert.match(await p.innerText('#objective'), /僕は誰だ/);
    await p.tap('#objective');
    await p.waitForSelector('#missions:visible');
    assert.equal(await p.locator('#chapters .cleared').count(), 0);
    assert.equal(await p.locator('#missions p').count(), 0);
    await shot('missions390');
    await p.tap('#close-panel');
    // Follow a shallow stick tilt through WORKS, without pressing F.
    const angle = -0.476;
    const dx = 21.4 * Math.sin(angle) + 5.5,
      dz = -21.4 * Math.cos(angle) - 13;
    const scale = (stick.width * 0.18) / Math.hypot(dx, dz);
    await p.mouse.move(
      stick.x + stick.width / 2 + dx * scale,
      stick.y + stick.height / 2 + dz * scale,
    );
    await p.mouse.down();
    await loaded('works');
    await p.mouse.up();
    await p.keyboard.down('ArrowDown');
    await loaded('lobby');
    await p.keyboard.up('ArrowDown');
    await shot('return-works390');
    assert(requests.some((r) => r.includes('/lobby.') && r.endsWith('.glb')));
    await p.setViewportSize(desktop);
    await p.waitForFunction(
      () => document.querySelector('#viewport canvas').width === 1360,
    );
    await shot('lobby1360');
    await p.tap('#pause');
    await p.waitForSelector('#items button:disabled');
    assert.equal(await p.innerText('#percent'), '0%');
    assert.equal(
      await p.locator('#options select,#chapters a, #return-lobby').count(),
      0,
    );
    assert.equal(await p.locator('#panel .directory:visible').count(), 0);
    assert(await p.isVisible('#pause img'));
    assert.equal(
      await p.locator('#items button:disabled').count(),
      itemIds.length,
    );
    assert.equal(await p.locator('#items a').count(), 0);
    assert.equal(await p.innerText('#memory strong'), '？？？');
    assert.equal(
      await p.locator('#items strong').first().textContent(),
      '？？？',
    );
    await visit('works-live');
    await p.waitForSelector('#locked:visible');
    assert.equal(await p.locator('article:visible').count(), 0);
    await p.keyboard.press('Escape');
    await p.waitForSelector('#panel:not([open])', { state: 'attached' });
    await loaded('lobby');
    await run();
    await p.tap('#inspect');
    await p.waitForSelector('#reward.live[open]');
    await p.waitForTimeout(1600);
    await shot('prize');
    assert.equal(await p.isVisible('#profile'), false);
    await p.tap('#take');
    await p.waitForSelector('#pickup-voice.ready');
    assert.equal(await p.isVisible('#panel'), false);
    assert.equal(await p.isVisible('#stick'), false);
    assert.equal(await p.innerText('.speaker'), '？？？');
    assert.deepEqual((await saved()).slots[0].souvenirs, ['profile']);
    await shot('dialogue');
    await p.tap('#pickup-voice');
    await p.waitForSelector('#pickup-voice.ready');
    assert.match(await p.innerText('#pickup-voice'), /僕の名前だ/);
    assert.equal(await p.innerText('.speaker'), '古川 俊太');
    await p.keyboard.press('Enter');
    await p.waitForSelector('#examine:visible');
    assert.equal(await p.isVisible('#profile'), false);
    await p.tap('#examine');
    await p.waitForSelector('#profile:visible');
    assert.equal(await p.isVisible('#pickup-voice'), false);
    assert.match(await p.innerText('#mission-clear'), /01 CLEAR/);
    const profile = await p.innerText('#profile');
    assert.match(profile, /ABEMA/);
    assert.doesNotMatch(profile, /僕|記憶|……/);
    await shot('name');
    await p.tap('#back-panel');
    await p.waitForSelector('#items a[href="#profile"]');
    assert.equal(await p.innerText('#memory strong'), '古川 俊太');
    await p.tap('#items a[href="#profile"]');
    await p.waitForSelector('#profile:visible');
    assert.equal(await p.isVisible('#mission-clear'), false);
    assert.equal(await p.isVisible('#pickup-voice'), false);
    assert.equal(await p.innerText('#profile'), profile);
    assert.doesNotMatch(await p.innerText('#pages'), /僕の名前だ/);
    await shot('profile-read');
    await p.tap('#close-panel');
    assert(await p.isDisabled('#inspect'));
    await p.keyboard.press('f');
    assert(!(await p.isVisible('#panel')));
    await p.tap('#pause');
    await p.tap('.commands [href="#system"]');
    await p.tap('#theme summary');
    await p.locator('#theme-color').fill('#42ccff');
    await p.locator('#theme-color').dispatchEvent('change');
    assert.equal(await accent(), '#42ccff');
    await p.tap('#reset-pink');
    assert(!requests.some((r) => r.includes('/models/feed.')));
    await p.tap('#resume');
    await visit('works');
    await loaded('works');
    assert(requests.some((r) => r.includes('/models/works.')));
    await shot('works1360');
    // Tapping the distant object cannot grant an item.
    await p.touchscreen.tap(680, 250);
    await p.waitForTimeout(150);
    assert.deepEqual((await saved()).slots[0].souvenirs, ['profile']);
    assert.equal(await p.locator('dialog[open]').count(), 0);
    await run();
    assert.equal(await p.locator('#inspect').textContent(), '起動');
    await p.keyboard.press('f');
    await p.waitForSelector('#studio:visible');
    const keys = p.locator('#studio button');
    await keys.first().tap();
    assert.match(
      await p.locator('#studio [role=status]').textContent(),
      /途切れ/,
    );
    assert.deepEqual((await saved()).slots[0].souvenirs, ['profile']);
    await p.keyboard.press('Escape');
    await p.waitForSelector('#inspect:enabled');
    await p.tap('#inspect');
    await p.waitForSelector('#studio:visible');
    await shot('console');
    await keys.nth(1).tap();
    assert.equal(await keys.count(), 1);
    await keys.first().tap();
    await accept();
    await p.waitForSelector('#works-live:visible');
    assert.match(await p.locator('#loot').textContent(), /手に入れた/);
    assert.equal(await p.locator('#works-live .links a:visible').count(), 0);
    assert.deepEqual((await saved()).slots[0].souvenirs, [
      'profile',
      'works-live',
    ]);
    await shot('receipt');
    await p.tap('#back-panel');
    await p.waitForSelector('#inventory:visible');
    assert.equal(await p.innerText('#rate'), '9%');
    assert.equal(await p.innerText('#percent'), '9%');
    await p.tap('#close-panel');
    assert(await p.isDisabled('#inspect'));
    await p.keyboard.press('i');
    await p.waitForSelector('#items a:visible');
    await shot('inventory');
    await p.reload();
    await loaded('lobby');
    await p.tap('#items a[href="#works-live"]');
    await p.waitForSelector('#works-live:visible');
    assert.doesNotMatch(await p.locator('#loot').textContent(), /手に入れた/);
    await p.tap('#close-panel');
    await loaded('lobby');
    await p.tap('#pause');
    await p.tap('#to-title');
    await p.tap('#title-new');
    await p.tap('#file-list button:nth-child(2)');
    await loaded('tutorial');
    await p.tap('#pause');
    await p.waitForSelector('#inventory:visible');
    assert.equal(await p.innerText('#mission-link span'), '0 / 5');
    assert.equal((await saved()).active, 1);
    assert.equal(await p.locator('#items a').count(), 0);
    assert.equal(await p.innerText('#memory strong'), '？？？');
    await p.tap('#to-title');
    await p.tap('#title-load');
    await p.tap('#file-list button:first-child');
    await loaded('lobby');
    await p.tap('#pause');
    await p.waitForSelector('#inventory:visible');
    assert.equal(await p.innerText('#mission-link span'), '1 / 5');
    assert.equal(
      await p.locator('#count').textContent(),
      '2 / ' + itemIds.length,
    );
    await p.setViewportSize(phone);
    assert(!requests.some((path) => path.includes('/models/skills.')));
    await p.tap('#resume');
    await visit('skills');
    await loaded('skills');
    assert(requests.some((path) => path.includes('/models/skills.')));
    await shot('skills390');
    await run();
    await p.tap('#inspect');
    await accept();
    await p.waitForSelector('#skills-backend:visible');
    assert.match(await p.locator('#record').textContent(), /DOCKER/);
    assert.equal(await p.locator('[data-pair]:visible').count(), 0);
    await p.tap('#close-panel');
    await p.tap('#pause');
    await p.waitForSelector('#inventory:visible');
    await shot('inventory390');
    assert(
      await p
        .locator('#panel')
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    );
    await p.tap('#items a[href="#works-live"]');
    await p.waitForSelector('#works-live:visible');
    await p.tap('#close-panel');
    await loaded('skills');
    assert(!requests.some((path) => path.includes('/models/career.')));
    await visit('career');
    await loaded('career');
    assert(
      requests.some(
        (path) => path.includes('/models/career.') && path.endsWith('.glb'),
      ),
    );
    assert.deepEqual(
      await p
        .locator('#career article')
        .evaluateAll((items) => items.map((a) => a.dataset.date)),
      ['200904', '200912', '201309', '201510', '201811'],
    );
    await shot('career390');
    await p.setViewportSize(desktop);
    await p.waitForFunction(
      () => document.querySelector('#viewport canvas').width === 1360,
    );
    await shot('career1360');
    await run();
    await p.keyboard.press('f');
    await accept();
    await p.waitForSelector('#career-201309:visible');
    assert.match(await p.locator('#record').textContent(), /1 \/ 5/);
    await shot('ticket');
    await p.tap('#close-panel');
    assert(await p.isDisabled('#inspect'));
    await p.setViewportSize(phone);
    const fetched = (name) =>
      requests.some((path) => path.includes('/models/' + name + '.'));
    assert(!fetched('playroom'));
    await visit('feed');
    await loaded('feed');
    assert(fetched('feed') && !fetched('playroom'));
    await run();
    assert.equal(await p.locator('#inspect').textContent(), '受信');
    await p.tap('#inspect');
    const receive = p.locator('#studio .switches button').nth(1);
    await p.waitForSelector('.tuner input');
    assert(await receive.isDisabled());
    await p.keyboard.press('Escape');
    assert(!(await saved()).slots[0].souvenirs.includes('feed-x'));
    await p.waitForSelector('#inspect:enabled');
    await p.keyboard.press('f');
    await p.locator('.tuner input').focus();
    for (let i = 0; i < 3; i++) await p.keyboard.press('ArrowRight');
    assert(await receive.isEnabled());
    await receive.tap();
    await accept();
    await p.waitForSelector('#feed-x:visible');
    assert.match(await p.locator('#record').textContent(), /受信成功/);
    assert((await saved()).slots[0].souvenirs.includes('feed-x'));
    assert(!requests.includes('/widgets.js'));
    await p.tap('#close-panel');
    await visit('playroom');
    await loaded('playroom');
    assert(fetched('playroom'));
    await run();
    assert.equal(await p.locator('#inspect').textContent(), '遊ぶ');
    await p.tap('#inspect');
    await p.waitForSelector('#playroom-beat:visible');
    await p.tap('#close-panel');
    await visit('playroom-stars');
    await p.tap('#launch-stars');
    await p.waitForSelector('#tracks span');
    await p.keyboard.press('ArrowLeft');
    assert.equal(
      await p.locator('#tracks button').first().getAttribute('aria-pressed'),
      'true',
    );
    await p.locator('#tracks button').last().tap();
    assert.equal(
      await p.locator('#tracks button').last().getAttribute('aria-pressed'),
      'true',
    );
    await p.tap('#playroom a[href="#contact"]');
    await p.waitForSelector('#contact:visible');
    assert.equal(await p.locator('#tracks span').count(), 0);
    // The gate directly behind the player must lead back to the same room.
    await p.tap('#close-panel');
    for (const id of ['career', 'works', 'skills', 'feed', 'playroom']) {
      await visit(id);
      await loaded(id);
      // Entrance positions are offset from the central exit in four rooms.
      const slope = {
        career: 0,
        works: 0.19,
        skills: 0.57,
        feed: -0.19,
        playroom: -0.18,
      }[id];
      const pad = await p.locator('#stick').boundingBox();
      await p.mouse.move(
        pad.x + pad.width * (0.5 + 0.25 * slope),
        pad.y + pad.height * 0.75,
      );
      await p.mouse.down();
      await loaded('lobby');
      await p.mouse.up();
      await shot('return-' + id);
      await p.keyboard.down('ArrowDown');
      await loaded(id);
      await p.keyboard.up('ArrowDown');
    }
    await p.tap('#pause');
    await p.tap('.commands [href="#system"]');
    await p.tap('#reading');
    await p.waitForSelector('#spots button');
    requests.length = 0;
    await p.reload();
    await p.waitForSelector('body.reading');
    assert(
      !requests.some((r) => r.endsWith('.glb') || r.includes('room-stage')),
    );
    await p.locator('#spots button').first().tap();
    await p.tap('#hit');
    assert.equal(await p.locator('#lane i').count(), 12);
    await p.tap('#playroom a[href="#contact"]');
    await p.waitForSelector('#contact a[href^="mailto:"]:visible');
    assert.equal(await p.locator('#lane i').count(), 0);
    await visit('skills');
    await p.waitForSelector('#spots button:first-child:disabled');
    await visit('inventory');
    await p.tap('#items a[href="#skills-backend"]');
    await p.waitForSelector('#skills-backend:visible');
    await visit('skills');
    await p.locator('#spots button').nth(4).tap();
    await accept();
    await p.waitForSelector('#skills-other [data-pair]:visible');
    await p.tap('#skills-other [data-pair] a');
    await p.waitForSelector('#skills-backend [data-pair]:visible');
    await p.tap('#skills-backend a[href="#works-live"]');
    await p.waitForSelector('#works-live:visible');
    assert(!requests.includes('/widgets.js'));
    await p.evaluate(
      (ids) =>
        localStorage.setItem(
          'shunta-save-slots-v1',
          JSON.stringify({
            active: 0,
            slots: [{ souvenirs: ids }, null, null],
          }),
        ),
      itemIds.filter((id) => id !== 'profile'),
    );
    await p.goto(url + '?complete#lobby');
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.tap('#compass');
    await p.tap('#take');
    await p.waitForSelector('#pickup-voice.ready');
    await p.keyboard.press('Space');
    assert.match(await p.innerText('#pickup-voice'), /全部、思い出した/);
    await p.tap('#pickup-voice');
    await p.tap('#examine');
    await p.waitForSelector('#profile:visible');
    assert.match(await p.innerText('#mission-clear'), /MEMORY COMPLETE/);
    await p.tap('#mission-clear');
    await p.waitForSelector('#album-complete:visible');
    await p.evaluate(() => document.getElementById('item-atlas').decode());
    const art = await p
      .locator('#items canvas')
      .evaluateAll((list) => list.map((c) => c.toDataURL()));
    assert.equal(new Set(art).size, itemIds.length);
    assert.equal(await p.isVisible('#pickup-voice'), false);
    assert.doesNotMatch(await p.innerText('#inventory'), /僕|……/);
    assert.equal(await p.locator('#chapters .cleared').count(), 5);
    assert.match(await p.innerText('#rate'), /100%/);
    await shot('complete');
    await p.tap('#items a[href="#feed-github"]');
    await p.waitForSelector('#feed-github:visible');
    await p.tap('#reader [href="#menu"]');
    await p.waitForSelector('#inventory:visible');
    assert.equal(
      await p.evaluate(() => document.activeElement.hash),
      '#feed-github',
    );
    await p.tap('#album-complete a');
    await p.waitForSelector('#contact:visible');
    await p.evaluate(() => localStorage.clear());
    await p.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (k, ...args) {
        return k.startsWith('webgl') ? null : get.call(this, k, ...args);
      };
    });
    await p.goto(url + '?fallback#career-201811');
    await p.waitForSelector('#notice:visible');
    await p.waitForSelector('#locked:visible');
    assert.equal(await p.locator('#career-201811:visible').count(), 0);
    await visit('career');
    await p.locator('#spots button').last().tap();
    await p.tap('#take');
    await p.tap('#keep');
    await p.waitForSelector('#spots button:last-child:disabled');
    await visit('inventory');
    await p.tap('#items a[href="#career-201811"]');
    await p.waitForSelector('#career-201811:visible');
    await p.goto(url + '?A=example');
    await p.waitForURL('**/harbor/**');
    assert(await p.locator('script[src*="avatar-world"]').count());
    assert.deepEqual(errors, []);
  },
);
