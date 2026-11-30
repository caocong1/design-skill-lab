#!/usr/bin/env bash
# Judge runner: one fresh headless session per judge prompt (judging.md section 5), each able to read only its
# set's packet folder.
#
#   evals/tools/run_judges.sh <judge_dir> [parallel=6]
#
# <judge_dir> holds one folder per judged set (e.g. 01-ops-console-zh.s1/). In it, packet/ holds the packet
# (brief.md, facts.md, A/ B/ [C/] [before.png]) and nothing else; beside packet/ sits one prompt file per judge,
# J1.prompt.txt, J2.prompt.txt, J3.prompt.txt, whose <packet> paths name that packet/ folder. Each session starts in
# packet/ and can read only it, so no judge sees another judge's prompt or reply. Each reply is written next to its
# prompt as J<n>.reply.txt (verbatim) and J<n>.json (the JSON object extracted from it, written only when it scores
# every label in packet/ (and R when there is a before.png) on all six dimensions and answers every pair). The
# session id is kept in J<n>.session, the exit code in J<n>.exit.
# Re-running after a failure is safe: a judge with a J<n>.json is skipped; a session that failed (non-zero exit or
# empty reply) starts afresh, its reply kept as J<n>.reply-<k>.txt; a completed reply that is not in the required
# shape is never re-judged: the script names it, and the orchestrator sends that judge one follow-up in the same
# session (claude -p --resume <session id>) per judging.md section 7. Model: $EVAL_MODEL.
set -euo pipefail
MODEL=${EVAL_MODEL:-claude-opus-5-5}
dir=${1:?usage: run_judges.sh <judge_dir> [parallel]}; par=${2:-6}
dir=$(cd "$dir" && pwd)   # the sessions run in packet/, so every path handed to them is absolute

extract() {  # extract <set dir> <judge>: write J<n>.json when the reply holds a complete reply object
  python3 - "$1/$2.reply.txt" "$1/$2.json" "$1/packet" <<'PY'
import itertools, json, os, re, sys
reply, out, packet = sys.argv[1:]
text = open(reply).read()
labels = sorted(d for d in os.listdir(packet) if re.fullmatch(r'[A-Z]', d) and os.path.isdir(os.path.join(packet, d)))
scored = labels + (['R'] if os.path.exists(os.path.join(packet, 'before.png')) else [])
dims = ['fit', 'hierarchy', 'identity', 'craft', 'typography', 'platform_a11y']

def problems(obj):
    if not isinstance(obj, dict) or not isinstance(obj.get('scores'), dict) or not isinstance(obj.get('pairs'), list):
        return ['not a reply object with scores and pairs']
    out = [f'{l}: {d}' for l in scored for d in dims
           if not isinstance((obj['scores'].get(l) or {}).get(d), int) or not 1 <= obj['scores'][l][d] <= 5]
    got = [frozenset((p.get('left'), p.get('right'))) for p in obj['pairs'] if isinstance(p, dict)]
    out += [f'pair {"-".join(sorted(q))}' for q in map(frozenset, itertools.combinations(labels, 2)) if got.count(q) != 1]
    out += [f'prefer {p.get("prefer")!r}' for p in obj['pairs'] if isinstance(p, dict) and p.get('prefer') not in ('left', 'right', 'tie')]
    return out

best = None
for start in [m.start() for m in re.finditer(r'\{', text)]:     # every '{' may open the reply object
    for end in range(len(text), start, -1):                     # the longest parseable span from it wins
        if text[end - 1] != '}':
            continue
        try:
            obj = json.loads(text[start:end])
        except json.JSONDecodeError:
            continue
        if not problems(obj):
            json.dump(obj, open(out, 'w'), ensure_ascii=False, indent=1)
            sys.exit(0)
        best = best or problems(obj)
        break
print(f'{reply}: not a complete reply ({"; ".join((best or ["no JSON object"])[:6])})')
sys.exit(1)
PY
}

judge() {  # judge <prompt file>
  local p=$1 d n; d=$(dirname "$p"); n=$(basename "$p" .prompt.txt)
  [ -s "$d/$n.json" ] && return 0
  if [ -s "$d/$n.reply.txt" ] && [ "$(cat "$d/$n.exit" 2>/dev/null)" = 0 ]; then   # completed earlier: never re-judge
    extract "$d" "$n" && echo "judged $d $n" || echo "follow up $d $n in session $(cat "$d/$n.session") (judging.md section 7)"
    return 0
  fi
  if [ ! -d "$d/packet" ]; then echo "no packet/ folder in $d"; return 0; fi
  if [ -e "$d/$n.reply.txt" ]; then   # a failed session: keep its output, start afresh
    local k=1; while [ -e "$d/$n.reply-$k.txt" ]; do k=$((k + 1)); done
    mv "$d/$n.reply.txt" "$d/$n.reply-$k.txt"
  fi
  local sid code=0; sid=$(python3 -c 'import uuid; print(uuid.uuid4())'); echo "$sid" > "$d/$n.session"
  (cd "$d/packet" && timeout 1200 claude -p --safe-mode --model "$MODEL" --tools Read --add-dir "$d/packet" --session-id "$sid" \
      < "$p" > "$d/$n.reply.txt" 2> "$d/$n.stderr.txt") || code=$?
  echo "$code" > "$d/$n.exit"
  if [ "$code" != 0 ] || [ ! -s "$d/$n.reply.txt" ]; then echo "FAILED $d $n exit=$code (re-run to start it afresh)"; return 0; fi
  extract "$d" "$n" && echo "judged $d $n" || echo "follow up $d $n in session $sid (judging.md section 7)"
}
export -f judge extract; export MODEL
find "$dir" -name 'J*.prompt.txt' | sort | $(command -v caffeinate >/dev/null && echo 'caffeinate -i') \
  xargs -P "$par" -I{} bash -c 'judge "$1"' _ {}   # caffeinate: a sleeping Mac drops the API connection
missing=$(find "$dir" -name 'J*.prompt.txt' | while read -r p; do [ -s "${p%.prompt.txt}.json" ] || echo "$p"; done)
[ -z "$missing" ] && echo "all judges replied" || { echo "missing replies:"; echo "$missing"; exit 1; }
