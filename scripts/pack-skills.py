#!/usr/bin/env python3
"""Pack each skill on its own for claude.ai uploads and the Skills API.

Those accept only the Agent Skills frontmatter keys (ALLOWED below; skill-creator's quick_validate.py checks the
same set). skills/*/SKILL.md also carry keys that WorkBuddy needs, so this script zips copies without them;
skills/ itself is not changed. Only files git does not ignore are packed.

  dist/skills/<name>.zip        one skill, its folder at the zip root

Usage
  scripts/pack-skills.py            build and check the three zips
  scripts/pack-skills.py --check    the same in a temporary dir; writes nothing

A skill uploaded alone has no sibling skills: SKILL.md says what to do then. No upload has been tried.
Stdlib only. File copying comes from pack-workbuddy.py, frontmatter parsing from gates.py.
"""
import argparse
import importlib.util
import pathlib
import re
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'scripts'))
sys.dont_write_bytecode = True
import gates  # noqa: E402

spec = importlib.util.spec_from_file_location('pack_workbuddy', ROOT / 'scripts' / 'pack-workbuddy.py')
workbuddy = importlib.util.module_from_spec(spec)
spec.loader.exec_module(workbuddy)

ALLOWED = {'name', 'description', 'license', 'allowed-tools', 'metadata', 'compatibility'}


def clean(text):
    """SKILL.md text without the frontmatter keys outside ALLOWED; every other line stays as it is."""
    head, body = re.match(r'---\n(.*?\n)(---\n.*)', text, re.S).groups()
    kept, keep = [], True
    for line in head.splitlines(keepends=True):
        if not line.startswith((' ', '-')):       # a top-level key; indented and list lines belong to it
            keep = line.split(':')[0] in ALLOWED
        if keep:
            kept.append(line)
    return '---\n' + ''.join(kept) + body


def problems(name, text):
    fm, err = gates.frontmatter(text)
    if err:
        return [err]
    found = [f'key not allowed: {key}' for key in fm if key not in ALLOWED]
    if fm.get('name') != name or not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', name) or len(name) > 64:
        found.append(f'bad name {fm.get("name")!r}')
    description = fm.get('description') or ''
    if not 0 < len(description) <= 1024 or re.search('[<>]', description):
        found.append(f'description must be 1-1024 characters without < or > (it has {len(description)})')
    return found


def build(out):
    out.mkdir(parents=True, exist_ok=True)
    failed = False
    with tempfile.TemporaryDirectory() as tmp:
        for name in workbuddy.SKILLS:
            target = out / f'{name}.zip'
            target.unlink(missing_ok=True)        # a failed run leaves no older zip to upload
            stage = pathlib.Path(tmp) / name
            workbuddy.copytree(ROOT / 'skills' / name, stage)
            text = clean((stage / 'SKILL.md').read_text(encoding='utf-8'))
            found = problems(name, text)
            for p in found:
                print(f'FAIL {name}: {p}')
            if found:
                failed = True
                continue
            (stage / 'SKILL.md').write_bytes(text.encode('utf-8'))
            workbuddy.zipdir(stage, target, name)
            print(f'  {target.name}  {target.stat().st_size / 1024:.0f} KB')
    return 1 if failed else 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--check', action='store_true', help='build and check in a temporary dir; write nothing')
    if ap.parse_args().check:
        with tempfile.TemporaryDirectory() as tmp:
            return build(pathlib.Path(tmp))
    return build(ROOT / 'dist' / 'skills')


if __name__ == '__main__':
    sys.exit(main())
