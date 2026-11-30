#!/usr/bin/env python3
"""The lab's Definition of Done: named, mechanical checks over the whole repository.

The suite teaches "compute, do not estimate" and "what can be checked mechanically should not rely on
discipline". These gates are the lab holding itself to that. Entry point: scripts/check-lab-invariants.sh.

  G1  catalogue schema valid and generated views fresh      scripts/build-catalog.py --check
  G2  thumbnails: manifest covers every catalogue id, files   docs/assets/thumbs/manifest.json
  G3  research index: source headers, cited ids, INDEX fresh  scripts/build-research-index.py --check
  G4  skills: frontmatter, line budgets, reference            skills/*, .claude/skills/*
      frontmatter, links and backtick paths resolve
  G5  feedback inbox entries valid                            scripts/collect-feedback.py --check
  G6  eval trigger set valid                                  evals/tools/score_triggers.py --validate
  G7  one version everywhere                                  SKILL.md, README (literal + skill table),
                                                              CHANGELOG, .claude-plugin/*
  G8  docs: no hand-typed catalogue counts, no dead links     docs/**/*.html
  G9  no tracked file that .gitignore matches                 git ls-files -ci

Usage
  scripts/gates.py            run every gate; exit 1 if any fails
  scripts/gates.py G4 G7      run only these gates

Stdlib only, no network. When a gate is wrong, fix the gate in the same change and say so.
"""
import datetime
import json
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
TODAY = datetime.date.today()
SEMVER = re.compile(r'^\d+\.\d+\.\d+$')


def rel(p):
    return p.relative_to(ROOT).as_posix()


def read(p):
    return p.read_text(encoding='utf-8')


def run_tool(*args):
    """Run a lab script; return its failure lines (empty when it exits 0)."""
    r = subprocess.run([sys.executable, *map(str, args)], capture_output=True, text=True, cwd=ROOT)
    if r.returncode == 0:
        return []
    out = [ln for ln in (r.stdout + r.stderr).splitlines() if ln.strip()]
    fails = [ln for ln in out if ln.startswith(('FAIL', 'ERROR', 'error'))]
    return fails or out[-15:] or [f'{args[0]} exited {r.returncode}']


# ---------------------------------------------------------------- frontmatter
def frontmatter(text):
    """Parse the leading --- block. Returns (dict | None, error | None).

    Supports the strict YAML subset this lab writes: `key: scalar`, `key: [a, b]`, and under an empty
    `key:` either indented `sub: scalar` lines (a map) or `- item` lines (a list), all children of one
    key at the same indent. Scalars are plain, "double" or 'single' quoted; true/false become booleans.
    Anything else is an error, not a guess: a plain scalar containing ': ', ending in ':' or starting
    with a YAML indicator would not parse the same in YAML."""
    m = re.match(r'^---\n(.*?)\n---\n', text, re.S)
    if not m:
        return None, 'no frontmatter block (--- ... ---) at the top'
    if '\t' in m.group(1):
        return None, 'tab in frontmatter'
    data, parent, indent = {}, None, None
    for n, line in enumerate(m.group(1).split('\n'), 2):
        if not line.strip() or line.lstrip().startswith('#'):
            continue
        indented = line.startswith((' ', '-'))
        if indented:
            if parent is None:
                return None, f'line {n}: indented line without a parent key'
            width = len(line) - len(line.lstrip(' '))
            if indent is None:
                indent = width
            elif width != indent:
                return None, f'line {n}: indented {width} spaces; the other items under {parent}: use {indent}'
            item = line.strip()
            if item.startswith('- '):
                if data[parent] == {}:
                    data[parent] = []
                if not isinstance(data[parent], list):
                    return None, f'line {n}: list item under a map'
                value, err = scalar(item[2:])
                if err:
                    return None, f'line {n}: {err}'
                data[parent].append(value)
                continue
            km = KEY.match(item)
            if not km or not isinstance(data[parent], dict):
                return None, f'line {n}: expected "sub: value" under {parent}:'
            if km.group(2) is None:
                return None, f'line {n}: nesting deeper than one level is not supported here'
            if km.group(1) in data[parent]:
                return None, f'line {n}: duplicate key {parent}.{km.group(1)}'
            value, err = scalar(km.group(2))
            if err:
                return None, f'line {n}: {err}'
            data[parent][km.group(1)] = value
            continue
        km = KEY.match(line)
        if not km:
            return None, f'line {n}: expected "key: value", got {line!r}'
        key, raw = km.group(1), km.group(2)
        if key in data:
            return None, f'line {n}: duplicate key {key}'
        if raw is None:
            data[key], parent, indent = {}, key, None
            continue
        value, err = scalar(raw)
        if err:
            return None, f'line {n} ({key}): {err}'
        data[key], parent = value, None
    return data, None


KEY = re.compile(r'^([A-Za-z_][\w-]*) *:(?: +(\S.*?))? *$')     # "key: value" or "key:"; "key:value" is no key


def scalar(raw):
    if raw.startswith('"'):
        try:
            value, end = json.JSONDecoder().raw_decode(raw)
        except ValueError:
            return None, 'unterminated or invalid "double-quoted" string'
        rest = raw[end:].strip()
        return (value, None) if not rest or rest.startswith('#') else (None, 'text after a quoted string')
    if raw.startswith("'"):
        m = re.match(r"^'((?:[^']|'')*)'\s*(#.*)?$", raw)
        return (m.group(1).replace("''", "'"), None) if m else (None, "invalid 'single-quoted' string")
    if raw.startswith('['):
        if not raw.endswith(']'):
            return None, 'inline list must close with ] on the same line'
        items = [i.strip() for i in raw[1:-1].split(',')]
        if items == ['']:
            return [], None
        if '' in items:
            return None, 'empty item in an inline list'
        out = []
        for i in items:
            value, err = scalar(i)
            if err:
                return None, err
            out.append(value)
        return out, None
    value = re.split(r'\s+#', raw, maxsplit=1)[0].strip()
    if not value:
        return None, None
    if value[0] in ',[]{}#&*!|>%@`' or re.match(r'[-?:](\s|$)', value):
        return None, f'plain value starts with the YAML indicator {value[0]!r}; quote it'
    if ': ' in value or value.endswith(':'):
        return None, 'plain value contains ": " or ends in ":"; quote it'
    return {'true': True, 'false': False}.get(value, value), None


def as_date(value):
    if not re.fullmatch(r'[0-9]{4}-[0-9]{2}-[0-9]{2}', str(value)):     # fromisoformat also takes 2027-W05-1
        return None
    try:
        return datetime.date.fromisoformat(str(value))
    except ValueError:
        return None


def line_count(text):
    """Lines as an editor shows them: a last line without a trailing newline still counts."""
    return text.count('\n') + (bool(text) and not text.endswith('\n'))


# ---------------------------------------------------------------- G1 G3 G5 G6: delegated validators
def g1_catalogue():
    return run_tool(ROOT / 'scripts/build-catalog.py', '--check'), []


def g3_research():
    return run_tool(ROOT / 'scripts/build-research-index.py', '--check'), []


def g5_feedback():
    return run_tool(ROOT / 'scripts/collect-feedback.py', '--check'), []


def g6_triggers():
    return run_tool(ROOT / 'evals/tools/score_triggers.py', '--validate'), []


# ---------------------------------------------------------------- G2 thumbnails
def catalogue_ids():
    # split on \n only: splitlines() also breaks at U+2028, U+2029 and U+0085 inside a JSON string
    rows = [json.loads(ln) for ln in read(ROOT / 'catalog/resources.jsonl').split('\n') if ln.strip()]
    return [r['id'] for r in rows]


def g2_thumbs():
    fails, warns = [], []
    thumbs = ROOT / 'docs/assets/thumbs'
    manifest = thumbs / 'manifest.json'
    if not manifest.exists():
        return [f'{rel(manifest)} missing: run npm run shoot'], []
    items = json.loads(read(manifest)).get('items', {})
    ids = catalogue_ids()
    for i in ids:
        rec = items.get(i)
        if rec is None:
            fails.append(f'{i}: no manifest record (npm run shoot -- --ids {i})')
            continue
        verdict = (rec.get('qa') or {}).get('verdict')
        if verdict == 'ok':
            if not rec.get('file') or not (thumbs / rec['file']).is_file():
                fails.append(f'{i}: verdict ok but file {rec.get("file")!r} is not in {rel(thumbs)}/')
        elif verdict != 'placeholder':
            fails.append(f'{i}: qa.verdict is {verdict!r}; expected ok or placeholder')
    listed = {rec.get('file') for rec in items.values() if rec.get('file')}
    for f in sorted(thumbs.glob('*.webp')):
        if f.name not in listed:
            fails.append(f'{rel(f)}: file not referenced by the manifest (delete it or re-run the shooter)')
    orphans = sorted(set(items) - set(ids))
    if orphans:
        warns.append(f'{len(orphans)} manifest record(s) for ids not in the catalogue: {", ".join(orphans[:8])}')
    return fails, warns


# ---------------------------------------------------------------- G4 skills
SHIPPED = sorted(p for p in (ROOT / 'skills').iterdir() if (p / 'SKILL.md').is_file())
LOCAL = sorted(p for p in (ROOT / '.claude/skills').glob('*') if (p / 'SKILL.md').is_file())
BUDGET = {'design-studio': 200, 'iterate-design-lab': 200}     # SKILL.md lines; others 150
REF_BUDGET = 300
MAX_REVIEW_DAYS = 366          # as for research sources: +90 perishable, +365 durable
REMOVED_SKILLS = ('explore-design-directions', 'find-design-inspiration', 'design-product-ui',
                  'design-marketing-sites', 'build-design-system', 'design-motion', 'design-icons',
                  'design-brand-identity', 'design-graphics', 'handoff-design')
LINK = re.compile(r'\[[^\]\n]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)')
TICK = re.compile(r'`([^`\n]+)`')
SKILL_PREFIX = ('references/', 'templates/', 'scripts/', 'assets/', '../')
REPO_PREFIX = ('skills/', 'scripts/', 'catalog/', 'research/', 'feedback/', 'evals/', 'docs/',
               '.claude/', '.claude-plugin/', '.github/')
PLACEHOLDER = ('.design/', '...', '<', '*', '{', '$', 'YYYY')


def is_generated(p):
    parts = p.relative_to(ROOT).parts          # not p.parts: a checkout under .../catalog/ is not generated
    return 'references' in parts and 'catalog' in parts


def skill_md_files():
    for d in SHIPPED + LOCAL:
        yield from (p for p in sorted(d.rglob('*.md')) if 'node_modules' not in p.relative_to(ROOT).parts)


def check_skill_meta(d, fails):
    f = d / 'SKILL.md'
    fm, err = frontmatter(read(f))
    if err:
        return fails.append(f'{rel(f)}: {err}')
    desc = fm.get('description')
    if fm.get('name') != d.name:
        fails.append(f'{rel(f)}: name {fm.get("name")!r} must equal the directory name {d.name!r}')
    if not isinstance(desc, str) or not desc:
        fails.append(f'{rel(f)}: no description')
    else:
        if len(desc) > 1024:
            fails.append(f'{rel(f)}: description is {len(desc)} chars (limit 1024)')
        if 'Not for' not in desc:
            fails.append(f'{rel(f)}: description has no "Not for" clause')
    meta = fm.get('metadata') if isinstance(fm.get('metadata'), dict) else {}
    if not SEMVER.match(str(meta.get('version', ''))):
        fails.append(f'{rel(f)}: metadata.version missing or not X.Y.Z')
    if not meta.get('short-description'):
        fails.append(f'{rel(f)}: metadata.short-description missing')
    if d in SHIPPED and fm.get('version') != meta.get('version'):
        fails.append(f'{rel(f)}: version {fm.get("version")!r} != metadata.version {meta.get("version")!r}')
    if d in LOCAL and fm.get('disable-model-invocation') is not True:
        fails.append(f'{rel(f)}: a repo-local maintainer skill needs disable-model-invocation: true')
    if d in SHIPPED and not (d / 'agents/openai.yaml').is_file():
        fails.append(f'{rel(d)}: missing agents/openai.yaml')
    limit = BUDGET.get(d.name, 150)
    text = read(f)
    body = re.sub(r'\A---\n.*?\n---\n', '', text, count=1, flags=re.S)
    lines = line_count(body)
    if lines > limit:
        fails.append(f'{rel(f)}: {lines} body lines (budget {limit}, frontmatter excluded); '
                     'move detail into a reference')


def check_reference(p, sources, fails):
    lines = line_count(read(p))
    if lines > REF_BUDGET:
        fails.append(f'{rel(p)}: {lines} lines (budget {REF_BUDGET}); split it')
    fm, err = frontmatter(read(p))
    if err:
        return fails.append(f'{rel(p)}: {err}')
    for key in ('title', 'evidence', 'sources', 'reviewed', 'review_by'):
        if key not in fm:
            fails.append(f'{rel(p)}: frontmatter has no {key}')
    if 'evidence' in fm and fm['evidence'] not in ('digest', 'practice', 'measured'):
        fails.append(f'{rel(p)}: evidence {fm["evidence"]!r} is not digest | practice | measured')
    srcs = fm.get('sources', [])
    if not isinstance(srcs, list):
        fails.append(f'{rel(p)}: sources must be a list')
    else:
        for s in srcs:
            if s not in sources:
                fails.append(f'{rel(p)}: source {s!r} has no research/sources/{s}.md')
        if fm.get('evidence') == 'digest' and not srcs:
            fails.append(f'{rel(p)}: evidence digest but no sources')
    for key in ('reviewed', 'review_by'):
        if key in fm and not as_date(fm[key]):
            fails.append(f'{rel(p)}: {key} {fm[key]!r} is not YYYY-MM-DD')
    done, due = as_date(fm.get('reviewed', '')), as_date(fm.get('review_by', ''))
    if done and done > TODAY + datetime.timedelta(days=1):         # one day of slack: CI runs in UTC
        fails.append(f'{rel(p)}: reviewed {done} is in the future')
    if done and due and not 0 < (due - done).days <= MAX_REVIEW_DAYS:
        fails.append(f'{rel(p)}: review_by {due} must fall within {MAX_REVIEW_DAYS} days after reviewed {done}')
    if due and due < TODAY:
        fails.append(f'{rel(p)}: review_by {due} has passed; re-review it against its sources')


def link_targets(text):
    for m in LINK.finditer(text):
        t = m.group(1)
        if re.match(r'^[a-z][a-z0-9+.-]*:', t) or t.startswith('#'):
            continue
        t = t.split('#')[0].split('?')[0]
        if t and not any(s in t for s in PLACEHOLDER):
            yield t


def tick_paths(text):
    for m in TICK.finditer(text):
        tok = (m.group(1).strip().split() or [''])[0]
        tok = re.sub(r':\d+(-\d+)?$', '', tok.split('#')[0].rstrip('.,;:)'))
        if tok and not any(s in tok for s in PLACEHOLDER):
            lab = 'lab' in text[max(0, m.start() - 14):m.start()].lower()   # "the lab's `scripts/x`"
            yield tok, lab


def check_paths(p, skill_root, fails):
    """Markdown links resolve from the file. Backtick paths: in a shipped skill, skill-local paths
    (references/, templates/, scripts/, assets/, ../) resolve in the skill, and `skills/...` or "the lab's"
    paths in the repo; other folders there belong to the host project. In repo-local files (README, the
    maintainer skill) repo paths resolve against the repo root."""
    text = read(p)
    for t in link_targets(text):
        if not (p.parent / t).exists():
            fails.append(f'{rel(p)}: link ({t}) does not resolve')
    if skill_root is None:
        return
    shipped = ROOT / 'skills' in skill_root.parents
    for tok, lab in tick_paths(text):
        local = tok.startswith(SKILL_PREFIX)
        if shipped:     # other folders named in a shipped skill (docs/, src/ ...) are the host project's
            if not (local or tok.startswith('skills/')):
                continue
            bases = [p.parent, skill_root] + ([ROOT] if lab or tok.startswith('skills/') else [])
        else:
            if not (local or tok.startswith(REPO_PREFIX)):
                continue
            bases = [p.parent, skill_root, ROOT]
        if not any((b / tok).exists() for b in bases):
            fails.append(f'{rel(p)}: `{tok}` resolves neither in the skill nor (as a lab path) in the repo')


def g4_skills():
    fails = []
    sources = {p.stem for p in (ROOT / 'research/sources').glob('*.md')}
    for d in SHIPPED + LOCAL:
        check_skill_meta(d, fails)
    for p in skill_md_files():
        root = next(d for d in SHIPPED + LOCAL if d in p.parents)
        if p.relative_to(root).parts[0] == 'references' and not is_generated(p):
            check_reference(p, sources, fails)
        if not is_generated(p):
            check_paths(p, root, fails)
    removed = re.compile(r'(?<![\w-])(' + '|'.join(REMOVED_SKILLS) + r')(?![\w-])')
    for d in SHIPPED:
        for p in sorted(d.rglob('*')):
            if p.is_file() and p.suffix in ('.md', '.html', '.json', '.yaml', '.css', '.py', '.mjs', '.sh') \
                    and not is_generated(p):
                for n, line in enumerate(read(p).splitlines(), 1):
                    hit = removed.search(line)
                    if hit:
                        fails.append(f'{rel(p)}:{n}: names the removed skill {hit.group(1)}')
    docs = [ROOT / 'README.md', ROOT / 'feedback/README.md', ROOT / 'evals/README.md',
            *sorted((ROOT / 'research').rglob('*.md'))]
    for p in docs:
        if p.exists():
            check_paths(p, ROOT if p.name == 'README.md' and p.parent == ROOT else None, fails)
    return fails, []


# ---------------------------------------------------------------- G7 versions
def g7_versions():
    fails = []
    fm, _ = frontmatter(read(ROOT / 'skills/design-studio/SKILL.md'))
    suite = ((fm or {}).get('metadata') or {}).get('version')
    if not suite:
        return ['skills/design-studio/SKILL.md: no metadata.version'], []
    readme = read(ROOT / 'README.md')
    if not re.search(rf'suite 当前 {re.escape(suite)}(?!\.?\d)', readme):
        fails.append(f'README.md must state the literal "suite 当前 {suite}" (design-studio metadata.version)')
    table = dict(re.findall(r'^\| `([\w-]+)` \| (\d+\.\d+\.\d+)(?![.\d])', readme, re.M))
    for d in SHIPPED:
        fm, _ = frontmatter(read(d / 'SKILL.md'))
        version = ((fm or {}).get('metadata') or {}).get('version')
        if table.get(d.name) != version:
            fails.append(f'README.md skill table: {d.name} is {table.get(d.name, "missing")}; '
                         f'its SKILL.md metadata.version is {version}')
    heads = re.findall(r'^## \[(\d+\.\d+\.\d+)\]', read(ROOT / 'CHANGELOG.md'), re.M)
    if not heads or heads[0] != suite:
        fails.append(f'CHANGELOG.md newest entry is [{heads[0] if heads else "none"}]; design-studio is {suite}')
    for name, path in (('plugin.json', ('version',)), ('marketplace.json', ('plugins', 0, 'version'))):
        f = ROOT / '.claude-plugin' / name
        if not f.exists():
            fails.append(f'.claude-plugin/{name} missing')
            continue
        try:
            value = json.loads(read(f))
            for k in path:
                value = value[k]
        except (ValueError, KeyError, IndexError, TypeError) as e:
            fails.append(f'.claude-plugin/{name}: cannot read {".".join(map(str, path))} ({e})')
            continue
        if value != suite:
            fails.append(f'.claude-plugin/{name}: version {value} != design-studio {suite}')
    return fails, []


# ---------------------------------------------------------------- G8 docs
GEN = re.compile(r'<!-- gen:([\w-]+) -->.*?<!-- /gen:\1 -->', re.S)
ATTR = re.compile(r'\b(?:href|src)="([^"]+)"')
REPO_URL = re.compile(r'^https://github\.com/caocong1/design-skill-lab/(?:blob|tree)/main/([^?#]+)')


TEXT_ATTR = re.compile(r'\b(?:content|alt|aria-label|title)="([^"]*)"')


def page_text(html):
    """Visible text plus the attribute values a reader or a search engine sees (meta content, alt ...)."""
    html = re.sub(r'<(script|style)\b.*?</\1>', ' ', html, flags=re.S | re.I)
    html = re.sub(r'<!--.*?-->', ' ', html, flags=re.S)
    return re.sub(r'<[^>]+>', ' ', html) + ' ' + ' '.join(TEXT_ATTR.findall(html))


def g8_docs():
    fails = []
    data = json.loads(read(ROOT / 'docs/data/catalog.json'))
    c = data['counts']        # the domain count (15) is left out: too small not to collide with prose
    counts = {len(data['resources']): 'catalogue entries', 601: 'the 0.7.0 catalogue size',
              c['sections']: 'catalogue sections', c['tiers']['S']: 'S-tier entries', c['thumbs']: 'thumbnails'}
    for p in sorted((ROOT / 'docs').rglob('*.html')):
        html = read(p)
        text = page_text(GEN.sub(' ', html))
        for n, what in counts.items():
            if re.search(rf'(?<![\d.,]){n}(?![\d.,])', text):
                fails.append(f'{rel(p)}: hand-typed {n} ({what}) outside a <!-- gen:* --> region; '
                             f'print it from data (scripts/site_pages.py) or drop it')
        for target in ATTR.findall(html):
            m = REPO_URL.match(target)
            if m:
                if not (ROOT / m.group(1)).exists():
                    fails.append(f'{rel(p)}: link to {m.group(1)} which is not in the repository')
                continue
            if re.match(r'^([a-z][a-z0-9+.-]*:|//|#|\?)', target):
                continue
            path = target.split('#')[0].split('?')[0]
            if path.startswith('/'):
                fails.append(f'{rel(p)}: {target} is root-absolute; use a relative link '
                             '(the site is served under /design-skill-lab/)')
                continue
            dest = p.parent / path
            if path and ROOT / 'docs' not in (dest / 'x').resolve().parents:
                fails.append(f'{rel(p)}: {target} leaves docs/, which is all the site serves')
            elif path and not (dest / 'index.html' if path.endswith('/') else dest).exists():
                fails.append(f'{rel(p)}: {target} does not resolve')
    return fails, []


# ---------------------------------------------------------------- G9 stray files
def g9_stray():
    # tracked files that the repo's own .gitignore files match; not --exclude-standard, which would add
    # each machine's global excludes and .git/info/exclude
    r = subprocess.run(['git', 'ls-files', '-z', '-c', '-i', '--exclude-per-directory=.gitignore'],
                       capture_output=True, text=True, cwd=ROOT)
    if r.returncode:
        return [], ['not a git checkout; stray-file check skipped']
    hits = [f for f in r.stdout.split('\0') if f and (ROOT / f).exists()]
    return [f'{f}: tracked but should not be (git rm --cached it; .gitignore covers it)' for f in hits], []


GATES = [
    ('G1', 'catalogue schema valid, generated views fresh', g1_catalogue),
    ('G2', 'thumbnail manifest covers every catalogue id', g2_thumbs),
    ('G3', 'research sources and INDEX.md fresh', g3_research),
    ('G4', 'skills: frontmatter, budgets, references, paths', g4_skills),
    ('G5', 'feedback inbox entries valid', g5_feedback),
    ('G6', 'eval trigger set valid', g6_triggers),
    ('G7', 'one version in SKILL.md, README, CHANGELOG, plugin', g7_versions),
    ('G8', 'docs: counts from data, links resolve', g8_docs),
    ('G9', 'no stray files tracked', g9_stray),
]


def main(argv):
    wanted = {a.upper() for a in argv}
    unknown = wanted - {g for g, _, _ in GATES}
    if unknown:
        print(f'unknown gate(s): {", ".join(sorted(unknown))}; known: {" ".join(g for g, _, _ in GATES)}')
        return 2
    failed = 0
    for gid, title, fn in GATES:
        if wanted and gid not in wanted:
            continue
        try:
            fails, warns = fn()
        except Exception as e:                      # a crashing gate is a failing gate, with its reason
            fails, warns = [f'gate crashed: {type(e).__name__}: {e}'], []
        print(f'{"FAIL" if fails else "PASS"}  {gid}  {title}')
        for line in fails:
            print(f'        - {line}')
        for line in warns:
            print(f'        warn: {line}')
        failed += bool(fails)
    print(f'\n{failed} gate(s) failed.' if failed else '\nOK  all gates pass.')
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
