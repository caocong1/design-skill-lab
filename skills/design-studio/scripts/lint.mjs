#!/usr/bin/env node
// Deterministic design lint on a rendered page: the mechanical floor under a critique, never a verdict.
// Needs Playwright + Chrome (or Playwright's Chromium), resolved like capture.mjs (lib/capture-core.mjs).
//
//   node lint.mjs <url-or-file> [--viewports 1280x800,390x844] [--dark] [--json] [--max 8] [--strict]
//                 [--scope css-selector] [--auth storage-state.json] [--above-fold "sel[,sel...]"]
//                 [--platform ios|android|harmonyos|miniprogram] [--touch | --no-touch]
//
//   node lint.mjs .design/screens/home.html                 light at 1280x800 and 390x844 (touch)
//   node lint.mjs "http://localhost:5173/orders?state=empty-first" --dark   adds the same sizes in dark
//   node lint.mjs ios.html --platform ios                     the iOS frame (402x874), 44 px touch floor
//   node lint.mjs "app.html?frame=drawer" --viewports 320x640 --no-touch   a narrow desktop pane, mouse pointer
//   node lint.mjs page.html --json > .design/critique/2026-09-27-home/lint.json
//   node lint.mjs .design/directions/r1/index.html --scope '[data-direction="a"]'   one direction of a board
//   node lint.mjs landing.html --viewports 390x844 --above-fold 'h1, [data-component=PrimaryAction]'
//
// Floor (exit 1)
//   contrast         text under 4.5:1, or 3:1 at >= 24px or >= 18.67px (14pt) bold. Computed from the
//                    element and ancestor colours (group opacity included) and measured on the render: text
//                    made transparent, background pixels under each line sampled, the ratio 90% of them meet.
//                    The measurement wins when the two disagree (images, gradients, overlapping layers).
//                    Lines a fixed or sticky layer paints over at scroll 0 (a bottom tab bar) are not
//                    sampled; text wholly under one keeps the computed ratio. A full-screen layer that
//                    takes no pointer events (grain, tint) counts as backdrop, the toasts and panels in
//                    it do not. Sampling stops at 12000 CSS px on both touch and mouse layouts.
//   overflow         the page scrolls sideways at any viewport; names the element that sticks out.
//   unnamed-control  a button, link, field or other control with an empty name in Chrome's a11y tree.
//   above-fold       with --above-fold: a listed selector matches nothing, is not rendered, or an element
//                    it matches ends below the viewport height at scroll 0 (per viewport).
//   touch-target     with --platform or --touch: interactive targets under the platform minimum, 44 px
//                    for ios, miniprogram and --touch, 48 px for android, 40 px for harmonyos (48 recommended) (numbers owned by
//                    references/fundamentals/layout-and-spacing.md, "Targets and density"). Without
//                    them it is a warning at widths under 600, and absent with --no-touch.
// Warnings
//   contrast-unverified (text over an image that could not be sampled), overflow-clipped (content cut
//   by overflow-x on html/body), target-obscured (a first-viewport control misses all five pointer
//   samples. Gives the centre hit and coordinates in CSS px. No clicks are sent. Verify by hand),
//   clipped-text (text cut by overflow hidden/clip, text-overflow: ellipsis
//   or a line clamp while part of it shows, inside the viewport width), label-wrap (a short label, i.e.
//   button, badge, chip, tab, column header, time stamp, inline code, broken over 2+ lines), straight-quotes
//   ("..." 'x' or a straight apostrophe in headings and prose; code, pre, kbd skipped), safe-area (with
//   --platform/--touch at widths under 1024: a fixed, sticky or screen-anchored absolute bar whose content
//   sits in the bottom 34 px, the home indicator, with no safe-area-inset-bottom rule), target-size
//   (< 24x24 px, WCAG 2.5.8 with its spacing and inline exceptions), img-alt, transition-all,
//   layout-animation (transitions or keyframes on width, top, margin...), reduced-motion (motion
//   identical under prefers-reduced-motion: reduce), cjk-lang (CJK text without a zh/ja/ko lang),
//   cjk-font (Chinese in a Japanese-first stack, or rendered by a Japanese font), cjk-synthetic (italic
//   or faux-bold CJK), input-zoom (fields under 16px at touch sizes: iOS zooms), token-drift
//   (near-duplicate values within one run), vocabulary (more distinct values in one run than a
//   constrained system uses).
// Inventory: colours, font sizes, weights, line heights, families, radii, shadows, spacing, z-index and
//   durations actually used across all runs, with near-duplicate clusters (each run, one size and theme).
// --strict      target-size and img-alt also fail the floor.
// --scope       only elements inside this selector are checked and inventoried (overflow and
//               --above-fold stay page-wide).
// --above-fold  comma-separated selectors whose every rendered match must end inside the first viewport;
//               per viewport as the surface contract writes it: '1280x800=h1, .map; 390x844=h1'. A size
//               that no run uses is a usage error while some run has no list (pass --viewports to match).
// --platform    the frames are native screens: every run is a touch run with that minimum, and without
//               --viewports the platform's default frame is used (portable-mockups.md): ios 402x874,
//               android 412x915, harmonyos 366x809, miniprogram 375x812.
// --touch       a touch-first web target: every run is a touch run at 44 px (pass only touch sizes).
//               Touch runs at 600 px and wider get a coarse pointer and no hover with the desktop UA (a tablet).
// --no-touch    the frames are desktop surfaces at any width (a drawer, task pane, side panel or small
//               window drawn alone): no phone emulation under 600, so the page keeps a mouse pointer,
//               hover and the desktop UA, and touch-target and input-zoom are not reported.
// --auth        a Playwright storage-state file (saved login) for routes behind sign-in.
// Not checked: non-text contrast (borders, icons, focus rings: color_tools.py matrix --from checks the
//   token pairs), contrast of generated content (::before/::after), field values, textarea and select
//   text and input button labels (submit, button, reset), focus visibility, keyboard order,
//   requestAnimationFrame motion, text inside images, iframes. Those stay with the critique and the screenshots.
// Exit: 0 floor passes, 1 floor fails, 2 usage error, Playwright missing, or the page did not load.
import { existsSync, readFileSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launchForScreenshots, newPage, gotoReady, detectWall, PLAYWRIGHT_VERSION } from './lib/capture-core.mjs';

const SELF = fileURLToPath(import.meta.url);
const FLOOR = new Set(['contrast', 'overflow', 'unnamed-control', 'above-fold']);
const RULES = {
  contrast: 'text below 4.5:1 (3:1 at >= 24px or >= 18.67px bold)',
  overflow: 'the page scrolls sideways',
  'unnamed-control': 'controls with no accessible name',
  'above-fold': 'listed elements missing or ending below the first viewport (--above-fold)',
  'contrast-unverified': 'text over an image or gradient that could not be measured: check the render',
  'overflow-clipped': 'content wider than the viewport, cut off by overflow-x on html/body',
  'clipped-text': 'text cut off by overflow hidden/clip, an ellipsis or a line clamp',
  'label-wrap': 'short labels (buttons, badges, tabs, column headers, times, inline code) broken over 2+ lines',
  'straight-quotes': 'straight quotes or apostrophes in headings and prose (use “ ” ‘ ’, or 「」 in Chinese)',
  'target-size': 'targets under 24x24 px (WCAG 2.5.8)',
  'target-obscured': 'first-viewport controls missed by five pointer samples (verify by hand)',
  'touch-target': 'touch targets under the minimum (44 px; 48 px for android, 40 px for harmonyos (48 recommended))',
  'safe-area': 'bottom bar content inside the bottom 34 px (home indicator) without a safe-area inset',
  'img-alt': 'images without alt (decorative images take alt="")',
  'transition-all': 'transition: all (name the properties)',
  'layout-animation': 'animated layout properties (animate transform and opacity)',
  'reduced-motion': 'motion unchanged under prefers-reduced-motion: reduce',
  'cjk-lang': 'CJK text without a matching lang (glyph forms and line breaking follow lang)',
  'cjk-font': 'Chinese text in a Japanese font (glyph forms differ)',
  'cjk-synthetic': 'synthesised italic or bold on CJK text',
  'input-zoom': 'fields under 16px at touch sizes (iOS Safari zooms on focus)',
  'token-drift': 'near-duplicate values: merge them into one token',
  vocabulary: 'more distinct values than a constrained vocabulary uses',
};
// Soft budgets per run (practice, not a standard): above them the scale is probably not a scale.
const BUDGET = { fontSize: 10, fontWeight: 4, family: 3, lineHeight: 6, radius: 6, shadow: 6, duration: 6, zIndex: 10 };
const SHOT_CAP = 12000; // px of page height measured on pixels; text below falls back to computed colours
// Touch minimum per --platform (CSS px = pt / dp / vp). Owned by references/fundamentals/layout-and-spacing.md.
const TOUCH_MIN = { ios: 44, miniprogram: 44, android: 48, harmonyos: 40 };
// Default frame per --platform, from references/fundamentals/portable-mockups.md.
const PLATFORM_VIEWPORT = { ios: '402x874', android: '412x915', harmonyos: '366x809', miniprogram: '375x812' };
const HOME_INDICATOR = 34; // px at the bottom of a phone screen that belong to the system gesture area
const CONTROL_ROLES = new Set(['button', 'link', 'textbox', 'searchbox', 'combobox', 'checkbox', 'radio', 'switch',
  'tab', 'menuitem', 'menuitemcheckbox', 'menuitemradio', 'slider', 'spinbutton', 'listbox', 'treeitem']);

// ------------------------------------------------------------------ arguments

function parseArgs(argv) {
  const o = { viewports: null, dark: false, json: false, max: 8, strict: false, auth: null, scope: null, target: null,
    aboveFold: [], platform: null, touch: false, noTouch: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const value = () => {
      const v = argv[++i];
      if (v === undefined || v.startsWith('--')) usage(`${a} needs a value`);
      return v;
    };
    if (a === '-h' || a === '--help') usage();
    else if (a === '--dark') o.dark = true;
    else if (a === '--json') o.json = true;
    else if (a === '--strict') o.strict = true;
    else if (a === '--touch') o.touch = true;
    else if (a === '--no-touch') o.noTouch = true;
    else if (a === '--platform') o.platform = value().toLowerCase();
    else if (a === '--above-fold') parseAboveFold(o, value());
    else if (a === '--max') o.max = Number(value());
    else if (a === '--auth') o.auth = value();
    else if (a === '--scope') o.scope = value();
    else if (a === '--viewports') o.viewports = value().split(',').map((s) => s.trim()).filter(Boolean);
    else if (a.startsWith('--')) usage(`unknown option ${a}`);
    else if (!o.target) o.target = a;
    else usage(`unexpected argument ${a}`);
  }
  if (!o.target) usage('a URL or file is required');
  if (o.platform && !TOUCH_MIN[o.platform]) usage(`--platform takes ${Object.keys(TOUCH_MIN).join(', ')}`);
  if (o.noTouch && (o.touch || o.platform)) usage('--no-touch (a desktop frame) cannot be combined with --touch or --platform');
  o.viewports = o.viewports || (o.platform ? [PLATFORM_VIEWPORT[o.platform]] : ['1280x800', '390x844']);
  o.touchMin = o.platform ? TOUCH_MIN[o.platform] : o.touch ? 44 : 0; // 0: no touch floor, 44 px warnings under 600
  if (!o.viewports.every((v) => /^\d+x\d+$/.test(v))) usage('--viewports takes WxH,WxH (e.g. 1280x800,390x844)');
  if (o.aboveFoldBy) { // a size no run uses would be skipped silently while a run goes unchecked: say so
    const unused = Object.keys(o.aboveFoldBy).filter((k) => !o.viewports.includes(k));
    const bare = o.viewports.filter((v) => !o.aboveFoldBy[v]);
    if (unused.length && bare.length) usage(`--above-fold names ${unused.join(', ')} but the runs are ${o.viewports.join(', ')}: pass --viewports with the same sizes`);
  }
  if (!Number.isInteger(o.max) || o.max < 1) usage('--max takes a positive integer');
  if (o.auth && !existsSync(o.auth)) usage(`no such storage-state file: ${o.auth}`);
  return o;
}

function usage(error) {
  if (error) {
    process.stderr.write(`lint.mjs: ${error}\nusage: node lint.mjs <url-or-file> [--viewports WxH,...] [--dark] [--json] [--max n] [--strict] [--scope sel] [--auth state.json] [--above-fold sel,...] [--platform ios|android|harmonyos|miniprogram] [--touch | --no-touch]\n`);
    process.exit(2);
  }
  const lines = [];
  for (const line of readFileSync(SELF, 'utf8').split('\n').slice(1)) {
    if (!line.startsWith('//')) break;
    lines.push(line.replace(/^\/\/ ?/, ''));
  }
  process.stdout.write(lines.join('\n') + '\n');
  process.exit(0);
}

// --above-fold takes one selector list for every viewport, or per viewport: '1280x800=h1, .map; 390x844=h1'.
function parseAboveFold(o, text) {
  if (!/^\s*\d+x\d+\s*=/.test(text)) { o.aboveFold = splitSelectors(text); return; }
  o.aboveFoldBy = {};
  for (const part of text.split(';').map((x) => x.trim()).filter(Boolean)) {
    const m = part.match(/^(\d+x\d+)\s*=\s*(.*)$/);
    if (!m) usage(`--above-fold: "${part}" should look like 390x844=h1, .cta`);
    o.aboveFoldBy[m[1]] = [...(o.aboveFoldBy[m[1]] || []), ...splitSelectors(m[2])]; // a repeated size adds to its list
  }
  o.aboveFold = [...new Set(Object.values(o.aboveFoldBy).flat())];
}

// Top-level commas only: 'a, b:is(.x, .y)' is two selectors.
function splitSelectors(text) {
  const out = [];
  let depth = 0, cur = '';
  for (const ch of text) {
    if (ch === ',' && depth === 0) { out.push(cur); cur = ''; continue; }
    if ('(['.includes(ch)) depth++;
    else if (')]'.includes(ch)) depth--;
    cur += ch;
  }
  out.push(cur);
  return out.map((q) => q.trim()).filter(Boolean);
}

function toUrl(target) {
  if (/^(https?|file):\/\//i.test(target)) return target;
  const m = target.match(/^([^?#]*)(.*)$/);
  const path = resolvePath(m[1]);
  if (!existsSync(path)) usage(`no such file: ${m[1]}`);
  return pathToFileURL(path).href + m[2];
}

// ------------------------------------------------------------------ colour maths (Node side)

const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const wcag = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const hex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')
  + (c[3] !== undefined && c[3] < 0.995 ? Math.round(c[3] * 255).toString(16).padStart(2, '0') : '');
function oklab(c) {
  const [r, g, b] = c.slice(0, 3).map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}

// ------------------------------------------------------------------ in-page work (serialised into the page)

// One function so helpers are defined once. Modes: finish, motion, collect, hide, show, selectors, unmark.
function PAGE([mode, opt = {}]) {
  const HAN = /[㐀-䶿一-鿿豈-﫿]/, KANA = /[぀-ヿ]/, HANGUL = /[가-힯ᄀ-ᇿ]/;
  const JP_FONT = /hiragino (kaku|mincho|maru)|hiragino sans(?! gb)|hiraginosans-|yu ?gothic|yu ?mincho|meiryo|ms p?gothic|ms p?mincho|(noto|source han) (sans|serif)( cjk)? jp|biz ud|m plus|kozuka|osaka|sawarabi|zen (kaku|maru|old)|ipaex?(gothic|mincho)/;
  const ZH_FONT = /pingfang|hiragino sans gb|heiti|stheiti|songti|stsong|yahei|jhenghei|simsun|simhei|kaiti|fangsong|(noto|source han) (sans|serif)( cjk)? (sc|tc|hk|cn|tw)|harmonyos sans (sc|tc)|misans|puhuiti|lxgw|wenkai|dengxian|苹方|微软雅黑|黑体|宋体|思源/;
  const LAYOUT = /^(width|height|min-width|min-height|max-width|max-height|top|left|right|bottom|inset.*|margin.*|padding.*|border(-top|-right|-bottom|-left)?-width|font-size|line-height|letter-spacing|flex|flex-basis|gap|row-gap|column-gap|grid-template-(rows|columns))$/;
  const MOVING = /^(all|transform|translate|scale|rotate|offset.*|background-position|perspective)$/;
  const parentOf = (n) => n.parentElement || (n.getRootNode && n.getRootNode().host) || null;
  const inScope = (el) => !opt.scope || !!el.closest(opt.scope);
  const styles = new Map();
  const cs = (el) => { let s = styles.get(el); if (!s) { s = getComputedStyle(el); styles.set(el, s); } return s; };
  const elements = () => {
    const out = [];
    const walk = (root) => { for (const el of root.querySelectorAll('*')) { out.push(el); if (el.shadowRoot) walk(el.shadowRoot); } };
    if (document.body) { out.push(document.body); walk(document.body); }
    return out;
  };
  const nth = new Map(); // element -> [index among same-tag siblings, how many], filled once per parent
  const nthOf = (n) => {
    if (!nth.has(n)) {
      const by = new Map();
      for (const c of n.parentElement.children) (by.get(c.localName) || by.set(c.localName, []).get(c.localName)).push(c);
      for (const same of by.values()) same.forEach((c, i) => nth.set(c, [i + 1, same.length]));
    }
    return nth.get(n);
  };
  const sel = (el) => {
    const parts = [];
    for (let n = el, depth = 0; n && n.nodeType === 1 && depth < 4; n = n.parentElement, depth++) {
      let p = n.localName;
      if (n.id && /^[A-Za-z][\w-]*$/.test(n.id)) { parts.unshift(`${p}#${n.id}`); break; }
      const cls = [...n.classList].filter((c) => /^[A-Za-z_][\w-]*$/.test(c) && c.length < 32).slice(0, 2);
      if (cls.length) p += '.' + cls.join('.');
      if (n.parentElement) {
        const [i, of] = nthOf(n);
        if (of > 1) p += `:nth-of-type(${i})`;
      }
      parts.unshift(p);
      if (p.startsWith('body')) break;
    }
    return parts.join(' > ');
  };
  const snippet = (el) => (el.textContent || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 48);
  const visible = (el, opacity = true) => el.checkVisibility
    ? el.checkVisibility({ opacityProperty: opacity, visibilityProperty: true, contentVisibilityAuto: true })
    : cs(el).display !== 'none' && cs(el).visibility === 'visible';
  const ms = (t) => (t.trim().endsWith('ms') ? parseFloat(t) : parseFloat(t) * 1000) || 0;
  const list = (t) => t.split(',').map((s) => s.trim());

  if (mode === 'finish') {
    let n = 0;
    for (const a of document.getAnimations()) {
      try { if (Number.isFinite(a.effect.getComputedTiming().endTime)) { a.finish(); n++; } } catch { /* infinite or detached */ }
    }
    scrollTo(0, 0);
    return n;
  }

  if (mode === 'hide' || mode === 'show') {
    if (mode === 'hide') {
      const saved = window.__lintSaved = [];
      const props = [['color', 'transparent'], ['-webkit-text-fill-color', 'transparent'], ['text-shadow', 'none'], ['transition', 'none'], ['caret-color', 'transparent']];
      for (const el of elements()) {
        if (!el.style) continue;
        const svgText = el instanceof SVGElement && /^(text|tspan|textPath)$/.test(el.localName);
        const own = svgText ? [...props, ['fill', 'transparent'], ['stroke', 'transparent']] : props;
        saved.push([el, own.map(([p]) => [p, el.style.getPropertyValue(p), el.style.getPropertyPriority(p)])]);
        for (const [p, v] of own) el.style.setProperty(p, v, 'important');
      }
    } else {
      for (const [el, props] of window.__lintSaved || []) for (const [p, v, prio] of props) {
        if (v) el.style.setProperty(p, v, prio); else el.style.removeProperty(p);
      }
      window.__lintSaved = null;
    }
    return true;
  }

  if (mode === 'selectors' || mode === 'unmark') {
    const out = [];
    for (const el of document.querySelectorAll(`[${opt.attr}]`)) {
      if (inScope(el)) out.push({ i: Number(el.getAttribute(opt.attr)), sel: sel(el), text: snippet(el) });
      el.removeAttribute(opt.attr);
    }
    return out;
  }

  // Keyframes: name -> Set of animated properties; plus whether any stylesheet mentions reduced motion.
  const keyframes = new Map();
  let reducedMotionCss = false;
  const walkRules = (rules) => {
    for (const r of rules) {
      if (r instanceof CSSKeyframesRule) {
        const props = keyframes.get(r.name) || new Set();
        for (const k of r.cssRules) for (let i = 0; i < k.style.length; i++) props.add(k.style[i]);
        keyframes.set(r.name, props);
      } else {
        const cond = r.conditionText || (r.media && r.media.mediaText) || '';
        if (/prefers-reduced-motion/.test(cond)) reducedMotionCss = true;
        if (r.cssRules) walkRules(r.cssRules);
        if (r instanceof CSSImportRule) { try { walkRules(r.styleSheet.cssRules); } catch { /* unreadable */ } }
      }
    }
  };
  const sheets = [...document.styleSheets, ...(document.adoptedStyleSheets || [])];
  for (const el of elements()) if (el.shadowRoot) sheets.push(...el.shadowRoot.styleSheets, ...(el.shadowRoot.adoptedStyleSheets || []));
  for (const text of opt.css || []) { // sheets the page may not read (a <link> on file://, cross-origin): text from CDP
    try { const sh = new CSSStyleSheet(); sh.replaceSync(text); sheets.push(sh); } catch { /* unparsable */ }
  }
  for (const sh of sheets) { try { walkRules(sh.cssRules); } catch { /* cross-origin sheet */ } }
  const animProps = (a) => {
    try { return a.effect.getKeyframes().flatMap((k) => Object.keys(k)).filter((p) => !/^(offset|computedOffset|easing|composite)$/.test(p)); } catch { return []; }
  };
  const dash = (p) => p.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());

  if (mode === 'motion') {
    const sig = [];
    for (const el of elements().filter(inScope)) {
      const s = cs(el);
      if (s.animationName !== 'none') {
        const names = list(s.animationName), durs = list(s.animationDuration).map(ms);
        names.forEach((name, i) => {
          const d = durs[i % durs.length], props = keyframes.get(name);
          if (d > 0 && (!props || [...props].some((p) => MOVING.test(p) || LAYOUT.test(p)))) sig.push(`animation ${name} ${d}ms on ${sel(el)}`);
        });
      }
      const props = list(s.transitionProperty), durs = list(s.transitionDuration).map(ms);
      props.forEach((p, i) => {
        const d = durs[i % durs.length];
        if (d > 0 && (MOVING.test(p) || LAYOUT.test(p))) sig.push(`transition ${p} ${d}ms on ${sel(el)}`);
      });
    }
    for (const a of document.getAnimations()) {
      if (a.animationName || a.transitionProperty || a.playState !== 'running') continue; // CSS ones are counted above
      const props = animProps(a).map(dash);
      if (props.some((p) => MOVING.test(p) || LAYOUT.test(p))) sig.push(`script animation (${props.join(', ')}) on ${a.effect.target ? sel(a.effect.target) : 'unknown'}`);
    }
    return { sig: [...new Set(sig)], css: reducedMotionCss };
  }

  // ---------------------------------------------------------------- collect
  const canvasEl = document.createElement('canvas'); canvasEl.width = canvasEl.height = 1;
  const g = canvasEl.getContext('2d', { willReadFrequently: true });
  const parsed = new Map();
  const rgba = (text) => {
    if (!text) return [0, 0, 0, 0];
    let v = parsed.get(text);
    if (v) return v;
    const m = text.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
    if (m) v = [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4]];
    else if (text === 'none' || text === 'transparent' || text.startsWith('url(') || text.startsWith('context-')) v = [0, 0, 0, 0];
    else { // oklch(), color(), lab()...: let the canvas convert (clipped to sRGB, as displayed)
      g.clearRect(0, 0, 1, 1); g.fillStyle = 'rgba(0,0,0,0)'; g.fillStyle = text; g.fillRect(0, 0, 1, 1);
      const d = g.getImageData(0, 0, 1, 1).data; v = [d[0], d[1], d[2], d[3] / 255];
    }
    parsed.set(text, v);
    return v;
  };
  const key = (c) => `${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${Math.round(c[3] * 100) / 100}`;
  const over = (t, b) => {
    const a = t[3] + b[3] * (1 - t[3]);
    return a <= 0 ? [0, 0, 0, 0] : [0, 1, 2].map((i) => (t[i] * t[3] + b[i] * b[3] * (1 - t[3])) / a).concat(a);
  };
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;width:0;height:0;background-color:Canvas';
  document.documentElement.appendChild(probe);
  const canvasBg = rgba(getComputedStyle(probe).backgroundColor);
  probe.remove();
  const layers = new Map();
  const layer = (el) => {
    let L = layers.get(el);
    if (!L) {
      const s = cs(el), op = parseFloat(s.opacity);
      L = { bg: rgba(s.backgroundColor), op: Number.isNaN(op) ? 1 : op, img: s.backgroundImage !== 'none' || /^(img|video|canvas|picture)$/.test(el.localName),
        fixed: s.position === 'fixed', clips: s.overflowX !== 'visible' || s.overflowY !== 'visible' };
      layers.set(el, L);
    }
    return L;
  };
  // The colour on screen of `top` drawn inside el (or of el's background when top is null).
  const screen = (el, top) => {
    let c = top, image = false, behind = false, fixed = false, glass = false, opaque = false; // behind: an image outside el
    for (let n = el; n; n = parentOf(n)) {
      const L = layer(n);
      if (!opaque && L.img) { image = true; behind = behind || n !== el; }
      c = c ? over(c, L.bg) : L.bg;
      if (L.op < 1) c = [c[0], c[1], c[2], c[3] * L.op];
      opaque = c[3] >= 0.999;
      if (L.fixed) { fixed = true; if (!opaque) glass = true; }
    }
    return { c: over(c, canvasBg), image, behind, fixed, glass };
  };
  const clipRect = (el, r) => { // intersect with the element and every clipping ancestor; null when < 2px is left
    let [x1, y1, x2, y2] = [r.left, r.top, r.right, r.bottom];
    for (let n = el; n && n !== document.documentElement && n !== document.body; n = parentOf(n)) {
      const s = cs(n);
      if (/rect\(0px,? 0px,? 0px,? 0px\)/.test(s.clip) || /inset\((50|100)%\)/.test(s.clipPath)) return null;
      if (!layer(n).clips) continue;
      const b = n.getBoundingClientRect();
      x1 = Math.max(x1, b.left); y1 = Math.max(y1, b.top); x2 = Math.min(x2, b.right); y2 = Math.min(y2, b.bottom);
      if (x2 - x1 < 2 || y2 - y1 < 2) return null;
    }
    return [x1 + scrollX, y1 + scrollY, x2 - x1, y2 - y1];
  };

  scrollTo(0, 0);
  if (opt.scope && !document.querySelector(opt.scope)) return { error: `no element matches --scope ${opt.scope}` };
  // Above the fold: every rendered match of each listed selector ends inside the first viewport.
  const aboveFold = [];
  for (const q of opt.aboveFold || []) {
    let found;
    try { found = [...document.querySelectorAll(q)]; } catch { return { error: `--above-fold: invalid selector ${q}` }; }
    const shown = found.filter((el) => { const r = el.getBoundingClientRect(); return visible(el) && (r.width > 0 || r.height > 0); });
    if (!found.length) aboveFold.push({ sel: q, why: 'matches nothing' });
    else if (!shown.length) aboveFold.push({ sel: sel(found[0]), why: `${q}: not rendered at ${innerWidth}x${innerHeight}`, text: snippet(found[0]) });
    for (const el of shown) {
      const bottom = el.getBoundingClientRect().bottom + scrollY;
      if (bottom > innerHeight + 0.5) aboveFold.push({ sel: sel(el), why: `ends at ${Math.round(bottom)}px, below the fold at ${innerWidth}x${innerHeight}`, text: snippet(el) });
    }
  }
  const documentElements = elements(), all = documentElements.filter(inScope);
  const inv = { color: {}, background: {}, border: {}, fontSize: {}, fontWeight: {}, lineHeight: {}, family: {}, radius: {}, shadow: {}, spacing: {}, zIndex: {}, duration: {} };
  const count = (bucket, k) => { if (k !== null && k !== undefined && k !== '') bucket[k] = (bucket[k] || 0) + 1; };
  const out = { url: location.href, lang: document.documentElement.lang || '', texts: [], targets: [], touch: [], images: [], transitionAll: [], layoutAnim: [], inputs: [], cjk: [], marks: 0,
    aboveFold, clipped: [], wraps: [], quotes: [], safeArea: [], obscured: [] };

  // Text: every element with a direct, non-blank text node.
  const byParent = new Map();
  const collectText = (root) => {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let t = tw.nextNode(); t; t = tw.nextNode()) {
      if (!t.data.trim()) continue;
      const p = t.parentElement;
      if (!p || /^(script|style|noscript|template|title|option|optgroup)$/.test(p.localName) || !inScope(p)) continue;
      (byParent.get(p) || byParent.set(p, []).get(p)).push(t);
    }
  };
  if (document.body) collectText(document.body);
  for (const el of all) if (el.shadowRoot) collectText(el.shadowRoot);
  const range = document.createRange();
  let id = 0;
  // Fixed and sticky layers sit over the first viewport of the full-page screenshot the contrast is measured
  // on: a line they paint over at scroll 0 (a tab bar over a list) is not sampled. Hit testing skips
  // pointer-events: none, so every element takes hits while the text is collected.
  // A full-screen layer that takes no pointer events (grain, tint, vignette) is backdrop, and so is full-screen
  // paint inside it (a canvas, an svg): its paint is in the sampled pixels. Anything else in it (a toast, a panel)
  // still covers text. Read pointer-events before hitAll overrides it.
  const overlays = documentElements.filter((el) => /^(fixed|sticky)$/.test(cs(el).position) && visible(el)).map((el) => [el, el.getBoundingClientRect()]);
  const decor = new Set(overlays.flatMap(([o]) => [o, ...o.querySelectorAll('*')]).filter((el) => {
    if (cs(el).pointerEvents !== 'none') return false;
    const b = el.getBoundingClientRect();
    return b.width >= innerWidth * 0.9 && b.height >= innerHeight * 0.9;
  }));
  const hitAll = document.createElement('style');
  hitAll.textContent = '*, *::before, *::after { pointer-events: auto !important; }';
  (document.head || document.documentElement).appendChild(hitAll);
  const covered = (el, r) => overlays.some(([o, b]) => {
    if (o.contains(el)) return false;
    const x1 = Math.max(r.left, b.left), y1 = Math.max(r.top, b.top), x2 = Math.min(r.right, b.right), y2 = Math.min(r.bottom, b.bottom);
    if (x2 - x1 < 1 || y2 - y1 < 1) return false;
    const hit = document.elementsFromPoint((x1 + x2) / 2, (y1 + y2) / 2).find((h) => !decor.has(h));
    return !!hit && o.contains(hit);
  });
  const addText = (el, fgText, extra = {}) => {
    const s = cs(el), size = parseFloat(s.fontSize), weight = parseInt(s.fontWeight, 10) || 400;
    const fg = rgba(fgText);
    let alpha = fg[3], inner = alpha, base = null, group = false; // base: the innermost element that paints behind the text
    for (let n = el; n; n = parentOf(n)) {
      const L = layer(n);
      if (!base && (L.bg[3] > 0 || L.img)) { base = n; inner = alpha; }
      if (L.op < 1) { alpha *= L.op; group = group || !!base; }
    }
    const gradient = fg[3] === 0 && /text/.test(s.webkitBackgroundClip || s.backgroundClip || '');
    if (!gradient && alpha < 0.05) return null;
    const T = screen(el, fg), B = screen(el, null);
    // Inside a translucent group with its own background the sampled pixel is already faded. Where the colours
    // behind the group are known, the text is its colour faded with the group (ink), at the alpha it has inside
    // it, over the pixel: the group's own background may be anything, images included. Over an image behind the
    // group, text on a solid background adds T - B to the pixel; on any other background it cannot be measured.
    const faded = group ? screen(base, [fg[0], fg[1], fg[2], 1]) : null;
    const solid = group && layer(base).bg[3] >= 0.999 && !layer(base).img;
    const ink = faded && !faded.behind ? [...faded.c.slice(0, 3), inner] : null;
    const delta = faded && faded.behind && solid ? [0, 1, 2].map((i) => T.c[i] - B.c[i]) : null;
    const t = { id: id++, sel: sel(el), text: extra.text, size, weight, large: size >= 24 || (size * 3 >= 56 && weight >= 700), // 14pt
      fg: [fg[0], fg[1], fg[2], alpha], ink, delta, txt: T.c, bg: B.c, image: B.image, fixed: B.fixed, glass: B.glass, rects: extra.rects || [],
      under: !!extra.under, placeholder: !!extra.placeholder, unverified: gradient ? 'gradient text (background-clip: text)'
        : faded && !ink && !delta ? 'text in a translucent group over an image' : null };
    out.texts.push(t);
    return t;
  };
  for (const [el, nodes] of byParent) {
    if (!visible(el) || el.closest(':disabled, [aria-disabled="true"], [inert]')) continue;
    // A scaled-down miniature (thumbnail strip, preview card) repeats a full-size original: skip it.
    if (el.offsetWidth > 4 && el.getBoundingClientRect().width / el.offsetWidth < 0.6) continue;
    const text = nodes.map((n) => n.data).join(' ').replace(/\s+/g, ' ').trim();
    const rects = [];
    let under = false;
    for (const n of nodes) {
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) {
        if (rects.length >= 8 || r.width < 1 || r.height < 1 || r.right + scrollX <= 0) continue;
        const c = clipRect(el, r);
        if (c && covered(el, r)) under = true;
        else if (c) rects.push(c);
      }
    }
    if (!rects.length && !under) continue;
    const s = cs(el);
    const t = addText(el, el instanceof SVGElement ? s.fill : s.webkitTextFillColor || s.color, { text: text.slice(0, 48), rects, under });
    if (!t) continue;
    count(inv.color, key(rgba(el instanceof SVGElement ? s.fill : s.color)));
    count(inv.fontSize, t.size);
    count(inv.fontWeight, t.weight);
    count(inv.lineHeight, s.lineHeight === 'normal' ? 'normal' : Math.round(parseFloat(s.lineHeight) / t.size * 100) / 100);
    count(inv.family, (s.fontFamily.split(',')[0] || '').trim().replace(/^["']|["']$/g, ''));
    if (HAN.test(text) || KANA.test(text) || HANGUL.test(text)) {
      let langEl = el; // the nearest lang, crossing shadow hosts (closest() stops at the shadow root)
      while (langEl && !langEl.hasAttribute('lang')) langEl = parentOf(langEl);
      const lang = (langEl ? langEl.getAttribute('lang') : '').toLowerCase();
      const script = /^(zh|ja|ko)/.test(lang) ? lang.slice(0, 2) : KANA.test(text) ? 'ja' : HANGUL.test(text) ? 'ko' : 'zh';
      const fams = s.fontFamily.toLowerCase().split(',').map((f) => f.trim().replace(/^["']|["']$/g, ''));
      const jp = fams.findIndex((f) => JP_FONT.test(f)), zh = fams.findIndex((f) => ZH_FONT.test(f));
      const entry = { id: t.id, sel: t.sel, text: t.text, lang, script, weight: t.weight,
        jpFirst: script === 'zh' && jp >= 0 && (zh < 0 || jp < zh) ? fams[jp] : null,
        italic: s.fontStyle !== 'normal' && s.fontSynthesisStyle !== 'none', synthBold: s.fontSynthesisWeight !== 'none' };
      if (opt.markCjk && out.marks < 30) { el.setAttribute('data-lint-cjk', String(out.cjk.length)); out.marks++; entry.marked = true; }
      out.cjk.push(entry);
    }
  }
  hitAll.remove();
  // Clipped text: the text's own line boxes run past an overflow hidden/clip ancestor that shows part of it
  // (an ellipsis or a line clamp included). Text hidden completely (carousels, sr-only) is not a finding.
  const vwText = document.documentElement.clientWidth;
  const lineRects = (nodes) => {
    const rs = [];
    for (const n of nodes) { range.selectNodeContents(n); for (const r of range.getClientRects()) if (r.width >= 1 && r.height >= 1 && rs.length < 64) rs.push(r); }
    return rs;
  };
  for (const [el, nodes] of byParent) {
    if (!visible(el) || el.closest('[aria-hidden="true"]')) continue;
    if (el.offsetWidth > 4 && el.getBoundingClientRect().width / el.offsetWidth < 0.6) continue;
    const rs = lineRects(nodes);
    if (!rs.length) continue;
    const tolY = Math.max(2, parseFloat(cs(el).fontSize) * 0.3); // line boxes are taller than line-height: 1
    for (let n = el; n && n !== document.body && n !== document.documentElement; n = parentOf(n)) {
      if (n.nodeType !== 1) continue;
      const s = cs(n), cx = /hidden|clip/.test(s.overflowX), cy = /hidden|clip/.test(s.overflowY);
      if (!cx && !cy) continue;
      if (n.clientWidth < 4 || n.clientHeight < 4) break; // visually hidden
      const b = n.getBoundingClientRect();
      const x1 = b.left + n.clientLeft, y1 = b.top + n.clientTop, x2 = x1 + n.clientWidth, y2 = y1 + n.clientHeight;
      if (x2 <= 0 || x1 >= vwText) break; // off-canvas
      const shows = rs.some((r) => r.right > x1 + 1 && r.left < x2 - 1 && r.bottom > y1 + 1 && r.top < y2 - 1);
      if (!shows) break;
      const cutX = cx && rs.some((r) => r.left < x1 - 2 || r.right > x2 + 2);
      const cutY = cy && rs.some((r) => r.top < y1 - tolY || r.bottom > y2 + tolY);
      if (cutX || cutY) {
        const how = cutX && s.textOverflow === 'ellipsis' ? 'ellipsis' : cutY && s.webkitLineClamp && s.webkitLineClamp !== 'none' ? 'line clamp'
          : `overflow: ${cutX ? s.overflowX : s.overflowY}`;
        out.clipped.push({ sel: sel(el), why: `${cutX ? 'width' : 'height'} cut by ${how}${n === el ? '' : ` on ${sel(n)}`}`,
          text: nodes.map((t) => t.data).join(' ').replace(/\s+/g, ' ').trim().slice(0, 48) });
        break;
      }
    }
  }
  // An ellipsis box whose content is wider than it is truncated even when the line rects come back
  // clipped to the box (seen in fixed-width table cells): compare scrollWidth with clientWidth.
  const clippedSel = new Set(out.clipped.map((c) => c.sel));
  for (const [el] of byParent) {
    if (el.closest('[aria-hidden="true"]')) continue;
    for (let n = el; n && n !== document.body; n = parentOf(n)) {
      if (n.nodeType !== 1) continue;
      const s = cs(n);
      if (s.textOverflow !== 'ellipsis' || !/hidden|clip/.test(s.overflowX)) continue;
      const b = n.getBoundingClientRect();
      if (b.right <= 0 || b.left >= vwText) break; // off-canvas, as in the first pass
      if (n.scrollWidth > n.clientWidth + 1 && n.clientWidth >= 4 && visible(n) && !clippedSel.has(sel(el))) {
        clippedSel.add(sel(el));
        out.clipped.push({ sel: sel(el), why: `width cut by ellipsis${n === el ? '' : ` on ${sel(n)}`} (needs ${n.scrollWidth}px, has ${n.clientWidth}px)`,
          text: (n.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 48) });
      }
      break;
    }
  }
  // Straight quotes and apostrophes in headings and prose (code-like elements skipped).
  const PROSE = 'h1, h2, h3, h4, h5, h6, p, li, blockquote, figcaption, dt, dd, caption, [role="heading"]';
  const quoted = new Set();
  for (const [el, nodes] of byParent) {
    const prose = el.closest(PROSE);
    if (!prose || quoted.has(prose) || el.closest('code, pre, kbd, samp, var, tt, [contenteditable=""], [contenteditable="true"]') || !visible(el)) continue;
    for (const n of nodes) {
      const t = n.data.replace(/\s+/g, ' ');
      const m = t.match(/(?<!\d)"/) ? ['straight double quote', t.search(/(?<!\d)"/)]
        : /(^|[\s(\[{—–-])'\S[^']*'(?=$|[\s.,;:!?)\]}—–-])/.test(t) ? ['straight single quotes', t.search(/(^|[\s(\[{—–-])'\S/)]
          : /\p{L}'\p{L}/u.test(t) ? ['straight apostrophe', t.search(/\p{L}'\p{L}/u)] : null;
      if (!m) continue;
      quoted.add(prose);
      out.quotes.push({ sel: sel(el), why: m[0], text: t.slice(Math.max(0, m[1] - 20), m[1] + 28).trim() });
      break;
    }
  }

  // Placeholders count as text (WCAG 1.4.3).
  for (const el of all) {
    if (!/^(input|textarea)$/.test(el.localName) || !el.placeholder || el.value || !visible(el) || el.closest(':disabled, [aria-disabled="true"], [inert]')) continue;
    const r = el.getBoundingClientRect();
    addText(el, getComputedStyle(el, '::placeholder').color, { text: `placeholder "${el.placeholder.slice(0, 40)}"`, placeholder: true,
      rects: [[r.left + scrollX, r.top + scrollY, r.width, r.height]] });
  }

  // Inventory, motion and layout checks over every visible element.
  for (const el of all) {
    if (!visible(el)) continue;
    const s = cs(el), L = layer(el);
    const box = L.bg[3] > 0;
    if (box) count(inv.background, key(L.bg));
    let bordered = false;
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
      if (parseFloat(s[`border${side}Width`]) > 0 && s[`border${side}Style`] !== 'none') {
        const c = rgba(s[`border${side}Color`]);
        if (c[3] > 0) { count(inv.border, key(c)); bordered = true; }
      }
    }
    if (s.boxShadow !== 'none') count(inv.shadow, s.boxShadow);
    if (box || bordered || s.boxShadow !== 'none' || /^(img|video|canvas)$/.test(el.localName)) {
      for (const corner of ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft']) {
        const v = s[`border${corner}Radius`];
        if (v && v !== '0px') count(inv.radius, v.split(' ')[0]);
      }
    }
    for (const p of ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'rowGap', 'columnGap']) {
      const v = parseFloat(s[p]);
      if (v > 0) count(inv.spacing, Math.round(v * 2) / 2);
    }
    if (s.position !== 'static' && s.zIndex !== 'auto') count(inv.zIndex, parseInt(s.zIndex, 10));
    const tProps = list(s.transitionProperty), tDurs = list(s.transitionDuration).map(ms);
    tProps.forEach((p, i) => {
      const d = tDurs[i % tDurs.length];
      if (d <= 0) return;
      count(inv.duration, d);
      if (p === 'all') out.transitionAll.push({ sel: sel(el), d });
      else if (LAYOUT.test(p)) out.layoutAnim.push({ sel: sel(el), what: `transition ${p} ${d}ms` });
    });
    if (s.animationName !== 'none') {
      const aDurs = list(s.animationDuration).map(ms);
      list(s.animationName).forEach((name, i) => {
        const d = aDurs[i % aDurs.length];
        if (d <= 0) return;
        count(inv.duration, d);
        const bad = [...(keyframes.get(name) || [])].filter((p) => LAYOUT.test(p));
        if (bad.length) out.layoutAnim.push({ sel: sel(el), what: `@keyframes ${name} animates ${bad.join(', ')}` });
      });
    }
    // Images and form fields.
    // An image named another way (aria-label, aria-labelledby, title, an SVG <title>) or hidden from the a11y tree passes.
    const named = () => (el.getAttribute('aria-label') || '').trim() || el.getAttribute('aria-labelledby') || (el.getAttribute('title') || '').trim()
      || el.closest('[aria-hidden="true"], [inert]');
    if (el.localName === 'img' && !el.hasAttribute('alt') && !named() && !/^(presentation|none)$/.test(el.getAttribute('role') || '')) {
      const src = el.currentSrc || el.src || '';
      out.images.push({ sel: sel(el), src: src.startsWith('data:') ? 'data: URL' : src.split(/[?#]/)[0].split('/').pop().slice(0, 40) });
    }
    if (el.getAttribute('role') === 'img' && !named() && ![...el.children].some((c) => c.localName === 'title' && c.textContent.trim())) {
      out.images.push({ sel: sel(el), src: 'role="img" without a name' });
    }
    if (el.localName === 'input' && el.type === 'image' && !el.alt && !named()) out.images.push({ sel: sel(el), src: 'input type=image' });
    if (opt.touch && (el.localName === 'textarea' || el.localName === 'select' ||
      (el.localName === 'input' && !/^(checkbox|radio|range|color|file|submit|button|image|reset|hidden)$/.test(el.type)))) {
      const size = parseFloat(s.fontSize);
      if (size < 16) out.inputs.push({ sel: sel(el), size });
    }
  }
  for (const a of document.getAnimations()) {
    if (a.animationName || a.transitionProperty) continue;
    const bad = animProps(a).map(dash).filter((p) => LAYOUT.test(p));
    if (bad.length) out.layoutAnim.push({ sel: a.effect && a.effect.target ? sel(a.effect.target) : 'script', what: `script animation of ${bad.join(', ')}` });
  }

  // Targets (WCAG 2.5.8: 24x24 px, with the inline and spacing exceptions).
  const CONTROL = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="link"], [role="checkbox"], [role="radio"], [role="switch"], [role="tab"], [role="menuitem"], [role="option"]';
  const TARGET = CONTROL + ', [tabindex]:not([tabindex="-1"])';
  const targets = [];
  // A ::before/::after overlay with px insets extends the target's hit area (layout-and-spacing: "extend the hit
  // area with padding or an overlay"), measured in its containing block: the target when positioned, else the
  // nearest positioned or transformed ancestor (a stretched card link), else the viewport.
  const hitArea = (el, r) => {
    const positioned = cs(el).position !== 'static';
    if (positioned && cs(el).display === 'inline') return r;
    let cb = positioned ? el : null;
    for (let n = parentOf(el); !cb && n && n !== document.documentElement; n = parentOf(n)) {
      const s = cs(n);
      if (s.position !== 'static' || s.transform !== 'none' || s.filter !== 'none') cb = n;
    }
    const b = cb ? cb.getBoundingClientRect() : null;
    const [x, y, w, h] = cb ? [b.left + cb.clientLeft, b.top + cb.clientTop, cb.clientWidth, cb.clientHeight]
      : [-scrollX, -scrollY, document.documentElement.clientWidth, document.documentElement.clientHeight];
    let { left, top, right, bottom } = r;
    for (const p of ['::before', '::after']) {
      const s = getComputedStyle(el, p);
      if (/^(none|normal)$/.test(s.content) || s.position !== 'absolute' || s.display === 'none' || s.pointerEvents === 'none') continue;
      const [t, rt, bt, lt] = [s.top, s.right, s.bottom, s.left].map((v) => (v.endsWith('px') ? parseFloat(v) : NaN));
      if ([t, rt, bt, lt].some(Number.isNaN)) continue;
      left = Math.min(left, x + lt); top = Math.min(top, y + t);
      right = Math.max(right, x + w - rt); bottom = Math.max(bottom, y + h - bt);
    }
    return { left, top, right, bottom };
  };
  for (const el of all) {
    if (!el.matches(TARGET) || !visible(el) || el.closest(':disabled, [inert]')) continue;
    let r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    if (el.localName === 'input' && /^(checkbox|radio)$/.test(el.type) && el.labels && el.labels[0]) {
      const l = el.labels[0].getBoundingClientRect();
      r = { left: Math.min(r.left, l.left), top: Math.min(r.top, l.top), right: Math.max(r.right, l.right), bottom: Math.max(r.bottom, l.bottom) };
    }
    r = hitArea(el, r);
    const w = r.right - r.left, h = r.bottom - r.top;
    const p = el.parentElement;
    const inline = cs(el).display === 'inline' && p && (p.textContent || '').trim().length > (el.textContent || '').trim().length + 10;
    targets.push({ el, r, w, h, cx: r.left + w / 2, cy: r.top + h / 2, inline, small: !inline && (w < 24 || h < 24) });
  }
  // Use normal hit testing after removing hitAll. A modal intentionally blocks its background.
  // Restrict the probe to complete controls on screen. A rect outside a scrollport may still
  // sit inside the viewport, so require the target under the intercept at the centre.
  const modals = new Set(documentElements.filter((el) => {
    if (!el.matches('dialog:modal, [aria-modal="true"]') || !visible(el) || el.closest('[aria-hidden="true"], [inert]')) return false;
    const r = el.getBoundingClientRect();
    return r.width && r.height && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
  }));
  const intercept = ({ el, r, w, h, cx, cy }) => {
    if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) return;
    if (!el.matches(CONTROL) || el.closest('[aria-hidden="true"], [aria-disabled="true"]') || cs(el).pointerEvents === 'none') return;
    if (modals.size) {
      let owner = el;
      while (owner && !modals.has(owner)) owner = owner.assignedSlot || parentOf(owner);
      if (!owner) return;
    }
    const root = el.getRootNode();
    const receives = (hit) => hit && (el.contains(hit) || hit.closest('label')?.control === el);
    const centre = root.elementFromPoint(cx, cy);
    if (!centre || receives(centre) || !root.elementsFromPoint(cx, cy).some(receives)) return;
    for (const dx of [-0.3, 0.3]) for (const dy of [-0.3, 0.3]) {
      const hit = root.elementFromPoint(cx + dx * w, cy + dy * h);
      if (!hit || receives(hit)) return;
    }
    out.obscured.push({ sel: sel(el), text: snippet(el), blocker: sel(centre), centre: [cx, cy].map((v) => Number(v.toFixed(1))) });
  };
  const distToRect = (x, y, r) => Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
  // Spacing only fails against a target within 24 px of the centre: file each target in the 24 px cells its rect
  // grown by 24 px covers, and look up the centre's cell (very large targets are always compared).
  const cells = new Map(), wide = [], cell = (x, y) => `${Math.floor(x / 24)},${Math.floor(y / 24)}`;
  for (const o of targets) {
    const [i1, j1, i2, j2] = [o.r.left - 24, o.r.top - 24, o.r.right + 24, o.r.bottom + 24].map((v) => Math.floor(v / 24));
    if ((i2 - i1 + 1) * (j2 - j1 + 1) > 400) { wide.push(o); continue; }
    for (let i = i1; i <= i2; i++) for (let j = j1; j <= j2; j++) (cells.get(`${i},${j}`) || cells.set(`${i},${j}`, []).get(`${i},${j}`)).push(o);
  }
  for (const t of targets) {
    if (t.inline) continue;
    intercept(t);
    if (t.small) {
      const spaced = [...(cells.get(cell(t.cx, t.cy)) || []), ...wide].every((o) => o === t || o.el.contains(t.el) || t.el.contains(o.el) ||
        (distToRect(t.cx, t.cy, o.r) >= 12 && (!o.small || Math.hypot(t.cx - o.cx, t.cy - o.cy) >= 24)));
      if (!spaced) out.targets.push({ sel: sel(t.el), text: snippet(t.el), w: Math.round(t.w), h: Math.round(t.h) });
    }
    if (opt.touch && (t.w < opt.touch || t.h < opt.touch)) {
      out.touch.push({ sel: sel(t.el), text: snippet(t.el), w: Math.round(t.w), h: Math.round(t.h), min: opt.touch });
    }
  }

  // Label wraps: a short label whose text breaks inside one inline run (block children and <br> are deliberate,
  // except in a time stamp: "8:00 / AM" reads as one value, however it was split).
  // Column headers only: row headers are often phrases that may wrap.
  const LABEL = 'button, [role="button"], [role="tab"], [role="menuitem"], [role="option"], summary, thead th, th[scope="col"], table:not(:has(thead)) tr:first-child > th:not([scope="row"]), [role="columnheader"], time, label, nav a, code, kbd';
  const LABEL_CLASS = /(^|[-_])(badge|chip|tag|pill|btn|button|tab|status|label)s?($|[-_])/i;
  const TIME = /^(\d{1,2}([:.]\d{2})?\s?[ap]\.?m\.?|\d{1,2}[:.]\d{2}|(上午|下午|中午|晚上|凌晨)\s?\d{1,2}[:：]\d{2})$/i;
  const wrapped = [];
  const lines = (el, whole) => {
    const groups = new Map();
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let t = tw.nextNode(); t; t = tw.nextNode()) {
      if (!t.data.trim()) continue;
      let root = t.parentElement;
      while (root !== el && (whole || /^(inline|contents)$/.test(cs(root).display))) root = root.parentElement;
      range.selectNodeContents(t);
      const ys = groups.get(root) || groups.set(root, []).get(root);
      for (const r of range.getClientRects()) if (r.width >= 1 && r.height >= 1) ys.push([r.top + r.height / 2, r.height]);
    }
    let most = 0;
    for (const ys of groups.values()) {
      ys.sort((a, b) => a[0] - b[0]);
      let n = ys.length ? 1 : 0;
      for (let i = 1; i < ys.length; i++) if (ys[i][0] - ys[i - 1][0] > Math.min(ys[i][1], ys[i - 1][1]) / 2) n++;
      most = Math.max(most, n);
    }
    return most;
  };
  for (const el of all) {
    if (!(el instanceof HTMLElement) || wrapped.some((w) => w.contains(el))) continue;
    const code = /^(code|kbd)$/.test(el.localName); // inline code is one token at any length
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!text || (!code && text.length > 40)) continue;
    if (code ? el.closest('pre') : !(el.matches(LABEL) || [...el.classList].some((c) => LABEL_CLASS.test(c)) || TIME.test(text))) continue;
    if (!code && (text.split(' ').length > 4 || text.length > (HAN.test(text) ? 12 : 30))) continue;
    const time = TIME.test(text);
    if ((!time && el.querySelector('br')) || cs(el).whiteSpace.startsWith('pre') || !visible(el)) continue;
    const n = lines(el, time);
    if (n < 2) continue;
    wrapped.push(el);
    out.wraps.push({ sel: sel(el), text: text.slice(0, 48), lines: n });
  }

  // Safe area: bars anchored to the bottom of a phone screen keep their content out of the home-indicator zone,
  // unless a rule uses env(safe-area-inset-bottom) (0 in this browser, the real inset on a device).
  if (opt.safeArea) {
    const decls = [];
    const walkStyles = (rules) => {
      for (const r of rules) {
        if (r.style && r.selectorText) {
          for (let i = 0; i < r.style.length; i++) decls.push([r.selectorText, r.style[i], r.style.getPropertyValue(r.style[i])]);
          // a shorthand holding env() or var() leaves its longhands empty in the CSSOM: read the shorthands too
          for (const p of ['padding', 'padding-block', 'margin', 'margin-block', 'inset', 'inset-block']) {
            const v = r.style.getPropertyValue(p);
            if (v) decls.push([r.selectorText, p, v]);
          }
        }
        if (r.cssRules) walkStyles(r.cssRules);
        if (r instanceof CSSImportRule) { try { walkStyles(r.styleSheet.cssRules); } catch { /* unreadable */ } }
      }
    };
    for (const sh of sheets) { try { walkStyles(sh.cssRules); } catch { /* cross-origin sheet */ } }
    const vars = new Set();
    for (let grew = true; grew;) {
      grew = false;
      for (const [, p, v] of decls) {
        if (p.startsWith('--') && !vars.has(p) && (/safe-area-(max-)?inset-bottom/.test(v) || [...vars].some((x) => v.includes(`var(${x}`)))) { vars.add(p); grew = true; }
      }
    }
    const safeSels = decls.filter(([, p, v]) => !p.startsWith('--') && (/safe-area-(max-)?inset-bottom/.test(v) || [...vars].some((x) => v.includes(`var(${x}`)))).map(([q]) => q);
    const safe = (x) => /safe-area-(max-)?inset-bottom/.test(x.getAttribute('style') || '') || safeSels.some((q) => { try { return x.matches(q); } catch { return false; } });
    const vh = innerHeight, zone = vh - opt.safeArea, seen = [];
    for (const el of all) {
      const s = cs(el);
      if (!/^(fixed|sticky|absolute)$/.test(s.position) || seen.some((b) => b.contains(el)) || !visible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < innerWidth * 0.5 || r.height > vh * 0.5 || r.bottom <= zone || r.bottom > vh + 1 || r.top >= vh) continue;
      if (s.position === 'absolute') { // only when its containing block is the screen: a mockup frame of viewport height
        const op = el.offsetParent;
        const cb = op && op !== document.body && cs(op).position !== 'static' ? op.getBoundingClientRect().bottom : vh;
        if (Math.abs(cb - vh) > 1) continue;
      }
      seen.push(el);
      let low = -Infinity;
      const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let t = tw.nextNode(); t; t = tw.nextNode()) {
        if (!t.data.trim() || !t.parentElement || !visible(t.parentElement)) continue;
        range.selectNodeContents(t);
        for (const q of range.getClientRects()) if (q.width >= 1) low = Math.max(low, q.bottom);
      }
      for (const c of el.querySelectorAll('svg, img, canvas, video, input, select, textarea, button, a[href], [role="button"], [role="tab"], [role="link"]')) {
        const q = c.getBoundingClientRect();
        if (q.width >= 1 && q.height >= 1 && visible(c)) low = Math.max(low, q.bottom);
      }
      if (low <= zone + 0.5 || safe(el) || [...el.querySelectorAll('*')].some(safe)) continue;
      out.safeArea.push({ sel: sel(el), why: `${s.position} bar content reaches ${Math.round(low)}px, inside the bottom ${opt.safeArea}px of ${innerWidth}x${vh}`, text: snippet(el) });
    }
  }

  // Horizontal overflow: the outermost elements that stick out of a parent that fits.
  // The viewport scrolls by html's overflow, or by body's when html's is visible on both axes. Otherwise body's
  // overflow is its own: it clips what it contains, so its scroll width is not the page's.
  const de = document.documentElement, vw = de.clientWidth, body = document.body;
  const root = body && cs(de).overflowX === 'visible' && cs(de).overflowY === 'visible' ? body : de;
  const sw = Math.max(de.scrollWidth, body && (root === body || cs(body).overflowX === 'visible') ? body.scrollWidth : 0);
  const culprits = [];
  const scroller = (el) => { for (let n = parentOf(el); n && n !== de && n !== document.body; n = parentOf(n)) if (layer(n).clips || layer(n).fixed) return true; return false; };
  for (const el of all) {
    if (layer(el).fixed || !visible(el, false)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.right + scrollX <= vw + 1) continue;
    const p = parentOf(el);
    const pr = p ? p.getBoundingClientRect().right + scrollX : 0;
    if ((!p || p === de || pr <= vw + 1) && !scroller(el)) culprits.push({ sel: sel(el), right: Math.round(r.right + scrollX), width: Math.round(r.width) });
  }
  const hidden = [de, body].some((n) => n && /hidden|clip/.test(cs(n).overflowX));
  // overflow-x hidden/clip on the viewport stops the sideways scroll, except where a phone's layout viewport
  // widens to the content (innerWidth grows past clientWidth) and the page still pans.
  out.overflow = { vw, sw, scrolls: sw > vw + 1 && (!/hidden|clip/.test(cs(root).overflowX) || innerWidth > vw + 1), hidden, culprits: culprits.sort((a, b) => b.right - a.right).slice(0, 6) };
  out.docHeight = Math.max(de.scrollHeight, document.body ? document.body.scrollHeight : 0);
  out.vw = vw;
  out.inventory = inv;
  out.reducedMotionCss = reducedMotionCss;
  return out;
}

// Runs in a private blank page: decodes the text-hidden screenshot and samples the background under each text.
async function SAMPLE([b64, items]) {
  const bmp = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob());
  const c = new OffscreenCanvas(bmp.width, bmp.height), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(bmp, 0, 0);
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const L = (r, gg, b) => 0.2126 * lin(r) + 0.7152 * lin(gg) + 0.0722 * lin(b);
  return items.map(({ id, rects, fg, delta }) => {
    const samples = [];
    for (const [x, y, w, h] of rects) { // only the part inside the shot: a skip link above the page has none
      const X = Math.max(0, Math.floor(x)), Y = Math.max(0, Math.floor(y));
      const W = Math.min(bmp.width, Math.ceil(x + w)) - X, H = Math.min(bmp.height, Math.ceil(y + h)) - Y;
      if (W < 1 || H < 1) continue;
      const d = g.getImageData(X, Y, W, H).data, step = Math.max(1, Math.floor(Math.sqrt((W * H) / 400)));
      for (let yy = 0; yy < H; yy += step) for (let xx = 0; xx < W; xx += step) {
        const k = (yy * W + xx) * 4, a = fg[3];
        const t = [0, 1, 2].map((i) => (delta ? Math.max(0, Math.min(255, d[k + i] + delta[i])) : fg[i] * a + d[k + i] * (1 - a)));
        const l1 = L(t[0], t[1], t[2]), l2 = L(d[k], d[k + 1], d[k + 2]);
        samples.push([(Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05), d[k], d[k + 1], d[k + 2]]);
      }
    }
    if (!samples.length) return { id, ratio: null };
    samples.sort((p, q) => p[0] - q[0]);
    const p10 = samples[Math.floor(samples.length * 0.1)];
    return { id, ratio: p10[0], bg: [p10[1], p10[2], p10[3], 1], worst: samples[0][0], best: samples[samples.length - 1][0] };
  });
}

// ------------------------------------------------------------------ one run

function openPage(browser, run, o, reducedMotion) {
  return newPage(browser, { width: run.width, height: run.height, dpr: 1, colorScheme: run.scheme,
    reducedMotion, storageState: o.auth || undefined, mobile: run.mobile, touch: run.touch });
}

async function lintRun(browser, url, run, o, first) {
  const page = await openPage(browser, run, o, 'no-preference');
  try {
    const nav = await gotoReady(page, url, { settle: 0.6 });
    if (nav.status && nav.status >= 400) throw Object.assign(new Error(`${url} answered HTTP ${nav.status}`), { load: true });
    let wall = null;
    if (/^https?:/.test(url) && !/^https?:\/\/(localhost|127\.|\[::1\])/.test(url)) {
      const w = await detectWall(page, nav);
      if (w.walled) wall = `${w.kind}: ${w.reason}`;
    }
    const scope = o.scope;
    const css = await sheetTexts(page);
    const motion = await page.evaluate(PAGE, ['motion', { scope, css }]);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForTimeout(150);
    const reduced = await page.evaluate(PAGE, ['motion', { scope, css }]);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    // Motion still unchanged: the page may read the preference only at load. Load it once under reduce; what
    // stays after both is reported (an error page on the second load says nothing).
    if (motion.sig.some((x) => reduced.sig.includes(x))) {
      const again = await openPage(browser, run, o, 'reduce');
      try {
        const nav2 = await gotoReady(again, url, { settle: 0.6 });
        const loaded = await again.evaluate(PAGE, ['motion', { scope, css }]);
        if (!(nav2.status >= 400)) reduced.sig = reduced.sig.filter((x) => loaded.sig.includes(x));
      } finally {
        await again.context().close().catch(() => {});
      }
    }
    await page.evaluate(PAGE, ['finish']);
    const data = await page.evaluate(PAGE, ['collect', { touch: run.touch ? run.touchMin : 0, markCjk: first, scope, css,
      aboveFold: o.aboveFoldBy ? o.aboveFoldBy[`${run.width}x${run.height}`] || [] : o.aboveFold, safeArea: run.safeArea ? HOME_INDICATOR : 0 }]);
    if (data.error) throw Object.assign(new Error(data.error), { load: true });
    data.wall = wall;
    data.motion = motion;
    data.reduced = reduced;
    // Read names and fonts before the screenshot in case Chrome changes the layout.
    data.unnamed = await unnamedControls(page, scope);
    data.fonts = first && data.marks ? await cjkFonts(page, data) : [];
    data.samples = await sampleContrast(page, data);
    return data;
  } finally {
    await page.context().close().catch(() => {});
  }
}

// Text of the main document's sheets the page cannot read itself (a <link> on file://, a cross-origin or
// @import-ed sheet behind one), from CDP, so keyframes and safe-area rules in them count.
async function sheetTexts(page) {
  const readable = new Set(await page.evaluate(() => {
    const out = [];
    const walk = (sh) => {
      try { for (const r of sh.cssRules) if (r instanceof CSSImportRule && r.styleSheet) walk(r.styleSheet); } catch { return; }
      if (sh.href) out.push(sh.href);
    };
    for (const sh of document.styleSheets) walk(sh);
    return out;
  }));
  const cdp = await page.context().newCDPSession(page);
  const headers = [], texts = [];
  cdp.on('CSS.styleSheetAdded', (e) => headers.push(e.header));
  try {
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    const { frameTree } = await cdp.send('Page.getFrameTree');
    for (const h of headers) {
      if (h.isInline || h.isConstructed || h.origin !== 'regular' || !h.sourceURL || h.frameId !== frameTree.frame.id || readable.has(h.sourceURL)) continue;
      try { texts.push((await cdp.send('CSS.getStyleSheetText', { styleSheetId: h.styleSheetId })).text); } catch { /* sheet went away */ }
    }
  } finally {
    await cdp.detach().catch(() => {});
  }
  return texts;
}

async function sampleContrast(page, data) {
  const layoutState = () => page.evaluate(() => [
    matchMedia('(pointer: coarse)').matches, matchMedia('(hover: hover)').matches,
    matchMedia('(any-pointer: coarse)').matches, matchMedia('(any-hover: hover)').matches,
    navigator.maxTouchPoints, innerWidth, innerHeight,
  ].join());
  const before = await layoutState();
  // Line boxes under 8px tall are dominated by anti-aliasing; they keep the computed ratio.
  const items = data.texts.filter((t) => !t.placeholder && t.rects.length)
    .map((t) => ({ id: t.id, fg: t.ink || t.fg, delta: t.delta, rects: t.rects.filter(([, y, , h]) => h >= 8 && y + h <= SHOT_CAP) }))
    .filter((t) => t.rects.length);
  if (!items.length) return {};
  await page.evaluate(PAGE, ['hide']);
  let shot;
  try {
    const tall = data.docHeight > SHOT_CAP;
    shot = await page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide', scale: 'css', type: 'png',
      ...(tall ? { clip: { x: 0, y: 0, width: data.vw, height: SHOT_CAP } } : {}) });
  } finally {
    await page.evaluate(PAGE, ['show']);
  }
  // Should a build still re-lay out the page for the shot, pixels would come from a different layout than the
  // rects. Keep computed ratios.
  if ((await layoutState()) !== before) { data.sampleNote = 'layout changed during the screenshot: computed ratios only'; return {}; }
  const tool = await (await page.context().browser().newContext()).newPage();
  try {
    const res = await tool.evaluate(SAMPLE, [shot.toString('base64'), items]);
    return Object.fromEntries(res.map((r) => [r.id, r]));
  } finally {
    await tool.context().close().catch(() => {});
  }
}

async function unnamedControls(page, scope) {
  const cdp = await page.context().newCDPSession(page);
  try {
    const { nodes } = await cdp.send('Accessibility.getFullAXTree');
    let i = 0;
    const roles = {};
    for (const n of nodes) {
      const role = n.role && n.role.value;
      if (n.ignored || !CONTROL_ROLES.has(role) || ((n.name && n.name.value) || '').trim() || n.backendDOMNodeId == null) continue;
      try {
        const { object } = await cdp.send('DOM.resolveNode', { backendNodeId: n.backendDOMNodeId });
        await cdp.send('Runtime.callFunctionOn', { objectId: object.objectId, arguments: [{ value: i }],
          functionDeclaration: 'function (i) { if (this.setAttribute) this.setAttribute("data-lint-ax", String(i)); }' });
        roles[i++] = role;
      } catch { /* node went away */ }
    }
    if (!i) return [];
    const marked = await page.evaluate(PAGE, ['selectors', { attr: 'data-lint-ax', scope }]);
    return marked.map((m) => ({ ...m, role: roles[m.i] }));
  } finally {
    await cdp.detach().catch(() => {});
  }
}

// The fonts Chrome actually used for marked CJK elements (CSS.getPlatformFontsForNode).
async function cjkFonts(page, data) {
  const cdp = await page.context().newCDPSession(page);
  const out = [];
  try {
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    const { root } = await cdp.send('DOM.getDocument', { depth: 0 });
    const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '[data-lint-cjk]' });
    for (const nodeId of nodeIds) {
      try {
        const { attributes } = await cdp.send('DOM.getAttributes', { nodeId });
        const idx = Number(attributes[attributes.indexOf('data-lint-cjk') + 1]);
        const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
        out.push({ idx, fonts });
      } catch { /* node went away */ }
    }
  } finally {
    await page.evaluate(PAGE, ['unmark', { attr: 'data-lint-cjk' }]).catch(() => {});
    await cdp.detach().catch(() => {});
  }
  return out.map(({ idx, fonts }) => ({ entry: data.cjk[idx], fonts })).filter((f) => f.entry);
}

// ------------------------------------------------------------------ findings

function judgeContrast(t, sample) {
  const min = t.large ? 3 : 4.5;
  if (t.unverified) return { unverified: t.unverified };
  const computed = t.image ? null : wcag(t.txt, t.bg);
  if (sample && sample.ratio != null) {
    if (computed != null && Math.abs(sample.ratio - computed) / computed < 0.1) return { ratio: computed, bg: t.bg, basis: 'computed', min };
    return { ratio: sample.ratio, bg: sample.bg, min, basis: computed == null ? 'measured over image' : `measured (computed ${computed.toFixed(2)})` };
  }
  if (computed != null) return { ratio: computed, bg: t.bg, min,
    basis: t.glass ? 'computed, translucent fixed layer' : t.under ? 'computed, under a fixed or sticky layer at scroll 0' : 'computed' };
  return { unverified: t.under ? 'text over an image, under a fixed or sticky layer at scroll 0' : 'text over an image or gradient outside the measured area' };
}

function analyse(run, data, add) {
  const r = run.id;
  if (data.wall) add('contrast-unverified', r, 'page', `the page looks like a ${data.wall}; results describe that page`);
  if (data.sampleNote) add('contrast-unverified', r, 'page', data.sampleNote);
  for (const t of data.texts) {
    const j = judgeContrast(t, data.samples[t.id]);
    if (j.unverified) { add('contrast-unverified', r, t.sel, j.unverified, t.text); continue; }
    if (j.ratio < j.min) {
      const ratio = Math.floor(j.ratio * 100) / 100;  // rounded down, so 4.4999 never reads as a passing 4.5
      add('contrast', r, t.sel, `${ratio.toFixed(2)} < ${j.min}  ${hex(t.fg)} on ${hex(j.bg)}  ${t.size}px/${t.weight}  ${j.basis}`, t.text,
        { ratio, min: j.min, fg: hex(t.fg), bg: hex(j.bg), size: t.size, weight: t.weight, basis: j.basis });
    }
  }
  const ov = data.overflow;
  if (ov.scrolls) {
    add('overflow', r, 'page', `content ${ov.sw}px wide in a ${ov.vw}px viewport`);
    for (const c of ov.culprits) add('overflow', r, c.sel, `sticks out to ${c.right}px (width ${c.width}px)`);
  } else if (ov.hidden && ov.culprits.length) {
    for (const c of ov.culprits) add('overflow-clipped', r, c.sel, `cut off at ${ov.vw}px (extends to ${c.right}px)`);
  }
  for (const u of data.unnamed) add('unnamed-control', r, u.sel, `${u.role} has no accessible name`, u.text);
  for (const a of data.aboveFold) add('above-fold', r, a.sel, a.why, a.text);
  for (const c of data.clipped) add('clipped-text', r, c.sel, c.why, c.text);
  for (const w of data.wraps) add('label-wrap', r, w.sel, `wraps to ${w.lines} lines`, w.text);
  for (const q of data.quotes) add('straight-quotes', r, q.sel, q.why, q.text);
  for (const t of data.targets) add('target-size', r, t.sel, `${t.w}x${t.h}px`, t.text);
  for (const t of data.obscured) add('target-obscured', r, t.sel, `all 5 pointer samples missed, centre (${t.centre.join(', ')}) hit ${t.blocker}`,
    t.text, { blocker: t.blocker, centre: t.centre });
  for (const t of data.touch) add('touch-target', r, t.sel, `${t.w}x${t.h}px < ${t.min}`, t.text);
  for (const b of data.safeArea) add('safe-area', r, b.sel, b.why, b.text);
  for (const i of data.images) add('img-alt', r, i.sel, i.src);
  for (const t of data.transitionAll) add('transition-all', r, t.sel, `transition: all ${t.d}ms`);
  for (const l of data.layoutAnim) add('layout-animation', r, l.sel, l.what);
  for (const i of data.inputs) add('input-zoom', r, i.sel, `font-size ${i.size}px`);
  const reduced = new Set(data.reduced.sig);
  const same = data.motion.sig.filter((s) => reduced.has(s));
  if (data.motion.sig.length && same.length === data.motion.sig.length) {
    const why = data.reducedMotionCss ? 'a prefers-reduced-motion rule exists but changes none of these' : 'no prefers-reduced-motion handling found';
    add('reduced-motion', r, 'page', `${same.length} motion declarations identical under reduce (${why})`);
    for (const s of same.slice(0, 20)) add('reduced-motion', r, s.split(' on ').pop(), s.split(' on ')[0]);
  } else {
    for (const s of same.filter((x) => x.startsWith('animation') || x.startsWith('script'))) add('reduced-motion', r, s.split(' on ').pop(), `${s.split(' on ')[0]} still runs under reduce`);
  }
  for (const c of data.cjk) {
    if (!/^(zh|ja|ko)/.test(c.lang)) add('cjk-lang', r, c.sel, c.lang ? `lang="${c.lang}" on ${c.script} text` : `no lang on ${c.script} text`, c.text);
    if (c.jpFirst) add('cjk-font', r, c.sel, `font stack puts "${c.jpFirst}" before any Chinese font`, c.text);
    if (c.italic) add('cjk-synthetic', r, c.sel, 'italic/oblique CJK is synthesised (use weight, colour or text-emphasis)', c.text);
  }
  for (const { entry, fonts } of data.fonts) {
    const main = fonts.slice().sort((a, b) => b.glyphCount - a.glyphCount)[0];
    if (!main) continue;
    const name = `${main.familyName}${main.postScriptName ? ` (${main.postScriptName})` : ''}`;
    if (entry.script === 'zh' && !entry.jpFirst && /hiragino (kaku|mincho|maru)|hiragino ?sans(?! ?gb)|yu ?gothic|yu ?mincho|meiryo|ms p?gothic|ms p?mincho| jp$/i.test(main.familyName)) {
      add('cjk-font', r, entry.sel, `rendered with ${name}, a Japanese font`, entry.text);
    }
    const boldFace = fonts.some((f) => /(bold|semibold|demi|heavy|black|medium|w[6-9])$/i.test(f.postScriptName || ''));
    if (entry.weight >= 600 && entry.synthBold && !boldFace && !main.isCustomFont && /(^|[-_ ])(regular|light|thin|book|normal|w[1-5])$/i.test(main.postScriptName || '')) {
      add('cjk-synthetic', r, entry.sel, `weight ${entry.weight} drawn with ${name}: faux bold`, entry.text);
    }
  }
}

// Near-duplicate clusters and budgets over one inventory (a run's, or the merged one for display).
function inventorySummary(merged) {
  const out = {};
  const numeric = (bucket, near) => {
    const vals = Object.keys(bucket).filter((k) => k !== 'normal' && !Number.isNaN(parseFloat(k))).map(Number).sort((a, b) => a - b);
    const clusters = [];
    for (let i = 1; i < vals.length; i++) {
      if (near(vals[i - 1], vals[i])) {
        const last = clusters[clusters.length - 1];
        if (last && last[last.length - 1] === vals[i - 1]) last.push(vals[i]); else clusters.push([vals[i - 1], vals[i]]);
      }
    }
    return clusters;
  };
  const px = (a, b) => b / a <= 1.07 || (b - a <= 1 && a >= 8);
  for (const [name, bucket] of Object.entries(merged)) {
    const values = Object.entries(bucket).map(([v, n]) => ({ v, n })).sort((a, b) => b.n - a.n);
    let clusters = [];
    if (['fontSize', 'spacing'].includes(name)) clusters = numeric(bucket, px);
    else if (name === 'radius') {
      const pxOnly = Object.fromEntries(Object.entries(bucket).filter(([k]) => k.endsWith('px') && parseFloat(k) < 500).map(([k, n]) => [parseFloat(k), n]));
      clusters = numeric(pxOnly, px);
    } else if (name === 'lineHeight') clusters = numeric(bucket, (a, b) => b - a <= 0.05);
    else if (name === 'duration') clusters = numeric(bucket, (a, b) => b - a <= 50 && b / a <= 1.25);
    else if (['color', 'background', 'border'].includes(name)) {
      const cols = values.map(({ v }) => { const c = v.split(',').map(Number); return { v, c, lab: oklab(c) }; });
      for (let i = 0; i < cols.length; i++) for (let j = i + 1; j < cols.length; j++) {
        const a = cols[i], b = cols[j];
        if (Math.abs(a.c[3] - b.c[3]) < 0.05 && Math.hypot(...a.lab.map((x, k) => x - b.lab[k])) < 0.02) clusters.push([hex(a.c), hex(b.c)]);
      }
      values.forEach((x) => { x.v = hex(x.v.split(',').map(Number)); });
    }
    out[name] = { count: values.length, values, clusters, budget: BUDGET[name] ?? null };
  }
  return out;
}

// A continuous scale (a heatmap of divs) makes hundreds of pairs: print the first 12, the JSON inventory keeps all.
const clusterText = (clusters, sep) => clusters.slice(0, 12).map((c) => c.join(sep)).join(', ')
  + (clusters.length > 12 ? ` +${clusters.length - 12} more` : '');

// ------------------------------------------------------------------ report

function printReport(report, o) {
  const w = (s = '') => process.stdout.write(s + '\n');
  w(`lint.mjs  ${report.url}`);
  w(`runs      ${report.runs.map((r) => r.id + (r.touch ? ` (touch ${r.touchMin})` : '')).join(' · ')}`);
  const byRule = new Map();
  for (const f of report.findings) (byRule.get(f.rule) || byRule.set(f.rule, []).get(f.rule)).push(f);
  const section = (title, level) => {
    const rules = Object.keys(RULES).filter((k) => byRule.has(k) && byRule.get(k)[0].level === level);
    if (!rules.length) return;
    w(`\n${title}`);
    for (const rule of rules) {
      const fs = byRule.get(rule);
      w(`  ${rule.padEnd(20)} ${String(fs.length).padStart(3)}  ${RULES[rule]}`);
      for (const f of fs.slice(0, o.max)) {
        w(`    [${f.runs.join(', ')}] ${f.detail}  ${f.sel}${f.text ? `  "${f.text}"` : ''}`);
      }
      if (fs.length > o.max) w(`    +${fs.length - o.max} more (--max ${fs.length} or --json)`);
    }
  };
  section(`FLOOR  ${report.floor} finding(s)${report.floor ? ' -> exit 1' : ''}`, 'floor');
  section('WARN', 'warn');
  if (!report.floor) {
    const fold = o.aboveFoldBy ? `, above the fold (${o.viewports.filter((v) => o.aboveFoldBy[v]).join(', ')})` : o.aboveFold.length ? ', above the fold' : '';
    w(`\nFLOOR  passes: contrast, overflow, accessible names${fold}${o.touchMin ? `, touch targets >= ${o.touchMin}px` : ''}`);
  }
  w('\nINVENTORY  distinct values used across all runs; "near" = near-duplicates (token drift)');
  const label = { color: 'text colour', background: 'background', border: 'border colour', fontSize: 'font-size', fontWeight: 'font-weight',
    lineHeight: 'line-height/size', family: 'family (first)', radius: 'radius', shadow: 'shadow', spacing: 'padding/gap', zIndex: 'z-index', duration: 'duration ms' };
  for (const [name, s] of Object.entries(report.inventory)) {
    const numericSort = ['fontSize', 'fontWeight', 'lineHeight', 'spacing', 'zIndex', 'duration'].includes(name);
    const shown = (numericSort ? s.values.slice().sort((a, b) => parseFloat(a.v) - parseFloat(b.v)) : s.values).slice(0, 14)
      .map((x) => (name === 'shadow' ? `[${x.n}x]` : name === 'family' ? `"${x.v}"` : x.v)).join(' ');
    const over = s.budget && s.most > s.budget ? `  (over ${s.budget} in one run)` : '';
    const near = s.clusters.length ? `  near: ${clusterText(s.clusters, '~')}` : '';
    w(`  ${label[name].padEnd(17)} ${String(s.count).padStart(3)}${over}  ${shown}${s.values.length > 14 ? ' ...' : ''}${near}`);
  }
  w('\nNot checked: non-text contrast (color_tools.py matrix --from), contrast of ::before/::after content, field values and input button labels, focus visibility, keyboard order, rAF motion, text in images, iframes.');
}

// ------------------------------------------------------------------ main

async function main() {
  const o = parseArgs(process.argv.slice(2));
  const url = toUrl(o.target);
  const runs = [];
  for (const scheme of o.dark ? ['light', 'dark'] : ['light']) {
    for (const v of o.viewports) {
      const [width, height] = v.split('x').map(Number);
      runs.push({ id: `${width} ${scheme}`, width, height, scheme, touch: o.touchMin > 0 || (width < 600 && !o.noTouch), touchMin: o.touchMin || 44,
        mobile: width < 600 && !o.noTouch, safeArea: o.touchMin > 0 && width < 1024 });
    }
  }
  let browsers;
  try {
    browsers = await launchForScreenshots(runs);
  } catch (e) {
    if (e.code !== 'NO_PLAYWRIGHT') { process.stderr.write(`lint.mjs: ${e.message}\n`); process.exit(2); }
    process.stderr.write(`lint.mjs needs Playwright and Chrome (or Playwright's Chromium). Either:
  npx -y -p playwright@${PLAYWRIGHT_VERSION} node ${SELF} ${process.argv.slice(2).join(' ')}
  npm i -D playwright@${PLAYWRIGHT_VERSION}        then run the same command with node
Without Node: shot.sh renders; color_tools.py contrast / matrix --from tokens.css checks colour pairs.\n`);
    process.exit(2);
  }
  const findings = new Map();
  const merged = {};
  const byRun = []; // near-duplicates and budgets are judged within one run: other themes and sizes never meet
  const meta = [];
  const strict = new Set([...FLOOR, ...(o.strict ? ['target-size', 'img-alt'] : []), ...(o.touchMin ? ['touch-target'] : [])]);
  const add = (rule, run, sel, detail, text, data) => {
    const k = `${rule}|${sel}|${detail}|${text || ''}`;
    const f = findings.get(k);
    if (f) { if (!f.runs.includes(run)) f.runs.push(run); return; }
    findings.set(k, { rule, level: strict.has(rule) ? 'floor' : 'warn', runs: [run], sel, detail, ...(text ? { text } : {}), ...(data ? { data } : {}) });
  };
  try {
    for (const [i, run] of runs.entries()) {
      process.stderr.write(`lint.mjs: ${run.id} ${run.width}x${run.height}...\n`);
      let data;
      try {
        data = await lintRun(browsers.forRun(run), url, run, o, i === 0);
      } catch (e) {
        process.stderr.write(`lint.mjs: ${e.load ? e.message : `could not lint ${url}: ${String(e.message).split('\n')[0]}`}\n`);
        process.exit(2);
      }
      meta.push({ ...run, url: data.url, lang: data.lang, texts: data.texts.length, measured: Object.values(data.samples).filter((x) => x.ratio != null).length });
      analyse(run, data, add);
      byRun.push(data.inventory);
      for (const [name, bucket] of Object.entries(data.inventory)) {
        merged[name] = merged[name] || {};
        for (const [v, n] of Object.entries(bucket)) merged[name][v] = (merged[name][v] || 0) + n;
      }
    }
  } finally {
    await browsers.close();
  }
  const inventory = inventorySummary(merged);
  const perRun = byRun.map(inventorySummary);
  for (const [name, s] of Object.entries(inventory)) {
    const seen = new Set();
    s.clusters = perRun.flatMap((p) => (p[name] ? p[name].clusters : [])).filter((c) => !seen.has(c.join()) && seen.add(c.join()));
    s.most = Math.max(0, ...perRun.map((p) => (p[name] ? p[name].count : 0))); // distinct values in the busiest run
  }
  for (const [name, s] of Object.entries(inventory)) {
    if (s.clusters.length) add('token-drift', 'all', name, clusterText(s.clusters, ' ~ '));
    if (s.budget && s.most > s.budget) add('vocabulary', 'all', name, `${s.most} distinct in one run (budget ${s.budget})`);
  }
  const list = [...findings.values()];
  const report = { tool: 'lint.mjs', target: o.target, url, date: new Date().toISOString().slice(0, 10), runs: meta,
    platform: o.platform, touchFloor: o.touchMin || null, aboveFold: o.aboveFold,
    floor: list.filter((f) => f.level === 'floor').length, warnings: list.filter((f) => f.level === 'warn').length, findings: list, inventory };
  if (o.json) process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  else printReport(report, o);
  // Exit once the report is flushed: at once, it would be cut at 64 KB on a pipe; waiting for an idle event loop
  // would sit out the timers the page-readiness code leaves behind.
  process.stdout.write('', () => process.exit(report.floor ? 1 : 0));
}

main().catch((e) => { process.stderr.write(`lint.mjs: ${e.stack || e}\n`); process.exit(2); });
