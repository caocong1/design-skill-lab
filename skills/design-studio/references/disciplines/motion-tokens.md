---
title: Motion tokens and springs
evidence: digest
sources: [material-motion-tokens, material-3-expressive, emil-kowalski-animation, fluent-2, web-baseline-2026, dtcg-2025-10, apple-motion-springs, harmonyos-motion-curves]
reviewed: 2026-11-01
review_by: 2027-01-30
---

# Motion tokens and springs

Springs first: they retarget from the current position and velocity when interrupted, and one pair
of numbers means the same thing on every platform. Durations and curves remain for CSS moments
nobody interrupts and for systems that are curve-based. Decisions (whether to move, which posture,
reduced motion): [motion](motion.md). Copy the structure; take the values from the posture and the
chosen direction, never because they are listed here.

## 1. One spring, four notations

| Notation | Parameters | Conversion |
| --- | --- | --- |
| physics (Material, Compose, ArkUI) | damping ratio ζ, stiffness k, mass 1 | k = (2π / d)², ζ = 1 - bounce |
| perceptual (SwiftUI, UIKit, Flutter) | duration d, bounce | d = 2π / √k, bounce = 1 - ζ (ζ ≤ 1; overdamped ζ > 1 gives bounce = 1/ζ - 1) |
| peak overshoot | - | e^(-ζπ / √(1 - ζ²)); none at ζ = 1 |
| CSS | `<T> linear(...)` | the spring sampled over its settle time T (within 0.1% of travel for good); T is 1.3-1.7 x d |

The perceptual d is how long the motion feels; T is how long CSS must run to land without a jump.
The curve's shape depends only on ζ, so one `linear()` per damping ratio serves every stiffness;
only T changes.

```text
Compose      spring(dampingRatio = ζ, stiffness = k); in Material apps read MaterialTheme.motionScheme
SwiftUI      .spring(duration: d, bounce: b) (defaults 0.5 s, 0); presets .smooth / .snappy / .bouncy;
             .default is a critically damped spring (response 0.55) since iOS 17, easeInOut before
UIKit        UIView.animate(springDuration: d, bounce: b) { ... }
Flutter      SpringDescription.withDurationAndBounce(duration: d, bounce: b)
             (older SDKs: SpringDescription(mass: 1, stiffness: k, damping: 2ζ√k))
ArkUI        curves.springMotion(response: d, dampingFraction: ζ) (defaults 0.55, 0.825);
             responsiveSpringMotion (0.15, 0.86) while a finger drags; duration is ignored
Motion (JS)  { type: "spring", stiffness: k, damping: 2ζ√k, mass: 1 }. Its visualDuration is scaled
             by 1.2 internally (visualDuration = d / 1.2) and its default bounce is not 0.
CSS          transition: transform <T> linear(...); a retarget restarts the curve (no velocity hand-off)
DTCG         no spring type: see §6
```

Library defaults were read in their current sources on 2026-09-27 (SwiftUI docs, Flutter API, Motion
`main`) and re-checked against Apple's and Huawei's references on 2026-11-01; check the installed
version before relying on them.

## 2. The springs

| Spring | ζ | k | d | Bounce | Overshoot | CSS T |
| --- | --- | --- | --- | --- | --- | --- |
| M3 standard, fast spatial | 0.9 | 1400 | 168 ms | 0.1 | 0.15% | 224 ms |
| M3 standard, default spatial | 0.9 | 700 | 237 ms | 0.1 | 0.15% | 317 ms |
| M3 standard, slow spatial | 0.9 | 300 | 363 ms | 0.1 | 0.15% | 484 ms |
| M3 expressive, fast spatial | 0.6 | 800 | 222 ms | 0.4 | 9.5% | 360 ms |
| M3 expressive, default spatial | 0.8 | 380 | 322 ms | 0.2 | 1.5% | 435 ms |
| M3 expressive, slow spatial | 0.8 | 200 | 444 ms | 0.2 | 1.5% | 599 ms |
| M3 effects (both schemes), fast / default / slow | 1.0 | 3800 / 1600 / 800 | 102 / 157 / 222 ms | 0 | 0 | 150 / 231 / 327 ms |
| SwiftUI `.smooth` (d 0.5 s) | 1.0 | 158 | 500 ms | 0 | 0 | 735 ms |
| SwiftUI `.snappy` (d 0.5 s) | 0.85 | 158 | 500 ms | 0.15 | 0.6% | 697 ms |
| SwiftUI `.bouncy` (d 0.5 s) | 0.7 | 158 | 500 ms | 0.3 | 4.6% | 819 ms |
| SwiftUI `.default` (iOS 17+, response 0.55) | 1.0 | 131 | 550 ms | 0 | 0 | 808 ms |
| ArkUI `springMotion()` default | 0.825 | 131 | 550 ms | 0.175 | 1.0% | 757 ms |
| ArkUI `responsiveSpringMotion()` default (drag) | 0.86 | 1755 | 150 ms | 0.14 | 0.5% | 209 ms |

- Material ζ and k are data from the Compose token files; d, bounce, overshoot and T are derived
  here. Material says values vary by device class (wearable, phone, tablet); only phone values are
  public. The scheme is chosen per product, never written into the token name.
- **Spatial** springs (position, size, rotation, corner radius) may overshoot. **Effects** springs
  (colour, opacity) never do. A pressed button uses fast spatial for its shape and fast effects for
  its colour.
- **Speed by coverage**: fast for small components (switch, button, chip), default for partial-screen
  motion (menu, sheet, rail), slow for full screen.
- SwiftUI presets take a duration (`.snappy(duration: 0.3)`); scale T by the same factor.
- **How much bounce** (Apple, WWDC23 "Animate with springs"): about 0.15 is barely felt, 0.3 is
  noticeable, and more than about 0.4 is too much for a UI element; when unsure use 0. Start
  critically damped and add overshoot only after a gesture that carried momentum (WWDC18: Now
  Playing uses 100 % damping on a tap, 80 % on a swipe to dismiss). Huawei likewise prefers springs
  for scrolling, paging and gesture exits, and hands the drag's velocity to the release spring.

```css
:root {
  /* Curve shapes, one per damping ratio (generated by the function in §2a) */
  --p-spring-z10: linear(0, 0.005 1.1%, 0.02 2.3%, 0.044 3.6%, 0.082 5.1%, 0.16 7.7%, 0.364 13.8%, 0.463 16.9%, 0.557 20.2%, 0.636 23.4%, 0.706 26.7%, 0.766 30.1%, 0.817 33.7%, 0.86 37.5%, 0.899 42%, 0.93 46.9%, 0.954 52.4%, 0.971 58.6%, 0.983 65.5%, 0.991 73.8%, 1);
  --p-spring-z09: linear(0, 0.006 1.3%, 0.022 2.7%, 0.05 4.2%, 0.091 5.9%, 0.179 8.9%, 0.394 15.5%, 0.493 18.7%, 0.588 22.1%, 0.669 25.4%, 0.736 28.6%, 0.794 31.9%, 0.844 35.4%, 0.885 39%, 0.922 43.3%, 0.95 47.9%, 0.971 53%, 0.986 58.9%, 0.995 65.4%, 1 73.4%, 1);
  --p-spring-z085: linear(0, 0.006 1.3%, 0.023 2.6%, 0.053 4.1%, 0.094 5.7%, 0.188 8.7%, 0.411 15%, 0.515 18.1%, 0.611 21.3%, 0.696 24.5%, 0.765 27.6%, 0.824 30.8%, 0.873 34.1%, 0.913 37.6%, 0.946 41.5%, 0.971 45.7%, 0.988 50.4%, 1 55.8%, 1.006 67.9%, 1);
  --p-spring-z08: linear(0, 0.007 1.4%, 0.025 2.8%, 0.057 4.4%, 0.101 6.1%, 0.2 9.2%, 0.43 15.7%, 0.535 18.8%, 0.635 22.1%, 0.717 25.2%, 0.787 28.3%, 0.845 31.4%, 0.893 34.6%, 0.932 38%, 0.964 41.7%, 0.987 45.7%, 1.003 50.1%, 1.012 55.2%, 1.015 64.8%, 1);
  --p-spring-z07: linear(0, 0.007 1.2%, 0.027 2.4%, 0.06 3.7%, 0.111 5.2%, 0.162 6.5%, 0.222 7.9%, 0.478 13.4%, 0.589 15.9%, 0.696 18.6%, 0.784 21.2%, 0.858 23.8%, 0.919 26.5%, 0.966 29.2%, 1.002 32.1%, 1.022 34.5%, 1.036 37%, 1.043 39.7%, 1.046 42.8%, 1.041 48%, 1.012 62.7%, 1.003 70.5%, 0.998 82.3%, 1);
  --p-spring-z06: linear(0, 0.008 1.3%, 0.031 2.6%, 0.07 4%, 0.123 5.5%, 0.178 6.8%, 0.247 8.3%, 0.527 13.9%, 0.646 16.4%, 0.757 19%, 0.849 21.5%, 0.922 23.9%, 0.983 26.4%, 1.029 28.9%, 1.063 31.6%, 1.079 33.5%, 1.089 35.4%, 1.094 39.6%, 1.081 44.7%, 1.019 58.8%, 0.998 67.1%, 0.991 78%, 1);

  /* Semantic tokens: duration + curve, usable in the transition shorthand. Standard scheme. */
  --motion-spatial-fast: 224ms var(--p-spring-z09);
  --motion-spatial: 317ms var(--p-spring-z09);
  --motion-spatial-slow: 484ms var(--p-spring-z09);
  --motion-effects-fast: 150ms var(--p-spring-z10);
  --motion-effects: 231ms var(--p-spring-z10);
  --motion-effects-slow: 327ms var(--p-spring-z10);
}
/* Expressive scheme for the whole product or one hero moment (effects springs are the same) */
[data-motion-scheme="expressive"] {
  --motion-spatial-fast: 360ms var(--p-spring-z06);
  --motion-spatial: 435ms var(--p-spring-z08);
  --motion-spatial-slow: 599ms var(--p-spring-z08);
}
.menu { transition: transform var(--motion-spatial-fast), opacity var(--motion-effects-fast); }
```

`linear()` is Baseline widely available (since 2026-06-11). A host system that keeps duration and
easing apart ([tokens.css](../../templates/tokens.css)) splits each token into `--duration-*` and
`--ease-*`. Material also publishes cubic-bezier stand-ins for its springs; `linear()` is closer.

### 2a. Any other spring

```js
// "<T> linear(...)" for a CSS transition or animation. Mass 1, from rest, 0 <= zeta <= 1.
function springCSS(zeta, stiffness, eps = 0.001, tol = 0.0025) {
  const w = Math.sqrt(stiffness), wd = w * Math.sqrt(1 - zeta * zeta);
  const x = t => zeta < 1
    ? 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + (zeta * w / wd) * Math.sin(wd * t))
    : 1 - (1 + w * t) * Math.exp(-w * t);
  let T = 0;
  for (let t = 0; t < 5; t += 5e-4) if (Math.abs(x(t) - 1) >= eps) T = t;
  T += 5e-4;
  const pts = Array.from({ length: 1001 }, (_, i) => [i / 1000, i === 1000 ? 1 : x((T * i) / 1000)]);
  const keep = (a, b) => { // Ramer-Douglas-Peucker on the progress error
    let worst = 0, k = -1;
    for (let i = a + 1; i < b; i++) {
      const [p, v] = pts[i], [p0, v0] = pts[a], [p1, v1] = pts[b];
      const d = Math.abs(v - (v0 + ((v1 - v0) * (p - p0)) / (p1 - p0)));
      if (d > worst) { worst = d; k = i; }
    }
    return worst > tol ? [...keep(a, k), ...keep(k, b).slice(1)] : [a, b];
  };
  const idx = keep(0, 1000);
  const stops = idx.map((i, n) => n === 0 ? "0" : n === idx.length - 1 ? "1"
    : `${+pts[i][1].toFixed(3)} ${+(pts[i][0] * 100).toFixed(1)}%`);
  return `${Math.round(T * 1000)}ms linear(${stops.join(", ")})`;
}
// springCSS(0.8, 380) -> "435ms linear(0, 0.007 1.4%, ...)"; from (d, bounce): springCSS(1 - bounce, (2 * Math.PI / d) ** 2)
```

Run it with `node -e` or in the browser console.

## 3. Durations and curves

For CSS moments that are not springs, and for curve-based systems.

| Token | Range | For |
| --- | --- | --- |
| `instant` | 0-50 ms | selection highlight; the press state itself appears within a frame |
| `fast` | 100-160 ms | press scale, hover colour, toggle, tooltip (125-200) |
| `base` | 150-250 ms | dropdown and select, popover, toast, small expand |
| `slow` | 250-400 ms | dialog, drawer, sheet (up to 500 for a large drawer) |
| `deliberate` | 450-700 ms | a full-screen or explanatory transition the user chose to watch |

Exits take 70-80% of the entrance. Most UI motion stays under 300 ms.

```css
:root {
  --ease-out:      cubic-bezier(0.23, 1, 0.32, 1);  /* enter, open, respond (Emil Kowalski) */
  --ease-in-out:   cubic-bezier(0.77, 0, 0.175, 1); /* move from A to B on screen */
  --ease-drawer:   cubic-bezier(0.32, 0.72, 0, 1);  /* iOS-like sheet and drawer */
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);      /* M3 legacy standard */
  --ease-decel:    cubic-bezier(0.05, 0.7, 0.1, 1); /* M3 legacy emphasized enter */
  --ease-accel:    cubic-bezier(0.3, 0, 0.8, 0.15); /* M3 legacy emphasized exit, leaving for good */
}
```

- `linear` only for constant processes (spinner, progress, marquee, hold-to-confirm) and for opacity
  paired with an eased transform. The keyword `ease-in` and `ease-in-out` curves are too weak for UI.
- `cubic-bezier(0.16, 1, 0.3, 1)` is the expo-out that ships in most AI-built pages; choose a curve
  from the personality, not by habit.
- **Material legacy durations**: short 50-200, medium 250-400, long 450-600, extra long 700-1000 ms;
  duration grows with area and travel. Material now treats curves as the fallback to springs.
- **Windows (Fluent)**: direct entrance `cubic-bezier(0,0,0,1)` at 167 / 250 / 333 ms; point to point
  `(0.55,0.55,0,1)` at the same durations; direct exit `(0,0,0,1)` 167 ms, always with a fade; gentle
  exit `(1,0,1,1)` 167 ms; fade 83 ms linear. Fluent web (React v9) durations: 50, 100, 150, 200, 250,
  300, 400, 500 ms.

## 4. Patterns

| Pattern | Spec |
| --- | --- |
| Press | `scale(0.97)` on `:active`, `fast`, ease-out; colour on an effects spring |
| Menu, popover | opacity 0 > 1 and scale 0.95-0.97 > 1 from the trigger, spatial-fast + effects-fast (or <= 150 ms ease-out); usable at once; exit faster, no overshoot |
| Tooltip group | first after a hover delay; neighbours instant with no transition while the group is active |
| Dialog | scrim fade `base`; panel opacity + scale 0.96 > 1 or an 8-16 px rise, `slow` or spatial default; centred, no origin |
| Sheet, drawer | translate from its edge, spatial default or slow, or `--ease-drawer`; draggable ones follow the finger and settle on a spring with the release velocity |
| Toast | 8-16 px from its edge + fade, `base`; stack reflow animated; leaves by the same edge; auto-dismiss pauses on hover and focus. A library toast that runs about 400 ms may keep it ([motion](motion.md) §1) |
| Collapse, expand | `grid-template-rows: 0fr > 1fr` or `::details-content`, `base`; content fades in slightly after |
| List insert, remove, reorder | FLIP or a view transition, spatial default; stagger 30-80 ms capped near 300 ms: `sibling-index()` for a list that enters as a whole, the index within the batch for inserts |
| Skeleton to content | cross-fade `fast`; shimmer slow and faint, or none |
| Page, view | fade-through, or shared axis 8-24 px, spatial slow; a shared element when one object continues |
| Number change | cross-fade or roll the digits, `base`, tabular figures |
| Streaming AI text | lines or chunks fade in over `fast`; nothing moves sideways; scroll stays anchored |

## 5. Platform code

```css
/* Web: origin-aware menu, entry from display:none, a reduced column that is designed */
.menu { transform-origin: var(--transform-origin, top left);
        transition: transform var(--motion-spatial-fast), opacity var(--motion-effects-fast); }
.menu[data-state="closed"] { opacity: 0; transform: scale(0.96); }
dialog[open] { transition: opacity var(--motion-effects), transform var(--motion-spatial),
               display 320ms allow-discrete, overlay 320ms allow-discrete; }
@starting-style { dialog[open] { opacity: 0; transform: translateY(8px) scale(0.98); } }
.list > li { transition-delay: calc(min(sibling-index() - 1, 7) * 40ms); } /* a list entering as a whole */
@media (prefers-reduced-motion: reduce) {
  .menu { transition: opacity 100ms linear; }
  .menu[data-state="closed"] { transform: none; }
}
```

SVG: transform a `<g>` with `transform-box: fill-box; transform-origin: center`. Never
`transition: all`.

```swift
withAnimation(.snappy(duration: 0.3)) { isOpen.toggle() }
.animation(.spring(duration: 0.35, bounce: 0), value: offset)
.transition(.opacity.combined(with: .scale(scale: 0.96, anchor: .topLeading)))
// @Environment(\.accessibilityReduceMotion); pair state changes with .sensoryFeedback
```

```kotlin
// Material: take specs from the theme (check the API is public in your material3 version);
// MaterialExpressiveTheme (material3 1.5.0; status: platforms/android.md) switches to the expressive scheme
val spec = MaterialTheme.motionScheme.fastSpatialSpec<Float>()
val scale by animateFloatAsState(if (pressed) 0.97f else 1f, spec)
AnimatedVisibility(visible, enter = fadeIn() + scaleIn(initialScale = 0.96f), exit = fadeOut())
```

```dart
final spring = SpringDescription.withDurationAndBounce(duration: const Duration(milliseconds: 300));
// implicit widgets first (AnimatedContainer, AnimatedSwitcher); Hero for shared elements;
// MediaQuery.disableAnimationsOf(context) for reduced motion; durations in a ThemeExtension
```

Reduced-motion flags: web `prefers-reduced-motion`; iOS `accessibilityReduceMotion`; Android
"Remove animations" (animator duration scale 0); Flutter `MediaQuery.disableAnimationsOf`; Windows
`UISettings.AnimationsEnabled`.

## 6. Tokens in JSON

DTCG 2025.10 has `duration`, `cubicBezier` and `transition` (duration, delay and timing function all
required), but no spring type and no `linear()`. Keep springs as numbers under `$extensions` with a
reverse-domain key, and the CSS form alongside. Format, resolver and modes:
[system](../process/system.md).

```json
{
  "motion": {
    "spatial-default": {
      "$type": "duration",
      "$value": { "value": 317, "unit": "ms" },
      "$description": "M3 standard default spatial spring; CSS curve --p-spring-z09",
      "$extensions": { "com.example.spring": { "dampingRatio": 0.9, "stiffness": 700 } }
    }
  }
}
```
