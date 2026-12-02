#!/usr/bin/env python3
"""Regression tests for the lab's gates and the generators they run.

  scripts/test-gates.py        exit 0 = every case holds; each FAIL line names the case

Covers scripts/gates.py (G4 frontmatter, dates, budgets, paths; G7; G8; G9), build-research-index.py,
build-catalog.py and collect-feedback.py. Each case copies the repository (binaries as empty files)
into a temp dir and mutates the copy, never the repository. Stdlib only.
"""
import ast
import datetime
import importlib.util
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
TODAY = datetime.date.today()
SKIP_DIRS = {'.git', 'node_modules', '__pycache__', 'test-results', 'dist'}
BINARY = {'.webp', '.png', '.jpg', '.jpeg', '.gif', '.mp4', '.webm', '.woff', '.woff2', '.ttf', '.otf', '.pdf',
          '.zip'}
TMP = pathlib.Path(tempfile.mkdtemp(prefix='test-gates-'))
FAILS = []


def copy_repo(dest):
    """The working tree without .git and caches; binary files become empty files so paths still resolve."""
    for top, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS and not os.path.islink(os.path.join(top, d))]
        out = dest / pathlib.Path(top).relative_to(ROOT)
        out.mkdir(parents=True, exist_ok=True)
        for name in files:
            src = pathlib.Path(top) / name
            if src.suffix.lower() in BINARY:
                (out / name).touch()
            elif not src.is_symlink():
                shutil.copy2(src, out / name)
    return dest


def fixture(name, under=''):
    return copy_repo(TMP / name / under if under else TMP / name)


def run(tree, *args):
    r = subprocess.run([sys.executable, *map(str, args)], cwd=tree, capture_output=True, text=True,
                       encoding='utf-8')
    return r.returncode, r.stdout + r.stderr


def gates(tree, *ids):
    return run(tree, tree / 'scripts/gates.py', *ids)[1]


def edit(path, fn):
    path.write_text(fn(path.read_text(encoding='utf-8')), encoding='utf-8')


def check(case, ok, detail=''):
    if not ok:
        FAILS.append(case)
        print(f'FAIL  {case}' + (f'\n        {detail.strip()[:600]}' if detail else ''))
    else:
        print(f'ok    {case}')


def load(path, name):
    sys.path.insert(0, str(path.parent))
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


# ---------------------------------------------------------------- build-research-index.py (G3)
def test_overdue_source_fails_check_after_rebuild():
    t = fixture('overdue')
    src = t / 'research/sources/wcag-22.md'
    fetched, due = TODAY - datetime.timedelta(days=60), TODAY - datetime.timedelta(days=2)
    edit(src, lambda s: re.sub(r'review_by: \d{4}-\d{2}-\d{2}', f'review_by: {due}',
                               re.sub(r'fetched: \d{4}-\d{2}-\d{2}', f'fetched: {fetched}', s, count=1), count=1))
    code, out = run(t, t / 'scripts/build-research-index.py')
    check('G3 build still writes INDEX.md with an overdue source', code == 0 and '1 overdue' in out, out)
    code, out = run(t, t / 'scripts/build-research-index.py', '--check')
    check('G3 --check fails an overdue source after the rebuild',
          code != 0 and 'research/sources/wcag-22.md: review_by' in out and 'has passed' in out, out)


def test_column0_block_list_is_read():
    mod = load(ROOT / 'scripts/build-research-index.py', 'research_index')
    f = TMP / 'blocklist.md'
    f.write_text('---\ntitle: x\nsources:\n- anthropic-design-skills\n- "cjk-font-licensing"\n---\nbody\n',
                 encoding='utf-8')
    got = mod.frontmatter_sources(f)
    check('G3 reads a column-0 block list under sources:', got == ['anthropic-design-skills', 'cjk-font-licensing'],
          repr(got))


# ---------------------------------------------------------------- build-catalog.py (G1)
def mutate_rows(tree, changes):
    """changes: {row index: {field: value}}; rows written back with plain json.dumps (ASCII escapes)."""
    import json
    path = tree / 'catalog/resources.jsonl'
    rows = [json.loads(ln) for ln in path.read_text(encoding='utf-8').split('\n') if ln.strip()]
    for n, fields in changes.items():
        rows[n].update(fields)
    path.write_text(''.join(json.dumps(r) + '\n' for r in rows), encoding='utf-8')
    return [rows[n]['id'] for n in changes]


def test_line_separator_rejected_by_name():
    t = fixture('u2028-escaped')
    rid, = mutate_rows(t, {0: {'best_for': 'galleries of sites'}})
    code, out = run(t, t / 'scripts/build-catalog.py')
    check('G1 names a U+2028 in a row (escaped form) instead of shipping it',
          code != 0 and f'{rid}: best_for contains a line break' in out, out)
    t = fixture('u2028-raw')
    path = t / 'catalog/resources.jsonl'
    text = path.read_text(encoding='utf-8')
    first = text.split('\n', 1)[0]
    path.write_text(first.replace('"best_for": "', '"best_for": "x ', 1).replace(
        '"best_for":"', '"best_for":"x ', 1) + text[len(first):], encoding='utf-8')
    code, out = run(t, t / 'scripts/build-catalog.py', '--check')
    check('G1 reads a raw U+2029 and names the field (no JSON traceback)',
          code != 0 and 'best_for contains a line break' in out and 'Traceback' not in out, out)


def test_row_values_checked():
    t = fixture('rows')
    future = (TODAY + datetime.timedelta(days=3)).isoformat()
    ids = mutate_rows(t, {1: {'added': future}, 2: {'added': '2026-02-30'}, 3: {'zh': '   '},
                          4: {'best_for': 'x\n- Fake Entry — https://example.invalid'}})
    code, out = run(t, t / 'scripts/build-catalog.py')
    expect = [f'{ids[0]}: added {future} is in the future', f'{ids[1]}: added must be a real',
              f'{ids[2]}: missing zh', f'{ids[3]}: best_for contains a line break']
    missing = [e for e in expect if e not in out]
    check('G1 rejects a future or impossible added, a blank zh, a newline in a text field',
          code != 0 and not missing, f'missing {missing}\n{out}')


# ---------------------------------------------------------------- every generator reads and writes UTF-8
def test_explicit_utf8():
    bad = []
    for name in ('gates.py', 'build-catalog.py', 'build-research-index.py', 'collect-feedback.py'):
        tree = ast.parse((ROOT / 'scripts' / name).read_text(encoding='utf-8'))
        for node in ast.walk(tree):
            if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute) \
                    and node.func.attr in ('read_text', 'write_text') \
                    and not any(k.arg == 'encoding' for k in node.keywords):
                bad.append(f'{name}:{node.lineno}')
    check('generators pass encoding= on every read_text / write_text (locale-independent)', not bad, ', '.join(bad))


# ---------------------------------------------------------------- gates.py G4
def test_frontmatter_rejects_what_yaml_rejects():
    g = load(ROOT / 'scripts/gates.py', 'gates_mod')
    invalid = {
        'key:value': 'name:design-studio\ndescription: x',
        'value ends in colon': 'title: Tokens:',
        'deeper sibling': 'metadata:\n  version: 0.1.0\n    short-description: x',
        'shallower sibling': 'metadata:\n    version: 0.1.0\n  short-description: x',
        'sub key:value': 'metadata:\n  version:0.1.0',
        'duplicate sub-key': 'metadata:\n  version: 0.1.0\n  version: 0.2.0',
        'dash value': 'title: - leading dash',
        'question value': 'title: ? x',
        'hash value': 'description: #x',
        'bracket value': 'title: ]x',
        'comma value': 'title: ,x',
        'empty flow item': 'sources: [a,, b]',
    }
    accepted = [k for k, body in invalid.items() if g.frontmatter(f'---\n{body}\n---\n')[1] is None]
    check('G4 frontmatter rejects inputs YAML rejects', not accepted, f'accepted: {accepted}')
    valid = {
        'title: C# tips': {'title': 'C# tips'},
        'url: https://x.test/a:b': {'url': 'https://x.test/a:b'},
        'sources:\n- a\n- b': {'sources': ['a', 'b']},
        'sources: \n  - a\nx: 1': {'sources': ['a'], 'x': '1'},     # a trailing space after the colon
        'sources: []': {'sources': []},
        'sources: [a, b]': {'sources': ['a', 'b']},
        'metadata:\n  version: 0.1.0\n  short-description: x': {'metadata': {'version': '0.1.0',
                                                                           'short-description': 'x'}},
    }
    wrong = [k for k, want in valid.items() if g.frontmatter(f'---\n{k}\n---\n') != (want, None)]
    check('G4 frontmatter still reads the lab subset', not wrong, f'wrong: {wrong}')


def test_reference_dates():
    t = fixture('refdates')
    ref = t / 'skills/design-studio/references/disciplines/graphics.md'
    soon = (TODAY + datetime.timedelta(days=30)).isoformat()
    edit(ref, lambda s: re.sub(r'^review_by: .*$', 'review_by: 2056-12-26', s, count=1, flags=re.M))
    out = gates(t, 'G4')
    check('G4 holds review_by within 366 days of reviewed', 'graphics.md: review_by 2056-12-26 must fall' in out, out)
    edit(ref, lambda s: re.sub(r'^review_by: .*$', 'review_by: 2027-W05-1', s, count=1, flags=re.M))
    out = gates(t, 'G4')
    check('G4 takes only YYYY-MM-DD for review_by', "graphics.md: review_by '2027-W05-1' is not YYYY-MM-DD" in out, out)
    edit(ref, lambda s: re.sub(r'^reviewed: .*$', 'reviewed: 2056-01-01', re.sub(
        r'^review_by: .*$', f'review_by: {soon}', s, count=1, flags=re.M), count=1, flags=re.M))
    out = gates(t, 'G4')
    check('G4 rejects a reviewed date in the future', 'graphics.md: reviewed 2056-01-01 is in the future' in out, out)


def test_checkout_path_does_not_hide_references():
    for parent in ('catalog', 'node_modules'):
        t = fixture('abs-' + parent, under=f'{parent}/lab')
        ref = t / 'skills/design-studio/references/disciplines/ai-experience.md'
        edit(ref, lambda s: re.sub(r'^review_by: .*$', 'review_by: 2020-01-01', s, count=1, flags=re.M))
        out = gates(t, 'G4')
        check(f'G4 checks references in a checkout under a {parent}/ directory',
              'ai-experience.md: review_by 2020-01-01 has passed' in out, out)


def test_budget_counts_last_line():
    t = fixture('budget')
    skill = t / 'skills/critique-design/SKILL.md'
    text = skill.read_text(encoding='utf-8')
    body = re.sub(r'\A---\n.*?\n---\n', '', text, count=1, flags=re.S)
    pad = 151 - body.count('\n')
    skill.write_text(text + '\n'.join(['padding'] * pad), encoding='utf-8')     # 151st line has no newline
    out = gates(t, 'G4')
    check('G4 counts a last line without a trailing newline', '151 body lines (budget 150' in out, out)


def test_maintainer_body_budget():
    t = fixture('maintainer-budget')
    skill = t / '.claude/skills/iterate-design-lab/SKILL.md'
    header = skill.read_text(encoding='utf-8').split('\n---\n', 1)[0] + '\n---\n'
    skill.write_text(header + 'body line\n' * 150, encoding='utf-8')
    code, out = run(t, 'scripts/gates.py', 'G4')
    check('G4 accepts a 150-line repo-local maintenance skill', code == 0, out)
    with skill.open('a', encoding='utf-8') as f:
        f.write('one line over\n')
    code, out = run(t, 'scripts/gates.py', 'G4')
    check('G4 stops the 151st maintenance-skill body line', code != 0 and
          '.claude/skills/iterate-design-lab/SKILL.md: 151 body lines (budget 150' in out, out)


# ---------------------------------------------------------------- gates.py G7 G8 G9
def test_readme_versions():
    t = fixture('g7')
    edit(t / 'README.md', lambda s: re.sub(r'^(\| `critique-design` \| )\d+\.\d+\.\d+', r'\g<1>0.0.1', s,
                                           count=1, flags=re.M))
    out = gates(t, 'G7')
    check('G7 checks the README per-skill version table', 'README.md skill table: critique-design is 0.0.1' in out, out)
    t = fixture('g7-literal')
    edit(t / 'README.md', lambda s: re.sub(r'suite 当前 (\d+\.\d+\.\d+)', r'suite 当前 \g<1>.1', s, count=1))
    out = gates(t, 'G7')
    check('G7 matches the whole suite version, not a prefix', 'must state the literal "suite 当前' in out, out)


def test_docs_links_and_counts():
    import json
    t = fixture('g8')
    entries = len(json.loads((t / 'docs/data/catalog.json').read_text(encoding='utf-8'))['resources'])
    edit(t / 'docs/index.html', lambda s: s.replace(
        '</body>', f'<a href="/catalog/">c</a> <a href="../README.md">r</a>'
                   f'<img alt="{entries} resources" src="data/llms.txt"></body>', 1))
    out = gates(t, 'G8')
    expect = ['docs/index.html: /catalog/ is root-absolute', 'docs/index.html: ../README.md leaves docs/',
              f'docs/index.html: hand-typed {entries} (catalogue entries)']
    missing = [e for e in expect if e not in out]
    check('G8 fails root-absolute links, links out of docs/, counts in attributes', not missing,
          f'missing {missing}\n{out}')


def test_stray_follows_gitignore():
    t = TMP / 'g9'
    (t / 'scripts').mkdir(parents=True)
    (t / 'skills').mkdir()
    shutil.copy2(ROOT / 'scripts/gates.py', t / 'scripts/gates.py')
    shutil.copy2(ROOT / '.gitignore', t / '.gitignore')
    for f in ('.claude/settings.local.json', 'dist/workbuddy/x.zip', 'evals/runs/r/a.png', 'feedback/evolve.log'):
        (t / f).parent.mkdir(parents=True, exist_ok=True)
        (t / f).write_text('x', encoding='utf-8')
    git = ['git', '-c', 'user.name=t', '-c', 'user.email=t@example.invalid']
    subprocess.run(git + ['init', '-q'], cwd=t, check=True)
    subprocess.run(git + ['add', '-f', '.'], cwd=t, check=True)
    out = gates(t, 'G9')
    missing = [f for f in ('.claude/settings.local.json', 'dist/workbuddy/x.zip', 'evals/runs/r/a.png',
                           'feedback/evolve.log') if f'{f}: tracked but should not be' not in out]
    check('G9 fails every tracked file that .gitignore matches', not missing, f'missing {missing}\n{out}')


# ---------------------------------------------------------------- collect-feedback.py (G5)
ENTRY = ('---\ndate: {date}\nskill: design-studio\nproject: {project}\ntype: friction\nseverity: {severity}\n---\n\n'
         '## What happened\n\n{body}\n')


def entry(tree, name, date='2026-11-29', project='zh-admin-web', severity='minor', body='A valid entry body.',
          extra=''):
    path = tree / 'feedback/inbox' / name
    path.write_text(ENTRY.format(date=date, project=project, severity=severity, body=body)
                    .replace('---\n\n', extra + '---\n\n', 1), encoding='utf-8')
    return path


def test_feedback_invalid_entry_no_crash():
    t = fixture('fb-crash')
    good, bad = entry(t, '2026-11-29-good.md'), entry(t, '2026-11-29-bad.md', severity='medium')
    code, out = run(t, t / 'scripts/collect-feedback.py')
    report = (t / 'feedback/report.md').read_text(encoding='utf-8')
    check('G5 refresh reports valid entries next to an invalid one, no traceback',
          code == 1 and 'Traceback' not in out and '2026-11-29-good.md' in report and 'bad.md' not in report, out)
    code, out = run(t, t / 'scripts/collect-feedback.py', '--archive')
    check('G5 --archive refuses while an entry is invalid', code == 1 and 'Traceback' not in out
          and good.exists() and bad.exists() and 'nothing archived' in out, out)


def test_feedback_archive_keeps_same_name():
    t = fixture('fb-archive')
    month = datetime.date.today().strftime('%Y-%m')
    old = t / 'feedback/archive' / month / '2026-11-29-same.md'
    old.parent.mkdir(parents=True, exist_ok=True)
    old.write_text(ENTRY.format(date='2026-11-29', project='zh-admin-web', severity='minor',
                                body='The first host wrote this.'), encoding='utf-8')
    entry(t, '2026-11-29-same.md', body='A second host wrote this.')
    code, out = run(t, t / 'scripts/collect-feedback.py', '--archive')
    texts = ' '.join(p.read_text(encoding='utf-8') for p in old.parent.glob('*.md'))
    check('G5 --archive never replaces an archived entry of the same name',
          code == 0 and 'first host' in texts and 'second host' in texts, out)


def test_feedback_header_values():
    t = fixture('fb-header')
    entry(t, '2026-11-29-baddate.md', date='2026-13-45')
    entry(t, '2026-11-29-widedate.md', date='２０２６-１１-２９')
    entry(t, '2026-11-29-hash.md', project='c#-desktop-tool')
    entry(t, '2026-11-29-dupkey.md', extra='skill: nope\n')
    (t / 'feedback/inbox/2026-11-29-y.markdown').write_text('not an entry\n', encoding='utf-8')
    code, out = run(t, t / 'scripts/collect-feedback.py', '--check')
    expect = ['2026-11-29-baddate.md: bad or missing date', '2026-11-29-widedate.md: bad or missing date',
              '2026-11-29-hash.md: project must be', "2026-11-29-dupkey.md: duplicate header key 'skill'",
              '2026-11-29-y.markdown: not an entry']
    missing = [e for e in expect if e not in out]
    check('G5 checks real dates, whole values, duplicate keys and non-.md files', code == 1 and not missing,
          f'missing {missing}\n{out}')
    t2 = fixture('fb-dotfiles')
    code, out = run(t2, t2 / 'scripts/collect-feedback.py', '--check')
    check('G5 ignores dotfiles in the inbox (.gitkeep)', code == 0, out)


def main():
    tests = [v for k, v in globals().items() if k.startswith('test_')]
    try:
        for test in tests:
            test()
    finally:
        shutil.rmtree(TMP, ignore_errors=True)
    print(f'\n{len(FAILS)} case(s) failed.' if FAILS else '\nOK  all gate regression cases hold.')
    return 1 if FAILS else 0


if __name__ == '__main__':
    sys.exit(main())
