#!/usr/bin/env node
// Inspect the existing handoff.json and local PNGs. A complete set is ready for a human or
// critic to compare. Pixel differences are observations, never an acceptance decision.
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { launch, pixelPage, PLAYWRIGHT_VERSION } from './lib/capture-core.mjs';

const USAGE = `Usage: node handoff.mjs <handoff.json> [--build] [--listed] [--json] [--sheet report.html]
       node handoff.mjs <handoff.json> --plan

  Check shots/<screen>-<state>-<target>-<theme>.png relative to the manifest. Each target
  has a logical [width,height] and dpr. Check every declared screen/state × target × theme.
  --plan    print a proposed full shots array as JSON, keeping existing rows and adding missing
            filenames. Fill in source routes yourself. No browser, image check or file edits.
  --build   also check build/<same filename> and compare decoded pixels at native resolution.
  --listed  check only rows in shots when the spec deliberately covers a subset. Cannot
            establish full coverage. An empty list always fails.
  --json    machine-readable inventory, dimensions, SHA-256 and any changed pixel bounds
            [x, y, width, height] in device pixels, from the top left.
            files_ok covers the requested file checks only. No design verdict is issued.
  --sheet   write a new self-contained HTML review sheet with the images. Keep it private.
  Needs Playwright + Chrome or Chromium. Reads no routes and runs no host code.
  Exit 0: plan printed, or evidence files ready, including pairs with differences. 1: missing or invalid rows
  or images. 2: usage, manifest structure, browser or output error. Check content, build
  identity, interaction and visual fidelity separately.`;

function options(args) {
  const opt = {};
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--plan') opt.plan = true;
    else if (arg === '--build') opt.build = true;
    else if (arg === '--listed') opt.listed = true;
    else if (arg === '--json') opt.json = true;
    else if (arg === '--sheet') {
      opt.sheet = args[++i];
      if (!opt.sheet || opt.sheet.startsWith('--') || !/\.html$/i.test(opt.sheet)) throw Error('--sheet needs a new .html file');
    } else if (arg.startsWith('-') || opt.file) throw Error(`unexpected argument: ${arg}`);
    else opt.file = resolve(arg);
  }
  if (!opt.file) throw Error(USAGE);
  if (opt.plan && (opt.listed || opt.build || opt.sheet)) throw Error('use --plan separately from --build, --listed and --sheet');
  return opt;
}

function identifiers(list, label, key = (v) => v) {
  if (!Array.isArray(list) || !list.length) throw Error(`${label} must be a non-empty array`);
  const ids = new Map();
  for (const value of list) {
    const id = key(value);
    if (typeof id !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) throw Error(`${label} needs lowercase kebab-case ids`);
    if (ids.has(id)) throw Error(`duplicate ${label} id: ${id}`);
    ids.set(id, value);
  }
  return ids;
}

const fields = ['screen', 'state', 'target', 'theme'];
const key = (r) => fields.map((f) => r[f]).join('/');
const filename = (r) => fields.map((f) => r[f]).join('-') + '.png';

function inventory(data, opt) {
  const targets = identifiers(data?.targets, 'targets', (t) => t?.id);
  for (const [id, { logical, dpr }] of targets) {
    if (!Array.isArray(logical) || logical.length !== 2 || !logical.every((n) => Number.isSafeInteger(n) && n > 0) ||
        !Number.isFinite(dpr) || dpr <= 0 || !logical.every((n) => Number.isSafeInteger(Math.round(n * dpr)) && Math.round(n * dpr) > 0)) {
      throw Error(`target ${id} needs logical [width,height] and positive dpr`);
    }
  }
  const themes = identifiers(data.themes, 'themes');
  const screens = identifiers(data.screens, 'screens', (s) => s?.id);
  const states = new Map();
  for (const [id, s] of screens) states.set(id, identifiers(s.states, id + ' states'));
  const shots = opt.plan && data.shots === undefined ? [] : data.shots;
  if (!Array.isArray(shots)) throw Error('shots must be an array');
  const errors = [], rows = new Map(), files = new Map();
  function add({ screen, state, target, theme }) {
    const { logical, dpr } = targets.get(target);
    const row = { screen, state, target, theme, logical, dpr, errors: [] };
    const file = filename(row), first = files.get(file);
    if (first) {
      const issue = `filename collision: ${file} for ${key(first)} and ${key(row)}`;
      first.errors.push(issue);
      row.errors.push(issue);
    } else files.set(file, row);
    rows.set(key(row), row);
    return row;
  }
  // Preserve manifest order. A scan of shots alone cannot find an entirely omitted state.
  if (!shots.length && !opt.plan) errors.push('no shots listed');
  for (const [i, shot] of shots.entries()) {
    if (!shot || !fields.every((k) => typeof shot[k] === 'string') ||
        !states.get(shot.screen)?.has(shot.state) || !targets.has(shot.target) || !themes.has(shot.theme)) {
      errors.push(`shots[${i}] unknown screen, state, target or theme: ${fields.map((f) => shot?.[f] ?? '?').join('/')}`);
      continue;
    }
    const previous = rows.get(key(shot));
    if (previous) { previous.errors.push(`duplicate row at shots[${i}]`); continue; }
    const row = add(shot);
    const expected = 'shots/' + filename(row);
    if (shot.file !== expected) row.errors.push(`shots[${i}].file must be ${expected}`);
  }
  if (!opt.listed) {
    for (const [screen, variants] of states) for (const state of variants.keys()) {
      for (const target of targets.keys()) for (const theme of themes.keys()) {
        const ref = { screen, state, target, theme };
        if (rows.has(key(ref))) continue;
        const row = add(ref);
        if (!opt.plan) row.errors.push('missing row in shots');
      }
    }
  }
  return { feature: typeof data.feature === 'string' ? data.feature : '', scope: opt.listed ? 'listed' : 'matrix',
    mode: opt.build ? 'pairs' : 'design', rows: [...rows.values()], errors };
}

function printPlan(report, shots = []) {
  const issues = [...report.errors, ...report.rows.flatMap((r) => r.errors)];
  if (issues.length) { console.error(issues.join('\n')); return 1; }
  const proposed = report.rows.slice(shots.length).map((row) => ({
    screen: row.screen, state: row.state, target: row.target, theme: row.theme, file: 'shots/' + filename(row),
  }));
  console.log(JSON.stringify([...shots, ...proposed], null, 2));
  return 0;
}

function readShot(root, folder, name) {
  // Derive both path components from validated ids. Do not follow links into unrelated files.
  const dir = join(root, folder), path = join(dir, name);
  if (!lstatSync(dir).isDirectory() || !lstatSync(path).isFile()) throw Error('expected a regular file, no symlinks');
  const bytes = readFileSync(path);
  if (bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' ||
      bytes.subarray(-12).toString('hex') !== '0000000049454e44ae426082') throw Error('expected a complete PNG');
  return bytes;
}

// Run only in capture-core's private pixel page. Compare full-resolution canvas pixels in strips
// so a tall page does not need two additional full-frame ImageData buffers.
async function measure({ sources, expected }) {
  const images = {}, result = {};
  try {
    for (const [side, source] of Object.entries(sources)) {
      try {
        const blob = await (await fetch('data:image/png;base64,' + source)).blob();
        const img = images[side] = await createImageBitmap(blob);
        result[side] = [img.width, img.height];
      } catch { result[side] = null; }
    }
    const { design, build } = images;
    const [w, h] = expected;
    if (![design, build].every((img) => img?.width === w && img.height === h)) return result;
    const ctx = new OffscreenCanvas(w, Math.min(h, 128)).getContext('2d', { willReadFrequently: true });
    ctx.globalCompositeOperation = 'copy';
    let pixels = 0, left = w, top = h, right = -1, bottom = -1;
    for (let y = 0; y < h; y += 128) {
      const rows = Math.min(128, h - y);
      const [a, b] = [design, build].map((img) => {
        ctx.drawImage(img, 0, y, w, rows, 0, 0, w, rows);
        return new Uint32Array(ctx.getImageData(0, 0, w, rows).data.buffer);
      });
      for (let i = 0; i < a.length; i++) {
        if (a[i] === b[i]) continue;
        const x = i % w, dy = y + Math.floor(i / w);
        pixels++;
        left = Math.min(left, x); top = Math.min(top, dy);
        right = Math.max(right, x); bottom = Math.max(bottom, dy);
      }
    }
    result.diff = { pixels, bounds: pixels ? [left, top, right - left + 1, bottom - top + 1] : null };
    return result;
  } finally {
    for (const img of Object.values(images)) img.close();
  }
}

async function checkRow(row, page, opt, images) {
  const sources = {}, name = filename(row);
  const expected = row.logical.map((v) => Math.round(v * row.dpr));
  for (const folder of opt.build ? ['shots', 'build'] : ['shots']) {
    const side = folder === 'shots' ? 'design' : 'build';
    try {
      const bytes = readShot(dirname(opt.file), folder, name);
      const sha256 = createHash('sha256').update(bytes).digest('hex');
      row[side] = { file: folder + '/' + name, sha256 };
      sources[side] = bytes.toString('base64');
    } catch (e) {
      row.errors.push(`${folder}/${name}: ${e.code === 'ENOENT' ? 'missing' : e.code || e.message}`);
    }
  }
  if (!Object.keys(sources).length) return;
  const result = await page.evaluate(measure, { sources, expected });
  for (const side of Object.keys(sources)) {
    const actual = result[side], file = row[side].file;
    if (!actual) { row.errors.push(file + ': PNG decode failed'); continue; }
    row[side].size = actual;
    if (actual.some((n, i) => n !== expected[i])) row.errors.push(`${file}: ${actual.join('×')}, expected ${expected.join('×')}`);
    if (images) images[row[side].sha256] = sources[side];
  }
  if (result.diff) row.diff = result.diff;
}

function writeSheet(file, report, images) {
  const html = readFileSync(new URL('./lib/handoff-sheet.html', import.meta.url), 'utf8');
  const payload = JSON.stringify({ report, images }).replaceAll('<', '\\u003c');
  try { writeFileSync(file, html.replace('/*REPORT*/', () => payload), { flag: 'wx' }); }
  catch (e) {
    if (e.code === 'EEXIST') throw Error('sheet already exists, choose a new .html path');
    throw e;
  }
}

async function main(args) {
  if (args.includes('--help') || args.includes('-h')) { console.log(USAGE); return 0; }
  const opt = options(args);
  const input = readFileSync(opt.file, 'utf8').replace(/^\uFEFF/, '');
  let data;
  try { data = JSON.parse(input); } catch { throw Error('invalid JSON in handoff manifest'); }
  const report = inventory(data, opt), images = opt.sheet ? {} : null;
  if (opt.plan) return printPlan(report, data.shots);
  if (report.rows.some((row) => !row.errors.length)) {
    const browser = await launch();
    try {
      const page = await pixelPage(browser);
      for (const row of report.rows) if (!row.errors.length) await checkRow(row, page, opt, images);
    } finally { await browser.close(); }
  }
  report.ready = report.rows.filter((row) => !row.errors.length).length;
  report.files_ok = !report.errors.length && report.ready === report.rows.length;
  if (opt.sheet) writeSheet(opt.sheet, report, images);
  if (opt.json) console.log(JSON.stringify(report, null, 2));
  else {
    for (const message of report.errors) console.error(message);
    for (const row of report.rows) {
      if (row.errors.length) console.error(`${key(row)}: ${row.errors.join(' · ')}`);
      else if (row.diff) console.log(`${key(row)}: ${row.diff.pixels} changed pixels` +
        (row.diff.bounds ? ' at ' + row.diff.bounds.join(',') : ''));
    }
    console.log(`${report.ready}/${report.rows.length} ready for review (${report.mode}, ${report.scope}). Check behaviour separately.`);
    if (opt.sheet) console.log(opt.sheet);
  }
  return report.files_ok ? 0 : 1;
}

main(process.argv.slice(2)).then((code) => { process.exitCode = code; }).catch((e) => {
  console.error('handoff: ' + (e.code === 'NO_PLAYWRIGHT' ? `Playwright missing. Install playwright@${PLAYWRIGHT_VERSION} to check PNGs.` : e.message));
  process.exitCode = 2;
});
