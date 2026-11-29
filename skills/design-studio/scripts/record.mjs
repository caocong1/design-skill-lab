#!/usr/bin/env node
// Short clips of a page's motion for an options board: a direction whose difference is motion (draw-in, a payload
// on a path, a flip, scroll-driven assembly) cannot be compared on still frames. Needs Playwright + Chrome; ffmpeg
// turns the recording into H.264 that every browser plays (Safari and iOS included).
//
//   node record.mjs <url | file> [options]
//
//   --out dir             output folder (default .design/shots; a board's clips go in its round, e.g.
//                         .design/directions/r1/clips)
//   --name base           file base name (default derived from the target and the mode)
//   --mode enter|click|scroll
//                         enter (default): the page's entrance, or with --at the entrance of that element when it
//                         scrolls into view (the jump happens on camera); click: --at is scrolled into view, then
//                         clicked (or --click); scroll: a steady scripted scroll from --at (or the top) to --to (or
//                         the bottom), for scroll-driven pages
//   --at selector         the element the clip is about
//   --click selector      what click mode clicks (default: --at)
//   --to selector|px      where scroll mode ends (default: the bottom of the page)
//   --duration ms         length of the action on camera (default 4000; scroll mode: the scroll itself)
//   --lead ms             still time kept before the action (default 400)
//   --tail ms             still time kept after it (default 800)
//   --viewport WxH        (default 1280x800); the clip has this size in CSS pixels
//   --theme light|dark    prefers-color-scheme (default light)
//   --reduced-motion      record the reduced-motion variant
//   --ready selector      wait until this element is visible before the action
//   --poster end|start    the cover frame, a crisp screenshot at --dpr (default end: the settled composition)
//   --dpr n               device scale factor of the poster (default 2)
//   --ffmpeg path         ffmpeg binary (default: $FFMPEG, then ffmpeg on PATH)
//   --timeout ms          navigation timeout (default 30000)
//
// Output: <out>/<name>.mp4 (H.264, yuv420p, no audio, faststart; the load before the action is cut off) and
// <out>/<name>.png (the poster). Without ffmpeg the recording is kept as <name>.webm (Chrome and Firefox play it)
// and the exit code says so. The last line printed is a JSON summary.
// Exit: 0 clip and poster written · 1 the --at / --click / --to / --ready element is missing, the page failed to
// load, or ffmpeg is missing or failed (the .webm is kept) · 2 usage error, Playwright / Chrome not available.
// On a board: a cover still, one or two clips that play only in view and never under reduced motion, and a link
// to the live frame (references/process/directions.md section 7, templates/options-board.html).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { PLAYWRIGHT_VERSION, launch, newPage } from './lib/capture-core.mjs';

const USAGE = 'usage: node record.mjs <url|file> [--out dir] [--name base] [--mode enter|click|scroll] [--at selector]\n' +
  '       [--click selector] [--to selector|px] [--duration ms] [--lead ms] [--tail ms] [--viewport 1280x800]\n' +
  '       [--theme light|dark] [--reduced-motion] [--ready selector] [--poster end|start] [--dpr 2]\n' +
  '       [--ffmpeg path] [--timeout ms]      (--help for details)';
const die = (msg, code = 2) => { console.error(`record: ${msg}`); process.exit(code); };
const WARMUP = 1000; // ms of recording before anything that is kept

// ---------------------------------------------------------------- options

const opt = { out: '.design/shots', mode: 'enter', duration: 4000, lead: 400, tail: 800, viewport: '1280x800',
  theme: 'light', poster: 'end', dpr: 2, timeout: 30000 };
const argv = process.argv.slice(2);
let target = null;
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  const val = () => { if (argv[i + 1] === undefined || argv[i + 1].startsWith('--')) die(`${a} needs a value\n${USAGE}`); return argv[++i]; };
  const num = () => { const v = val(), n = Number(v); if (!Number.isFinite(n) || n < 0) die(`${a} needs a number, got ${v}`); return n; };
  if (a === '--help' || a === '-h') { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\nimport ')[0].replace(/^#!.*\n/, '').replace(/^\/\/ ?/gm, '')); process.exit(0); }
  else if (a === '--out') opt.out = val();
  else if (a === '--name') opt.name = val();
  else if (a === '--mode') opt.mode = val();
  else if (a === '--at') opt.at = val();
  else if (a === '--click') opt.click = val();
  else if (a === '--to') opt.to = val();
  else if (a === '--duration') opt.duration = num();
  else if (a === '--lead') opt.lead = num();
  else if (a === '--tail') opt.tail = num();
  else if (a === '--viewport') opt.viewport = val();
  else if (a === '--theme') opt.theme = val();
  else if (a === '--reduced-motion') opt.reducedMotion = true;
  else if (a === '--ready') opt.ready = val();
  else if (a === '--poster') opt.poster = val();
  else if (a === '--dpr') opt.dpr = num();
  else if (a === '--ffmpeg') opt.ffmpeg = val();
  else if (a === '--timeout') opt.timeout = num();
  else if (a.startsWith('--')) die(`unknown option ${a}\n${USAGE}`);
  else if (!target) target = a;
  else die(`unexpected argument ${a}\n${USAGE}`);
}
if (!target) die(USAGE);
if (!['enter', 'click', 'scroll'].includes(opt.mode)) die(`--mode is enter, click or scroll, not ${opt.mode}`);
if (opt.mode === 'click' && !opt.at && !opt.click) die('click mode needs --at or --click');
if (!['light', 'dark'].includes(opt.theme)) die(`--theme is light or dark, not ${opt.theme}`);
if (!['end', 'start'].includes(opt.poster)) die(`--poster is end or start, not ${opt.poster}`);
const size = opt.viewport.match(/^(\d+)x(\d+)$/);
if (!size) die(`--viewport is WxH, e.g. 1280x800, not ${opt.viewport}`);
const [width, height] = [Number(size[1]), Number(size[2])];

const local = !/^(https?|file):\/\//.test(target);
if (local && !existsSync(target.replace(/[?#].*$/, ''))) die(`no such file or URL: ${target}`);
const url = local ? pathToFileURL(resolve(target.replace(/[?#].*$/, ''))).href + (target.match(/[?#].*$/) || [''])[0] : target;
const slug = (s) => s.replace(/^https?:\/\//, '').replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'page';
const u = new URL(url);
const name = opt.name || slug((u.protocol === 'file:' ? basename(u.pathname, extname(u.pathname)) : u.host + u.pathname) + u.search + u.hash + '-' + opt.mode);
const out = resolve(opt.out);
mkdirSync(out, { recursive: true });

// ffmpeg before the browser, so a missing one is said up front (the recording is still kept)
const ffmpeg = opt.ffmpeg || process.env.FFMPEG || 'ffmpeg';
const hasFfmpeg = spawnSync(ffmpeg, ['-version'], { stdio: 'ignore' }).status === 0;
if (!hasFfmpeg) console.error(`record: ffmpeg not found (${ffmpeg}); the clip stays .webm. Install it (brew install ffmpeg, ` +
  'winget install ffmpeg, apt install ffmpeg) or pass --ffmpeg.');

// ---------------------------------------------------------------- record

let browser;
try {
  browser = await launch();
} catch (e) {
  if (e.code !== 'NO_PLAYWRIGHT') die(e.message);
  die(`Playwright is not installed here. Either run through npx (nothing to install):\n` +
    `  npx -y -p playwright@${PLAYWRIGHT_VERSION} node ${process.argv[1]} ${process.argv.slice(2).join(' ')}\n` +
    `or add it to the project: npm i -D playwright@${PLAYWRIGHT_VERSION}`);
}

const tmp = join(out, `.record-${process.pid}`);
let problem = null, marks = null, video = null;
try {
  const page = await newPage(browser, { width, height, dpr: opt.dpr, mobile: false, colorScheme: opt.theme,
    reducedMotion: opt.reducedMotion ? 'reduce' : 'no-preference', recordVideo: { dir: tmp, size: { width, height } } });
  video = page.video();
  const born = Date.now(), now = () => Date.now() - born;   // video time ~ wall time since the page opened
  const need = async (selector, what) => {
    const el = page.locator(selector).first();
    try { await el.waitFor({ state: 'attached', timeout: 5000 }); } catch { throw new Error(`${what} ${selector} not found`); }
    return el;
  };
  const load = async (go) => {
    const response = await go();
    if (response && response.status() >= 400) throw new Error(`HTTP ${response.status()} for ${url}`);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    if (opt.ready) await (await need(opt.ready, '--ready')).waitFor({ state: 'visible', timeout: opt.timeout });
  };
  await load(() => page.goto(url, { waitUntil: 'domcontentloaded', timeout: opt.timeout }));
  // The recorder's first second is soft and off-colour while its encoder settles: act only after it.
  const warm = () => (now() < WARMUP ? page.waitForTimeout(WARMUP - now()) : null);
  const shot = () => page.screenshot({ path: join(out, `${name}.png`), scale: 'device' }); // crisp: --dpr, the clip is CSS px
  let start;
  if (opt.mode === 'enter' && !opt.at) {
    await warm();                         // then load again, cached, so the entrance plays on a settled recorder
    await load(() => page.reload({ waitUntil: 'domcontentloaded', timeout: opt.timeout }));
    start = now();                        // the first styled paint; what played before it was the load
    if (opt.poster === 'start') console.error('record: --poster start in enter mode without --at shows the entrance half-played');
    await page.waitForTimeout(opt.duration + opt.tail);
  } else {
    const at = opt.at && await need(opt.at, '--at');
    const click = opt.mode === 'click' && (opt.click ? await need(opt.click, '--click') : at);
    const to = opt.mode === 'scroll' && opt.to && !/^\d+$/.test(opt.to) && await need(opt.to, '--to');
    if (opt.mode !== 'enter' && at) await at.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await warm();
    await page.waitForTimeout(opt.lead);
    if (opt.poster === 'start') await shot();
    start = now();
    if (opt.mode === 'enter') await at.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    else if (opt.mode === 'click') await click.click({ timeout: 5000 });
    else {
      const end = to ? await to.evaluate((el) => el.getBoundingClientRect().top + scrollY - innerHeight / 2)
        : opt.to ? Number(opt.to) : await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      await page.evaluate(([goal, ms]) => new Promise((done) => {
        const from = scrollY, t0 = performance.now();
        const step = (t) => {
          const k = Math.min((t - t0) / ms, 1);
          scrollTo({ top: from + (goal - from) * k, behavior: 'instant' });
          if (k < 1) requestAnimationFrame(step); else done();
        };
        requestAnimationFrame(step);
      }), [Math.max(0, end), opt.duration]);
    }
    await page.waitForTimeout((opt.mode === 'scroll' ? 0 : opt.duration) + opt.tail);
  }
  marks = { from: Math.max(0, start - (opt.mode === 'enter' && !opt.at ? 0 : opt.lead)), to: now() };
  if (opt.poster === 'end') await shot();
  await page.context().close();                       // finishes the video file
} catch (e) {
  problem = String(e.message || e).split('\n')[0];
}
await browser.close();

const webm = video && await video.path().catch(() => null);
if (problem || !webm || !existsSync(webm)) {
  rmSync(tmp, { recursive: true, force: true });
  console.log(JSON.stringify({ ok: false, url, problem: problem || 'no video was written' }));
  process.exit(1);
}

// ---------------------------------------------------------------- encode

const sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');
const result = { ok: true, url, mode: opt.mode, viewport: opt.viewport, theme: opt.theme, reduced_motion: !!opt.reducedMotion,
  trim_ms: [marks.from, marks.to], poster: join(out, `${name}.png`) };
let code = 0;
if (hasFfmpeg) {
  const mp4 = join(out, `${name}.mp4`);
  const enc = spawnSync(ffmpeg, ['-v', 'error', '-y', '-i', webm, '-ss', (marks.from / 1000).toFixed(3), '-to', (marks.to / 1000).toFixed(3),
    '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-movflags', '+faststart',
    '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', mp4], { encoding: 'utf8' });
  if (enc.status === 0) { result.clip = mp4; result.sha256 = sha(mp4); }
  else { console.error(`record: ffmpeg failed: ${(enc.stderr || '').trim().split('\n').pop()}`); code = 1; }
}
if (!result.clip) {
  const kept = join(out, `${name}.webm`);
  renameSync(webm, kept);
  Object.assign(result, { ok: false, clip: kept, note: 'not trimmed or converted: needs ffmpeg' });
  code = 1;
}
rmSync(tmp, { recursive: true, force: true });
console.log(`${result.clip}\n${result.poster}`);
console.log(JSON.stringify(result));
process.exit(code);
