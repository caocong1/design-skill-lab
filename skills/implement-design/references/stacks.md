---
title: Stack notes for the implementer
evidence: digest
sources: [web-baseline-2026, apple-hig-liquid-glass, apple-hig-bars, material-3-expressive, material-motion-tokens, harmonyos-design, wechat-miniprogram-design-guidelines, fluent-2, dtcg-2025-10, mcp-apps, openai-apps-sdk-ui, vercel-web-interface-guidelines, emil-kowalski-animation, anthropic-design-skills, cjk-font-licensing, jlreq, ant-design-spec]
reviewed: 2026-11-01
review_by: 2027-01-30
---

# Stack notes

How a finished design lands in each stack. Versions and APIs are perishable: confirm them against the
host's installed versions (lockfile first). Kit and tooling picks without a source id are practice.
Design numbers live in the linked owner files; this one keeps the API names. Design side: [platforms](../../design-studio/references/platforms/README.md),
[materials](../../design-studio/references/fundamentals/materials.md); layout and bars per toolkit:
[portable-mockups](../../design-studio/references/fundamentals/portable-mockups.md). Libraries: `design-studio/scripts/catalog.py find <stack> --domain code`.

## Every stack: where things land

| Stack | Tokens live in | Modes | Units | Screenshot and regression tooling |
| --- | --- | --- | --- | --- |
| Web | CSS custom properties on `:root` | `[data-theme]` + `prefers-color-scheme`, `color-scheme` | px, rem | Playwright `toHaveScreenshot`; Storybook + a snapshot service |
| Tailwind v4 | `@theme` in CSS | `@custom-variant dark` | as web | as web |
| Flutter | `ThemeData` + `ThemeExtension` | `theme`, `darkTheme`, `highContrastTheme` | logical px | `matchesGoldenFile` goldens |
| SwiftUI / UIKit | asset-catalogue colours, text styles | Any / Dark + High Contrast variants | pt | Xcode previews, `xcrun simctl io booted screenshot`, snapshot tests if present |
| Compose | `MaterialTheme` (colour, type, shapes, motion) + `CompositionLocal` | light / dark schemes, dynamic colour optional | dp, sp | Compose Preview Screenshot Testing, Paparazzi, Roborazzi |
| ArkUI | `resources/base/element/*.json` + qualifier folders, `$r()` | `dark/` qualifier | vp, fp | DevEco previewer per breakpoint, device screenshots |
| Mini-program | CSS variables on `page` | `"darkmode": true` + `theme.json` | rpx (750 = width), px hairlines | real devices; `miniprogram-automator` screenshots |
| WinUI | `ThemeDictionaries` resources | Light / Dark / HighContrast | epx | the app's UI tests; no standard snapshot tool |
| Electron / Tauri | CSS custom properties | follow the OS appearance | px | Playwright against the web layer |

## System components by stack

Parts the spec marks SYSTEM. Bars, tab bars and navigation containers are in portable-mockups;
web overlays and form controls are in the web primitives table below.

| The spec says | SwiftUI | Compose | Flutter | ArkUI | WeChat mini-program |
| --- | --- | --- | --- | --- | --- |
| sheet | `.sheet` + `.presentationDetents` | `ModalBottomSheet` | `showModalBottomSheet` | `bindSheet` | kit popup (`van-popup`, `t-popup`); `wx.showActionSheet` for a plain list |
| dialog, alert | `.alert`, `.confirmationDialog` | `AlertDialog` | `showDialog` + `AlertDialog.adaptive` | `promptAction.showDialog`, `@CustomDialog` | `wx.showModal` |
| toast, snackbar | none on iOS: build the overlay the design draws | `SnackbarHost` + `Snackbar` | `ScaffoldMessenger.showSnackBar` | `promptAction.showToast` | `wx.showToast` (1.5 s; never for errors) |
| menu, select | `Menu`, `Picker` | `DropdownMenu`, `ExposedDropdownMenuBox` | `MenuAnchor`, `DropdownMenu` | `bindMenu`, `Select` | `picker` |
| switch | `Toggle` | `Switch` | `Switch.adaptive` | `Toggle({ type: ToggleType.Switch })` | `switch` |
| segmented control | `Picker` + `.pickerStyle(.segmented)` | connected `ButtonGroup` (material3 1.5); M3 Expressive retires `SegmentedButton` | `SegmentedButton`, `CupertinoSlidingSegmentedControl` | `SegmentButton` | kit tabs (`van-tabs`, `t-tabs`) |
| search | `.searchable`; `Tab(role: .search)` | `SearchBar`, `DockedSearchBar` | `SearchAnchor` | `Search` | kit search (`van-search`, `t-search`) |
| date, time | `DatePicker` | `DatePicker`, `TimePicker` | `showDatePicker`, `CupertinoDatePicker` | `DatePicker`, `TimePicker` | `picker mode="date"` / `"time"` |

## Token files (DTCG 2025.10)

- Sources are `*.tokens.json` plus a `*.resolver.json` whose modifiers carry theme, contrast and
  density. Which tool reads what, and how each builds the permutations: design-studio's
  [token-formats](../../design-studio/references/process/token-formats.md) section 6.
- DTCG has no spring type. Springs arrive in `$extensions` or as paired numbers; map them to the
  platform's spring API, and to a curve only where the platform has no springs.
- A DTCG `px` means pt on iOS, dp on Android, vp on HarmonyOS; `rem` becomes 16 sp where there is no rem.
  Generated files are build output: edit the source, regenerate. Design side: [system](../../design-studio/references/process/system.md).

## Web

### Native primitives to prefer

Status for each row, dated, and what "Baseline YYYY" means for your users: design-studio's
[web](../../design-studio/references/platforms/web.md) section 4. Read the host's browser matrix
(browserslist, in-app WebViews) and gate recent rows with `@supports` or a feature check.

| Need | Use | Fallback and traps |
| --- | --- | --- |
| Menu, toggletip, picker, non-modal panel | `popover` (`auto` light-dismiss or `manual`) | top layer, Esc and focus return come free. Hover tooltips still need JS and must meet WCAG 1.4.13 |
| A button opens or closes a dialog or popover | `command` + `commandfor` | a click handler for older engines |
| Modal | `<dialog>` + `showModal()` | never rely on `closedby`: keep a close button and Esc |
| Tooltip, menu, coach-mark placement | anchor positioning + `position-try-fallbacks` | spec and test the fallback order; `position-visibility` and animating anchored elements are enhancement; older engines get a JS positioner behind `@supports (anchor-name: --a)` |
| State and shared-element transitions | same-document view transitions | skip under reduced motion; cross-document (MPA) and element-scoped transitions are enhancement only |
| Enter from `display: none` | `@starting-style` + `transition-behavior: allow-discrete` | exits out of `display: none` must degrade to an instant hide |
| Auto-growing textarea, chat composer | `field-sizing: content` + `max-height` | JS autosize for older engines |
| Light and dark tokens | `color-scheme` + `light-dark()` | older engines need the light restatement under `@supports not` (tokens.css starter; when to keep it: web section 4) |
| Hover, pressed, subtle derivatives | relative colour `oklch(from var(--c) ...)`, `color-mix()` | OKLCH is safe everywhere |
| Text colour on a fill | `contrast-color()` | black or white only: compute the pairs yourself |
| Component-scoped styles | `@scope` | if the host already scopes (CSS modules, Vue `scoped`), keep that |
| A component responds to its container | size container queries; style queries `@container style(--x: y)` | never depend on scroll-state queries |
| Staggers and distributions | `sibling-index()`, `sibling-count()` | static delays, or none |
| Optical centring in buttons and badges | `text-box: trim-both cap alphabetic` | check the render in Firefox |
| A designed native select | `appearance: base-select`, `::picker(select)` | the classic control must still look right; always set `background-color` and `color` on `<select>` (Windows dark mode) |
| Animated accordion | `::details-content`, exclusive `<details name>` | - |

Keep out of production: `if()`, `@function`, `interpolate-size` / `calc-size()`, `corner-shape`,
scroll-state queries, `::scroll-marker` carousels, masonry, and scroll-driven animation as load-bearing
motion. Design-side capability table: [web](../../design-studio/references/platforms/web.md).

### Implementation rules

- `color-scheme`, `theme-color`, safe-area insets, `dvh` / `svh` and mobile input size: [web](../../design-studio/references/platforms/web.md)
  section 2. Layout traps: `min-width: 0` on flex children that truncate; `scrollbar-gutter: stable`.
- Type: `text-wrap: balance` on headings (`pretty` is enhancement); `font-variant-numeric: tabular-nums`
  in tables; metric-matched fallback fonts.
- CJK: set `lang` on the element (`zh-Hans`, `ja`): line breaking and glyph choice depend on it.
  `line-break: strict` for UI copy. `text-autospace: normal` / `no-autospace` natively; its finer values
  and `text-spacing-trim` are enhancement (status: web section 4). Rules: [cjk-typography](../../design-studio/references/fundamentals/cjk-typography.md).
- Locale through `Intl.*`, never hand-formatted. SSR: output that depends on time, locale or randomness
  matches between server and client; inputs keep focus and value through hydration.
- Images: `width` / `height` or `aspect-ratio`, `srcset` / `sizes`, lazy below the fold. A muted,
  looping, `playsinline` `<video>` instead of a GIF.
- Motion ladder: CSS transition > `@starting-style` (entry) > CSS animation > WAAPI > a library such as
  Motion (springs, layout, exit, gestures). Motion's `x` / `y` / `scale` shorthands are not
  hardware-accelerated: pass a full `transform`. Never drive children through a CSS variable on the parent.
- Screenshot tests: fixed viewport and DPR, `document.fonts.ready`, animations off, dynamic regions masked.

### Tailwind CSS v4

- Tokens in CSS: `@theme { --color-surface: ...; --radius-card: ...; }` generates `bg-surface` and
  `rounded-card`. For modes, keep semantic variables on `:root` and `[data-theme=dark]`, and map them
  with `@theme inline { --color-surface: var(--surface); }`.
- Once tokens exist, remove the raw palette (`--color-*: initial;` in `@theme`) and ban arbitrary values
  (`p-[13px]`, `text-[#1a1a1a]`). Attribute dark mode: `@custom-variant dark (&:where([data-theme=dark],
  [data-theme=dark] *));`.
- Check the major first. v4 targets Safari 16.4+, Chrome 111+, Firefox 128+; hosts serving older engines
  or old in-app WebViews stay on v3.4 (`tailwind.config.js`). v4 loads a JS config through `@config`.

### React, Vue and enterprise kits

Behaviour from the kit or a headless layer; the look from tokens through the kit's theme API, mapped once.

| Kit | Theme API | Notes |
| --- | --- | --- |
| shadcn/ui, shadcn-vue | CSS variables in the global stylesheet | copy-in code: retheme every variable; the stock neutral theme is itself a default, never ship it; keep local edits consistent across components |
| Radix, Base UI, React Aria, Ark UI, Reka UI | none (headless) | behaviour and accessibility; all styling from tokens |
| MUI | `createTheme` + `ThemeProvider`, CSS variables, `colorSchemes` | component overrides in the theme's `components`, not `sx` everywhere |
| Ant Design, Ant Design Vue | `ConfigProvider theme`: seed and map `token`, `components`, `algorithm` (dark, compact); antd 6 emits CSS variables by default and styles slots with `classNames` / `styles` | locale through `ConfigProvider`; read `ant.design/design.md` (6.5+) |
| Element Plus | `--el-*` variables; SCSS `@forward ... with (...)` for the palette; dark via `html.dark` + its dark variables | |
| TDesign, Semi, Arco | their CSS variables (`--td-*`, `--semi-*`) or theme tools | TDesign spans Vue, React, mini-program and Flutter |
| Naive UI | `n-config-provider` `theme-overrides`, `darkTheme` | |
| Nuxt UI | `app.config` colours + Tailwind v4 `@theme` | |
| Fluent UI React v9 | `FluentProvider` with a brand-ramp theme; `tokens.*` in styles | Office add-ins and M365 hosts; code tokens differ from the Fluent site (radius Large 6 px in code, 8 on the site): the code ships |
| Vant, Vant Weapp | `--van-*` variables, `ConfigProvider` | mobile H5 and mini-program |

- A component the kit cannot express: wrap or build that one on primitives, and say so. Kit components
  keep their behaviour (validation, virtual scroll, fixed columns); density, spacing and locale go
  through the kit's tokens and locale provider (check date, number and pagination strings).
- React: continuously changing values (pointer, scroll) in motion values or CSS, not in state. Vue:
  `<Transition>` / `<TransitionGroup>` driven by the motion tokens.

### Agent hosts and artifacts

- MCP Apps widgets (Claude, ChatGPT, VS Code, M365 Copilot and others): build on the MCP Apps bridge
  (`@modelcontextprotocol/ext-apps`: `App`, `applyHostStyleVariables`, `applyHostFonts`). ChatGPT's
  `window.openai` is only for its extras, behind feature detection.
- Host rules to build to (a fallback per host variable, `prefersBorder`, `safeAreaInsets`, the display
  modes `inline`, `fullscreen` and `pip`, `_meta.ui.csp` origins, the resource URI as a cache key):
  [embedded-hosts](../../design-studio/references/platforms/embedded-hosts.md) section 3. Tool
  arguments can arrive only after the user approves: build that pending state.
- Single-file artifact hosts: build with Vite or Parcel, then inline everything into one HTML file.

## Flutter

- `ThemeData(colorScheme:, textTheme:, ...)` with component themes (`FilledButtonThemeData`, ...) and a
  `ThemeExtension` for custom roles (status, spacing, motion); no literal colours or paddings in widgets.
- Adaptive: `LayoutBuilder` / `MediaQuery.sizeOf` with Material's breakpoints named
  ([layout-and-spacing](../../design-studio/references/fundamentals/layout-and-spacing.md#breakpoints));
  `SafeArea`; `NavigationBar` > `NavigationRail` (extended) by width, never a drawer.
- M3 Expressive: Material lists Flutter as unavailable for physics motion. Toolbars, button groups, split
  button, FAB menu: use them only if the installed Material library has them; otherwise build from
  primitives with the tokens, drive springs with `SpringSimulation` from the token values, report the gap.
- Liquid Glass: Flutter paints its own widgets, Cupertino included, so OS glass is not inherited. Read the
  installed release's Cupertino notes, then pick and record one: Cupertino as it ships, native bars via
  platform views (costly), or the handoff's fallback. Never `BackdropFilter` spread around as fake glass.
- Test the largest `MediaQuery.textScalerOf`; honour `MediaQuery.disableAnimationsOf`. Bundle fonts with
  their licence; set `fontFamilyFallback` for CJK, or Chinese falls to an arbitrary system face. Goldens
  per component and screen at fixed sizes, themes and text scales, with the real fonts loaded in the test
  setup (else placeholder boxes). One icon family: its package or `flutter_svg`.

## SwiftUI and UIKit (iOS, iPadOS, macOS 26-27)

- Colours in the asset catalogue with light, dark and increased-contrast variants; never hard-code
  system colour values (they change between releases). Text styles, or custom fonts with
  `relativeTo:` for Dynamic Type; SF Symbols at the text's weight; `symbolEffect` for state changes.
- System containers first (`NavigationStack`, `TabView`, toolbars, sheets, `List`): built with a current SDK they
  adopt Liquid Glass; never count on `UIDesignRequiresCompatibility`. Lay out by size class, never by device or
  orientation; test in Xcode's Device Hub. What each release changed, and the glass, tint and toolbar
  rules: [ios](../../design-studio/references/platforms/ios.md).

| The design says | SwiftUI | UIKit / AppKit |
| --- | --- | --- |
| glass on a custom control (functional layer only) | `.glassEffect(_:in:)` with `Glass.regular`, `.clear`, `.identity`, `.tint(_:)`, `.interactive()` | `UIGlassEffect`, `NSGlassEffectView` |
| neighbouring glass shapes that merge | `GlassEffectContainer` | - |
| glass buttons, one prominent action | `.buttonStyle(.glass)`, `.buttonStyle(.glassProminent)` | bar button item `.prominent` style |
| toolbar groups (at most three) | `ToolbarItemGroup`, `ToolbarSpacer(.fixed)`; 27: `visibilityPriority`, `ToolbarOverflowMenu`, `topBarPinnedTrailing` | `fixedSpace(_:)` |
| tab bar minimises on scroll, with an accessory | `.tabBarMinimizeBehavior(.onScrollDown)`, `.tabViewBottomAccessory` | - |
| search tab at the trailing end; prominent tab (27) | `Tab(role: .search)`; `TabRole.prominent` | `UISearchTab`; `prominentTabIdentifier` |
| iPad tab bar that becomes a sidebar | `.tabViewStyle(.sidebarAdaptable)` | - |
| navigation bar hides on scroll (27) | `.toolbarMinimizationBehavior(.onScrollDown, for: .navigationBar)` | `navigationItem.navigationBarMinimization` |
| edge between floating bars and content | `.scrollEdgeEffectStyle(_:for:)`; custom bars via `safeAreaBar` | - |
| image continues under the sidebar | `.backgroundExtensionEffect()` | `UIBackgroundExtensionView`, `NSBackgroundExtensionView` |
| concentric corners | `ConcentricRectangle`, `rect(corners:isUniform:)` | `UICornerConfiguration`; AppKit 27 `.containerConcentric` |

- iOS 27 API names changed after WWDC26: take them from the installed SDK. No glass in the content
  layer, none on glass, no custom blur as glass; tint only the primary action; a title on every
  toolbar item. On iOS 27 revisit `.soft` / `.hard` scroll-edge overrides.
- Check with Reduce Transparency, Increase Contrast and the iOS 27 transparency slider changed. Previews
  for every state, size class, colour scheme and Dynamic Type size.
- macOS traps (2026-11 host): `.shadow` on a whole panel shadows every subview onto it (neighbours'
  text fell below 4.5:1): shadow the background shape or `.compositingGroup()` first. `Table` column
  visibility and widths: `TableColumnCustomization` defaults set once in `init`, ideal widths under the
  narrowest window; never scroll or change table state in the update that swaps its rows (`.task(id:)`).
  No `fixedSize(vertical:)` on wrapping text without a minimum width (one character per line). Shots:
  [render-and-look](../../design-studio/references/process/render-and-look.md) §3.

## Jetpack Compose (Android 16, Material 3 Expressive)

- `MaterialTheme` or `MaterialExpressiveTheme` with colour scheme, typography, shapes and motion scheme
  from the tokens; extra roles through `CompositionLocal`. Decide dynamic colour from the brief.
- Plain `MaterialTheme` gives the standard springs; expressive motion needs `MaterialExpressiveTheme` /
  `MotionScheme.expressive()`. Read springs from `MaterialTheme.motionScheme` (`defaultSpatialSpec()`...),
  never hand-written `spring(...)`; `LocalMotionScheme` was removed in 1.5.0-alpha27.

| material3 | 1.4.0 | 1.5.0 |
| --- | --- | --- |
| 64 dp flexible nav bar `ShortNavigationBar`; rails `WideNavigationRail`, `ModalWideNavigationRail` | yes | yes |
| `MotionScheme.expressive()`, `MaterialExpressiveTheme`, emphasized type styles | internal | yes |
| `HorizontalFloatingToolbar`, `FlexibleBottomAppBar` (docked), `ButtonGroup`, `SplitButtonLayout`, `FloatingActionButtonMenu`, flexible top app bars | no | public, not experimental |
| `MaterialShapes`, `LoadingIndicator`, `AppBarWithSearch` | no | experimental (opt in) |

- Which release is stable, dated: [android](../../design-studio/references/platforms/android.md) (code
  availability). A host on 1.4 with 1.5-only parts in the design: upgrade to 1.5.0 (source-breaking:
  `onValueChange` in `Slider` / `RangeSlider`, and state renames; read its release notes), or build those
  parts from primitives and report the gap. Never swap in a retired pattern (drawer, bottom app bar).
- Views: MDC-Android 1.14.0, the last stable Views release, has the Material3Expressive themes;
  `MotionUtils.resolveThemeSpringForce` reads theme springs (standard values); the FAB menu is unavailable.
- Icons: Material Symbols vector drawables (fonts.google.com/icons), not `material-icons`. Adaptive: the
  same breakpoints (link under Flutter), `currentWindowAdaptiveInfo()`, edge-to-edge with insets,
  predictive back; dp for sizes, sp for text; test font scale 2.0.

## HarmonyOS (ArkUI, ArkTS)

- Colours and sizes in `resources/base/element/*.json` with qualifier folders (`dark/`, device type),
  referenced as `$r('app.color.surface')`. Use system resources (`$r('sys.color.font_primary')`) where the
  design uses system roles; material `colorInvert` only flips those. vp for layout, fp for text (fp
  follows the user's font scale).
- Design numbers (breakpoints, material level per role, bar sizes, the API level each part needs):
  [harmonyos](../../design-studio/references/platforms/harmonyos.md).
- Breakpoints by window, not device: `getWindowWidthBreakpoint()` and `getWindowHeightBreakpoint()`.
  `GridRow`'s own defaults stop at 320 / 600 / 840 vp: add the design's wider breakpoint.
- 沉浸光感 (Immersive Light): set the design's level (`uiMaterial.ImmersiveStyle`) with
  `uiMaterial.ImmersiveMaterial` + `systemMaterial()`, or HDS `hdsMaterial` (`ADAPTIVE`), plus its edge
  treatment. Device tier (`MaterialLevel`) is separate from the level: check `getSystemMaterialTypes()`,
  and build the low-compute fallback the design draws. App switch: `MaterialState` in `module.json5` metadata.
- Bottom tabs: `HdsTabs`, floating or flat; plain `Tabs` blurs with `barOverlap(true)` +
  `barBackgroundBlurStyle` + a translucent `barBackgroundColor`. The HdsTabs default width is not the
  guide's: set the width from the design.
- Immersive pages: `expandSafeArea([SafeAreaType.SYSTEM], [SafeAreaEdge.TOP, SafeAreaEdge.BOTTOM])`.
- Icons: HarmonyOS Symbol (`SymbolGlyph`); the selected tab bounces with `BounceSymbolEffect`. HarmonyOS
  Sans is the system face: use it, never bundle a modified copy.

## WeChat and other mini-programs

- Layout in rpx (750 rpx = screen width), px for hairlines. Custom navigation: the capsule from
  `wx.getMenuButtonBoundingClientRect()`, status bar and safe area from `wx.getWindowInfo()` (not the
  unmaintained `wx.getSystemInfo`). Tokens as CSS variables on `page`; dark mode via `"darkmode": true`
  in `app.json`, a `theme.json` and `@media (prefers-color-scheme: dark)` in WXSS.
- 适老化: read `fontSizeScaleFactor` / `fontSizeSetting` from `wx.getAppBaseInfo()` and scale to the
  factors in [mini-programs](../../design-studio/references/platforms/mini-programs.md); custom
  navigation and tab bars must be adapted by hand.
- Kits (WeUI, Vant Weapp, TDesign) themed through their CSS variables; uni-app and Taro: check how they
  convert rpx and px. Package-size limits: compress images, host large media, don't bundle CJK fonts.
  Skyline renderer: check each CSS feature. Preview on real iOS and Android devices. Alipay (`my.`)
  and Douyin (`tt.`) share the structure; look up their capsule and safe-area APIs.

## Desktop

- Electron and Tauri: system font stack; tokens follow the OS appearance and accent. Custom title bar: drag
  region (`-webkit-app-region: drag`, Tauri `data-tauri-drag-region`), `no-drag` on its controls, room for
  traffic lights and caption buttons, full-screen and maximised states. Native menus, remembered bounds, a
  minimum window, no text selection on chrome; test at 100/125/150% scaling.
- WinUI 3 (Windows App SDK 2.6.5, 2026-11-03; docs say "WinUI" and "WinUI 3"): `Window.SystemBackdrop =
  new MicaBackdrop()` (`BaseAlt` under tabbed title bars) once as the base, transparent layers above;
  `DesktopAcrylicBackdrop` or a `SystemBackdrop` on flyouts; `SystemBackdropElement` for one panel. Radii
  `ControlCornerRadius` 4, `OverlayCornerRadius` 8; `TitleBar` has drag regions (its height and the rest:
  [desktop](../../design-studio/references/platforms/desktop.md)). Microsoft's agent plugin:
  `winui@winappcli`, marketplace `microsoft/WinAppCli` (Claude Code, Copilot CLI, Codex).
- No simulator or preview (egui and other immediate-mode GUIs): shoot an offscreen render with services
  stubbed, at the design's logical size and scale, never an app joined to a live network or account;
  egui: `egui_kittest` (`wgpu` + `snapshot`, `Harness::snapshot`; 0.36, 2026-10). Name the harness.

## Assets and fonts

- Assets come from the handoff's manifest (`handoff.json` `assets`) in the formats, scales and player
  versions it names; never re-export, substitute or drop a provenance record.
- Fonts ship with their licence file. Before you subset, convert, self-host or bundle one, check that
  exact step: CJK faces in the matrix in [cjk-typography](../../design-studio/references/fundamentals/cjk-typography.md)
  (vendor "free" faces are never subset or converted, and some may not be self-hosted or bundled even
  unmodified), the rest in [licensing](../../design-studio/references/fundamentals/licensing.md). Build in the
  renames and in-app notices they require.
