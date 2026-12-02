#!/usr/bin/env node
// Browser regressions for sticker motion and switching between the lab's independent layouts.
// Usage: node scripts/test-lab-interactions.mjs (Playwright + Chromium; no font CDN required).
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';

const docs = resolve(dirname(fileURLToPath(import.meta.url)), '../docs');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' };
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = resolve(docs, '.' + path, path.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(docs + sep)) { res.writeHead(403).end(); return; }
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
let browser, base;
before(async () => {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}/lab/`;
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  await new Promise((done) => server.close(done));
});

async function pageFor(t, options = {}) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 }, locale: 'zh-CN', reducedMotion: 'reduce', ...options,
  });
  t.after(() => context.close());
  await context.route('https://cdn.jsdelivr.net/**', (route) => route.abort());
  // Exercise the island's deterministic 2D fallback; these tests do not need a GPU.
  await context.addInitScript(() => Object.defineProperty(navigator, 'gpu', { value: undefined }));
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  t.after(() => assert.deepEqual(errors, [], 'switching layouts must not leave handlers that touch removed controls'));
  return page;
}

async function switchTo(page, id) {
  await page.locator('#lab-pick').selectOption(id);
  await page.waitForFunction((style) => document.documentElement.dataset.style === style, id);
}

test('admin sorting still handles one click once after leaving and returning', async (t) => {
  const page = await pageFor(t);
  await page.goto(base + '?style=admin&tier=S');
  const name = page.locator('[data-sort="name"]');
  for (let visit = 0; visit < 3; visit++) {
    await name.click();
    assert.equal(await name.locator('..').getAttribute('aria-sort'), 'ascending');
    await name.click();
    assert.equal(await name.locator('..').getAttribute('aria-sort'), 'descending');
    await page.getByRole('button', { name: '下一页', exact: true }).click();
    assert.equal(await page.locator('.ad-pg[aria-current]').textContent(), '2');
    await switchTo(page, 'sticker');
    await switchTo(page, 'admin');
  }
});

for (const style of ['admin', 'canvas', 'chat', 'specimen', 'metro', 'console', 'island']) {
  test(`${style} leaves the next layout's domain controls alone`, async (t) => {
    const page = await pageFor(t);
    await page.goto(base + '?style=' + style);
    await page.waitForFunction(() => document.querySelector('#app').children.length > 0);
    await switchTo(page, 'sticker');
    await page.evaluate(() => {
      window.catalogPaints = 0;
      new MutationObserver((records) => { window.catalogPaints += records.length; })
        .observe(document.querySelector('#st-view'), { childList: true });
    });
    await page.locator('.st-domain[data-domain="web"]').click();
    assert.equal(new URL(page.url()).searchParams.get('domain'), 'web');
    assert.equal(await page.locator('.st-dhead h3').textContent(), '网站设计');
    assert.equal(await page.evaluate(() => window.catalogPaints), 1, 'one domain selection should paint once');
    await page.locator('.st-back').click();
    assert.ok(await page.locator('.st-domain').count() > 0);
  });
}

test('stickers land once, remain opaque, and hover does not restart their entrance', async (t) => {
  const page = await pageFor(t, { reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    window.stickerStarts = [];
    document.addEventListener('animationstart', (e) => {
      if (e.animationName.startsWith('st-')) window.stickerStarts.push({ node: e.target, name: e.animationName });
    });
  });
  await page.goto(base + '?style=sticker');
  await page.waitForFunction(() => document.querySelector('.st-mini.st-slam'));
  const landing = await page.evaluate(() => {
    const node = document.querySelector('.st-mini');
    const animation = node.getAnimations().find((a) => a.animationName === 'st-slam');
    animation.pause();
    const timing = animation.effect.getTiming();
    animation.currentTime = timing.delay + timing.duration * .95;
    const opacity = Number(getComputedStyle(node).opacity);
    node.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    const interrupted = node.classList.contains('st-wig');
    animation.play();
    return { opacity, interrupted };
  });
  assert.ok(landing.opacity > .99, 'the last entrance frames must not fade back to transparent');
  assert.equal(landing.interrupted, false);
  await page.waitForFunction(() => !document.querySelector('.st-mini').classList.contains('st-slam'));
  assert.equal(await page.locator('.st-mini').first().evaluate((node) => getComputedStyle(node).opacity), '1');

  await page.locator('.st-mini').first().dispatchEvent('mouseover');
  await page.waitForFunction(() => document.querySelector('.st-mini').classList.contains('st-wig'));
  await page.waitForFunction(() => !document.querySelector('.st-mini').classList.contains('st-wig'));
  // Moving from a sticker into its number is still inside that sticker, not a new hover.
  await page.evaluate(() => {
    const node = document.querySelector('.st-mini');
    node.querySelector('b').dispatchEvent(new MouseEvent('mouseover', { bubbles: true, relatedTarget: node }));
  });
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  const starts = await page.evaluate(() => {
    const node = document.querySelector('.st-mini');
    return window.stickerStarts.filter((e) => e.node === node).map((e) => e.name);
  });
  assert.deepEqual(starts, ['st-slam', 'st-wig']);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  await page.evaluate(() => scrollTo(0, 0));
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  assert.equal(await page.evaluate(() => window.stickerStarts.filter((e) =>
    e.node === document.querySelector('.st-mini') && e.name === 'st-slam').length), 1);
});

test('sticker fallback fonts and reduced motion remain usable on a phone', async (t) => {
  const page = await pageFor(t, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await page.goto(base + '?style=sticker');
  await page.locator('.st-wall').waitFor();
  const state = await page.evaluate(() => ({
    family: getComputedStyle(document.querySelector('.st-sub')).fontFamily,
    hidden: document.querySelectorAll('.st-await').length,
    animations: document.getAnimations().filter((a) => a.animationName?.startsWith('st-')).length,
    width: document.documentElement.scrollWidth,
  }));
  assert.doesNotMatch(state.family, /Hiragino Maru Gothic/);
  assert.match(state.family, /MaokenZhuyuanTi/);
  assert.match(state.family, /PingFang SC|Microsoft YaHei/);
  assert.equal(state.hidden, 0);
  assert.equal(state.animations, 0);
  assert.ok(state.width <= 391, `390 px phone overflowed to ${state.width} px`);
  await switchTo(page, 'admin');
  await page.locator('#ad-burger').click();
  assert.equal(await page.locator('#ad-burger').getAttribute('aria-expanded'), 'true');
  await page.locator('#ad-scrim').click({ position: { x: 380, y: 300 } });
  assert.equal(await page.locator('#ad-burger').getAttribute('aria-expanded'), 'false');
});
