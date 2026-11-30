#!/usr/bin/env python3
"""Regression tests for skills/design-studio/scripts/color_tools.py.

  scripts/test-color-tools.py              exit 0 = every case passes
  scripts/test-color-tools.py <script>     run the cases against another copy (each fails on 0.20.0)

Each case names the defect it guards. Expected numbers come from Chromium where a browser decides
(token cascade, color-mix()), and from the WCAG and CSS Color definitions elsewhere.
Stdlib only; CI runs it on Linux and Windows.
"""
import json
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
SCRIPT = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / 'skills/design-studio/scripts/color_tools.py'
TEMPLATE = ROOT / 'skills/design-studio/templates/tokens.css'
TMP = pathlib.Path(tempfile.mkdtemp(prefix='color-tools-test-'))


ENV = dict(os.environ, PYTHONIOENCODING='utf-8')     # the tables print '·'; Windows consoles default to cp1252


def run(*args):
    return subprocess.run([sys.executable, '-B', str(SCRIPT), *args], capture_output=True, text=True,
                          encoding='utf-8', env=ENV)


def css(name, text, encoding='utf-8'):
    path = TMP / name
    path.write_bytes(text.encode(encoding) if isinstance(text, str) else text)
    return str(path)


def matrix(text, *flags):
    """(completed process, parsed --json report) for token CSS text, or for a path to a token file."""
    path = str(text) if isinstance(text, pathlib.Path) else css('tokens.css', text)
    done = run('matrix', '--from', path, '--json', *flags)
    assert 'Traceback' not in done.stderr, done.stderr
    return done, (json.loads(done.stdout) if done.stdout.strip() else None)


def cells(report, mode, role):
    """{column: (ratio, pass)} for one role, or None when the role has no row."""
    for row in report['modes'][mode]['rows']:
        if row['role'] == role:
            return {c['bg']: (c['ratio'], c['pass']) for c in row['cells'] if c}
    return None


def row_hex(report, mode, role):
    return next((r['hex'] for r in report['modes'][mode]['rows'] if r['role'] == role), None)


# --- matrix --from: which blocks make up the default theme -------------------------------------------

def case_prefers_contrast_block_is_a_variant():
    """A @media (prefers-contrast: more) block replaced the default theme, hiding its failures."""
    done, rep = matrix(""":root { --bg: #ffffff; --text: #111827; --text-muted: #9ca3af; --border-strong: #d1d5db; }
@media (prefers-contrast: more) { :root { --text-muted: #374151; --border-strong: #4b5563; } }""")
    assert done.returncode == 1, done.returncode
    for mode in ('light', 'dark'):
        assert cells(rep, mode, '--text-muted') == {'--bg': (2.53, False)}, cells(rep, mode, '--text-muted')
        assert cells(rep, mode, '--border-strong') == {'--bg': (1.47, False)}
    assert rep['skipped_blocks'] == ['@media (prefers-contrast: more)'], rep['skipped_blocks']
    text = run('matrix', '--from', str(TMP / 'tokens.css')).stdout
    assert 'skipped block @media (prefers-contrast: more)' in text, text
    scoped = matrix(TMP / 'tokens.css', '--scope', 'prefers-contrast')[1]
    assert cells(scoped, 'light', '--text-muted') == {'--bg': (10.3, True)}, cells(scoped, 'light', '--text-muted')


def case_forced_colors_and_gamut_blocks_are_variants():
    """forced-colors replaced --focus-ring with Highlight (row dropped); color-gamut replaced the sRGB accent."""
    done, rep = matrix(""":root { --bg: #ffffff; --text: #111827; --focus-ring: #93c5fd;
  --accent: oklch(0.75 0.17 145); --on-accent: #ffffff; }
@media (forced-colors: active) { :root { --focus-ring: Highlight; } }
@media (color-gamut: p3) { :root { --accent: oklch(0.55 0.23 145); } }""")
    assert done.returncode == 1
    assert cells(rep, 'light', '--focus-ring') == {'--bg': (1.8, False)}, cells(rep, 'light', '--focus-ring')
    assert row_hex(rep, 'light', '--accent') == '#5ec966', row_hex(rep, 'light', '--accent')
    assert rep['skipped_blocks'] == ['@media (forced-colors: active)', '@media (color-gamut: p3)'], rep['skipped_blocks']


def case_named_theme_families_are_variants():
    """[data-theme=sunrise] and [data-theme=ocean] were folded into the default theme, last one winning."""
    text = """:root { --bg: #ffffff; --text: #111827; --accent: #2563eb; --on-accent: #ffffff; }
[data-theme="sunrise"] { --accent: #fbbf24; }
[data-theme="ocean"] { --accent: #0369a1; }"""
    done, rep = matrix(text)
    assert done.returncode == 0, done.returncode
    assert row_hex(rep, 'light', '--accent') == row_hex(rep, 'dark', '--accent') == '#2563eb'
    assert rep['skipped_blocks'] == ['[data-theme="sunrise"]', '[data-theme="ocean"]'], rep['skipped_blocks']
    done, rep = matrix(text, '--scope', 'data-theme="sunrise"')
    assert done.returncode == 1 and cells(rep, 'light', '--on-accent') == {'--accent': (1.66, False)}


def case_shared_light_selector_applies_in_dark():
    """`:root, [data-theme=light]` was read as light only, so dark mode lost --link and --focus-ring."""
    done, rep = matrix(""":root, [data-theme="light"] { --bg: #ffffff; --surface: #f4f4f5; --text: #18181b;
  --link: #1d4ed8; --focus-ring: #1d4ed8; }
[data-theme="dark"] { --bg: #09090b; --surface: #18181b; --text: #fafafa; }""", '--mode', 'dark')
    assert done.returncode == 1
    assert cells(rep, 'dark', '--link') == {'--bg': (2.96, False), '--surface': (2.64, False)}, cells(rep, 'dark', '--link')
    assert cells(rep, 'dark', '--focus-ring') == {'--bg': (2.96, False), '--surface': (2.64, False)}


def case_not_dark_selector_is_light():
    """`:root:not([data-theme=dark])` (Pico CSS) was read as dark, so the light theme was never checked."""
    done, rep = matrix("""[data-theme="light"], :root:not([data-theme="dark"]), :host(:not([data-theme="dark"])) {
  --bg: #ffffff; --text: #373c44; --text-muted: #8a919c; }
@media only screen and (prefers-color-scheme: dark) { :root:not([data-theme]) {
  --bg: #13171f; --text: #c2c7d0; --text-muted: #9aa3b2; } }
[data-theme="dark"] { --bg: #13171f; --text: #c2c7d0; --text-muted: #9aa3b2; }""")
    assert done.returncode == 1
    assert cells(rep, 'light', '--text-muted') == {'--bg': (3.17, False)}, cells(rep, 'light', '--text-muted')
    assert row_hex(rep, 'dark', '--text-muted') == '#9aa3b2', row_hex(rep, 'dark', '--text-muted')


def case_tailwind_theme_block_is_read():
    """Tokens in a Tailwind v4 @theme block were ignored: exit 0 with a hint to rename them."""
    done, rep = matrix("""@import "tailwindcss";
@theme { --color-surface: #ffffff; --color-text: #111827; --color-text-muted: #9ca3af; --color-border-strong: #e5e7eb; }
@theme inline { --color-muted: var(--color-text-muted); }""")
    assert done.returncode == 1, done.returncode
    assert cells(rep, 'light', '--color-text-muted') == {'--color-surface': (2.53, False)}
    assert cells(rep, 'light', '--color-border-strong') == {'--color-surface': (1.23, False)}


# --- matrix --from: role names ------------------------------------------------------------------------

M3 = """:root {
  --md-sys-color-surface: #fef7ff; --md-sys-color-surface-variant: #9a95a0;
  --md-sys-color-on-surface: #1d1b20; --md-sys-color-on-surface-variant: #49454f;
  --md-sys-color-inverse-surface: #322f35; --md-sys-color-inverse-on-surface: #605d66;
  --md-sys-color-scrim: #000; --md-sys-color-surface-tint: #6750a4;
  --md-sys-color-primary-fixed: #eaddff; --md-sys-color-primary-fixed-dim: #d0bcff;
  --md-sys-color-on-primary-fixed-variant: #c9b8f0;
}"""


def case_material_roles_pair_by_name():
    """M3: on-surface failed on inverse-surface, scrim and surface-tint (pairs that never occur), while
    inverse-on-surface, surface-variant and on-*-fixed-variant were never checked."""
    done, rep = matrix(M3, '--mode', 'light')
    assert done.returncode == 1
    on_surface = cells(rep, 'light', '--md-sys-color-on-surface')
    assert set(on_surface) == {'--md-sys-color-surface', '--md-sys-color-surface-variant'}, on_surface
    assert on_surface['--md-sys-color-surface-variant'] == (5.83, True), on_surface
    assert cells(rep, 'light', '--md-sys-color-on-surface-variant')['--md-sys-color-surface-variant'] == (3.19, False)
    assert cells(rep, 'light', '--md-sys-color-inverse-on-surface') == {'--md-sys-color-inverse-surface': (2.04, False)}
    fixed = cells(rep, 'light', '--md-sys-color-on-primary-fixed-variant')
    assert fixed == {'--md-sys-color-primary-fixed': (1.4, False), '--md-sys-color-primary-fixed-dim': (1.06, False)}, fixed


def case_angular_material_prefix():
    """--mat-sys-* was not a known prefix: on-surface became a surface and a broken theme exited 0."""
    done, rep = matrix(""":root { --mat-sys-surface: #ffffff; --mat-sys-on-surface: #b0b0b0;
  --mat-sys-primary: #6750a4; --mat-sys-on-primary: #a99bd4; --mat-sys-outline: #e0e0e0; }""", '--mode', 'light')
    assert done.returncode == 1, done.returncode
    assert cells(rep, 'light', '--mat-sys-on-surface') == {'--mat-sys-surface': (2.16, False)}
    assert cells(rep, 'light', '--mat-sys-on-primary') == {'--mat-sys-primary': (2.55, False)}
    assert cells(rep, 'light', '--mat-sys-outline') == {'--mat-sys-surface': (1.32, False)}


def case_text_on_x_inverse_and_disabled():
    """text-on-accent was checked on bg (1.00) but never on accent (1.80); text-inverse failed on bg;
    text-disabled failed although WCAG exempts disabled controls."""
    done, rep = matrix(""":root { --color-bg: #ffffff; --color-bg-inverse: #1f2937; --color-text: #111827;
  --color-text-inverse: #f9fafb; --color-text-on-accent: #ffffff; --color-text-disabled: #9ca3af;
  --color-accent: #93c5fd; }""", '--mode', 'light')
    assert done.returncode == 1
    assert cells(rep, 'light', '--color-text') == {'--color-bg': (17.73, True)}, cells(rep, 'light', '--color-text')
    assert cells(rep, 'light', '--color-text-on-accent') == {'--color-accent': (1.8, False)}
    assert cells(rep, 'light', '--color-text-inverse') == {'--color-bg-inverse': (14.04, True)}
    assert cells(rep, 'light', '--color-text-disabled') == {'--color-bg': (2.53, None)}


def case_bold_is_a_fill_only_on_surfaces():
    """Every *-bold token was a fill with no minimum, so a failing --text-bold exited 0."""
    done, rep = matrix(""":root { --bg: #ffffff; --text: #111111; --text-bold: #999999; --text-link-bold: #999999;
  --color-heading-bold: #999999; --bg-danger-bold: #b91c1c; }""", '--mode', 'light')
    assert done.returncode == 1, done.returncode
    for role in ('--text-bold', '--text-link-bold', '--color-heading-bold'):
        assert cells(rep, 'light', role) == {'--bg': (2.84, False)}, (role, cells(rep, 'light', role))
    assert cells(rep, 'light', '--bg-danger-bold') == {'--bg': (6.47, None)}, cells(rep, 'light', '--bg-danger-bold')


def case_on_as_a_state_is_not_on_x():
    """'on' anywhere in a name made it on-X text: --toggle-on-bg (a surface) failed as text on --bg."""
    done, rep = matrix(""":root { --bg: #ffffff; --text: #111111; --toggle-on-bg: #e5e7eb; --switch-on-bg: #dbeafe; }""",
                       '--mode', 'light')
    assert done.returncode == 0, done.returncode
    assert set(cells(rep, 'light', '--text')) == {'--bg', '--toggle-on-bg', '--switch-on-bg'}, cells(rep, 'light', '--text')
    assert cells(rep, 'light', '--toggle-on-bg') is None


def case_transparent_and_page_only_values():
    """A transparent ui role and currentColor / system-colour roles vanished without a row or a notice."""
    done, rep = matrix(""":root { --bg: #ffffff; --text: #111827; --focus-ring: transparent;
  --border-strong: currentColor; --icon: Canvas; --link: inherit; }""", '--mode', 'light')
    assert done.returncode == 1
    assert cells(rep, 'light', '--focus-ring') == {'--bg': (1.0, False)}
    assert set(rep['skipped']) == {'--border-strong', '--icon'}, rep['skipped']


# --- printed numbers ----------------------------------------------------------------------------------

def case_ratios_round_down():
    """4.4999 printed as 4.50 next to a failing verdict; JSON gave ratio 4.5 with min 4.5 and pass false."""
    out = run('contrast', '#008580', '#ffffff').stdout
    assert out.startswith('#008580 on #ffffff: 4.49:1  AA large text / UI only'), out
    assert '2.99:1  FAIL' in run('contrast', '#0099ff', '#ffffff', '--min', '3').stdout
    assert '6.99:1  AA text' in run('contrast', '#0c6080', '#ffffff').stdout
    assert '| 4.49 FAIL |' in run('matrix', '--fg', '#008580', '--bg', '#ffffff').stdout
    rep = matrix(':root{--bg:#ffffff;--text:#008580;--focus-ring:#0099ff}', '--mode', 'light')[1]
    assert cells(rep, 'light', '--text') == {'--bg': (4.49, False)}
    assert cells(rep, 'light', '--focus-ring') == {'--bg': (2.99, False)}
    cvd = run('cvd', 'a=#3f7b4d', 'b=#635f60', '--type', 'deutan').stdout
    assert 'a ~ b: 0.059 ' in cvd, cvd
    template = run('matrix', '--from', str(TEMPLATE))
    assert template.returncode == 0 and 'skipped block' not in template.stdout, template.stdout
    assert '| --color-text #292929 (text) | 13.57 ok |' in template.stdout, template.stdout


def case_apca_sign_explained():
    """APCA Lc prints negative for light on dark, and --help gave no word on the sign."""
    assert 'negative for light text on a darker' in ' '.join(run('--help').stdout.split())


# --- colour parsing -----------------------------------------------------------------------------------

def case_color_mix_matches_browsers():
    """color-mix() converted operands to clipped sRGB first: no hue drag, hue keywords and `none` ignored,
    out-of-gamut operands clipped before mixing; negative OKLCH chroma was not clamped."""
    chromium = {
        'color-mix(in oklch, oklch(0.55 0.15 260), oklch(0.28 0 0) 10%)': '#4c63b7',
        'color-mix(in oklab, oklch(0.55 0.15 260), oklch(0.28 0 0) 10%)': '#3868b6',
        'color-mix(in oklch, oklch(0.975 0 0) 88%, oklch(0.55 0.2 260))': '#f3e0e9',
        'color-mix(in oklch longer hue, oklch(0.7 0.15 30), oklch(0.7 0.15 90))': '#26a9f1',
        'color-mix(in oklch decreasing hue, oklch(0.7 0.15 30), oklch(0.7 0.15 90))': '#26a9f1',
        'color-mix(in oklch increasing hue, oklch(0.7 0.15 90), oklch(0.7 0.15 30))': '#26a9f1',
        'color-mix(in oklch, oklch(0.7 none 30), oklch(0.5 0.15 90))': '#bf6600',
        'color-mix(in oklab, oklch(0.6 0.4 145), white)': '#59de65',
        'color-mix(in oklch, oklch(0.6 0.1 none), oklch(0.6 0.1 120))': '#798940',
        'oklch(0.5 -0.1 30)': '#636363',
    }
    for colour, want in chromium.items():
        done = run('convert', colour)
        got = done.stdout.split(': ', 1)[-1].split()[0] if done.returncode == 0 else done.stderr.strip()
        assert got == want, f'{colour}: {got}, Chromium {want}'


def case_scale_grey_has_no_hue():
    """scale --format css wrote achromatic steps as oklch(L 0.000 89.9), whose hue drags color-mix(in oklch)."""
    out = run('scale', '#808080', '--neutral', '--format', 'css').stdout
    assert '--brand-50: oklch(0.975 0.000 none); /* #f7f7f7 */' in out, out


def case_malformed_input_exits_2():
    """Malformed colours and token files crashed with a traceback and exit 1, the code for a failing pair."""
    for args in (('contrast', 'color()', '#fff'), ('contrast', 'color(/ 0.5)', '#fff'),
                 ('contrast', 'color-mix(in srgb, , blue)', '#fff'), ('convert', 'color()')):
        done = run(*args)
        assert done.returncode == 2 and 'Traceback' not in done.stderr, (args, done.returncode, done.stderr)
    for body in ('light-dark(#111)', 'light-dark()', 'light-dark(#111, #eee, #000)'):
        done, rep = matrix(f':root {{ --bg: #fff; --text-muted: #595959; --text: {body}; }}')
        assert done.returncode == 0 and 'light-dark() needs two colours' in rep['skipped']['--text'], (body, done.stdout)
    for encoding in ('latin-1', 'utf-16'):
        done = run('matrix', '--from', css(f'{encoding}.css', ':root { --text: #111; /* café */ }', encoding))
        assert done.returncode == 2 and 'Traceback' not in done.stderr and 'not UTF-8' in done.stderr, done.stderr


def case_no_pair_to_check_exits_2():
    """A file with no pair to check (empty, no surface, only unchecked roles) exited 0, the code for a pass."""
    for text in ('', ':root { --text: #111; }', ':root { --bg: #fff; --border: #ccc; --accent: #06c; }',
                 '@media (prefers-contrast: more) { :root { --bg: #fff; --text: #000; } }'):
        done, rep = matrix(text)
        assert done.returncode == 2 and 'nothing was verified' in done.stderr and rep, (text, done.returncode, done.stderr)
    assert matrix(':root { --bg: #fff; --text: #111; }')[0].returncode == 0
    assert matrix(':root { --bg: #fff; --text: #999; }')[0].returncode == 1


CASES = [v for k, v in list(globals().items()) if k.startswith('case_')]


def main():
    failed = 0
    for case in CASES:
        try:
            case()
            print(f'PASS {case.__name__[5:]}')
        except Exception as error:     # an AssertionError, or a crash in the script under test
            failed += 1
            print(f'FAIL {case.__name__[5:]}: {case.__doc__.splitlines()[0].strip()}\n     {type(error).__name__}: {error}'[:900],
                  file=sys.stderr)
    if failed:
        print(f'\n{failed} of {len(CASES)} color_tools.py cases failed ({SCRIPT}).', file=sys.stderr)
        return 1
    print(f'\nOK  all {len(CASES)} color_tools.py cases pass.')
    return 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    finally:
        shutil.rmtree(TMP, ignore_errors=True)
