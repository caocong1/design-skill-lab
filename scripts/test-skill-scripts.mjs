#!/usr/bin/env node
// Regression tests for the design-studio browser scripts (capture.mjs, lint.mjs, shot.sh, record.mjs) on small fixtures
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

// ---------------------------------------------------------------- lint.mjs (2026-11-30 audit)

// A phone page: page() has no viewport meta, so a 390 run would lay out at 980.
const phone = (body, css = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;font:16px/1.5 system-ui}${css}</style></head><body>${body}</body></html>`;
// Dark text on a positioned dark layer that is not its ancestor: computed 12.6:1 on white, 1.24:1 on screen.
const HERO = '<div class="layer"></div><section class="hero"><h1>Plan the week</h1><p>Dark copy on a dark layer that sits behind it.</p></section>';
const HERO_CSS = '.layer{position:absolute;left:0;top:0;width:100%;height:420px;background:#10243a}.hero{position:relative;padding:40px 20px;color:#333}';
{
  // A full-page shot drops touch emulation: touch runs of a tall page measured nothing and judged names on the desktop layout.
  const tall = file('touch-tall.html', phone(`${HERO}<button class="hov"></button><div style="height:2400px"></div>`,
    `${HERO_CSS}.hov{display:none;width:44px;height:44px}@media (hover: hover){.hov{display:inline-block}}`));
  const r = lint(tall, '--viewports', '390x844');
  const c = rules(r.report, 'contrast');
  check('lint touch run: a 1.24:1 hero on a tall page fails on pixels at 390',
    r.code === 1 && c.length === 2 && c.every((f) => /^1\.24 /.test(f.detail) && /measured/.test(f.detail)), r.err || JSON.stringify(r.report?.findings));
  check('lint touch run: a control shown only under (hover: hover) is not judged at 390',
    r.report && rules(r.report, 'unnamed-control').length === 0, JSON.stringify(rules(r.report, 'unnamed-control')));
}
{
  // Below the fold the computed white background hides a contrast failure on touch layouts only.
  const t = file('touch-below.html', phone('<div style="height:900px"></div>' +
    '<article><div class="layer"></div><p class="hero">Below the fold</p></article>' +
    '<div style="height:12000px"></div><article><div class="layer"></div><p class="hero">Past the cap</p></article>',
    HERO_CSS + 'article{position:relative}.layer{display:none}@media (pointer:coarse) and (hover:none){.layer{display:block}}'));
  const both = lint(t, '--viewports', '390x600,820x600'), tablet = lint(t, '--touch', '--viewports', '820x600');
  const measured = (r, run) => {
    const c = rules(r.report, 'contrast');
    return r.code === 1 && c.length === 1 && c[0].text === 'Below the fold' && /^1\.24 .*measured/.test(c[0].detail)
      && c[0].runs.join() === run && r.report.runs.every((m) => m.measured === 1);
  };
  check('lint measures below-fold touch contrast on phones and tablets, isolates desktop and stops at 12000 px',
    measured(both, '390 light') && measured(tablet, '820 light'), JSON.stringify([both.report?.findings, tablet.report?.findings]));
}
{
  // Touch at tablet widths gets a coarse pointer: (pointer: coarse) rules apply before the touch floor is judged.
  const tab = file('touch-tablet.html', phone('<p>Toolbar</p><button>Save</button> <button>Share</button>',
    'button{font:inherit;min-height:32px;padding:0 12px}@media (pointer: coarse){button{min-height:44px}}'));
  const r = lint(tab, '--touch', '--viewports', '820x1180');
  check('lint --touch at 820: buttons that grow to 44 px under (pointer: coarse) pass the touch floor',
    r.code === 0 && rules(r.report, 'touch-target').length === 0, r.err || JSON.stringify(r.report?.findings));
}
{
  // A skip link above the page top was sampled from the page's first rows (1.00:1).
  const r = lint(file('skip.html', page('<a class="skip" href="#m">Skip to content</a><main id="m"><p>Body text</p></main>',
    '.skip{position:absolute;left:20px;top:-80px;background:#111;color:#fff;padding:8px}')), '--viewports', '800x600');
  check('lint contrast: a skip link positioned above the page is not measured on the page top',
    r.code === 0 && rules(r.report, 'contrast').length === 0, r.err || JSON.stringify(rules(r.report, 'contrast')));
}
{
  // --above-fold sizes no run uses were dropped silently; a repeated size replaced the earlier list.
  const tall = file('fold-keys.html', phone('<h1>Title</h1><div style="height:1000px"></div><p class="late">Late</p>'));
  const r = lint(tall, '--above-fold', '1280x720=h1, .late; 390x844=h1');
  check('lint above-fold: a size no run uses, while a run has no list, is a usage error',
    r.code === 2 && /1280x720/.test(r.err), `${r.code} ${r.err}`);
  const one = node('lint.mjs', [tall, '--viewports', '390x844', '--above-fold', '1280x720=h1, .late; 390x844=h1']);
  check('lint above-fold: one size at a time with the whole contract string works, and the pass line names the size',
    one.status === 0 && /above the fold \(390x844\)/.test(one.stdout), `${one.status} ${one.stdout.slice(0, 600)}`);
  const r2 = lint(tall, '--viewports', '390x844', '--above-fold', '390x844=.late; 390x844=h1');
  check('lint above-fold: a repeated size adds to its list',
    r2.code === 1 && rules(r2.report, 'above-fold').some((f) => /late/.test(f.sel)), r2.err || JSON.stringify(r2.report?.findings));
}
{
  // Text in a translucent fixed bar was never sampled: #333 on 30% white over black renders 1.49:1.
  const r = lint(file('glass.html', page('<header class="bar"><a href="#">Products</a> <a href="#">Pricing</a></header><section class="hero"></section><div style="height:1200px"></div>',
    '.bar{position:fixed;top:0;left:0;right:0;padding:12px 20px;background:rgba(255,255,255,.3);color:#333}.bar a{color:#333}.hero{height:600px;background:#000}')), '--viewports', '1280x800');
  const c = rules(r.report, 'contrast');
  check('lint contrast: text in a translucent fixed bar over a dark hero fails on pixels',
    r.code === 1 && c.length === 2 && c.every((f) => /^1\.49 /.test(f.detail) && /measured/.test(f.detail)), r.err || JSON.stringify(c));
}
{
  // A full-screen grain layer (pointer-events: none) marked every line in the first viewport as covered.
  const r = lint(file('grain.html', page(`${HERO}<div class="grain"></div>`,
    `${HERO_CSS}.grain{position:fixed;inset:0;opacity:.06;pointer-events:none;background:#808080}`)), '--viewports', '1280x800');
  const c = rules(r.report, 'contrast');
  check('lint contrast: lines under a full-screen grain layer are still measured',
    r.code === 1 && c.length === 2 && c.every((f) => /measured/.test(f.detail)), r.err || JSON.stringify(c));
}
{
  // Group opacity on a card with its own background was applied twice in the measurement (7.33:1 read as 3.43).
  const r = lint(file('opacity.html', page('<div class="card"><p>Faded card body text</p></div>',
    'body{background:#111}.card{opacity:.7;background:#fff;color:#333;padding:24px;margin:40px;width:400px}')), '--viewports', '1280x800');
  check('lint contrast: text in a faded card with its own background is not double-faded',
    r.code === 0 && rules(r.report, 'contrast').length === 0, r.err || JSON.stringify(rules(r.report, 'contrast')));
}
{
  // process.exit right after one large write cut piped JSON at 64 KB.
  const rows = Array.from({ length: 400 }, (_, i) => `<p class="row">Low contrast row number ${i} with some words</p>`).join('');
  const r = node('lint.mjs', [file('big.html', page(rows, '.row{color:#aaa}')), '--json', '--viewports', '800x600']);
  let parsed = null;
  try { parsed = JSON.parse(r.stdout); } catch { /* reported below */ }
  check('lint --json: a report over 64 KB arrives whole through a pipe, exit 1 kept',
    r.status === 1 && r.stdout.length > 65536 && parsed && parsed.floor > 0, `${r.status} ${r.stdout.length} bytes`);
}
{
  // overflow-x: hidden on html and body stops the sideways scroll: overflow-clipped, not the floor.
  const wide = '<div style="width:1500px;height:40px;background:#ddd">wide</div>';
  const clipped = lint(file('ov-clip.html', phone(wide, 'html,body{overflow-x:hidden}')), '--viewports', '1280x800,390x844');
  const pans = lint(file('ov-body.html', phone(wide, 'body{overflow-x:hidden}')), '--viewports', '390x844');
  check('lint overflow: html and body overflow-x hidden is overflow-clipped; body alone still pans at 390 (floor)',
    clipped.code === 0 && rules(clipped.report, 'overflow-clipped').length > 0 && pans.code === 1 && rules(pans.report, 'overflow').length > 0,
    `${clipped.err} ${JSON.stringify(clipped.report?.findings)} ${pans.code}`);
}
{
  // Placeholders of disabled fields were judged; disabled text elsewhere is exempt.
  const r = lint(file('disabled.html', page('<input id="en" placeholder="Enabled"><input id="dis" disabled placeholder="Disabled"><fieldset disabled><input id="fs" placeholder="In fieldset"></fieldset>',
    'input{color:#000;background:#f4f4f4;border:1px solid #999}input::placeholder{color:#bdbdbd}')), '--viewports', '800x600');
  const c = rules(r.report, 'contrast');
  check('lint contrast: placeholders of disabled fields are exempt, an enabled one still fails',
    c.length === 1 && /input#en/.test(c[0].sel), r.err || JSON.stringify(c));
}
{
  // A stretched link (::after inset 0 in a positioned card) has the card as its hit area.
  const r = lint(file('stretched.html', phone('<div class="card"><h3><a href="#o1">Order 1042</a></h3><p>Two items, shipped</p></div>',
    '.card{position:relative;margin:16px;padding:16px;border:1px solid #ccc}h3{margin:0;font-size:14px}a::after{content:"";position:absolute;inset:0}')), '--platform', 'ios');
  check('lint touch-target: a stretched card link is judged by the card it covers',
    r.report && rules(r.report, 'touch-target').length === 0, r.err || JSON.stringify(rules(r.report, 'touch-target')));
}
{
  // A correctly sized action can be completely under an unrelated layer. The check must use
  // normal pointer handling after the contrast pass, and must never activate a control.
  const hit = file('obscured.html', phone(
    '<main><button id="open"><span>Open</span></button><button id="other">Other</button>' +
    '<button id="through">Through</button><button id="part">Part</button></main>' +
    '<div id="cover"></div><div id="decor"></div><div id="badge"></div>' +
    '<script>document.addEventListener("click",()=>document.body.textContent="clicked")</script>',
    'button{display:block;width:120px;height:48px;color:black;background:white;border:0}' +
    '#cover,#decor,#badge{position:fixed;top:48px;left:0;width:120px;height:48px}#decor{top:96px;pointer-events:none}' +
    '#badge{top:160px;height:16px} @media(min-width:700px){#cover{display:none}}'));
  const r = lint(hit, '--viewports', '390x844,820x600', '--scope', 'main', '--strict');
  const blocked = rules(r.report, 'target-obscured');
  check('lint target-obscured: a transparent intercept outside scope, only at phone width, is a warning',
    r.code === 0 && blocked.length === 1 && blocked[0].sel === 'button#other' && blocked[0].detail.includes('div#cover') &&
    blocked[0].level === 'warn' && blocked[0].runs.join() === '390 light' &&
    blocked[0].data?.blocker === 'div#cover' && blocked[0].data.centre.join() === '60,72', r.err + JSON.stringify(blocked));
}
{
  const modal = file('modal.html', phone(
    '<button id="behind">Behind</button><section role="dialog" aria-modal="true" aria-label="Edit">' +
    '<button id="blocked">Blocked</button><button id="disabled" disabled>Disabled</button>' +
    '<button aria-disabled="true">Unavailable</button><div inert><button>Inactive</button></div>' +
    '<button id="nested"><span>Nested</span></button><label><input type="checkbox">Option</label>' +
    '<div id="layer"></div></section><button id="below">Below</button>',
    'button,label{display:block;width:104px;height:48px;background:white;color:black;border:0}' +
    'section{position:absolute;inset:0;background:white}#layer{position:absolute;top:0;left:0;width:104px;height:192px}' +
    '#below{position:absolute;top:930px}span{display:block}'));
  const r = lint(modal, '--viewports', '390x844');
  const blocked = rules(r.report, 'target-obscured');
  check('lint target-obscured: check the active dialog, skip background, disabled and offscreen controls',
    blocked.length === 1 && blocked[0].sel === 'button#blocked', r.err + JSON.stringify(blocked));
}
{
  const host = file('target-root.html', phone(
    '<div id="shadow"></div><div class="card"><a href="#foo">More</a><p>Details</p></div>' +
    '<div class="clip"><button>Outside scrollport</button></div><aside id="blocked-offscreen"><button>Later</button><i></i></aside>' +
    '<script>document.querySelector("#shadow").attachShadow({mode:"open"}).innerHTML=' +
    '\'<button id="save" style="width:90px;height:46px">Save</button><i style="position:absolute;inset:0"></i>\'</script>',
    '#shadow,.card,.clip{position:relative}.card a::after{content:"";position:absolute;inset:0}' +
    '.clip{height:12px;overflow:hidden}.clip button{margin-top:24px}aside{position:absolute;top:1000px}aside i{position:absolute;inset:0}'));
  const r = lint(host, '--viewports', '390x844');
  const blocked = rules(r.report, 'target-obscured');
  check('lint target-obscured: open shadow roots work, stretched links and clipped scroll content are left alone',
    blocked.length === 1 && blocked[0].sel === 'button#save', r.err + JSON.stringify(blocked));
}
{
  const shadow = file('modal-shadow.html', phone(
    '<div role="dialog" aria-modal="true" aria-label="Options"><div id="host"></div>' +
    '<div class="option"><input type="checkbox" id="opt"><label for="opt">Keep</label></div></div>' +
    '<script>document.querySelector("#host").attachShadow({mode:"open"}).innerHTML=' +
    '\'<button id="apply" style="width:90px;height:46px">Apply</button><i style="position:absolute;inset:0"></i>\'</script>',
    '#host,.option{position:relative}.option{width:140px;height:48px}label{position:absolute;inset:0}'));
  const r = lint(shadow, '--viewports', '390x844');
  const blocked = rules(r.report, 'target-obscured');
  check('lint target-obscured: modal descendants in shadow DOM are probed and a linked label still counts as a hit',
    blocked.length === 1 && blocked[0].sel === 'button#apply', r.err + JSON.stringify(blocked));
}
{
  // Images named another way, or hidden from the accessibility tree, were reported as missing alt.
  const px = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
  const r = lint(file('img-names.html', page(`<img id="none" src="${px}" width="20" height="20"><img id="al" aria-label="Logo" src="${px}" width="20" height="20">` +
    `<img id="ti" title="Team" src="${px}" width="20" height="20"><span aria-hidden="true"><img id="hid" src="${px}" width="20" height="20"></span>` +
    '<svg id="st" role="img" width="20" height="20"><title>Sales up</title><rect width="20" height="20"/></svg>')), '--viewports', '800x600');
  const imgs = rules(r.report, 'img-alt');
  check('lint img-alt: only the image with no name at all is reported', imgs.length === 1 && /img#none/.test(imgs[0].sel), r.err || JSON.stringify(imgs));
}
{
  // A <link>ed sheet on file:// threw on cssRules and was skipped; @import-ed rules were never walked.
  file('ext/kf.css', '@keyframes grow{from{height:0}to{height:40px}}.z{animation:grow 1s infinite}');
  file('ext/outer.css', '@import "kf.css";');
  const linked = lint(file('ext/linked.html', page('<div class="z">z</div>').replace('</head>', '<link rel="stylesheet" href="kf.css"></head>')), '--viewports', '800x600');
  const imported = lint(file('ext/imported.html', page('<div class="z">z</div>').replace('</head>', '<link rel="stylesheet" href="outer.css"></head>')), '--viewports', '800x600');
  check('lint layout-animation: keyframes in a linked and in an @import-ed sheet on file:// are read',
    [linked, imported].every((x) => rules(x.report, 'layout-animation').some((f) => /grow animates height/.test(f.detail))),
    `${linked.err} ${JSON.stringify(rules(linked.report, 'layout-animation'))} ${JSON.stringify(rules(imported.report, 'layout-animation'))}`);
}
{
  // env(safe-area-inset-bottom) inside a padding shorthand left the longhands empty in the CSSOM.
  const r = lint(file('safe-short.html', phone('<main style="height:2000px"></main><nav id="bar"><a href="#">Home</a> <a href="#">Me</a></nav>',
    '#bar{position:fixed;left:0;right:0;bottom:0;display:flex;gap:24px;align-items:flex-end;height:48px;padding:0 16px env(safe-area-inset-bottom);background:#fff}#bar a{display:block;min-height:44px;line-height:44px}')),
  '--touch', '--viewports', '390x844');
  check('lint safe-area: a padding shorthand with env(safe-area-inset-bottom) counts', r.report && rules(r.report, 'safe-area').length === 0,
    r.err || JSON.stringify(rules(r.report, 'safe-area')));
}
{
  // A page that reads prefers-reduced-motion once at load was reported as having no handling.
  const r = lint(file('rm-load.html', page('<div id="a">box</div><script>if (matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("rm")</script>',
    '#a{transition:transform .3s}html.rm #a{transition:none}')), '--viewports', '800x600');
  check('lint reduced-motion: a load-time matchMedia check counts as handling', r.report && rules(r.report, 'reduced-motion').length === 0,
    r.err || JSON.stringify(rules(r.report, 'reduced-motion')));
}
{
  // Type steps that change with the viewport were paired across viewports (13 at 390 ~ 14 at 1280).
  const r = lint(file('steps.html', phone('<p class="s">small</p><p>body</p>', '.s{font-size:13px}p{font-size:15px}@media (min-width:768px){.s{font-size:14px}p{font-size:16px}}')));
  check('lint token-drift: font sizes are compared within one viewport', r.report && !rules(r.report, 'token-drift').some((f) => f.sel === 'fontSize'),
    r.err || JSON.stringify(rules(r.report, 'token-drift')));
}
{
  // A continuous colour ramp printed every near pair (thousands) in one finding.
  const cells = Array.from({ length: 120 }, (_, i) => `<i style="background:rgb(${100 + i},${150 + (i >> 1)},${120 + i})"></i>`).join('');
  const r = lint(file('ramp.html', page(`<div class="ramp">${cells}</div>`, '.ramp{display:flex;flex-wrap:wrap}.ramp i{width:8px;height:20px}')), '--viewports', '800x600');
  const d = rules(r.report, 'token-drift').find((f) => f.sel === 'background');
  check('lint token-drift: a colour ramp prints at most 12 pairs, then a count', d && /\+\d+ more$/.test(d.detail) && d.detail.split(', ').length === 12,
    r.err || (d && d.detail.slice(0, 300)));
}
{
  // Large text starts at 14pt bold (18.667px), and the reported size is not rounded across a threshold.
  const r = lint(file('large.html', page('<p id="a">18.66px bold</p><p id="d">23.99px regular</p>',
    'p{color:#888}#a{font-size:18.66px;font-weight:700}#d{font-size:23.99px}')), '--viewports', '800x600');
  const c = rules(r.report, 'contrast');
  check('lint contrast: 18.66px bold is not large text; 23.99px prints as 23.99px',
    c.some((f) => f.sel === 'p#a') && c.some((f) => f.sel === 'p#d' && /23\.99px\/400/.test(f.detail)), r.err || JSON.stringify(c));
}
{
  // Text in a shadow root inherits lang through its host.
  const r = lint(file('shadow-lang.html', page('<x-card></x-card><script>customElements.define("x-card", class extends HTMLElement {' +
    ' constructor() { super(); this.attachShadow({ mode: "open" }).innerHTML = "<p>组件里的中文文字</p>"; } })</script>', '', 'zh-CN')), '--viewports', '800x600');
  check('lint cjk-lang: shadow-root text under <html lang="zh-CN"> has a lang', r.report && rules(r.report, 'cjk-lang').length === 0,
    r.err || JSON.stringify(rules(r.report, 'cjk-lang')));
}
{
  // font-synthesis-weight: none is the prescribed fix for faux bold. Needs a CJK family with no bold face
  // (Hiragino Maru Gothic, macOS): elsewhere the control line is not reported either and there is nothing to compare.
  const r = lint(file('synth.html', page('<p id="on">丸ゴシックの見出し</p><p id="off">丸ゴシックの見出し</p>',
    'p{font-family:"Hiragino Maru Gothic ProN";font-weight:700}#off{font-synthesis-weight:none}', 'ja')), '--viewports', '800x600');
  const c = rules(r.report, 'cjk-synthetic').map((f) => f.sel);
  check('lint cjk-synthetic: font-synthesis-weight: none is not reported as faux bold', r.report && !c.includes('p#off'), r.err || c.join());
}
{
  // sel() scanned every sibling for each text and the spacing check compared all pairs. The grid must still find
  // neighbours whose centre is up to 24 px away, and a small target beside a very large one.
  const r = lint(file('spacing.html', page('<div class="s a"><button id="a1" aria-label="A"></button><button id="a2" aria-label="B"></button></div>' +
    '<div class="s"><button id="far1" aria-label="C"></button><button id="far2" aria-label="D"></button></div>' +
    '<div class="s big"><button id="wide" aria-label="E"></button><button id="near" aria-label="F"></button></div>',
    '.s{position:relative;height:700px}.s button{position:absolute;left:100px;top:40px;width:16px;height:16px;padding:0;border:0}' +
    '.s #a2{left:122px}.s #far2{left:126px}.s #wide{left:0;top:0;width:600px;height:600px}.s #near{left:602px}')), '--viewports', '800x600');
  const t = rules(r.report, 'target-size').map((f) => f.sel.replace(/.*#/, '')).sort().join();
  // Time against itself on one machine, start-up included: the old pass took over 8 times as long for 8 times the elements.
  const took = (n) => {
    const p = file(`many-${n}.html`, page('<i>a</i><button aria-label="x"></button>'.repeat(n), 'button{width:16px;height:16px;padding:0;border:0;margin:20px}'));
    const start = Date.now(), x = node('lint.mjs', [p, '--viewports', '1280x800']);
    return x.status === 0 ? Date.now() - start : NaN;
  };
  const few = took(1500), many = took(12000);
  check('lint: the in-page pass grows with the page, not its square, and spacing still sees 24 px centres and large neighbours',
    t === 'a1,a2,near' && many < few * 4, `${t} ${few} ms -> ${many} ms`);
}
{
  // The second clipped-text pass reported ellipsis labels in an off-canvas drawer.
  const r = lint(file('offcanvas.html', page('<nav class="off"><span>Off canvas menu item label long</span></nav><p>Body</p>',
    '.off{position:absolute;left:-400px;top:0;width:300px}.off span{display:block;width:100px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}')), '--viewports', '1280x800');
  check('lint clipped-text: an ellipsis box wholly off-canvas is not reported', r.report && rules(r.report, 'clipped-text').length === 0,
    r.err || JSON.stringify(rules(r.report, 'clipped-text')));
}
{
  // Inline code over 40 characters was never checked for wrapping.
  const r = lint(file('code-long.html', page('<p class="col">See <code id="long">skills/design-studio/references/process/render-and-look.md</code> first.</p>',
    '.col{width:180px}')), '--viewports', '800x600');
  check('lint label-wrap: long inline code that wraps is reported', r.report && rules(r.report, 'label-wrap').some((f) => /code#long/.test(f.sel)),
    r.err || JSON.stringify(rules(r.report, 'label-wrap')));
}
{
  // What the contrast check skips is said in --help.
  const r = node('lint.mjs', ['--help']);
  check('lint --help: generated content and field values are listed under Not checked',
    r.status === 0 && /::before\/::after/.test(r.stdout) && /field values/.test(r.stdout), r.stdout.slice(-400));
}
{
  // A full-screen click-through container (toast portal) is no backdrop for what it holds: an opaque toast covers the
  // text behind it, whether or not the toast itself takes pointer events. Grain, drawn on the layer or by a
  // full-screen canvas or svg inside it, is backdrop.
  const portal = (name, css) => lint(file(name, page('<main><p>Dark text that runs behind the toast on the page</p></main>' +
    '<div class="portal"><div class="toast">Saved</div></div>', 'body{background:#fff;color:#111}.portal{position:fixed;inset:0;pointer-events:none}' +
    `.toast{position:absolute;left:0;top:0;width:600px;height:80px;color:#fff;background:#111;${css}}`)), '--viewports', '1280x800');
  const a = portal('portal.html', 'pointer-events:auto'), b = portal('portal-inert.html', '');
  const grain = (name, inside) => lint(file(name, page('<div class="layer"></div><section class="hero"><p>Dark copy on a dark layer behind it</p></section>' +
    `<div class="grain">${inside}</div>`, '.layer{position:absolute;left:0;top:0;width:100%;height:420px;background:#10243a}' +
    '.hero{position:relative;padding:40px 20px;color:#333}.grain{position:fixed;inset:0;opacity:.06;pointer-events:none}.grain svg{width:100%;height:100%}')), '--viewports', '1280x800');
  const c = grain('grain-own.html', ''), d = grain('grain-svg.html', '<svg><rect width="100%" height="100%" fill="#808080"/></svg>');
  check('lint contrast: a toast in a click-through portal covers the text behind it; a full-screen grain layer (own paint or svg) does not',
    a.code === 0 && b.code === 0 && rules(c.report, 'contrast').length === 1 && rules(d.report, 'contrast').length === 1,
    [a, b, c, d].map((r) => `${r.code} ${r.err} ${JSON.stringify(rules(r.report, 'contrast'))}`).join('\n'));
}
{
  // Text in a translucent group: the group's background is sampled, so a gradient over its background colour, or a
  // picture placed in it, is what the text is judged on. Over an image behind the group only a solid group can be.
  const group = (name, body, css) => {
    const r = lint(file(name, page(body, `body{background:#fff}.card{position:relative;width:600px;padding:24px;${css}}`)), '--viewports', '1280x800');
    return `${rules(r.report, 'contrast').length}/${rules(r.report, 'contrast-unverified').length}`;
  };
  const card = '<div class="card"><p>Text in the card</p></div>';
  const got = {
    gradient: group('g-grad.html', card, 'opacity:.95;background:#eee linear-gradient(#111,#222);color:#fff'),
    faint: group('g-faint.html', card, 'opacity:.95;background:#111 linear-gradient(#eee,#ddd);color:#fff'),
    half: group('g-half.html', card, 'opacity:.5;background:linear-gradient(#000,#000);color:#fff'),
    inside: group('g-inside.html', '<div class="card"><i></i><p>Text in the card</p></div>',
      'opacity:.95;background:#eee;color:#fff}.card i{position:absolute;inset:0;background:#111}.card p{position:relative'),
    solidOverImage: group('g-hero.html', card, 'opacity:.9;background:#fff;color:#777}body{background-image:linear-gradient(#123,#234)'),
    tintOverImage: group('g-tint.html', card, 'opacity:.9;background:rgba(0,0,0,.2);color:#fff}body{background-image:linear-gradient(#123,#234)'),
  };
  // half: white at 50% over white is #fff on #808080, 3.94:1.
  check('lint contrast: in a translucent group an image or gradient inside it is sampled, one behind it is measured on a solid group or unverified',
    JSON.stringify(got) === JSON.stringify({ gradient: '0/0', faint: '1/0', half: '1/0', inside: '0/0', solidOverImage: '1/0', tintOverImage: '0/1' }),
    JSON.stringify(got));
}
{
  // body's overflow-x reaches the viewport only while html's overflow is visible. With html{overflow-y:scroll} an
  // absolutely positioned box outside body still scrolls the page; in-flow content is clipped by body.
  const wide = (name, css, inFlow) => {
    const r = lint(file(name, page('<p>Text</p><div class="wide"></div>',
      `${css}.wide{height:40px;${inFlow ? 'width:1800px' : 'position:absolute;left:1500px;top:0;width:300px'}}`)), '--viewports', '1280x800');
    return `${r.code}:${rules(r.report, 'overflow').length > 0}:${rules(r.report, 'overflow-clipped').length > 0}`;
  };
  const got = [wide('of-abs.html', 'html{overflow-y:scroll}body{overflow-x:hidden}', false), wide('of-flow.html', 'html{overflow-y:scroll}body{overflow-x:hidden}', true),
    wide('of-body.html', 'body{overflow-x:hidden}', false), wide('of-html.html', 'html{overflow-x:clip}', false)];
  check('lint overflow: the viewport takes html\'s overflow, or body\'s only when html\'s is visible',
    got.join() === '1:true:false,0:false:true,0:false:true,0:false:true', got.join());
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

// ---------------------------------------------------------------- capture.mjs, shot.sh: 2026-11-30 audit

const report = (out) => { try { return JSON.parse(readFileSync(join(out, 'capture-report.json'), 'utf8')); } catch { return null; } };
const core = await import(`file://${join(S, 'lib/capture-core.mjs')}`);
{
  // A CDN's headers ride on every response: a missing page behind Cloudflare or CloudFront is an error, not a wall.
  const kind = async (status, headers) => (await core.detectWall(null, { status, headers })).kind;
  const k = [await kind(404, { 'cf-ray': 'a1' }), await kind(410, { 'x-amz-cf-id': 'b2' }), await kind(403, { 'cf-ray': 'a1' }), await kind(503, { 'cf-ray': 'a1' })];
  check('detectWall: a CDN-fronted 404 or 410 is an error; 403 and 503 there stay walls', k.join() === 'error,error,wall,wall', k.join());
}
{
  // --consent auto must not click or remove an app's own dialog: its Continue sends a write.
  browser = browser || await launch();
  const dlg = file('dialog.html', page('<h1>Orders</h1><dialog id="d"><p>Archive 3 orders?</p><button onclick="document.title=\'archived\';d.close()">Continue</button></dialog><script>d.showModal()</script>'));
  const sweep = async (opts) => {
    const pg = await core.newPage(browser, { width: 800, height: 600 });
    await pg.goto(`file://${dlg}`);
    const { consent } = await core.cleanScreenshot(pg, () => pg.screenshot(), opts);
    const left = await pg.evaluate(() => !!document.querySelector('dialog[open]') && document.title !== 'archived');
    await pg.context().close();
    return { consent, left };
  };
  const kept = await sweep({ modals: false }), swept = await sweep();
  check('consent sweep: {modals:false} leaves a dialog unclicked and in place; the full sweep still clears it',
    kept.left && kept.consent === 'none' && !swept.left, JSON.stringify({ kept, swept }));
  // Consent words also appear in an app's own layers: a dialog stays, a div layer may go, and neither is clicked.
  const auto = async (attrs, text) => {
    const pg = await core.newPage(browser, { width: 800, height: 600 });
    await pg.setContent(page(`<h1>Settings</h1><div id="l" ${attrs} style="position:fixed;left:200px;top:150px;width:400px;height:200px;z-index:30;background:#fff">`
      + `<p>${text}</p><button onclick="document.title='clicked'">同意</button><button onclick="document.title='clicked'">Reject</button></div>`));
    await core.cleanScreenshot(pg, () => pg.screenshot(), { modals: false });
    const r = await pg.evaluate(() => ({ clicked: document.title === 'clicked', left: !!document.getElementById('l') }));
    await pg.context().close();
    return r;
  };
  const own = [await auto('role="dialog" aria-modal="true"', '修改个人信息'), await auto('role="dialog"', 'Record patient consent')];
  const div = await auto('', '修改个人信息'), cookie = await auto('role="dialog"', 'We use cookies to measure traffic');
  check('consent sweep: {modals:false} keeps dialogs about consent or 个人信息, clicks nothing by its words, and removes a cookie dialog',
    own.every((r) => r.left && !r.clicked) && !div.clicked && !cookie.clicked && !cookie.left, JSON.stringify({ own, div, cookie }));
}
{
  // Field captures: the component owns the fixed box; its shadow stylesheet can dwarf the visible banner.
  const pg = await core.newPage(browser);
  await pg.setContent(page('<h1>Store</h1><site-notice></site-notice><region-picker></region-picker>',
    'site-notice,region-picker{position:fixed;inset:0}'));
  await pg.evaluate(() => {
    document.querySelector('site-notice').attachShadow({ mode: 'open' }).innerHTML =
      '<style>' + '/* layout */'.repeat(400) + '</style><section style="position:absolute;bottom:0">Choose optional cookies <button>Reject</button></section>';
    document.querySelector('region-picker').attachShadow({ mode: 'open' }).innerHTML =
      '<style>.cookie-link{color:blue}</style><section role="dialog">Choose your region <button>Continue</button></section>';
    document.addEventListener('click', () => { document.title = 'clicked'; });
  });
  const auto = () => core.dismissConsent(pg, { modals: false });
  const shadow = await auto();
  check('consent auto reads visible shadow copy, ignores stylesheet words and keeps the region picker',
    shadow === 'removed:1' && await pg.locator('site-notice').count() === 0 && await pg.locator('region-picker button').isVisible()
    && await pg.title() !== 'clicked', shadow);
  await pg.setContent(page('<div id="notice">We use optional cookies</div><div id="closed-picker"></div>',
    '#notice{position:fixed;bottom:0;width:100%}#closed-picker{position:fixed;inset:0;z-index:400;pointer-events:none}'));
  const closed = await auto();
  check('consent auto keeps a closed transparent menu wrapper when removing a banner',
    closed === 'removed:1' && await pg.locator('#closed-picker').count() === 1, closed);

  // Two simultaneous store modals: the marketing offer owns an email form, the region selector still owns the background lock.
  await pg.setContent(page('<div role="dialog" aria-modal="true" id="store">Select your store <button>Continue</button></div>' +
    '<div class="backdrop"></div><div role="dialog" aria-modal="true" id="offer"><p>Join our marketing emails</p><button>Sign up</button>' +
    '<form hidden><input type="email"><button>Sign up</button></form></div>',
    'body{overflow:hidden}[role=dialog],.backdrop{position:fixed;inset:0;z-index:20}.backdrop{z-index:10;background:#0008}'));
  await pg.evaluate(() => document.addEventListener('click', () => { document.title = 'clicked'; }));
  const offer = await auto();
  check('consent auto removes an email offer without clicking and preserves the other dialog, its backdrop and scroll lock',
    await pg.locator('#offer').count() === 0 && await pg.locator('#store button').isVisible() && await pg.locator('.backdrop').isVisible()
    && await pg.evaluate(() => getComputedStyle(document.body).overflowY === 'hidden' && document.title !== 'clicked'), offer);
  await pg.setContent(page('<dialog open><h2>Account settings</h2><input type="email"><label><input type="checkbox">Subscribe to marketing emails</label><button>Save</button></dialog>'));
  check('consent auto keeps account settings with an optional mailing list checkbox', await auto() === 'none' && await pg.locator('dialog').isVisible());
  await pg.setContent(page('<dialog open><h2>Create an account</h2><input type="email"><input type="password"><label><input type="checkbox">Marketing emails</label><button>Sign up</button></dialog>'));
  check('consent auto keeps account registration with a marketing opt-in', await auto() === 'none' && await pg.locator('dialog').isVisible());

  await pg.setContent(page('<div id="truste-consent-track"><button id="truste-consent-button">Accept All</button>' +
    '<button id="truste-consent-required">Reject Optional</button></div><button class="uc-deny-button" id="deny">Deny order</button>'));
  const trust = await auto();
  check('consent auto prefers the known optional-cookie reject button over Accept All', trust.startsWith('clicked:Reject Optional'), trust);
  await pg.setContent(page('<button class="uc-deny-button" id="deny">Deny order</button><aside id="usercentrics-cmp-ui"></aside>'));
  await pg.evaluate(() => {
    document.querySelector('aside').attachShadow({ mode: 'open' }).innerHTML =
      '<div role="dialog" id="uc-main-dialog"><button class="uc-deny-button" id="deny">Deny cookies</button><button id="accept">Accept all</button></div>';
  });
  const uc = await auto();
  check('consent auto targets the CMP shadow button even with a matching page button outside it', uc.startsWith('clicked:Deny cookies'), uc);
  await pg.context().close();
}
{
  // An app served under *.localhost is local: --consent auto keeps its dialog and sends no write.
  const { spawn } = await import('node:child_process');
  const srv = file('app-server.mjs', `import http from 'node:http';
let posts = 0;
const html = (t, b) => '<!doctype html><meta charset="utf-8"><title>' + t + '</title><body style="font:16px system-ui;margin:24px">' + b;
http.createServer((req, res) => {
  if (req.method !== 'GET') { posts++; res.writeHead(204); return res.end(); }
  const send = (code, body) => { res.writeHead(code, { 'content-type': 'text/html; charset=utf-8' }); res.end(body); };
  if (req.url === '/posts') return send(200, String(posts));
  if (req.url === '/session') return send(200, html('Session', '<h1>Orders</h1><div style="height:1300px"></div>' +
    '<script>if (document.cookie.includes("signed=in")) navigator.sendBeacon("/seen");</script>'));
  if (req.url === '/archive') return send(200, html('Orders', '<h1>Orders</h1><p>Order 1001 paid</p><p>Order 1002 pending</p><dialog id="d"><p>Archive 3 orders?</p>' +
    '<button onclick="fetch(\\'/api/archive\\',{method:\\'POST\\'}).then(()=>d.close())">Continue</button></dialog><script>d.showModal()</script>'));
  if (req.url === '/banner') return send(200, html('Orders', '<h1>Orders</h1><p>Order 1001 paid</p><div style="position:fixed;left:0;right:0;bottom:0;height:90px;z-index:20;background:#eee">We use cookies to measure traffic. <button>OK</button></div>'));
  if (req.url === '/noaccess') return send(403, html('Payouts', '<h1>Access denied</h1><p>You need the Finance role to open payouts.</p><button>Request access</button>'));
  if (req.url === '/challenge') return send(200, html('Just a moment...', '<h1>Just a moment...</h1><p>Checking your browser.</p>'));
  send(404, html('404', 'no'));
}).listen(0, '::', function () { console.log(this.address().port); });
`);
  const proc = spawn(process.execPath, [srv], { stdio: ['ignore', 'pipe', 'inherit'] });
  const port = await new Promise((ok) => proc.stdout.once('data', (d) => ok(Number(String(d).trim()))));
  const posts = async () => (await (await fetch(`http://127.0.0.1:${port}/posts`)).text()).trim();
  const out = join(dir, 'shots-applocal');
  const r = node('capture.mjs', [`http://app.localhost:${port}/archive`, '--out', out, '--viewports', '800x600', '--dpr', '1', '--no-qa']);
  const cap = report(out)?.captures?.[0];
  const n = await posts();
  check('capture --consent auto: an app on app.localhost keeps its dialog and sends no write',
    r.status === 0 && cap && !cap.consent && n === '0', `${r.status} posts ${n} ${JSON.stringify(cap)} ${r.stderr}`);
  // A run with a login is the user's own app, on a public host too: its banner may be the state under review.
  // [::ffff:127.0.0.1] reaches this server and is not in capture.mjs's list of local hosts.
  const state = file('auth-ok.json', '{"cookies":[],"origins":[]}');
  const banner = (name, ...args) => {
    const o = join(dir, name);
    const b = node('capture.mjs', [`http://[::ffff:127.0.0.1]:${port}/banner`, '--out', o, '--viewports', '800x600', '--dpr', '1', '--no-qa', ...args]);
    return { status: b.status, consent: report(o)?.captures?.[0]?.consent, err: b.stderr };
  };
  const anon = banner('shots-anon'), own = banner('shots-own', '--storage-state', state), dis = banner('shots-own-dismiss', '--storage-state', state, '--consent', 'dismiss');
  check('capture --consent auto: a run with --storage-state keeps its banner on a public host; without a login, or with dismiss, it goes',
    [anon, own, dis].every((x) => x.status === 0) && /removed/.test(anon.consent) && own.consent === undefined && !!dis.consent && dis.consent !== 'none', JSON.stringify({ anon, own, dis }));
  // "expect": "error" accepts a designed no-access route (HTTP 403, "Access denied"), and nothing else.
  const routes = file('routes-expect.json', JSON.stringify({ base: `http://127.0.0.1:${port}`, viewports: ['800x600'], routes: [
    { id: 'noaccess', path: '/noaccess', expect: 'error' }, { id: 'noaccess-plain', path: '/noaccess' },
    { id: 'challenge', path: '/challenge', expect: 'error' }] }));
  const out2 = join(dir, 'shots-expect');
  const e = node('capture.mjs', [routes, '--out', out2, '--dpr', '1', '--no-qa']);
  const v = Object.fromEntries((report(out2)?.captures || []).map((c) => [c.route, c]));
  check('capture "expect": "error": a designed 403 no-access route passes and is recorded; without it, or on a bot check, it fails',
    e.status === 1 && v.noaccess?.verdict === 'ok' && v.noaccess.expect === 'error' && /http 403/.test(v.noaccess.expected)
      && v['noaccess-plain']?.verdict === 'wall' && v.challenge?.verdict === 'wall', `${e.status} ${JSON.stringify(v)} ${e.stderr}`);
  const login = file('login.mjs', `export default async (page, { base }) => {
    if (await page.evaluate(() => matchMedia('(pointer: coarse)').matches)) throw new Error('login should use a mouse');
    await page.context().addCookies([{ url: base, name: 'signed', value: 'in' }]);
  }`);
  const session = join(dir, 'shots-session');
  const mixed = node('capture.mjs', [`http://127.0.0.1:${port}/session`, '--out', session, '--viewports', '390x600,820x600',
    '--full', '--dpr', '1', '--no-qa', '--login-script', login]);
  const writes = report(session)?.writes;
  check('capture --full shares the desktop login and counts writes from both touch and mouse pages',
    mixed.status === 0 && Array.isArray(writes) && writes.some((w) => w.request.endsWith('/seen') && w.count === 2),
    `${mixed.status} ${mixed.stderr} ${JSON.stringify(writes)}`);
  proc.kill();
}
{
  // A tablet: --touch (or "touch": true on a route) gives 600 px and wider a coarse pointer, as lint.mjs --touch does.
  const t = file('tablet.html', page('<h1>Tablet</h1><div class="bar"></div>',
    'body{margin:0}h1{margin:0}.bar{height:500px;width:200px;background:#f00}@media (pointer: coarse) and (hover: none){.bar{width:600px}}'));
  const wide = async (name, target, ...args) => {
    const o = join(dir, name);
    const r = node('capture.mjs', [target, '--out', o, '--dpr', '1', '--no-qa', ...args]);
    const c = report(o)?.captures?.[0];
    return { status: r.status, touch: c?.touch, red: c && existsSync(c.path) ? await redRun(c.path, 300) : null, err: r.stderr };
  };
  const manifest = file('routes-tablet.json', JSON.stringify({ base: 'tablet.html', viewports: ['820x600'], routes: [{ id: 't', path: '', touch: true }] }));
  const plain = await wide('tab-plain', t, '--viewports', '820x600'), touch = await wide('tab-touch', t, '--viewports', '820x600', '--touch');
  const route = await wide('tab-route', manifest), off = await wide('tab-off', manifest, '--no-touch');
  check('capture --touch at 820: coarse pointer, no hover; off by default; a route can set it and --no-touch overrides it',
    plain.red === 200 && plain.touch === false && touch.red === 600 && touch.touch === true && route.red === 600 && off.red === 200, JSON.stringify({ plain, touch, route, off }));
}
{
  // A real overflow: Chrome used to switch to fine/hover during capture, though the report still said touch.
  file('full.html', phone(`<header></header><main></main><footer></footer>
    <script>
      const points = navigator.maxTouchPoints;
      function checkInput() {
        if (points !== navigator.maxTouchPoints) document.body.classList.add('changed');
        requestAnimationFrame(checkInput);
      }
      checkInput();
    </script>`,
    'header,footer{height:50px;background:red;width:10px}main{height:100vh;background:repeating-linear-gradient(#fff 0 20px,#ddd 20px 40px)}' +
    '@media (pointer:coarse) and (hover:none) and (any-pointer:coarse) and (any-hover:none){header,footer{width:300px}}' +
    '@media (pointer:fine) and (hover:hover){header,footer{width:100px}}.changed footer{width:40px}'));
  const routes = file('full.json', JSON.stringify({ base: 'full.html', viewports: ['390x600', '820x600'],
    routes: [{ id: 'touch', touch: true }, { id: 'mouse', touch: false }] }));
  const out = join(dir, 'shots-full');
  const r = node('capture.mjs', [routes, '--out', out, '--full', '--dpr', '2', '--sheet']);
  const rows = [];
  for (const c of report(out)?.captures || []) {
    if (!existsSync(c.path)) continue;
    const png = readFileSync(c.path);
    rows.push([c.touch, png.readUInt32BE(16), png.readUInt32BE(20), await redRun(c.path, 50), await redRun(c.path, 1350)]);
  }
  check('capture --full keeps touch and mouse layouts separate at both ends of a 100vh page, including a narrow pane',
    r.status === 0 && !/loses touch/.test(r.stderr) && existsSync(join(out, 'contact-sheet.png')) &&
    JSON.stringify(rows) === JSON.stringify([[true, 780, 1400, 600, 600], [true, 1640, 1400, 600, 600],
      [false, 780, 1400, 200, 200], [false, 1640, 1400, 200, 200]]), `${r.status} ${JSON.stringify(rows)} ${r.stderr}`);
}
{
  // Simulate a browser reporting no touch support despite a successful PNG write.
  const t = file('lost-touch.html', phone('<main style="height:900px">Orders</main>' +
    '<script>Object.defineProperty(navigator, "maxTouchPoints", {value: 0})</script>'));
  const out = join(dir, 'shots-lost-touch');
  const r = node('capture.mjs', [t, '--out', out, '--full', '--viewports', '390x600', '--no-qa']);
  const c = report(out)?.captures?.[0];
  check('capture --full fails on lost touch emulation, with a viewport retry hint and the PNG for diagnosis',
    r.status === 1 && c?.verdict === 'error' && /without --full/.test(c.reason) && existsSync(c.path), r.stderr);
}
{
  // A local mockup's designed error and no-access states are its design: their words are not a wall.
  const m = file('states.html', page('<main id="m"></main><script>const v = {"no-access": "<h2>访问受限</h2><p>查看付款需要财务角色。</p>",' +
    '"not-found": "<h2>Page not found</h2><p>This payout was deleted.</p>"}; m.innerHTML = v[new URLSearchParams(location.search).get("state")] || "<h1>Payouts</h1>";' +
    'if (location.search.includes("not-found")) document.title = "Page not found";</script>'));
  const out = join(dir, 'shots-states');
  const r = node('capture.mjs', [m, '--out', out, '--viewports', '800x600', '--dpr', '1', '--no-qa', '--states', 'default,?state=no-access,?state=not-found']);
  check('capture: designed no-access and not-found states of a local file pass', r.status === 0 && report(out)?.captures?.every((c) => c.verdict === 'ok'),
    `${r.status} ${r.stderr}`);
}
{
  // A sheet taller than Chrome's 16384 px texture repeated its top; it is now split into pages under the limit.
  browser = browser || await launch();
  const pg = await core.newPage(browser, { width: 320, height: 1000 });
  await pg.setContent('<body style="margin:0;height:1000px;background:linear-gradient(#36c,#c63)">');
  const tile = join(dir, 'tile.png');
  writeFileSync(tile, await pg.screenshot());
  await pg.context().close();
  mkdirSync(join(dir, 'sheet'), { recursive: true });
  const tiles = Array.from({ length: 80 }, (_, i) => ({ file: tile, title: `t${i}`, lines: ['ok'] }));
  const got = await core.contactSheet(browser, tiles, join(dir, 'sheet/contact-sheet.png'), { cols: 4, tileWidth: 320 });
  const heights = Array.isArray(got) ? got.map((f) => readFileSync(f).readUInt32BE(20)) : [readFileSync(join(dir, 'sheet/contact-sheet.png')).readUInt32BE(20)];
  check('contactSheet: 20 rows of 1000 px tiles become pages each under 16384 px', heights.length >= 2 && heights.every((h) => h <= 16384),
    JSON.stringify(heights));
}
{
  // A capture that fails before its screenshot leaves no earlier run's PNG under its name.
  file('stale/a.html', page('<h1>About</h1>'));
  const out = join(dir, 'shots-stale');
  const one = node('capture.mjs', [file('stale1.json', JSON.stringify({ base: 'stale', routes: [{ id: 'about', path: 'a.html' }], viewports: ['800x600'] })),
    '--out', out, '--dpr', '1', '--no-qa']);
  const two = node('capture.mjs', [file('stale2.json', JSON.stringify({ base: 'stale', routes: [{ id: 'about', path: 'gone.html' }], viewports: ['800x600'] })),
    '--out', out, '--dpr', '1', '--no-qa']);
  check('capture: a failed capture leaves no stale PNG of an earlier run', one.status === 0 && two.status === 1 && !existsSync(join(out, 'about-default-800x600-light.png')),
    `${one.status} ${two.status}`);
  // --freeze refuses a folder that holds PNGs its report would not list.
  const fz = join(dir, 'shots-fz'), t = file('fz.html', page('<h1>Frozen</h1>'));
  const a = node('capture.mjs', [t, '--out', fz, '--viewports', '390x844,800x600', '--dpr', '1', '--no-qa']);
  const b = node('capture.mjs', [t, '--out', fz, '--viewports', '800x600', '--dpr', '1', '--no-qa', '--freeze']);
  check('capture --freeze: a folder holding PNGs this run would not write is refused (exit 2)', a.status === 0 && b.status === 2, `${a.status} ${b.status} ${b.stderr}`);
}
{
  // Bad input is a usage error (exit 2, one "capture:" line), never a stack trace with exit 1.
  const t = file('usage.html', page('<h1>Usage</h1>'));
  const cases = [['--dpr', '-1'], ['--dpr', '0'], ['--dpr', 'abc'], ['--timeout', 'abc'], ['--timezone', '+08:00'],
    ['--storage-state', file('auth-empty.json', '')], ['--storage-state', file('auth-bad.json', '{"cookies":"oops"}')], ['--out', t]];
  const bad = cases.map((a) => [a, node('capture.mjs', [t, '--viewports', '800x600', ...a])])
    .concat([[['routes-bad.json'], node('capture.mjs', [file('routes-bad.json', '{"base": "x", "routes": [}')])]])
    .filter(([, r]) => r.status !== 2 || !/^capture: /.test(r.stderr) || /\n\s+at /.test(r.stderr));
  check('capture: bad --dpr, --timeout, --timezone, storage state, --out or routes JSON exit 2 with a message', !bad.length,
    bad.map(([a, r]) => `${a.join(' ')} -> ${r.status} ${r.stderr.split('\n')[0]}`).join('; '));
}
{
  // Empty lists capture nothing: a usage error, not "0/0 ok".
  const t = file('empty.html', page('<h1>Empty</h1>'));
  const runs = [node('capture.mjs', [t, '--viewports', '']), node('capture.mjs', [t, '--states', ',']),
    node('capture.mjs', [file('routes-none.json', JSON.stringify({ base: 'empty.html', routes: [] }))]),
    node('capture.mjs', [file('routes-novp.json', JSON.stringify({ base: 'empty.html', routes: [{ id: 'a' }, { id: 'b', viewports: [] }] }))])];
  check('capture: an empty viewport or state list, routes array or route list exits 2', runs.every((r) => r.status === 2), runs.map((r) => r.status).join());
}
{
  // The help names which keys the command line overrides: a route's own states and ready win.
  const help = node('capture.mjs', ['--help']).stdout;
  check('capture --help: a route\'s own "states" and "ready" win over --states and --ready',
    /A route's own "states" and\s+(\/\/ )?"ready" win over --states and --ready/.test(help), help.slice(-1200));
}
{
  // The report records the run's DPR and full-page flag.
  const out = join(dir, 'shots-dpr');
  node('capture.mjs', [file('dpr.html', page('<h1>DPR</h1>')), '--out', out, '--viewports', '800x600', '--dpr', '1', '--no-qa']);
  const rep = report(out);
  check('capture report: dpr and full are recorded', rep?.dpr === 1 && rep?.full === false, JSON.stringify(rep && { dpr: rep.dpr, full: rep.full }));
}
{
  // Chinese ids and state values keep their characters, so distinct ones never collide.
  file('zh/a.html', page('<h1>首页</h1>'));
  file('zh/b.html', page('<h1>关于</h1>'));
  const out = join(dir, 'shots-zh');
  const r = node('capture.mjs', [file('routes-zh.json', JSON.stringify({ base: 'zh', routes: [{ id: '首页', path: 'a.html' }, { id: '关于', path: 'b.html' }], viewports: ['800x600'] })),
    '--out', out, '--dpr', '1', '--no-qa', '--states', 'default,?tab=全部,?tab=已读']);
  const names = (report(out)?.captures || []).map((c) => c.path.split('/').pop()).sort();
  check('capture: Chinese route ids and state values give distinct, readable names', r.status === 0 && names.length === 6
    && names.includes('首页-tab-全部-800x600-light.png') && names.includes('关于-tab-已读-800x600-light.png'), `${r.status} ${names} ${r.stderr}`);
}
{
  // A page that blocks its main thread after load is abandoned (verdict error) and the report is still written.
  const loop = file('loop.html', page('<h1>Dashboard</h1><script>setTimeout(() => { for (;;) {} }, 300)</script>'));
  const out = join(dir, 'shots-loop');
  const r = spawnSync(process.execPath, [join(S, 'capture.mjs'), loop, '--out', out, '--viewports', '800x600', '--dpr', '1', '--timeout', '1500'],
    { encoding: 'utf8', cwd: dir, timeout: 90000 });
  const cap = report(out)?.captures?.[0];
  check('capture: a busy page times out as an error within 10x --timeout, report written', r.status === 1 && cap?.verdict === 'error' && /timed out/.test(cap.reason),
    `${r.status} ${r.signal} ${JSON.stringify(cap)}`);
}
{
  // Console errors and failed loads (a missing font file) are recorded and printed as a warning.
  const out = join(dir, 'shots-console');
  const r = node('capture.mjs', [file('console.html', page('<link rel="stylesheet" href="missing.css"><h1>Orders</h1><script>console.error("orders failed")</script>',
    '@font-face{font-family:Brand;src:url(missing-brand.woff2)}h1{font-family:Brand}')), '--out', out, '--viewports', '800x600', '--dpr', '1', '--no-qa']);
  const errs = report(out)?.captures?.[0]?.console_errors || [];
  check('capture: console errors and failed loads are in the report and the log, exit 0', r.status === 0 && errs.some((e) => /orders failed/.test(e))
    && errs.some((e) => /missing\.css/.test(e)) && /console/.test(r.stderr), `${r.status} ${JSON.stringify(errs)} ${r.stderr}`);
}
{
  // Ids differing only in case would share one file on macOS and Windows.
  file('case/a.html', page('<h1>a</h1>'));
  const r = node('capture.mjs', [file('routes-case.json', JSON.stringify({ base: 'case', routes: [{ id: 'About', path: 'a.html' }, { id: 'about', path: 'a.html' }] })),
    '--out', join(dir, 'shots-case'), '--viewports', '800x600']);
  check('capture: route ids differing only in case are a collision (exit 2)', r.status === 2, `${r.status} ${r.stderr}`);
}
{
  // Under a directory base, "/x.html" resolves inside it; a route or target that is a folder is a usage error.
  file('site/x.html', page('<h1>X</h1>'));
  const out = join(dir, 'shots-slash');
  const r = node('capture.mjs', [file('routes-slash.json', JSON.stringify({ base: 'site', routes: [{ id: 'x', path: '/x.html' }], viewports: ['800x600'] })),
    '--out', out, '--dpr', '1', '--no-qa']);
  const root = node('capture.mjs', [file('routes-root.json', JSON.stringify({ base: 'site', routes: [{ id: 'root', path: '/' }], viewports: ['800x600'] })), '--out', out]);
  const folder = node('capture.mjs', [join(dir, 'site'), '--out', out, '--viewports', '800x600']);
  check('capture: "/x.html" under a directory base is inside it; a folder as route or target exits 2',
    r.status === 0 && /\/site\/x\.html$/.test(report(out)?.captures?.[0]?.url || '') && root.status === 2 && folder.status === 2,
    `${r.status} ${root.status} ${folder.status} ${r.stderr}`);
}
{
  // A build stamp with &, < or > matches the text the page shows (the serialized HTML escapes them).
  const t = file('stamp.html', page('<footer>build 4f2c1e &amp; R&amp;D · v2.3 &lt;rc&gt;</footer>'));
  const r = node('capture.mjs', [t, '--out', join(dir, 'shots-stamp'), '--viewports', '800x600', '--dpr', '1', '--no-qa', '--build-stamp', 'R&D · v2.3 <rc>']);
  check('capture --build-stamp: a stamp with & and <> matches', r.status === 0, `${r.status} ${r.stderr}`);
}
{
  // The "run through npx" hint survives a path with a space and values with spaces or "?" when pasted into a shell.
  const nopw = join(dir, 'no pw');
  file('no pw/capture.mjs', readFileSync(join(S, 'capture.mjs'), 'utf8'));
  file('no pw/lib/capture-core.mjs', readFileSync(join(S, 'lib/capture-core.mjs'), 'utf8'));
  const path = (process.env.PATH || '').split(':').filter((d) => !d.endsWith('node_modules/.bin')).join(':');
  const args = [join(nopw, 'capture.mjs'), file('hint.html', page('x')), '--build-stamp', 'build 4f2c1e', '--states', 'default,?state=empty first'];
  const r = spawnSync(process.execPath, args, { encoding: 'utf8', cwd: dir, env: { ...process.env, PATH: path } });
  const hint = (r.stderr.split('\n')[1] || '').replace(/^\s*npx -y -p \S+ node /, '');
  const parsed = spawnSync('bash', ['-c', `set -- ${hint}; printf '%s\\n' "$@"`], { encoding: 'utf8' }).stdout.trim().split('\n');
  check('capture: the printed npx command parses back to the same arguments', r.status === 2 && JSON.stringify(parsed) === JSON.stringify(args),
    `${r.status} ${hint}`);
}

{
  // "expect": "error" clears the status and the error words, never what else the page shows: a captcha behind a 403
  // without a vendor header (by its markup or its words), or a sign-in page that answers 401.
  const { spawn } = await import('node:child_process');
  const srv = file('expect-server.mjs', `import http from 'node:http';
const html = (t, b) => '<!doctype html><meta charset="utf-8"><title>' + t + '</title><body style="font:16px system-ui;margin:24px">' + b;
const filler = '<p>Orders, payouts, refunds and reports for the Finance team.</p>'.repeat(6);
http.createServer((req, res) => {
  const send = (code, body, h = {}) => { res.writeHead(code, { 'content-type': 'text/html; charset=utf-8', ...h }); res.end(body); };
  if (req.url === '/captcha') return send(403, html('Verify you are human', '<h1>Access</h1><div id="px-captcha">Hold</div>' + filler));
  if (req.url === '/words') return send(403, html('Payouts', '<h1>Access denied</h1><p>Press & hold to confirm you are human.</p>' + filler));
  if (req.url === '/title') return send(403, html('Verify you are human', '<h1>One step left</h1>' + filler));
  if (req.url === '/app') return send(302, '', { location: '/login' });
  if (req.url === '/login') return send(401, html('Sign in', '<h1>Sign in</h1><label>Email <input></label><button>Continue</button>' + filler));
  send(404, html('Page not found', '<h1>Page not found</h1><p>This payout was deleted.</p><a href="/">Back to payouts</a>' + filler));
}).listen(0, '127.0.0.1', function () { console.log(this.address().port); });
`);
  const proc = spawn(process.execPath, [srv], { stdio: ['ignore', 'pipe', 'inherit'] });
  const port = await new Promise((ok) => proc.stdout.once('data', (d) => ok(Number(String(d).trim()))));
  const routes = file('routes-expect2.json', JSON.stringify({ base: `http://127.0.0.1:${port}`, viewports: ['800x600'],
    routes: ['captcha', 'words', 'title', 'app', 'missing'].map((id) => ({ id, path: `/${id}`, expect: 'error' })) }));
  const out = join(dir, 'shots-expect2');
  const r = node('capture.mjs', [routes, '--out', out, '--dpr', '1', '--no-qa']);
  const got = (report(out)?.captures || []).map((c) => `${c.route} ${c.verdict}${c.expected ? ` (${c.expected})` : ''}`).join(', ');
  check('capture "expect": "error": a captcha behind a plain 403 and a redirect to a 401 sign-in still fail; a designed 404 passes',
    r.status === 1 && got === 'captcha wall, words wall, title wall, app login, missing ok (error: http 404)', `${r.status} ${got} ${r.stderr}`);
  proc.kill();
}
{
  // A run that cannot start (no Playwright, a refused time zone) keeps the earlier run's report and images.
  const t = file('keep.html', page('<h1>Keep</h1>'));
  const out = join(dir, 'shots-keep');
  const first = node('capture.mjs', [t, '--out', out, '--viewports', '800x600', '--dpr', '1', '--no-qa']);
  const before = report(out)?.capture_id;
  const tz = node('capture.mjs', [t, '--out', out, '--viewports', '800x600', '--dpr', '1', '--no-qa', '--timezone', '+08:00']);
  file('keep-nopw/capture.mjs', readFileSync(join(S, 'capture.mjs'), 'utf8'));
  file('keep-nopw/lib/capture-core.mjs', readFileSync(join(S, 'lib/capture-core.mjs'), 'utf8'));
  const path = (process.env.PATH || '').split(':').filter((d) => !d.endsWith('node_modules/.bin')).join(':');
  const none = spawnSync(process.execPath, [join(dir, 'keep-nopw/capture.mjs'), t, '--out', out, '--viewports', '800x600'],
    { encoding: 'utf8', cwd: dir, env: { ...process.env, PATH: path } });
  check('capture: a run that cannot start leaves the earlier report and PNG in place (exit 2)',
    first.status === 0 && tz.status === 2 && none.status === 2 && before && report(out)?.capture_id === before && existsSync(join(out, 'keep-default-800x600-light.png')),
    `${first.status} ${tz.status} ${none.status} ${before} ${report(out)?.capture_id} ${none.stderr}`);
}

// ---------------------------------------------------------------- shot.sh

const shot = (args, env = {}) => spawnSync('bash', [join(S, 'shot.sh'), ...args], { encoding: 'utf8', cwd: dir, env: { ...process.env, ...env } });
{
  // Without npx, --full under 500 px still lays the page out at its own width (inside the sized iframe).
  const t = file('narrow.html', page('<div id="bar"></div>', '#bar{height:40px;background:#0000ff}@media (max-width:400px){#bar{background:#ff0000}}'));
  const noNpx = (process.env.PATH || '').split(':').filter((d) => !existsSync(join(d, 'npx'))).join(':');
  const r = shot([t, join(dir, 'shot-full'), '390x844', '--full', '--dpr', '1'], { PATH: noNpx });
  const png = join(dir, 'shot-full/narrow-390x844.png');
  const red = r.status === 0 && existsSync(png) ? await redRun(png, 20) : -1;
  check('shot.sh --full without npx: a 390 px size is laid out at 390, not 500', red >= 380, `${r.status} red ${red} ${r.stderr}`);
}
{
  // Query values the slug drops (全部, 已读) get a checksum, so the two variants are two files.
  const t = file('tabs.html', page('<h1>Tabs</h1>'));
  const out = join(dir, 'shot-tabs');
  const a = shot([`${t}?tab=全部`, out, '800x600', '--dpr', '1']), b = shot([`${t}?tab=已读`, out, '800x600', '--dpr', '1']);
  check('shot.sh: state variants with Chinese values write two files', a.status === 0 && b.status === 0 && a.stdout.trim() !== b.stdout.trim()
    && existsSync(a.stdout.trim()) && existsSync(b.stdout.trim()), `${a.stdout}${b.stdout}${a.stderr}${b.stderr}`);
}
{
  // CHROME names the browser; a wrong one is a usage error that says so.
  const r = shot([file('chrome.html', page('x')), join(dir, 'shot-chrome'), '800x600'], { CHROME: '/nonexistent/chrome' });
  check('shot.sh: CHROME=<not a browser> exits 2 naming it', r.status === 2 && /CHROME/.test(r.stderr), `${r.status} ${r.stderr}`);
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
