#!/usr/bin/env node
// Screenshots of pages at true viewports, themes and states, with wall / blank / error detection.
// The preferred render tool (shot.sh is the zero-dependency fallback). Needs Playwright + Chrome.
//
//   node capture.mjs <url | file | routes.json> [options]
//
//   --out dir              output folder (default .design/shots)
//   --viewports list       WxH list (default 390x844,768x1024,1280x800,1920x1080); widths under 600
//                          are emulated as a phone (touch, mobile UA)
//   --no-touch             no phone emulation under 600: a narrow desktop frame (drawer, task pane, side panel,
//                          small window) keeps a mouse pointer, hover and the desktop UA
//   --touch                touch at 600 px and wider too (a tablet): coarse pointer, no hover, desktop UA, as lint.mjs
//                          --touch renders it (under 600 it is the phone above)
//   --themes list          light,dark (default light) -> prefers-color-scheme
//   --states list          default and/or query or hash variants, e.g. "default,?state=empty-first,#help"
//                          (a route's own "states" win)
//   --full                 full-page capture at the requested viewport. Touch captures fail if Chrome loses
//                          the coarse pointer or enables hover. Retry those without --full.
//   --dpr n                device scale factor, above 0 (default 2)
//   --reduced-motion       emulate prefers-reduced-motion: reduce
//   --forced-colors        emulate forced-colors: active (Windows high contrast); file names gain "-fc"
//   --keep-animations      shoot animations as the page left them (a motion frame frozen at ?t=<ms>). By default
//                          finite animations are fast-forwarded to their end and infinite ones cancelled, which
//                          is right for settled UI and wrong for a frozen frame; rAF-driven canvases are never paused
//   --ready selector       wait until this element is visible before shooting (a route's own "ready" wins)
//   --locale tag           browser language, e.g. zh-CN (default en-US)
//   --timezone id          IANA time zone, e.g. Asia/Shanghai (default: this machine's)
//   --storage-state file   Playwright storageState JSON (saved login) for every capture
//   --login-script file    module whose default export async (page, {base}) logs in once; its session is reused
//   --build-stamp text     fail any capture whose HTML does not contain this text (proves the build is the new one)
//   --consent auto|dismiss|keep   auto (default): on a public host, click only the buttons of known consent tools, remove
//                          other consent overlays and newsletter prompts (including email signup dialogs), and
//                          keep ordinary dialogs such as age or region selection; dismiss: on any host, also click away or
//                          remove dialogs and promo modals, which can send writes; keep: touch nothing (your own
//                          app on staging or production). Under auto, a run with --storage-state or --login-script
//                          (or the routes file's) is your own app and keeps everything, and so do local hosts: file:,
//                          localhost, *.localhost, *.test, *.local, *.internal and private or CGNAT addresses
//   --no-qa                skip the blank-frame check (walls and error pages are still detected; a local file's
//                          words are not read as one, and an http route's designed error screen takes "expect")
//   --sheet                also write <out>/contact-sheet.png (contact-sheet-1.png, -2.png, ... when one sheet would
//                          be taller than Chrome can paint)
//   --freeze               mark this set as the one under review: later runs refuse to write into <out>
//   --name base            base name for a single url or file (default derived from it)
//   --timeout ms           navigation timeout (default 30000); a capture still running after 10 times this (a page
//                          that keeps its main thread busy) is abandoned as an error
//   --concurrency n        pages in parallel (default 4)
//
// Output: <out>/<name>-<state>-<W>x<H>-<theme>.png (state "default", or the variant slugged) and
// <out>/capture-report.json listing every capture: path, url, http status, verdict, reason, pixel stats, touch
// (true when touch was emulated: a phone, or --touch at 600 and wider), sha256 of the PNG and, for a local file, source_sha256 of that
// file (not of what it links to), and the page's console errors and uncaught errors (console_errors,
// page_errors: failed loads, a missing font file included). The report carries the run's capture_id, so a
// finding can name the set it was seen in, its dpr and full flag, and writes: the requests other than GET, HEAD
// and OPTIONS the pages sent, on leaving included (autosave, beacons). Writes and console errors warn, not fail.
// Exit: 0 every capture ok · 1 some capture is a wall, error page, redirect to login, blank, missing
// its ready element or build stamp, too tall, lost touch emulation or timed out · 2 usage error (an empty list
// or a directory as a target included), Playwright / Chrome not available, or <out> holds a frozen set (or,
// with --freeze, PNGs this run would not write).
//
// routes.json sweeps many routes of one app, or the frames of one mockup, in a single run with a single
// report (paths relative to the file resolve against it; "base" may be a URL or a local file):
//   {"base": "https://staging.example.com", "routes": [{"id": "orders", "path": "/orders", "ready": ".orders-table",
//    "states": ["default", "?filter=none"]}], "viewports": ["390x844", "1280x800"], "themes": ["light", "dark"],
//    "states": ["default"], "storageState": "auth.json", "loginScript": "login.mjs", "buildStamp": "build 4f2c1e",
//    "locale": "zh-CN", "timezone": "Asia/Shanghai"}
// A local directory base needs no trailing slash; routes resolve inside it, a leading "/" included.
//   {"base": "frame.html", "routes": [{"id": "a-desktop", "path": "?frame=desktop", "viewports": ["1280x800"]},
//    {"id": "a-phone", "path": "?frame=phone", "viewports": ["390x844"]}]}
// A route may name its own "viewports" and "themes", and "touch": true or false (as --touch or --no-touch, for
// that route; the file may set it for all); --viewports, --themes, --touch and --no-touch override them. A route's own "states" and
// "ready" win over --states and --ready, which fill in where a route sets none. Other options override the
// file's top-level values. "expect": "error" marks a route whose designed state is an error, not-found or
// no-access screen: its HTTP status (unless a CDN or bot wall sent it) and error words pass, the report
// records them, and challenges, captchas and login redirects still fail. Give such states a route of their own.
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  PLAYWRIGHT_VERSION, QA_BLANK, launchForScreenshots, newPage, gotoReady, cleanScreenshot, detectWall, pixelQA, contactSheet,
} from './lib/capture-core.mjs';

const USAGE = 'usage: node capture.mjs <url|file|routes.json> [--out dir] [--viewports 390x844,1280x800] [--themes light,dark]\n' +
  '       [--touch | --no-touch] [--states "default,?state=empty-first"] [--full] [--dpr 2] [--reduced-motion] [--forced-colors]\n' +
  '       [--keep-animations] [--ready selector] [--locale zh-CN]\n' +
  '       [--timezone Asia/Shanghai] [--storage-state auth.json]\n' +
  '       [--login-script login.mjs] [--build-stamp text] [--consent auto|dismiss|keep] [--no-qa] [--sheet]\n' +
  '       [--freeze] [--name base] [--timeout ms] [--concurrency n]      (--help for details)';
const die = (msg, code = 2) => { console.error(`capture: ${msg}`); process.exit(code); };

// ---------------------------------------------------------------- options

const opt = {};
const argv = process.argv.slice(2);
let target = null;
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  const val = () => { if (argv[i + 1] === undefined || argv[i + 1].startsWith('--')) die(`${a} needs a value\n${USAGE}`); return argv[++i]; };
  const list = () => { const l = val().split(',').map((s) => s.trim()).filter(Boolean); return l.length ? l : die(`${a} needs at least one value`); };
  const num = () => { const v = val(), n = Number(v); return Number.isFinite(n) && n > 0 ? n : die(`${a} takes a number above 0, got "${v}"`); };
  if (a === '--help' || a === '-h') { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\nimport ')[0].replace(/^#!.*\n/, '').replace(/^\/\/ ?/gm, '')); process.exit(0); }
  else if (a === '--out') opt.out = val();
  else if (a === '--viewports') opt.viewports = list();
  else if (a === '--themes') opt.themes = list();
  else if (a === '--touch') opt.touch = true;
  else if (a === '--no-touch') opt.touch = false;
  else if (a === '--states') opt.states = list();
  else if (a === '--full') opt.full = true;
  else if (a === '--dpr') opt.dpr = num();
  else if (a === '--reduced-motion') opt.reducedMotion = true;
  else if (a === '--forced-colors') opt.forcedColors = true;
  else if (a === '--keep-animations') opt.keepAnimations = true;
  else if (a === '--ready') opt.ready = val();
  else if (a === '--locale') opt.locale = val();
  else if (a === '--timezone') opt.timezone = val();
  else if (a === '--storage-state') opt.storageState = resolve(val());
  else if (a === '--login-script') opt.loginScript = resolve(val());
  else if (a === '--build-stamp') opt.buildStamp = val();
  else if (a === '--consent') opt.consent = val();
  else if (a === '--no-qa') opt.qa = false;
  else if (a === '--sheet') opt.sheet = true;
  else if (a === '--freeze') opt.freeze = true;
  else if (a === '--name') opt.name = val();
  else if (a === '--timeout') opt.timeout = num();
  else if (a === '--concurrency') opt.concurrency = Math.ceil(num());
  else if (a.startsWith('--')) die(`unknown option ${a}\n${USAGE}`);
  else if (!target) target = a;
  else die(`unexpected argument ${a}\n${USAGE}`);
}
if (!target) die(USAGE);

// ---------------------------------------------------------------- what to capture

// Letters and digits of any script stay (订单, हिन्दी); a %-escaped path is decoded first. Cut by code point.
const decode = (s) => { try { return decodeURIComponent(s); } catch { return s; } };
const slug = (s) => [...decode(s).replace(/^https?:\/\//, '').replace(/[^\p{L}\p{M}\p{N}._-]+/gu, '-').replace(/^-+|-+$/g, '')]
  .slice(0, 80).join('') || 'page';
const toUrl = (t) => (/^(https?|file):\/\//.test(t) ? t : pathToFileURL(resolve(t.replace(/[?#].*$/, ''))).href + (t.match(/[?#].*$/) || [''])[0]);

// A plan: {routes: [{id, url, ready?, states?}], viewports, themes, states, storageState?, loginScript?, buildStamp?, base?}
function readPlan(t) {
  if (t.endsWith('.json') && existsSync(t)) {
    let file;
    try { file = JSON.parse(readFileSync(t, 'utf8')); } catch (e) { die(`${t} is not valid JSON: ${e.message}`); }
    if (!file.base || !Array.isArray(file.routes) || !file.routes.length) die(`${t}: a routes file needs "base" and a non-empty "routes"`);
    for (const r of [file, ...file.routes]) {
      for (const k of ['viewports', 'themes', 'states']) {
        if (r[k] !== undefined && (!Array.isArray(r[k]) || !r[k].length)) die(`${t}: "${k}"${r === file ? '' : ` of route ${r.id || r.path}`} should be a non-empty list`);
      }
    }
    const here = dirname(resolve(t)), rel = (p) => p && resolve(here, p);
    const local = !/^(https?|file):\/\//.test(file.base);
    if (local && !existsSync(resolve(here, file.base))) die(`${t}: no such file: ${file.base}`);
    // resolve() drops a trailing slash; without it a directory base resolves its routes one folder too high.
    const isDir = local && statSync(resolve(here, file.base)).isDirectory();
    const base = local ? pathToFileURL(resolve(here, file.base)).href + (isDir ? '/' : '') : file.base;
    return {
      base, viewports: file.viewports, themes: file.themes, states: file.states,
      storageState: rel(file.storageState), loginScript: rel(file.loginScript), buildStamp: file.buildStamp,
      locale: file.locale, timezone: file.timezone, touch: file.touch,
      routes: file.routes.map((r, i) => {
        if (r.expect !== undefined && r.expect !== 'error') die(`${t}: "expect" of route ${r.id || r.path} can only be "error"`);
        // Under a local base a leading "/" would be the filesystem root, not the base folder.
        const path = base.startsWith('file:') ? (r.path || '').replace(/^\/+/, '') : r.path || '/';
        return {
          id: slug(r.id || r.path || `route-${i + 1}`), url: new URL(path, base).href,
          ready: r.ready, states: r.states, viewports: r.viewports, themes: r.themes, touch: r.touch, expect: r.expect,
        };
      }),
    };
  }
  if (!/^(https?|file):\/\//.test(t) && !existsSync(t.replace(/[?#].*$/, ''))) die(`no such file or URL: ${t}`);
  const url = toUrl(t), u = new URL(url);
  const id = opt.name || (u.protocol === 'file:' ? basename(u.pathname, extname(u.pathname)) : u.host + u.pathname) + u.search + u.hash;
  return { base: url, routes: [{ id: slug(id), url }] };
}

const plan = readPlan(target);
const viewport = (v) => {
  const m = String(v).match(/^(\d+)x(\d+)$/);
  if (!m) die(`viewport "${v}" should look like 390x844`);
  return { w: Number(m[1]), h: Number(m[2]) };
};
const theme = (t) => (['light', 'dark'].includes(t) ? t : die(`theme "${t}" should be light or dark`));
const cfg = {
  out: resolve(opt.out || '.design/shots'),
  viewports: (opt.viewports || plan.viewports || ['390x844', '768x1024', '1280x800', '1920x1080']).map(viewport),
  themes: (opt.themes || plan.themes || ['light']).map(theme),
  states: opt.states || plan.states || ['default'],
  storageState: opt.storageState || plan.storageState,
  loginScript: opt.loginScript || plan.loginScript,
  buildStamp: opt.buildStamp || plan.buildStamp,
  locale: opt.locale || plan.locale || 'en-US', timezone: opt.timezone || plan.timezone,
  consent: opt.consent || 'auto',
  dpr: opt.dpr || 2, full: Boolean(opt.full), qa: opt.qa !== false, sheet: Boolean(opt.sheet), freeze: Boolean(opt.freeze),
  reducedMotion: opt.reducedMotion ? 'reduce' : 'no-preference',
  forcedColors: opt.forcedColors ? 'active' : 'none', keepAnimations: Boolean(opt.keepAnimations), ready: opt.ready,
  timeout: opt.timeout || 30000, concurrency: opt.concurrency || 4,
};
cfg.deadline = 10 * cfg.timeout;
if (!['auto', 'dismiss', 'keep'].includes(cfg.consent)) die('--consent takes auto, dismiss or keep');
try { Intl.getCanonicalLocales(cfg.locale); } catch { die(`locale "${cfg.locale}" should be a language tag such as zh-CN`); }
// Node also takes an offset such as +08:00; Chrome takes IANA ids only.
try { if (cfg.timezone && !/^[A-Za-z]/.test(cfg.timezone)) throw 0; if (cfg.timezone) new Intl.DateTimeFormat('en', { timeZone: cfg.timezone }); } catch { die(`time zone "${cfg.timezone}" should be an IANA id such as Asia/Shanghai`); }
for (const f of [cfg.storageState, cfg.loginScript]) if (f && !existsSync(f)) die(`no such file: ${f}`);
if (cfg.storageState) {
  let st;
  try { st = JSON.parse(readFileSync(cfg.storageState, 'utf8')); } catch (e) { die(`${cfg.storageState} is not a storage state (JSON): ${e.message}`); }
  if (!st || typeof st !== 'object' || ['cookies', 'origins'].some((k) => st[k] !== undefined && !Array.isArray(st[k]))) {
    die(`${cfg.storageState} is not a Playwright storage state: {"cookies": [...], "origins": [...]}`);
  }
}

// A frozen set is the one a critic is citing: a file replaced under the same name would change the evidence.
const reportPath = join(cfg.out, 'capture-report.json');
if (existsSync(reportPath)) {
  let prev = {};
  try { prev = JSON.parse(readFileSync(reportPath, 'utf8')); } catch { /* an unreadable report is not a frozen one */ }
  if (prev.frozen) die(`${cfg.out} holds a frozen capture set (${prev.capture_id}, ${prev.generated}).\n` +
    'Capture into a new folder with --out; delete this one only when its review is over.');
}
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
// Chrome paints a screenshot into one texture of at most this many device pixels a side. Past it the image
// repeats the top of the page and still looks like a capture (measured on Chrome 153: 9000 px at DPR 2).
const MAX_SIDE = 16384;

// "default" keeps the URL; "?k=v" merges into its query; "#x" replaces its hash.
function stateUrl(url, state) {
  if (state === 'default') return url;
  const u = new URL(url);
  if (state.startsWith('?')) for (const [k, v] of new URLSearchParams(state)) u.searchParams.set(k, v);
  else if (state.startsWith('#')) u.hash = state;
  else die(`state "${state}" should be default, ?query or #hash`);
  return u.href;
}
const stateSlug = (state) => (state === 'default' ? 'default' : slug(state.replace(/^[?#]/, '')));
// Local pages and runs with a login (your own app) keep their overlays (a dialog or a banner may be the state
// under review); public sites lose cookie banners.
const ownApp = Boolean(cfg.storageState || cfg.loginScript);
const isLocal = (url) => {
  const u = new URL(url), h = u.hostname; // lower case already
  return u.protocol === 'file:' || /(^|\.)localhost$|\.(test|local|internal)$|^\[::1\]$|^0\.0\.0\.0$/.test(h)
    || /^(127|10)(\.\d+){3}$|^192\.168(\.\d+){2}$|^172\.(1[6-9]|2\d|3[01])(\.\d+){2}$|^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])(\.\d+){2}$/.test(h);
};

const jobs = [], paths = new Map(); // case- and normalisation-folded path -> job: macOS and Windows fold them
for (const route of plan.routes) {
  // A route's own sizes and themes apply unless the command line named some.
  const sizes = !opt.viewports && route.viewports ? route.viewports.map(viewport) : cfg.viewports;
  const themes = !opt.themes && route.themes ? route.themes.map(theme) : cfg.themes;
  const touch = opt.touch ?? route.touch ?? plan.touch; // false: a narrow frame that is not a phone; true: a tablet too
  for (const state of route.states || cfg.states) {
    for (const { w, h } of sizes) {
      for (const theme of themes) {
        const path = join(cfg.out, `${route.id}-${stateSlug(state)}-${w}x${h}-${theme}${cfg.forcedColors === 'active' ? '-fc' : ''}.png`);
        const key = path.normalize('NFC').toLowerCase(), other = paths.get(key);
        if (other) die(`two captures would both write ${path}: route ${other.route.id} state ${other.state} and route ${route.id} ` +
          `state ${state}; give the routes distinct ids, or the states distinct names`);
        const mobile = w < 600 && touch !== false;
        const job = { route, state, url: stateUrl(route.url, state), w, h, theme, path, mobile, touch: mobile || touch === true };
        paths.set(key, job);
        jobs.push(job);
      }
    }
  }
}

if (!jobs.length) die('nothing to capture');
// A directory opens as Chrome's file listing, which would pass as a capture.
for (const url of new Set(jobs.map((j) => j.url))) {
  if (!url.startsWith('file:')) continue;
  const f = fileURLToPath(url.replace(/[?#].*$/, ''));
  if (existsSync(f) && statSync(f).isDirectory()) die(`${f} is a folder: name a file in it (index.html), or use it as the "base" of a routes file`);
}
try { mkdirSync(cfg.out, { recursive: true }); } catch (e) { die(`cannot use ${cfg.out} as the output folder: ${e.message}`); }
// A frozen set holds exactly the files its report lists.
if (cfg.freeze) {
  const stray = readdirSync(cfg.out).filter((f) => /\.png$/i.test(f) && !paths.has(join(cfg.out, f).normalize('NFC').toLowerCase())
    && !(cfg.sheet && /^contact-sheet(-\d+)?\.png$/i.test(f)));
  if (stray.length) die(`${cfg.out} already holds PNGs this run would not write (${stray.slice(0, 3).join(', ')}${stray.length > 3 ? ', ...' : ''}).\n` +
    'Capture the set under review into a new folder with --out.');
}

// ---------------------------------------------------------------- capture

// POSIX single quotes, only where a shell would split or expand the argument.
const sh = (a) => (/^[\w@%+=:,./-]+$/.test(a) ? a : `'${a.replace(/'/g, `'\\''`)}'`);
// A context the browser refuses (a bad time zone or storage state) is a usage error, not a failed capture.
async function openPage(o, browser = browsers.primary) {
  try { return await newPage(browser, o); } catch (e) {
    await browsers.close();
    die(`cannot open a page: ${String(e.message).split('\n')[0]}`);
  }
}

let browsers;
try {
  browsers = await launchForScreenshots(jobs, { fullPage: cfg.full, login: !!cfg.loginScript });
} catch (e) {
  if (e.code !== 'NO_PLAYWRIGHT') die(e.message);
  die(`Playwright is not installed here. Either run through npx (nothing to install):\n` +
    `  npx -y -p playwright@${PLAYWRIGHT_VERSION} node ${process.argv.slice(1).map(sh).join(' ')}\n` +
    `or add it to the project: npm i -D playwright@${PLAYWRIGHT_VERSION}  (Google Chrome is used when installed;\n` +
    `otherwise also run: npx playwright@${PLAYWRIGHT_VERSION} install chromium)`);
}

let storageState = cfg.storageState;
if (cfg.loginScript) {
  const login = (await import(pathToFileURL(cfg.loginScript).href)).default;
  if (typeof login !== 'function') die(`${cfg.loginScript} must export default async function (page, {base})`);
  const page = await openPage({ storageState, reducedMotion: cfg.reducedMotion, locale: cfg.locale, timezoneId: cfg.timezone });
  try {
    await login(page, { base: plan.base });
    storageState = await page.context().storageState(); // kept in memory only: it holds session cookies
  } catch (e) {
    await browsers.close();
    die(`login script failed: ${e.message.split('\n')[0]}`, 1);
  } finally {
    await page.context().close().catch(() => {});
  }
}

// Loading a page runs its scripts: autosave, "last seen", a progress beacon on pagehide. Record every request
// other than GET, HEAD and OPTIONS the browser sends during the captures. Only a browser-level interception
// sees what a page sends while it unloads; those requests cannot be told apart per capture.
const writes = new Map();
async function recordWrites(browser) {
  const net = await browser.newBrowserCDPSession();
  net.on('Fetch.requestPaused', ({ requestId, request }) => {
    if (!/^(GET|HEAD|OPTIONS)$/.test(request.method)) {
      let k = request.method;
      try { const u = new URL(request.url); k += ` ${u.origin}${u.pathname}`; } catch { /* keep the method */ }
      writes.set(k, (writes.get(k) || 0) + 1);
    }
    net.send('Fetch.continueRequest', { requestId }).catch(() => {});
  });
  await net.send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
}
const recording = (await Promise.allSettled(browsers.all.map(recordWrites))).every((r) => r.status === 'fulfilled');

// The HTML serializer escapes &, < and > in text, and &, " (and in newer Chrome < and >) in attributes.
const stamps = (t) => {
  const amp = t.replace(/&/g, '&amp;').replace(/\u00a0/g, '&nbsp;'), lt = (x) => x.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return [...new Set([t, lt(amp), amp.replace(/"/g, '&quot;'), lt(amp).replace(/"/g, '&quot;')])];
};

async function capture(job) {
  const t0 = Date.now();
  const rec = { path: job.path, url: job.url, route: job.route.id, state: job.state, viewport: `${job.w}x${job.h}`, theme: job.theme, touch: job.touch };
  if (job.route.expect) rec.expect = job.route.expect;
  const page = await openPage({
    width: job.w, height: job.h, dpr: cfg.dpr, mobile: job.mobile, touch: job.touch, colorScheme: job.theme, reducedMotion: cfg.reducedMotion, storageState,
    forcedColors: cfg.forcedColors,
    locale: cfg.locale, timezoneId: cfg.timezone,
  }, browsers.forRun(job));
  // An earlier run's report, or its file under this name, would pass for this run's. Only now: a run that stops
  // before its first page (no browser, a failed login, a refused option) leaves the earlier set whole.
  rmSync(reportPath, { force: true });
  rmSync(job.path, { force: true });
  if (job.url.startsWith('file:')) {
    try { rec.source_sha256 = sha256(readFileSync(fileURLToPath(job.url.replace(/[?#].*$/, '')))); } catch { /* no such file: the capture below reports it */ }
  }
  const pageErrors = [], consoleErrors = [];
  let listening = true; // leaving for about:blank aborts loads, which is no error of the page
  page.on('pageerror', (e) => pageErrors.push(String(e.message).split('\n')[0].slice(0, 160)));
  page.on('console', (m) => {
    if (!listening || m.type() !== 'error') return;
    const at = m.location().url;
    consoleErrors.push(`${m.text().split('\n')[0].slice(0, 160)}${at ? ` (${at.length > 120 ? '...' + at.slice(-117) : at})` : ''}`); // the end names the file
  });
  // A page that keeps its main thread busy never answers; closing its context ends every call still waiting on it.
  let timer;
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`timed out: the capture was still running after ${cfg.deadline / 1000} s (a page that keeps its main thread busy?)`));
      page.context().close().catch(() => {});
    }, cfg.deadline);
  });
  const work = async () => {
    const nav = await gotoReady(page, job.url, { timeout: cfg.timeout });
    Object.assign(rec, { http: nav.status, final_url: nav.finalUrl, title: nav.title });
    // First problem wins: [verdict, reason]. The PNG is written either way, so a failure can be looked at.
    // A designed error state: its status and its error or no-access words are what it should show.
    const wall = await detectWall(page, nav, { expectError: job.route.expect === 'error' });
    let problem = wall.walled ? [wall.kind, wall.reason] : null; // wall | error | login
    if (wall.expected) rec.expected = wall.expected;
    const readySel = job.route.ready || cfg.ready;
    if (!problem && readySel) {
      const seen = await page.locator(readySel).first().waitFor({ state: 'visible', timeout: 10000 }).then(() => true, () => false);
      if (!seen) problem = ['not-ready', `ready element ${readySel} never became visible`];
    }
    if (!problem && cfg.buildStamp) {
      const html = await page.content();
      if (!stamps(cfg.buildStamp).some((t) => html.includes(t))) problem = ['stale-build', `build stamp "${cfg.buildStamp}" is not in the page`];
    }
    const shoot = () => page.screenshot({ path: job.path, fullPage: cfg.full, animations: cfg.keepAnimations ? 'allow' : 'disabled', timeout: 30000 });
    let png;
    if (!problem && (cfg.consent === 'dismiss' || (cfg.consent === 'auto' && !ownApp && !isLocal(job.url)))) {
      ({ png, consent: rec.consent } = await cleanScreenshot(page, shoot, { modals: cfg.consent === 'dismiss' }));
    } else png = await shoot();
    rec.sha256 = sha256(png);
    // A browser that ignores the touch defaults can still produce a plausible mouse layout.
    if (!problem && cfg.full && job.touch && !await page.evaluate(() =>
      navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse) and (hover: none) and (any-pointer: coarse) and (any-hover: none)').matches)) {
      problem = ['error', 'Chrome lost touch emulation during the full-page screenshot. Retry without --full'];
    }
    const side = Math.max(png.readUInt32BE(16), png.readUInt32BE(20)); // PNG IHDR: width, height
    if (!problem && side > MAX_SIDE) {
      problem = ['too-tall', `the image is ${side} device px on its long side, over Chrome's ${MAX_SIDE}: it shows the page only down to ` +
        `${Math.floor(MAX_SIDE / cfg.dpr)} px and then repeats the top. Rerun with a lower --dpr, or capture the lower sections as states`];
    }
    if (!problem && cfg.qa) {
      const qa = await pixelQA(page, png, QA_BLANK);
      rec.qa = { stddev: qa.stddev, edge: qa.edge, dominant: qa.dominant };
      if (qa.verdict !== 'ok') problem = ['blank', `${qa.reason}; if this state is meant to be nearly empty, rerun with --no-qa`];
    }
    [rec.verdict, rec.reason] = problem || ['ok', null];
  };
  try {
    await Promise.race([work(), deadline]);
    return rec;
  } catch (e) {
    if (!rec.sha256) rmSync(job.path, { force: true }); // a screenshot cut short is no image of this capture
    return Object.assign(rec, { verdict: 'error', reason: String(e.message).split('\n')[0].slice(0, 200) });
  } finally {
    clearTimeout(timer);
    // Leave the page while it is still observed: pagehide fires, and what it sends on leaving is recorded too.
    listening = false;
    await page.goto('about:blank', { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(150).catch(() => {});
    if (pageErrors.length) rec.page_errors = pageErrors.slice(0, 5);
    if (consoleErrors.length) rec.console_errors = consoleErrors.slice(0, 10);
    rec.ms = Date.now() - t0;
    await page.context().close().catch(() => {});
  }
}

const results = new Array(jobs.length);
let next = 0, done = 0;
await Promise.all(Array.from({ length: Math.min(cfg.concurrency, jobs.length) }, async () => {
  while (next < jobs.length) {
    const i = next++;
    const r = results[i] = await capture(jobs[i]);
    const shown = r.verdict === 'ok' ? r.path : `${r.verdict.toUpperCase()}: ${r.reason}  (${r.url})`;
    console.log(`[${String(++done).padStart(String(jobs.length).length)}/${jobs.length}] ${r.verdict === 'ok' ? 'ok ' : 'BAD'} ${r.route} ${r.state} ${r.viewport} ${r.theme}  ${shown}`);
  }
}));

// Failed captures keep their PNG (when one was taken) so the problem can be seen, but the run fails.
const generated = new Date().toISOString();
const report = {
  capture_id: `${generated.replace(/[-:]|\.\d+/g, '')}-${randomBytes(2).toString('hex')}`, generated, frozen: cfg.freeze,
  target, dpr: cfg.dpr, full: cfg.full, build_stamp: cfg.buildStamp || null, forced_colors: cfg.forcedColors === 'active', keep_animations: cfg.keepAnimations, locale: cfg.locale, timezone: cfg.timezone || 'machine', playwright: PLAYWRIGHT_VERSION, browser: browsers.primary.version(),
  writes: recording ? [...writes].map(([request, count]) => ({ request, count })) : 'not recorded', captures: results,
};
writeFileSync(reportPath, JSON.stringify(report, null, 1) + '\n');
if (cfg.sheet) {
  const tiles = [...results].sort((a, b) => (a.verdict === 'ok') - (b.verdict === 'ok')).map((r) => ({
    file: r.sha256 && existsSync(r.path) ? r.path : null, bad: r.verdict !== 'ok', title: basename(r.path, '.png'),
    lines: [`${r.verdict}${r.http ? ` · http ${r.http}` : ''}`, ...(r.reason ? [r.reason] : [])],
  }));
  const sheets = await contactSheet(browsers.primary, tiles, join(cfg.out, 'contact-sheet.png'), { cols: 4, tileWidth: 320, heading: `capture ${target}` });
  console.log(`sheet: ${sheets.join(' ')}`);
}
await browsers.close();

const bad = results.filter((r) => r.verdict !== 'ok');
console.log(`\n${results.length - bad.length}/${results.length} ok · set ${report.capture_id}${cfg.freeze ? ' (frozen)' : ''} · report ${reportPath}`);
if (writes.size) {
  console.error('capture: the pages sent requests that may change data (report: writes):');
  for (const [request, count] of [...writes].slice(0, 8)) console.error(`  ${count} x ${request}`);
  console.error('  Diff the data the screens show before and after this run: a change is a bug to report or a side effect to disclose.');
}
const noisy = results.filter((r) => r.console_errors || r.page_errors);
if (noisy.length) {
  console.error(`capture: ${noisy.length} capture(s) logged console or page errors (report: console_errors, page_errors):`);
  for (const r of noisy.slice(0, 8)) {
    console.error(`  ${basename(r.path)}  ${(r.console_errors || []).length} console, ${(r.page_errors || []).length} page: ${[...(r.page_errors || []), ...(r.console_errors || [])][0]}`);
  }
  console.error('  A failed font, stylesheet or script changes what the image shows: check it before judging the file.');
}
if (bad.length) {
  console.error(`capture: ${bad.length} capture(s) failed - do not judge the design from them:`);
  for (const r of bad) console.error(`  ${r.verdict.padEnd(11)} ${basename(r.path)}  ${r.reason}`);
  process.exit(1);
}
