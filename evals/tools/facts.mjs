// Measured facts for the output eval: the same harness-owned measurement for every arm (judging.md section 4).
// No arm's own tools are used, so no arm is scored by the linter it may have designed against.
//
//   node evals/tools/facts.mjs <brief.md> <arm out/ dir> [--touch 44] [--md <label>]
//
// For each item of the brief's render manifest, on exactly what the judges see (the first screen of viewport items;
// the judged frames of full-page items, after the same preparation as evals/render.mjs):
// - Text contrast against WCAG 2.2 AA: 4.5:1, or 3:1 for text of at least 24 px, or 18.67 px (14 pt) and bold. Colours come
//   from computed styles, composited through opacity and translucent layers onto the page canvas (dark under
//   color-scheme: dark). Layers count whatever their pointer-events value. Where the background is an image,
//   gradient, video or canvas, the background is read from pixels instead: all text is made transparent, the frame
//   is captured, and the median pixel under the text is used ("from pixels"). Gradient-filled text cannot be measured
//   and is counted as unmeasured, and so is text over a background inside a translucent group (an ancestor with
//   opacity < 1 that also holds the background). Text in disabled controls is exempt (WCAG 1.4.3), and so is text
//   covered by a visible painted overlay (a scrim, sheet or dialog). A click-through layer that fills the frame, or the
//   parent it shares with the text (film grain, a tint, a vignette), covers nothing unless it is opaque: its colour
//   tints the text and the background, its image or gradient is read from pixels. Visually hidden text (clipped
//   away, or in a box of 1 px or less with overflow hidden) and placeholder text are not measured.
// - Pointer targets under 24 x 24 CSS px that also fail the WCAG 2.5.8 spacing exception: the 24 px circle on the
//   target's centre meets another target's box or another undersized target's circle (inline text links are
//   exempt); with --touch N, also every target under N x N. Only elements marked up as interactive can be found
//   (links, buttons, form controls, interactive roles, onclick, tabindex), so target counts are a lower bound.
// - Images without an alt attribute; horizontal overflow at the manifest width.
// Prints JSON (one object per manifest item), or with --md the plain sentences for facts.md. lowest_contrast is the
// lowest ratio over all measured text, passing or not, and lowest_contrast_where describes that same node.
// Exit code: 0 all files measured, 1 some file missing or failed, 2 usage error.
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { readManifest, preparePage, scrollTo, settle, frameCount, launch } from './page.mjs';

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
const touch = Number(opt('--touch') || 0);
const mdLabel = opt('--md');
const [briefPath, outDir] = args;
if (!briefPath || !outDir) {
  console.error('usage: node evals/tools/facts.mjs <brief.md> <arm out/ dir> [--touch 44] [--md <label>]');
  process.exit(2);
}
let items;
try { items = readManifest(briefPath); } catch (e) { console.error(e.message); process.exit(2); }
const HIDE_TEXT = '*, *::before, *::after { color: transparent !important; -webkit-text-fill-color: transparent !important;'
  + ' text-shadow: none !important; transition: none !important; caret-color: transparent !important; }'
  + ' svg text, svg tspan, svg textPath { fill: transparent !important; stroke: transparent !important; }';
// Hit testing skips pointer-events: none, so every element takes hits while a frame is measured: a click-through
// fade or caption is still a painted layer (the same fix as skills/design-studio/scripts/lint.mjs).
const HIT_ALL = '*, *::before, *::after { pointer-events: auto !important; }';
// Runs before HIT_ALL overrides it: which elements are click-through.
const markClickThrough = () => {
  window.__clickThrough = new WeakSet([...document.querySelectorAll('*')].filter((el) => getComputedStyle(el).pointerEvents === 'none'));
};

// Runs in the page once per judged frame; accumulates into window.__facts and skips nodes already measured.
// Returns the number of text nodes in this frame whose background must be read from pixels.
function measureFrame() {
  if (!window.__facts) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 1;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    const lib = {
      rgba(css) { // any CSS colour (oklch, color-mix, ...) -> [r, g, b] in sRGB 0-255 and alpha 0-1
        cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = css; cx.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = cx.getImageData(0, 0, 1, 1).data; // ImageData is not premultiplied
        return [r, g, b, a / 255];
      },
      over: (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])),
      lum(c) {
        const [r, g, b] = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      },
      ratio(a, b) { const [x, y] = [lib.lum(a), lib.lum(b)].sort((p, q) => q - p); return Math.floor((x + 0.05) / (y + 0.05) * 100) / 100; },
      hex: (c) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join(''),
    };
    // The page canvas under every layer: white, or the browser's dark canvas under color-scheme: dark.
    const probe = document.createElement('div'); probe.style.background = 'Canvas';
    document.documentElement.appendChild(probe);
    const canvas = lib.rgba(getComputedStyle(probe).backgroundColor).slice(0, 3);
    probe.remove();
    window.__facts = { lib, canvas, seen: new WeakSet(), text: [], pending: [], unmeasured: {}, exempt: 0, covered: 0, targets: [], noAlt: 0 };
  }
  const F = window.__facts, L = F.lib;
  const vw = innerWidth, vh = innerHeight;
  const inFrame = (y) => y >= 0 && y < vh;
  const where = (el) => {
    const cls = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/)[0] : '';
    return el.tagName.toLowerCase() + cls;
  };
  const opacity = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o; };
  const MEDIA = new Set(['IMG', 'VIDEO', 'CANVAS', 'PICTURE', 'IFRAME', 'OBJECT', 'EMBED', 'svg']);
  // Visually hidden (the sr-only patterns): clipped to nothing, or in a box of at most 1 x 1 px with overflow hidden.
  // Decorative clip-paths that leave text visible do not count.
  const clippedAway = (el) => {
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const cs = getComputedStyle(e);
      const r = e.getBoundingClientRect();
      if (cs.overflow !== 'visible' && r.width <= 1 && r.height <= 1) return true;
      const clip = /^(absolute|fixed)$/.test(cs.position) && /^rect\((.*)\)$/.exec(cs.clip);
      if (clip) {
        const [t, rt, b, l] = clip[1].split(/[\s,]+/).map(parseFloat);
        if (b - t <= 1 || rt - l <= 1) return true;
      }
      const inset = /^inset\(([\d.]+)%/.exec(cs.clipPath);
      if (inset && Number(inset[1]) >= 50) return true;
    }
    return false;
  };

  // Background under a point, composited from the paint stack, starting at the text's own box.
  // Returns {bg, tint}: bg is an [r, g, b] colour, or null when an image, gradient or media element is involved; tint
  // adds the see-through layers over the text to a colour. Or returns 'covered' when a visible painted layer that is
  // not part of the text's own box lies on top of it (a scrim, sheet or dialog); 'translucent' when a layer lies
  // inside a dimmed ancestor of the text, whose group opacity the colours here cannot model.
  const painted = (c) => {
    if (!c.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false; // a closed scrim
    const cs = getComputedStyle(c);
    return L.rgba(cs.backgroundColor)[3] > 0 || cs.backgroundImage !== 'none';
  };
  // Film grain, a tint, a vignette: click-through itself (not just its container) and as large as the frame or as
  // the parent it shares with the text. A toast in a click-through container is neither.
  const seeThrough = (c, el) => {
    if (!window.__clickThrough.has(c)) return false;
    const r = c.getBoundingClientRect();
    const fills = (w, h) => r.width >= w * 0.9 && r.height >= h * 0.9;
    const p = c.parentElement, pr = p && p.contains(el) && p.getBoundingClientRect();
    return fills(vw, vh) || (!!pr && fills(pr.width, pr.height));
  };
  const background = (el, x, y) => {
    const stack = document.elementsFromPoint(x, y);
    const at = stack.findIndex((c) => c === el || c.contains(el));
    if (at < 0) return 'missed'; // the hit test did not reach the text (a frame edge): never guess
    const start = at;
    const tints = [];
    let pixels = false;
    for (const c of stack.slice(0, start).filter((e) => !el.contains(e) && painted(e))) {
      const cs = getComputedStyle(c), paint = L.rgba(cs.backgroundColor);
      paint[3] *= opacity(c);
      const plain = cs.backgroundImage === 'none' && cs.mixBlendMode === 'normal';
      if (!seeThrough(c, el) || (plain && paint[3] >= 0.999)) return 'covered';
      if (plain) tints.unshift(paint); else pixels = true;
    }
    const tint = (rgb) => tints.reduce((under, top) => L.over(top, under), rgb);
    const dimmed = [];
    for (let e = el; e; e = e.parentElement) if (Number(getComputedStyle(e).opacity) < 1) dimmed.push(e);
    const inGroup = (c) => dimmed.some((d) => d.contains(c));
    const layers = [];
    for (const c of stack.slice(start)) {
      const media = (MEDIA.has(c.tagName) && !c.contains(el)) || (c instanceof SVGGeometryElement && c !== el); // an SVG shape's fill is not a CSS background
      const cs = getComputedStyle(c);
      if (media || (cs.backgroundImage && cs.backgroundImage !== 'none')) { if (inGroup(c)) return 'translucent'; pixels = true; break; }
      const bg = L.rgba(cs.backgroundColor);
      bg[3] *= opacity(c);
      if (bg[3] > 0 && inGroup(c)) return 'translucent';
      if (bg[3] > 0) layers.push(bg);
      if (bg[3] >= 0.999) break;
    }
    return { bg: pixels ? null : tint(layers.reverse().reduce((under, top) => L.over(top, under), F.canvas)), tint };
  };
  const unmeasured = (why) => { F.unmeasured[why] = (F.unmeasured[why] || 0) + 1; };

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!el || F.seen.has(n) || !n.textContent.trim() || el.closest('script, style, noscript, template')) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    const rect = [...range.getClientRects()].find((r) => r.width > 0 && r.height > 0);
    if (!rect) continue;
    const x = Math.min(Math.max(rect.left + rect.width / 2, 0), vw - 1);
    let y = rect.top + Math.min(rect.height, 16) / 2;
    if (!inFrame(y) || rect.right <= 0 || rect.left >= vw) continue;
    // A point in the last pixel row of the frame hits nothing (elementsFromPoint returns an empty stack there, and
    // an empty stack once read as a white background). Sample one row up while that is still inside the text box;
    // otherwise leave the node to the next frame.
    if (y > vh - 1) { if (rect.top > vh - 1) continue; y = vh - 1; }
    F.seen.add(n);
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true }) || clippedAway(el)) continue;
    if (el.closest(':disabled, [aria-disabled="true"]')) { F.exempt++; continue; }
    const cs = getComputedStyle(el);
    const svg = el instanceof SVGElement; // SVG text is painted with fill, not color
    const paint = svg ? cs.fill : cs.color;
    if ((svg && !/^(rgb|#|hsl|hwb|lab|lch|oklab|oklch|color)/.test(paint))
        || (!svg && L.rgba(cs.webkitTextFillColor)[3] === 0) || cs.backgroundClip === 'text' || cs.webkitBackgroundClip === 'text') {
      unmeasured('gradient or image-filled text');
      continue;
    }
    const fg = L.rgba(paint); fg[3] *= opacity(el) * (svg ? Number(cs.fillOpacity) : 1);
    const size = parseFloat(cs.fontSize), large = size >= 24 || (size * 3 >= 56 && (Number(cs.fontWeight) || 400) >= 700);
    const node = { min: large ? 3 : 4.5, size, where: where(el), sample: n.textContent.trim().replace(/\s+/g, ' ').slice(0, 40) };
    const under = background(el, x, y);
    if (under === 'covered') { F.covered++; continue; }
    if (under === 'missed') { unmeasured('hit test missed the text'); continue; }
    if (under === 'translucent') { unmeasured('inside a translucent group'); continue; }
    const { bg } = under;
    fg.splice(0, 3, ...under.tint(fg.slice(0, 3)));
    if (!bg) {
      const box = [Math.max(rect.left, 0), Math.max(rect.top, 0), Math.min(rect.right, vw), Math.min(rect.bottom, vh)];
      F.pending.push({ ...node, fg, box });
      continue;
    }
    const shown = L.over(fg, bg);
    F.text.push({ ...node, ratio: L.ratio(shown, bg), fg: L.hex(shown), bg: L.hex(bg), via: 'styles' });
  }

  const SEL = 'a[href], button, input:not([type=hidden]), select, textarea, summary, [onclick], [tabindex]:not([tabindex="-1"]),'
    + ' [role=button], [role=link], [role=tab], [role=checkbox], [role=radio], [role=switch], [role=menuitem], [role=option]';
  for (const el of document.querySelectorAll(SEL)) {
    if (F.seen.has(el) || el.parentElement?.closest(SEL)) continue; // the outermost control, once
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || !inFrame(r.top + r.height / 2)) continue;
    F.seen.add(el);
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    if (el.matches(':disabled, [aria-disabled="true"]')) continue; // not operable, so not a target
    F.targets.push({
      w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 + scrollY,
      box: [r.left, r.top + scrollY, r.right, r.bottom + scrollY],
      inlineLink: el.tagName === 'A' && getComputedStyle(el).display === 'inline',
      label: (el.innerText || el.value || el.getAttribute('aria-label') || where(el)).trim().replace(/\s+/g, ' ').slice(0, 30),
    });
  }
  for (const img of document.querySelectorAll('img:not([alt])')) {
    const r = img.getBoundingClientRect();
    if (F.seen.has(img) || !r.width || !inFrame(r.top + r.height / 2)) continue;
    F.seen.add(img); F.noAlt++;
  }
  return F.pending.length;
}

// Runs in the page with a capture of the frame taken while all text was transparent: the median pixel under each
// pending text box is its background.
async function resolvePending(png) {
  const F = window.__facts, L = F.lib;
  const img = new Image();
  img.src = `data:image/png;base64,${png}`;
  await img.decode();
  const k = img.width / innerWidth;
  const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  cx.drawImage(img, 0, 0);
  for (const p of F.pending) {
    const [x0, y0, x1, y1] = p.box.map((v) => Math.floor(v * k));
    const d = cx.getImageData(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0)).data;
    const px = [];
    for (let i = 0; i < d.length; i += 4) px.push([d[i], d[i + 1], d[i + 2]]);
    px.sort((a, b) => L.lum(a) - L.lum(b));
    const bg = px[Math.floor(px.length / 2)];
    const shown = L.over(p.fg, bg);
    F.text.push({ min: p.min, size: p.size, where: p.where, sample: p.sample,
                  ratio: L.ratio(shown, bg), fg: L.hex(shown), bg: L.hex(bg), via: 'pixels' });
  }
  F.pending = [];
}

// WCAG 2.5.8: an undersized target passes if a 24 px circle on its centre meets no other target or other circle.
function targetFacts(targets) {
  const gap = (t, u) => Math.hypot(Math.max(u.box[0] - t.cx, 0, t.cx - u.box[2]), Math.max(u.box[1] - t.cy, 0, t.cy - u.box[3]));
  const small = (t) => t.w < 24 || t.h < 24;
  const pool = targets.filter((t) => !t.inlineLink);
  const under24 = pool.filter((t) => small(t) && pool.some((u) => u !== t
    && (gap(t, u) < 12 || (small(u) && Math.hypot(u.cx - t.cx, u.cy - t.cy) < 24))));
  const fmt = (t) => `${t.label} ${Math.round(t.w)}x${Math.round(t.h)}`;
  const out = { targets_checked: pool.length, targets_under_24: under24.length, targets_under_24_examples: under24.slice(0, 5).map(fmt) };
  if (touch) {
    const underT = pool.filter((t) => t.w < touch || t.h < touch);
    out[`targets_under_${touch}`] = underT.length;
    out[`targets_under_${touch}_examples`] = underT.slice(0, 5).map(fmt);
  }
  return out;
}

function summarise(f) {
  const fails = f.text.filter((t) => t.ratio < t.min).sort((a, b) => a.ratio - b.ratio);
  const lowest = f.text.reduce((lo, t) => (!lo || t.ratio < lo.ratio ? t : lo), null);
  const describe = (t) => `${t.ratio}:1 (needs ${t.min}) ${t.where} "${t.sample}" ${t.fg} on ${t.bg}, ${t.size}px${t.via === 'pixels' ? ', from pixels' : ''}`;
  const unmeasured = Object.values(f.unmeasured).reduce((a, b) => a + b, 0);
  return {
    text_nodes: f.text.length + unmeasured + f.exempt + f.covered,
    contrast_measured: f.text.length,
    contrast_from_pixels: f.text.filter((t) => t.via === 'pixels').length,
    contrast_failures: fails.length,
    lowest_contrast: lowest ? lowest.ratio : null,
    lowest_contrast_where: lowest ? describe(lowest) : null,
    contrast_failure_examples: fails.slice(0, 5).map(describe),
    contrast_unmeasured: unmeasured,
    contrast_unmeasured_reasons: f.unmeasured,
    contrast_exempt_disabled: f.exempt,
    contrast_skipped_covered: f.covered,
    ...targetFacts(f.targets),
    images_missing_alt: f.noAlt,
  };
}

const browser = await launch(chromium);
const results = [];
for (const it of items) {
  const src = resolve(outDir, it.html);
  const r = { file: it.html, viewport: `${it.width}x${it.height}@${it.dpr}`, status: 'ok', method: 'evals/tools/facts.mjs' };
  results.push(r);
  if (!existsSync(src)) { r.status = 'missing'; continue; }
  let page;
  try {
    let height;
    ({ page, height } = await preparePage(browser, it, src));
    const { count } = frameCount(it, height);
    for (let i = 0; i < count; i++) {
      await scrollTo(page, i * it.height);
      await page.waitForTimeout(250);
      await settle(page);
      await page.evaluate(markClickThrough);
      const hit = await page.addStyleTag({ content: HIT_ALL });
      const pending = await page.evaluate(measureFrame);
      await hit.evaluate((node) => node.remove());
      if (pending) {
        const hide = await page.addStyleTag({ content: HIDE_TEXT });
        const png = await page.screenshot();
        await hide.evaluate((node) => node.remove());
        await page.evaluate(resolvePending, png.toString('base64'));
      }
    }
    const f = await page.evaluate(() => { const { lib, seen, pending, ...rest } = window.__facts; return rest; });
    Object.assign(r, { frames_measured: count, ...summarise(f),
      horizontal_overflow: await page.evaluate((w) => document.documentElement.scrollWidth > w, it.width) });
  } catch (e) {
    r.status = 'error';
    r.error = String(e.message).split('\n')[0];
  }
  if (page) await page.close();
}
await browser.close();

if (mdLabel) {
  const missing = results.filter((r) => r.status === 'missing').map((r) => r.file);
  const lines = [`${mdLabel}: ${results.length - missing.length} of ${results.length} files present${missing.length ? ` (missing: ${missing.join(', ')})` : ''}.`];
  for (const r of results) {
    if (r.status !== 'ok') { lines.push(`- ${r.file}: ${r.status}${r.error ? ` (${r.error})` : ''}.`); continue; }
    let s = `- ${r.file} (${r.viewport}): text below AA: ${r.contrast_failures} of ${r.contrast_measured} measured text nodes`;
    if (r.contrast_from_pixels) s += ` (${r.contrast_from_pixels} over images or gradients, measured from pixels)`;
    if (r.contrast_failures) s += `, lowest ${r.contrast_failure_examples[0]}`;
    if (r.contrast_unmeasured) s += `; ${r.contrast_unmeasured} not measurable (${Object.keys(r.contrast_unmeasured_reasons).join(', ')})`;
    s += `. Targets under 24 px that fail the spacing exception: ${r.targets_under_24} of ${r.targets_checked}`;
    if (r.targets_under_24) s += ` (${r.targets_under_24_examples.join('; ')})`;
    if (touch) s += `; under ${touch} px: ${r[`targets_under_${touch}`]}`;
    s += `. Images without alt: ${r.images_missing_alt}. Horizontal overflow: ${r.horizontal_overflow ? 'yes' : 'no'}.`;
    lines.push(s);
  }
  lines.push('Method: evals/tools/facts.mjs; targets are counted only where marked up as interactive, so they are a lower bound.');
  console.log(lines.join('\n'));
} else {
  console.log(JSON.stringify(results, null, 2));
}
process.exit(results.every((r) => r.status === 'ok') ? 0 : 1);
