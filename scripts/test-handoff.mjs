#!/usr/bin/env node
// Offline fixtures for the handoff inventory and its visual comparison sheet.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const cli = fileURLToPath(new URL('../skills/design-studio/scripts/handoff.mjs', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'handoff-'));
const index = join(temp, 'handoff.json');
const target = { id: 'phone', logical: [48, 32], dpr: 2 };
const shot = (state, theme = 'light') => ({
  screen: 'jobs', state, target: 'phone', theme, file: `shots/jobs-${state}-phone-${theme}.png`,
});
const manifest = {
  feature: 'Jobs', targets: [target], themes: ['light', 'dark'],
  screens: [{ id: 'jobs', states: ['ready', 'none'] }],
  shots: [shot('ready'), shot('none'), shot('ready', 'dark'), shot('none', 'dark')],
};
const run = (...args) => spawnSync(process.execPath, [cli, ...args], { cwd: temp, encoding: 'utf8', timeout: 60000 });
const inspect = (data, exit, ...args) => {
  writeFileSync(index, '\uFEFF' + JSON.stringify(data));
  const r = run(index, '--json', ...args);
  assert.equal(r.status, exit, r.stderr || r.stdout);
  return JSON.parse(r.stdout);
};

let browser, original, changed, wrong;
before(async () => {
  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 96, height: 64 } });
  await page.setContent('<style>body{background:#eee;margin:0}</style>');
  original = await page.screenshot();
  await page.setContent('<style>body{background:#eee;margin:0}div{position:absolute;top:6px;left:8px;width:4px;height:3px;background:#222}</style><div></div>');
  changed = await page.screenshot();
  wrong = await page.screenshot({ clip: { x: 0, y: 0, width: 48, height: 32 } });
  await page.close();
  mkdirSync(join(temp, 'shots'));
  mkdirSync(join(temp, 'build'));
  for (const { file } of manifest.shots) writeFileSync(join(temp, file), original);
  writeFileSync(join(temp, 'build/jobs-ready-phone-light.png'), changed);
  writeFileSync(join(temp, 'build/jobs-none-phone-light.png'), original);
  writeFileSync(join(temp, 'build/jobs-ready-phone-dark.png'), wrong);
});
after(async () => { await browser?.close(); rmSync(temp, { recursive: true, force: true }); });

test('planning completes the shots array without guessing routes, reading images or editing the manifest', () => {
  const kept = { ...shot('none', 'dark'), source: 'states.html?empty=1&palette=night', custom: 'frozen' };
  const data = { ...manifest, shots: [kept] };
  writeFileSync(index, JSON.stringify(data));
  const plan = run(index, '--plan');
  assert.equal(plan.status, 0, plan.stderr);
  assert.deepEqual(JSON.parse(plan.stdout), [kept, shot('ready'), shot('ready', 'dark'), shot('none')]);
  assert.equal(readFileSync(index, 'utf8'), JSON.stringify(data));
  writeFileSync(index, JSON.stringify({ ...data, shots: undefined }));
  const blank = run(index, '--plan');
  assert.deepEqual(JSON.parse(blank.stdout).map((s) => s.file).sort(), manifest.shots.map((s) => s.file).sort());
  writeFileSync(index, JSON.stringify({ ...data, shots: [kept, kept] }));
  const bad = run(index, '--plan');
  assert.equal(bad.status, 1);
  assert.equal(bad.stdout, '');
  assert.match(bad.stderr, /duplicate/);
  for (const flag of ['--build', '--listed', '--sheet']) assert.equal(run(index, '--plan', flag, ...(flag === '--sheet' ? ['one.html'] : [])).status, 2);
});

test('the shipped template expands to every combination and keeps its one example source', () => {
  const path = fileURLToPath(new URL('../skills/design-studio/templates/handoff.json', import.meta.url));
  const template = JSON.parse(readFileSync(path, 'utf8'));
  const r = run(path, '--plan');
  assert.equal(r.status, 0, r.stderr);
  const plan = JSON.parse(r.stdout);
  const n = template.screens.reduce((total, s) => total + s.states.length, 0) * template.targets.length * template.themes.length;
  assert.equal(new Set(plan.map((s) => s.file)).size, n);
  assert.deepEqual(plan.filter((s) => s.source), template.shots);
});

test('design-only inventory checks every declared state, theme and target at the declared DPR', () => {
  const report = inspect(manifest, 0);
  assert.equal(report.files_ok, true);
  assert.equal(report.scope, 'matrix');
  assert.equal(report.rows.length, 4);
  assert.equal(report.ready, 4);
  assert.deepEqual(report.rows[0].design.size, [96, 64]);
  assert.equal(report.rows[0].build, undefined);
  assert.equal(report.rows[0].diff, undefined);
  assert.equal(report.rows[0].design.sha256.length, 64);
  assert.equal(JSON.stringify(report).includes(temp), false);
});

test('fractional DPR rounds to device pixels and an alpha-only edit survives a strip boundary', async () => {
  const p = await browser.newPage({ viewport: { width: 47, height: 103 }, deviceScaleFactor: 1.5 });
  const row = shot('translucent');
  const spec = { ...manifest, targets: [{ ...target, logical: [47, 103], dpr: 1.5 }], themes: ['light'],
    screens: [{ id: 'jobs', states: [row.state] }], shots: [row] };
  await p.setContent('<style>body{margin:0}div{position:absolute;left:2px;top:84px;width:4px;height:4px;background:black}</style><div></div>');
  await p.screenshot({ path: join(temp, row.file), omitBackground: true });
  await p.locator('div').evaluate((el) => { el.style.opacity = '0.5'; });
  await p.screenshot({ path: join(temp, 'build/jobs-translucent-phone-light.png'), omitBackground: true });
  await p.close();
  const report = inspect(spec, 0, '--build');
  assert.deepEqual(report.rows[0].design.size, [71, 155]);
  assert.deepEqual(report.rows[0].diff, { pixels: 36, bounds: [3, 126, 6, 6] });
});

test('missing pairs and wrong dimensions stay visible, pixel changes do not decide acceptance', async () => {
  const sheet = join(temp, 'review.html');
  const report = inspect({ ...manifest, feature: '</title><script>window.injected=1</script>' }, 1, '--build', '--sheet', sheet);
  const [edit, same, size, missing] = report.rows;
  assert.equal(report.files_ok, false);
  assert.equal(report.ready, 2);
  assert.deepEqual(edit.diff, { pixels: 12, bounds: [8, 6, 4, 3] });
  assert.deepEqual(same.diff, { pixels: 0, bounds: null });
  assert.equal(size.diff, undefined);
  assert.match(size.errors.join(' '), /build.*48.*32.*96.*64/i);
  assert.match(missing.errors.join(' '), /build.*missing/i);
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => { if (r.url().startsWith('http')) errors.push(r.url()); });
  await page.goto(pathToFileURL(sheet).href);
  assert.equal(await page.evaluate(() => window.injected), undefined);
  await page.addScriptTag({ content: readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8') });
  const violations = await page.evaluate(async () => (await window.axe.run(document, {
    runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
  })).violations.map((v) => v.id));
  assert.deepEqual(violations, []);
  assert.equal(await page.locator('article').count(), 4);
  assert.equal(await page.locator('article').first().locator('img').count(), 2);
  await page.getByRole('radio', { name: 'Difference', exact: true }).check();
  assert.equal(await page.locator('article').first().locator('img').last().evaluate((e) => getComputedStyle(e).mixBlendMode), 'difference');
  await page.getByRole('radio', { name: 'Overlay', exact: true }).check();
  assert.equal(await page.locator('article').first().locator('img').last().evaluate((e) => getComputedStyle(e).opacity), '0.5');
  await page.getByRole('checkbox', { name: 'Only gaps' }).check();
  assert.equal(await page.locator('article:visible').count(), 2);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual(errors, []);
  await page.close();
  assert.deepEqual(readFileSync(join(temp, manifest.shots[0].file)), original);
  const bytes = readFileSync(sheet);
  assert.equal(run(index, '--sheet', sheet).status, 2);
  assert.deepEqual(readFileSync(sheet), bytes);
});

test('a single change below the fold can be inspected at native scale in either layout', async () => {
  const p = await browser.newPage({ viewport: { width: 420, height: 370 } });
  const file = manifest.shots[0].file;
  const spec = { ...manifest, targets: [{ ...target, logical: [420, 370], dpr: 1 }],
    screens: [{ id: 'jobs', states: ['ready'] }], themes: ['light'], shots: [shot('ready')] };
  const dest = join(temp, 'tall');
  mkdirSync(join(dest, 'shots'), { recursive: true });
  mkdirSync(join(dest, 'build'));
  writeFileSync(join(dest, 'handoff.json'), JSON.stringify(spec));
  await p.setContent('<style>body{margin:0}</style>');
  await p.screenshot({ path: join(dest, file) });
  await p.setContent('<div style="background:black;position:absolute;right:0;bottom:0;width:2px;height:3px"></div>');
  await p.screenshot({ path: join(dest, 'build/jobs-ready-phone-light.png') });
  const r = run('tall/handoff.json', '--build', '--sheet', 'tall.html');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /6 changed pixels at 418,367,2,3/);
  await p.goto(pathToFileURL(join(temp, 'tall.html')).href);
  const zoom = p.getByRole('button', { name: 'Focus change' });
  await zoom.click();
  const area = p.locator('article .frame').first();
  assert.ok((await area.boundingBox()).height < 300);
  for (const width of [320, 980]) {
    await p.setViewportSize({ width, height: 700 });
    await p.getByRole('checkbox', { name: 'Actual pixels' }).check();
    await p.getByRole('radio', { name: 'Difference', exact: true }).check();
    const boxes = await p.locator('article img').evaluateAll((imgs) => imgs.map((im) => im.getBoundingClientRect().toJSON()));
    assert.deepEqual(boxes[0], boxes[1]);
    assert.equal(boxes[0].width, 420);
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await p.getByRole('button', { name: 'Full frame' }).click();
  assert.equal((await area.boundingBox()).height, 370);
  await p.close();
});

test('omission, duplicates, invalid references and wrong filenames cannot silently reduce coverage', () => {
  const rows = [shot('ready'), shot('ready'), shot('unknown'), shot('none', 'sepia'),
    { ...shot('ready', 'dark'), file: '../outside.png' }, { ...shot('none'), target: 'tablet' }];
  const report = inspect({ ...manifest, shots: rows }, 1);
  const messages = [...report.errors, ...report.rows.flatMap((r) => r.errors)].join(' ');
  for (const term of ['duplicate', 'unknown', 'missing', 'file', 'tablet', 'sepia']) assert.match(messages, new RegExp(term, 'i'));
  assert.equal(report.rows.length, 4);
  assert.equal(report.ready, 0);
  const partial = { ...manifest, shots: [shot('ready')] };
  assert.equal(inspect(partial, 1).rows.filter((r) => r.errors.length).length, 3);
  const listed = inspect(partial, 0, '--listed', '--build');
  assert.equal(listed.scope, 'listed');
  assert.equal(listed.files_ok, true);
  assert.equal(listed.verdict, undefined);
  assert.equal(listed.rows[0].diff.pixels, 12);
  assert.equal(listed.ready, 1);
});

test('unreadable images, wrong DPR, collisions and links outside the package fail closed', () => {
  const states = ['no-file', 'bad', 'truncated', 'link', 'small', 'undecodable'];
  const rows = states.map((state) => shot(state));
  writeFileSync(join(temp, rows[1].file), '<html>error</html>');
  writeFileSync(join(temp, rows[2].file), original.subarray(0, 33));
  symlinkSync(index, join(temp, rows[3].file));
  writeFileSync(join(temp, rows[4].file), wrong);
  writeFileSync(join(temp, rows[5].file), Buffer.concat([original.subarray(0, 33), original.subarray(-12)]));
  const report = inspect({ ...manifest, themes: ['light'], screens: [{ id: 'jobs', states }], shots: rows }, 1);
  assert.equal(report.ready, 0);
  assert.ok(report.rows.every((r) => r.errors.length));
  assert.match(report.rows[3].errors.join(), /link|outside/i);
  assert.match(report.rows[4].errors.join(), /96.*64/);
  assert.match(report.rows[5].errors.join(), /PNG decode failed/);
  const overlap = { ...manifest, themes: ['light'], screens: [{ id: 'jobs', states: ['a-b'] }, { id: 'jobs-a', states: ['b'] }],
    shots: [shot('a-b'), { ...shot('a-b'), screen: 'jobs-a', state: 'b' }] };
  assert.match(JSON.stringify(inspect(overlap, 1)), /collision|reused/i);
});

test('bad arguments, malformed data and empty manifests give actionable errors', () => {
  assert.match(run('--help').stdout, /--build/);
  for (const args of [[], ['--other'], ['bad.json'], [index, '--sheet'], [index, '--sheet', 'handoff.json']]) {
    const r = run(...args);
    assert.equal(r.status, 2); assert.ok(r.stderr); assert.doesNotMatch(r.stderr, /\n\s+at /);
  }
  writeFileSync(index, 'not valid json');
  assert.equal(run(index).status, 2);
  for (const data of [null, {}, { ...manifest, targets: [target, target] }, { ...manifest, themes: [] },
    { ...manifest, targets: [{ ...target, dpr: 0 }] }, { ...manifest, screens: [{ id: 'x', states: ['a', 'a'] }] }]) {
    writeFileSync(index, JSON.stringify(data));
    const r = run(index);
    assert.equal(r.status, 2); assert.doesNotMatch(r.stderr, /\n\s+at /);
  }
  assert.equal(inspect({ ...manifest, shots: [] }, 1, '--listed').ready, 0);
});
