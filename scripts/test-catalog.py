#!/usr/bin/env python3
"""Self-test of skills/design-studio/scripts/catalog.py on queries whose answer is known.

  scripts/test-catalog.py        exit 0 = plurals, Chinese filler, stop words and filter values behave

Checks the word handling directly (stem, split_cjk) and the command line on the shipped catalogue.
Stdlib only; runs on Linux, macOS and Windows.
"""
import importlib.util
import json
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SCRIPT = ROOT / 'skills/design-studio/scripts/catalog.py'
spec = importlib.util.spec_from_file_location('catalog', SCRIPT)
catalog = importlib.util.module_from_spec(spec)
spec.loader.exec_module(catalog)


def run(*args):
    return subprocess.run([sys.executable, str(SCRIPT)] + list(args),
                          capture_output=True, text=True, encoding='utf-8')


def count(*args):
    completed = run('find', *args, '--json', '--limit', '5000')
    assert completed.returncode == 0, completed.stderr
    return len(json.loads(completed.stdout))


def first_section(question):
    lines = [ln for ln in run('route', question).stdout.splitlines() if ln[:2] == '1.']
    assert lines, f'route {question!r} found no section'
    return lines[0].split()[1]


def main():
    for plural, singular in (('galleries', 'gallery'), ('categories', 'category'), ('studies', 'study'),
                             ('libraries', 'library'), ('families', 'family'), ('classes', 'class'),
                             ('sketches', 'sketch'), ('cases', 'case')):
        assert catalog.stem(plural) == catalog.stem(singular), (plural, catalog.stem(plural), catalog.stem(singular))
    for word in ('canvas', 'sans', 'atlas', 'lens'):
        assert catalog.stem(word) == word, (word, catalog.stem(word))
    assert catalog.stem('series') == 'serie', catalog.stem('series')  # not 'ser', which hits server and serif
    assert count('galleries') == count('gallery')
    print('PASS plural query words (-ies, -es) match their singular; canvas and sans keep their s')

    terms = catalog.split_cjk('给我找一些适合做工厂大屏的配色')
    assert sorted(terms) == sorted(['大屏', '配色', '工厂']), terms
    assert catalog.split_cjk('设计工具') == ['设计'], catalog.split_cjk('设计工具')
    for compound in ('工具栏', '目的地'):
        assert catalog.split_cjk(compound), compound
    assert first_section('给我找一些适合做工厂大屏的配色') == first_section('工厂大屏 配色')
    print('PASS Chinese filler makes no pairs and does not change route\'s first section')

    only_stop = run('find', '工具')
    assert only_stop.returncode == 1 and 'no searchable words' in only_stop.stderr, only_stop.stderr
    assert run('find', 'the', 'best').returncode == 1
    with_filter = run('find', '工具', '--section', 'motion:tools', '--limit', '1')
    assert with_filter.returncode == 0 and 'No searchable words' in with_filter.stdout, with_filter.stderr
    print('PASS a query of stop words alone is refused, and lists by filter when one is given')

    for args, hint in ((('--domain', 'colour'), 'did you mean: color'),
                       (('--section', 'type:free_fonts'), 'type:free-fonts'),
                       (('--reach', 'bogus'), 'unknown reach'),
                       (('--tier', 'all'), '--tier takes'),
                       (('--tier', '1'), '--tier takes'),
                       (('--limit', '-1'), '--limit')):
        bad = run('find', 'font', *args)
        assert bad.returncode == 1 and hint in bad.stderr, (args, bad.returncode, bad.stderr)
    assert run('recipes', 'colour').returncode == 1
    assert count('palette', '--domain', 'Color') == count('palette', '--domain', 'color') > 0
    assert count('font', '--region', 'CN') == count('font', '--region', 'cn') > 0
    assert count('font', '--kind', 'Font', '--reach', 'Static') == count('font', '--kind', 'font', '--reach', 'static')
    assert count('font', '--tier', 's a') == count('font', '--tier', 'S,A') > 0
    print('PASS filter values are case-insensitive, and an unknown one is named with the closest')

    print('\nOK  all catalog.py self-tests pass.')
    return 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except AssertionError as error:
        print(f'FAIL {error}', file=sys.stderr)
        sys.exit(1)
