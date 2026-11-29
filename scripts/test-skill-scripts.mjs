#!/usr/bin/env node
// Regression tests for the design-studio browser scripts (capture.mjs, lint.mjs, record.mjs) on small fixtures
// whose answers are known. Each case names the defect or promise it guards, so a rewrite cannot quietly undo a fix.
//   node scripts/test-skill-scripts.mjs        exit 0 = every case passes (needs Playwright + Chromium; record.mjs
//                                              cases also run without ffmpeg and then check the .webm fallback)
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from '../skills/design-studio/scripts/lib/capture-core.mjs';

const S = join(dirname(fileURLToPath(import.meta.url)), '../skills/design-studio/scripts');
const dir = mkdtempSync(join(tmpdir(), 'skill-scripts-'));
const results = [];
const check = (name, ok, detail = '') => {
  results.push(!!ok);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok || !detail ? '' : `\n     ${String(detail).slice(0, 600)}`}`);
};
const file = (name, text) => { const p = join(dir, name); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, text); return p; };
const node = (script, args, env = {}) => spawnSync(process.execPath, [join(S, script), ...args],
  { encoding: 'utf8', cwd: dir, env: { ...process.env, ...env } });
const lint = (page, ...args) => {
  const r = node('lint.mjs', [page, '--json', ...args]);
  let report = null;
  try { report = JSON.parse(r.stdout); } catch { /* reported below */ }
  return { code: r.status, report, err: r.stderr };
};
const rules = (report, rule) => (report ? report.findings.filter((f) => f.rule === rule) : []);
const page = (body, css = '', lang = 'en') =>
  `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>body{margin:0;font:16px/1.5 system-ui}${css}</style></head><body>${body}</body></html>`;

// Width in CSS px of the run of pure red on the middle row of a PNG (measured in Chrome, no image library).
let browser;
async function redRun(png, row) {
  browser = browser || await launch();
  const p = await browser.newPage();
  const width = await p.evaluate(async ([b64, y]) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, y, img.width, 1).data;
    let n = 0;
    for (let x = 0; x < img.width; x++) if (d[x * 4] > 200 && d[x * 4 + 1] < 60 && d[x * 4 + 2] < 60) n++;
    return n;
  }, [readFileSync(png).toString('base64'), row]);
  await p.close();
  return width;
}

// ---------------------------------------------------------------- lint.mjs

{
  // 0.19.0: near-duplicates are compared within one theme; light and dark values never cluster.
  const css = '.a{background:#eeeeee;padding:8px}.b{background:#ebebeb;padding:8px}';
  const same = lint(file('drift-same.html', page('<div class="a">a</div><div class="b">b</div>', css)), '--viewports', '800x600');
  check('lint token-drift: #eeeeee ~ #ebebeb in one theme is reported',
    rules(same.report, 'token-drift').some((f) => /eeeeee/.test(f.detail) && /ebebeb/.test(f.detail)), same.err || JSON.stringify(same.report?.findings));
  const split = file('drift-themes.html', page('<div class="a">a</div>',
    ':root{color-scheme:light dark}.a{background:#eeeeee;padding:8px}@media (prefers-color-scheme: dark){.a{background:#ebebeb;color:#111}}'));
  const themes = lint(split, '--viewports', '800x600', '--dark');
  check('lint token-drift: the same pair split across light and dark is not reported (0.19.0)',
    themes.report && !rules(themes.report, 'token-drift').some((f) => /eeeeee/.test(f.detail) && /ebebeb/.test(f.detail)),
    themes.err || JSON.stringify(rules(themes.report, 'token-drift')));
}
{
  // 0.19.0: --above-fold accepts the per-viewport form the surface contract uses.
  const tall = file('fold.html', page('<h1>Title</h1><div style="height:700px"></div><a class="cta" href="#">Start</a>'));
  const r = lint(tall, '--viewports', '1280x1000,390x600', '--above-fold', '1280x1000=h1, .cta; 390x600=h1');
  const af = rules(r.report, 'above-fold');
  check('lint above-fold: per-viewport selectors pass where they fit', r.report && af.length === 0, r.err || JSON.stringify(af));
  const r2 = lint(tall, '--viewports', '390x600', '--no-touch', '--above-fold', '390x600=h1, .cta');
  check('lint above-fold: a selector below the fold at its viewport is on the floor',
    r2.code === 1 && rules(r2.report, 'above-fold').some((f) => /cta/.test(f.sel + f.detail)), r2.err || JSON.stringify(r2.report?.findings));
}
{
  // The floor's contrast rule: grey #777 on white is 4.48:1, under 4.5 for 16px text.
  const r = lint(file('contrast.html', page('<p style="color:#777777">grey text on white</p><p style="color:#595959">dark grey</p>')), '--viewports', '800x600');
  const c = rules(r.report, 'contrast');
  check('lint contrast: #777 on #fff fails, #595959 passes', r.code === 1 && c.length === 1 && /777/.test(JSON.stringify(c[0])),
    r.err || JSON.stringify(c));
}

// ---------------------------------------------------------------- capture.mjs

{
  // 0.19.0: a routes.json "base" that is a directory without a trailing slash resolves its routes inside it.
  file('frames/a.html', page('<h1>Frame A</h1>'));
  const routes = file('routes.json', JSON.stringify({ base: 'frames', routes: [{ id: 'a', path: 'a.html' }], viewports: ['800x600'] }));
  const r = node('capture.mjs', [routes, '--out', join(dir, 'shots-dir'), '--dpr', '1', '--no-qa']); // one heading: near blank
  const report = existsSync(join(dir, 'shots-dir/capture-report.json')) && JSON.parse(readFileSync(join(dir, 'shots-dir/capture-report.json'), 'utf8'));
  const cap = report && report.captures && report.captures[0];
  check('capture routes.json: a directory base resolves routes inside it (0.19.0)',
    r.status === 0 && cap && /\/frames\/a\.html$/.test(cap.url) && cap.verdict === 'ok', r.stderr || JSON.stringify(cap));
}
{
  // 0.19.0: --keep-animations shoots a paused animation where it was paused, not fast-forwarded to its end.
  const anim = file('anim.html', page('<div id="bar"></div>',
    '#bar{height:40px;width:800px;background:#ff0000;animation:grow 1s linear both;animation-delay:-.25s;animation-play-state:paused}' +
    '@keyframes grow{from{width:0}to{width:800px}}'));
  const a = node('capture.mjs', [anim, '--out', join(dir, 'shots-anim-keep'), '--viewports', '1000x200', '--dpr', '1', '--keep-animations', '--no-qa']);
  const b = node('capture.mjs', [anim, '--out', join(dir, 'shots-anim-ff'), '--viewports', '1000x200', '--dpr', '1', '--no-qa']);
  const kept = a.status === 0 ? await redRun(join(dir, 'shots-anim-keep/anim-default-1000x200-light.png'), 20) : -1;
  const ff = b.status === 0 ? await redRun(join(dir, 'shots-anim-ff/anim-default-1000x200-light.png'), 20) : -1;
  check('capture --keep-animations: the bar paused at 25% is ~200 px, fast-forwarded it is 800 px (0.19.0)',
    Math.abs(kept - 200) <= 4 && Math.abs(ff - 800) <= 4, `kept ${kept}, default ${ff}; ${a.stderr}${b.stderr}`);
}
{
  // 0.11.0: --freeze marks a set under review; a later run into the same folder is refused with exit 2.
  const target = file('freeze.html', page('<h1>Frozen</h1>'));
  const out = join(dir, 'shots-frozen');
  const first = node('capture.mjs', [target, '--out', out, '--viewports', '800x600', '--dpr', '1', '--freeze', '--no-qa']);
  const second = node('capture.mjs', [target, '--out', out, '--viewports', '800x600', '--dpr', '1', '--no-qa']);
  const report = existsSync(join(out, 'capture-report.json')) && JSON.parse(readFileSync(join(out, 'capture-report.json'), 'utf8'));
  check('capture --freeze: the report is frozen and carries a capture_id; a second run exits 2 (0.11.0)',
    first.status === 0 && second.status === 2 && report && report.frozen === true && !!report.capture_id,
    `first ${first.status}, second ${second.status}; ${second.stderr}`);
}

// ---------------------------------------------------------------- record.mjs

{
  const motion = file('motion.html', page('<section style="height:900px"></section><figure id="fig"><svg width="600" height="200"><path id="p" d="M10 190 C 200 10, 400 10, 590 190" fill="none" stroke="#c2410c" stroke-width="6" stroke-dasharray="900" stroke-dashoffset="900"/></svg><button id="go" onclick="document.body.classList.add(\'on\')">Draw</button></figure>',
    '.on #p{stroke-dashoffset:0}#p{transition:stroke-dashoffset 1s ease}'));
  const ffmpeg = spawnSync(process.env.FFMPEG || 'ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0;
  const out = join(dir, 'clips');
  const r = node('record.mjs', [motion, '--out', out, '--mode', 'click', '--at', '#fig', '--click', '#go', '--duration', '1200',
    '--viewport', '800x600', '--dpr', '2', '--name', 'draw']);
  const summary = (() => { try { return JSON.parse(r.stdout.trim().split('\n').pop()); } catch { return null; } })();
  const poster = join(out, 'draw.png');
  const posterSize = existsSync(poster) ? [readFileSync(poster).readUInt32BE(16), readFileSync(poster).readUInt32BE(20)] : null;
  check('record click: a poster at --dpr 2 (1600 x 1200) beside the clip',
    posterSize && posterSize[0] === 1600 && posterSize[1] === 1200, `${r.stderr} ${JSON.stringify(posterSize)}`);
  if (ffmpeg) {
    const probe = spawnSync(process.env.FFMPEG || 'ffmpeg', ['-hide_banner', '-i', join(out, 'draw.mp4')], { encoding: 'utf8' });
    check('record click: H.264 yuv420p mp4 at the viewport size, exit 0', r.status === 0 && summary?.ok &&
      /Video: h264/.test(probe.stderr) && /yuv420p/.test(probe.stderr) && /800x600/.test(probe.stderr), `${r.status} ${r.stderr}`);
  } else {
    check('record click without ffmpeg: the .webm is kept and the exit code is 1', r.status === 1 && existsSync(join(out, 'draw.webm')),
      `${r.status} ${r.stderr}`);
  }
  const missing = node('record.mjs', [motion, '--out', out, '--mode', 'click', '--at', '#nope']);
  check('record: a missing --at element exits 1 and writes no clip', missing.status === 1 && !existsSync(join(out, 'motion-click.mp4')),
    `${missing.status} ${missing.stderr}`);
  const bad = node('record.mjs', [motion, '--mode', 'spin']);
  check('record: an unknown mode is a usage error (exit 2)', bad.status === 2, bad.stderr);
}

if (browser) await browser.close();
rmSync(dir, { recursive: true, force: true });
const failed = results.filter((ok) => !ok).length;
console.log(failed ? `\n${failed} of ${results.length} failed` : `\nall ${results.length} passed`);
process.exit(failed ? 1 : 0);
