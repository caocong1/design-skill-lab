#!/usr/bin/env python3
"""Copy cumulative costs from a design stream-json transcript into its existing run.json."""

import argparse
import json
import math
import os
from pathlib import Path
import stat
import sys
import tempfile

TOKEN_FIELDS = {
    'input': 'inputTokens',
    'output': 'outputTokens',
    'cache_read': 'cacheReadInputTokens',
    'cache_creation': 'cacheCreationInputTokens',
}


def last_result(stream):
    result = None
    for number, line in enumerate(stream, 1):
        if not line.strip():
            continue
        try:
            event = json.loads(line)
        except ValueError:
            raise ValueError(f'transcript line {number}: invalid JSON') from None
        if not isinstance(event, dict):
            raise ValueError(f'transcript line {number}: expected an event object')
        if event.get('type') == 'result':
            result = event
    if result is None:
        raise ValueError('transcript contains no result event')
    return result


def count(value, field):
    if type(value) is not int or value < 0:
        raise ValueError(f'last result: {field} must be a non-negative integer')
    return value


def metrics(result):
    dollars = result.get('total_cost_usd')
    if type(dollars) not in (int, float) or dollars < 0 or (isinstance(dollars, float) and not math.isfinite(dollars)):
        raise ValueError('last result: total_cost_usd must be a finite non-negative number')
    usage, agents = result.get('modelUsage'), result.get('subagent_stats')
    if not isinstance(usage, dict) or not all(isinstance(m, dict) for m in usage.values()):
        raise ValueError('last result: expected a modelUsage object with per-model usage')
    if not isinstance(agents, dict):
        raise ValueError('last result: expected subagent_stats with a spawned count')
    count(agents.get('spawned'), 'subagent_stats.spawned')

    tokens = {name: sum(count(m.get(key), key) for m in usage.values()) for name, key in TOKEN_FIELDS.items()}
    if usage and all('thinkingTokens' in m for m in usage.values()):
        tokens['thinking'] = sum(count(m['thinkingTokens'], 'thinkingTokens') for m in usage.values())
    return {'dollars': dollars, 'model_usage': usage, 'tokens': tokens, 'subagents': agents}


def update_run(transcript, path):
    path = path.resolve(strict=True)
    if path.samefile(transcript):
        raise ValueError('transcript and run metadata must be different files')
    with transcript.open(encoding='utf-8') as stream:
        measured = metrics(last_result(stream))
    run = json.loads(path.read_text(encoding='utf-8'))
    if not isinstance(run, dict):
        raise ValueError('run metadata must be a JSON object')
    run.update(measured)
    payload = json.dumps(run, ensure_ascii=False, indent=2, allow_nan=False) + '\n'
    # Publish only the complete record. A failed write leaves the runner's timing and retry history intact.
    tmp = tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', dir=path.parent, delete=False)
    tmp_path = Path(tmp.name)
    try:
        with tmp:
            tmp.write(payload)
        tmp_path.chmod(stat.S_IMODE(path.stat().st_mode))
        os.replace(tmp_path, path)
    finally:
        tmp_path.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('transcript', type=Path, help='design run in stream-json (JSON Lines) format')
    parser.add_argument('run_json', type=Path, help='existing design run metadata to update')
    args = parser.parse_args()
    try:
        update_run(args.transcript, args.run_json)
    except (OSError, ValueError) as exc:
        print(f'run_cost: {exc.strerror if isinstance(exc, OSError) else exc}', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
