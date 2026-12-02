// Self-test of the eval harness on fixtures whose answers are known: facts.mjs and render.mjs on the pages in
// fixtures/, aggregate.py on small synthetic rounds, run_round.sh and run_judges.sh with a stub `claude` on PATH.
//   node evals/tools/selftest.mjs        exit 0 = every check passes
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, copyFileSync, existsSync, readdirSync, chmodSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = realpathSync(mkdtempSync(join(tmpdir(), 'evals-selftest-')));
const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', ...opts });
const json = (p) => JSON.parse(readFileSync(p, 'utf8'));
const write = (p, data) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, typeof data === 'string' ? data : JSON.stringify(data, null, 1)); };
const manifest = (items) => '```render-manifest\n' + JSON.stringify({ items }) + '\n```\n';
const checks = [];
const check = (name, test) => { let ok; try { ok = !!test(); } catch { ok = false; } checks.push([name, ok]); };

// ---- facts.mjs on the fixture pages ----------------------------------------------------------------------------
const pages = join(root, 'pages');
mkdirSync(pages);
const sizes = { 'tabbar.html': [402, 874] };
const items = readdirSync(join(here, 'fixtures')).filter((f) => f.endsWith('.html') && f !== 'spinner.html').map((f) => {
  copyFileSync(join(here, 'fixtures', f), join(pages, f));
  const [width, height] = sizes[f] || [800, 600];
  return { html: f, png: f.replace('.html', '.png'), width, height, dpr: 1, full_page: f === 'frame-edge.html' };
});
write(join(pages, 'brief.md'), manifest(items));
const factsRun = run('node', [join(here, 'facts.mjs'), join(pages, 'brief.md'), pages]);
const facts = Object.fromEntries((factsRun.stdout ? JSON.parse(factsRun.stdout) : []).map((r) => [r.file, r]));
const fx = (f) => facts[f] || {};
const fails = (f) => fx(f).contrast_failure_examples || [];
check('frame edge: every text node is measured', () => fx('frame-edge.html').contrast_measured === 4 && fx('frame-edge.html').contrast_unmeasured === 0);
check('frame edge: light text on the dark band at the frame edge passes', () => !fails('frame-edge.html').some((e) => e.includes('npm install')));
check('frame edge: grey text on white is the only failure', () => fx('frame-edge.html').contrast_failures === 1 && fails('frame-edge.html')[0].includes('grey text on white'));
check('pointer-events: none caption over a dark photo is measured from pixels and passes', () => fx('pe-none.html').contrast_failures === 0 && fx('pe-none.html').contrast_from_pixels === 1);
check('tab bar over a click-through fade: "Today" passes (round 2, 03 s2 reported 2.68:1)', () => fx('tabbar.html').contrast_failures === 0 && fx('tabbar.html').contrast_measured === 3);
check('closed scrims (opacity 0) do not hide the real 2.84:1 failure', () => fx('closed-scrim.html').contrast_failures === 1 && fx('closed-scrim.html').contrast_skipped_covered === 0);
check('click-through grain (full screen, or filling a section) does not cover text: its failures are measured', () => fx('grain.html').contrast_failures === 3
  && fx('grain.html').contrast_measured === 3 && fx('grain.html').contrast_skipped_covered === 0);
check('a click-through tint colours text and background; a toast in a click-through container and an opaque layer still cover', () => fx('tint.html').contrast_measured === 2
  && fx('tint.html').contrast_failures === 1 && fails('tint.html')[0].startsWith('3.94:1') && fails('tint.html')[0].includes('#808080 on #ffffff')
  && fx('tint.html').contrast_skipped_covered === 2);
check('visually hidden text is not measured; visible text in a decorative clip-path is', () => fx('sr-only.html').contrast_failures === 0 && fx('sr-only.html').contrast_measured === 3);
check('backgrounds inside a dimmed group are unmeasurable, not a false pass or failure', () => fx('group-opacity.html').contrast_failures === 0
  && fx('group-opacity.html').contrast_unmeasured_reasons['inside a translucent group'] === 2 && fx('group-opacity.html').contrast_measured === 1);
check('text on the dark canvas of color-scheme: dark passes', () => fx('dark-scheme.html').contrast_failures === 0 && fx('dark-scheme.html').lowest_contrast > 15);
check('an undersized target whose circle meets an undersized neighbour\'s box fails 2.5.8', () => fx('targets.html').targets_under_24 === 1);
check('lowest_contrast and lowest_contrast_where describe the same node', () => fx('lowest.html').lowest_contrast === 3.03
  && fx('lowest.html').lowest_contrast_where.startsWith('3.03:1') && fails('lowest.html')[0].startsWith('4.29:1'));
write(join(root, 'nomanifest.md'), '# a brief without a render manifest\n');
const noManifest = run('node', [join(here, 'facts.mjs'), join(root, 'nomanifest.md'), pages]);
check('facts.mjs: a brief without a manifest is a usage error (exit 2, one line)', () => noManifest.status === 2 && !noManifest.stderr.includes('    at '));

// ---- render.mjs: the same out/ gives the same frames -----------------------------------------------------------
const spin = join(root, 'spin');
mkdirSync(spin);
copyFileSync(join(here, 'fixtures/spinner.html'), join(spin, 'index.html'));
write(join(spin, 'brief.md'), manifest([{ html: 'index.html', png: 'index.png', width: 600, height: 300, dpr: 1, full_page: false }]));
const frames = [1, 2].map((i) => {
  run('node', [join(here, '../render.mjs'), join(spin, 'brief.md'), spin, join(spin, `r${i}`)]);
  return existsSync(join(spin, `r${i}/index.png`)) ? readFileSync(join(spin, `r${i}/index.png`)).toString('base64') : `none ${i}`;
});
check('render.mjs: infinite animations give the same frame on every render', () => frames[0] === frames[1]);
check('render.mjs: render.json records the browser version', () => !!json(join(spin, 'r1/render.json')).browser);

// ---- run_cost.py: a design transcript ends with cumulative session totals --------------------------------------
const designTranscript = join(here, 'fixtures/design-cost.jsonl');
const collectCost = (transcript, dest) => run('python3', [join(here, 'run_cost.py'), transcript, dest]);
{
  const dir = join(root, 'cost'), target = join(dir, 'run.json');
  const fixture = designTranscript;
  const lines = readFileSync(fixture, 'utf8').trim().split('\n');
  const last = lines.map((l) => JSON.parse(l)).filter((e) => e.type === 'result').at(-1);
  const meta = { brief: 'fixture', wall_seconds: 19, reruns: [{ attempt: 1 }], dollars: 0.41 };
  write(target, meta);
  const collect = (transcript, dest = target) => collectCost(transcript, dest);
  const first = collect(fixture), saved = readFileSync(target, 'utf8'), data = json(target);
  check('run_cost: only the last result counts, including a task-notification followed by other events',
    () => first.status === 0 && data.dollars === last.total_cost_usd &&
      JSON.stringify(data.model_usage) === JSON.stringify(last.modelUsage) &&
      JSON.stringify(data.subagents) === JSON.stringify(last.subagent_stats));
  check('run_cost: tokens include every model and both caches; timing and previous attempts survive',
    () => data.tokens.input === 110 && data.tokens.output === 48 && data.tokens.cache_read === 50 &&
      data.tokens.cache_creation === 8 && data.tokens.thinking === 12 && data.wall_seconds === 19 && data.reruns[0].attempt === 1);
  check('run_cost: collecting the same transcript twice produces identical bytes',
    () => collect(fixture).status === 0 && readFileSync(target, 'utf8') === saved);
  const stream = join(dir, 'single.jsonl');
  write(stream, '\n' + JSON.stringify({ type: 'result', total_cost_usd: 0, modelUsage: {},
    subagent_stats: { spawned: 0 } }) + '\n');
  check('run_cost: a single result with explicitly zero usage records zeros',
    () => collect(stream).status === 0 && json(target).dollars === 0 && json(target).tokens.input === 0 && json(target).subagents.spawned === 0);
  const zero = readFileSync(target, 'utf8');
  const bad = [lines[0], lines[1] + '\n{"type":', lines[1] + '\n[]', lines[1] + '\n{"type":"result"}',
    ...[{ total_cost_usd: -1 }, { modelUsage: [] }, { modelUsage: { m: { inputTokens: -1 } } },
      { subagent_stats: null }, { subagent_stats: {} }].map((change) => JSON.stringify({ ...last, ...change }))];
  check('run_cost: missing, incomplete or malformed evidence leaves the run byte-for-byte intact',
    () => bad.every((contents) => {
      write(stream, contents);
      const result = collect(stream);
      return result.status === 1 && !!result.stderr.trim() && !result.stderr.includes('Traceback') && readFileSync(target, 'utf8') === zero;
    }));
  write(stream, lines[1]);
  check('run_cost: a result without optional thinking counts still gives the model token totals',
    () => collect(stream).status === 0 && json(target).tokens.output === 15 && !('thinking' in json(target).tokens));
  write(target, '[]\n');
  const missing = join(dir, 'missing.json');
  check('run_cost: invalid or missing run metadata and attempts to overwrite the transcript fail cleanly',
    () => [target, missing, stream].every((dest) => collect(stream, dest).status === 1) &&
      readFileSync(target, 'utf8') === '[]\n' && !existsSync(missing) && readFileSync(stream, 'utf8') === lines[1]);
}

// ---- aggregate.py on synthetic rounds --------------------------------------------------------------------------
const DIMS = ['fit', 'hierarchy', 'identity', 'craft', 'typography', 'platform_a11y'];
const BRIEFS = ['01-ops', '02-landing', '03-ios', '04-mini', '05-agent', '06-legacy'];
const META = { date: '2026-01-01', design_model: 'design-model', judge_model: 'judge-model-x', host: 'stub', method: 'headless',
  time_limit_minutes: 60, samples_per_cell: 1, tools: { render: 'evals/render.mjs', facts: 'evals/tools/facts.mjs' } };
const S = (v) => Object.fromEntries(DIMS.map((d, i) => [d, typeof v === 'string' ? Number(v[i]) : v])); // 4 or '432232'
const P = (left, right, prefer) => ({ left, right, prefer, reason: 'r' });
// spec(brief, i) -> {mapping: {label: arm}, judge(j) -> {scores, pairs}, arm(arm) -> {render, source, run, rationale}}
function round(name, spec, { meta = true } = {}) {
  const dir = join(root, 'rounds', name), sets = {}, arms = new Set();
  BRIEFS.forEach((b, i) => {
    const s = spec(b, i);
    sets[`${b}.s1`] = { brief: b, sample: 's1', seed: `seed-${b}`, mapping: Object.fromEntries(Object.entries(s.mapping).map(([l, a]) => [l, `${a}-s1`])) };
    for (const a of Object.values(s.mapping)) {
      arms.add(a);
      const o = { render: 'ok', run: { wall_seconds: 600, dollars: 1, ended: 'completed' }, ...(s.arm?.(a) || {}) };
      const d = join(dir, b, `${a}-s1`);
      write(join(d, 'render/render.json'), { items: [{ html: 'index.html', viewport: '800x600@1', status: o.render, frames: [], console_errors: [] }] });
      write(join(d, 'facts.json'), [{ file: 'index.html', viewport: '800x600@1', status: o.render === 'ok' || o.source ? 'ok' : o.render,
        ...(o.source ? { source: o.source } : {}), method: 'evals/tools/facts.mjs' }]);
      write(join(d, 'run.json'), o.run);
      if (o.rationale) write(join(d, 'rationale-check.json'), o.rationale);
    }
    for (const j of ['J1', 'J2', 'J3']) write(join(dir, b, 'judging/s1', `${j}.json`), { brief: b, judge: j, ...s.judge(j) });
  });
  write(join(dir, 'mapping.json'), { sets, ...(meta ? { round_meta: META, arms: [...arms].sort().map((id) => ({ id, skills: null })) } : {}) });
  return dir;
}
const aggregate = (dir, ...flags) => run('python3', [join(here, 'aggregate.py'), dir, ...flags]);
const results = (dir) => existsSync(join(dir, 'results.json')) ? json(join(dir, 'results.json')) : null;

// three arms; suite-0.8.0 beats both others everywhere except brief 02, a cycle; brief 03's no-skill was judged from
// its own PNGs because the canonical render failed
const threeSpec = (b, i) => ({
  mapping: { A: 'no-skill', B: 'suite-0.7.0', C: 'suite-0.8.0' },
  judge: () => ({ scores: { A: { ...S(3), evidence: [] }, B: { ...S(4), evidence: [] }, C: { ...S(5), evidence: [] } },
    pairs: i === 1 ? [P('C', 'B', 'left'), P('B', 'A', 'left'), P('A', 'C', 'left')] : [P('C', 'B', 'left'), P('B', 'A', 'left'), P('C', 'A', 'left')] }),
  arm: (a) => (i === 2 && a === 'no-skill' ? { render: 'error', source: 'arm-png' } : {}),
});
const three = round('three', threeSpec);
const metered = collectCost(designTranscript, join(three, '01-ops/no-skill-s1/run.json'));
const threeRun = aggregate(three, '--write'), r3 = results(three);
check('aggregate: a collected design run includes cached inputs, output, total dollars and spawned agents', () => {
  const cost = r3.briefs[0].arms['no-skill'].cost;
  return metered.status === 0 && cost.input_tokens === 168 && cost.output_tokens === 48 && cost.usd === 1.27569 && cost.subagents === 2;
});
check('aggregate: a clean three-arm round exits 0 and writes results.json', () => threeRun.status === 0 && r3);
check('aggregate: brief wins count the pairs an arm is in (three arms: 5 / 0 / 0)', () => r3.summary.arms['suite-0.8.0'].brief_wins === 5
  && r3.summary.arms['suite-0.7.0'].brief_wins === 0 && r3.summary.arms['no-skill'].brief_wins === 0);
check('aggregate: a preference cycle is reported as cycle, not ties', () => r3.briefs[1].winner === null && r3.briefs[1].winner_reason === 'cycle');
check('aggregate: the judge model comes from the round metadata', () => r3.briefs[0].judges.every((j) => j.model === 'judge-model-x'));
check('aggregate: an arm judged from its own PNGs keeps source arm-png and is not empty', () =>
  r3.briefs[2].arms['no-skill'].facts[0].source === 'arm-png' && r3.briefs[2].arms['no-skill'].status === 'ok');
const noMeta = round('nometa', threeSpec, { meta: false });
const noMetaRun = aggregate(noMeta, '--write');
check('aggregate: missing round metadata is a PROBLEM, and nothing is written', () => noMetaRun.status === 1
  && noMetaRun.stdout.includes('PROBLEM no round metadata') && !existsSync(join(noMeta, 'results.json')));
check('aggregate: a mistyped flag is refused', () => aggregate(three, '--wrtie').status === 2);
check('aggregate: --tables is still accepted', () => aggregate(three, '--tables').status === 0);
write(join(root, 'rounds/onesample/mapping.json'), { briefs: { '01-ops': { A: 'no-skill', B: 'suite' } } });
const oneSample = aggregate(join(root, 'rounds/onesample'));
check('aggregate: a mapping without sets stops with a message, not a traceback', () => oneSample.status !== 0
  && oneSample.stderr.includes('"sets"') && !oneSample.stderr.includes('Traceback'));

// brief 01's no-skill arm rendered nothing, so judges never saw it
const empty = round('empty', (b, i) => ({
  mapping: { A: 'no-skill', B: 'suite-0.8.1' },
  judge: () => (i === 0 ? { scores: { B: { ...S(4), evidence: [] } }, pairs: [] }
    : { scores: { A: { ...S(4), evidence: [] }, B: { ...S(4), evidence: [] } }, pairs: [P('A', 'B', 'tie')] }),
  arm: (a) => (i === 0 && a === 'no-skill' ? { render: 'missing' } : {}),
}));
const emptyRun = aggregate(empty, '--write'), re = results(empty);
check('aggregate: an empty arm raises no PROBLEM', () => emptyRun.status === 0 && !emptyRun.stdout.includes('PROBLEM'));
check('aggregate: an empty arm scores 0 for every judge and loses by rule', () => {
  const b = re.briefs[0], a = b.arms['no-skill'];
  return Object.keys(a.scores).length === 3 && Object.values(a.scores).every((s) => DIMS.every((d) => s[d] === 0))
    && b.pairs[0].winner === 'suite-0.8.1' && b.preferences.every((p) => p.by_rule && p.prefer === 'suite-0.8.1')
    && b.winner === 'suite-0.8.1' && a.empty_cause === 'no deliverable written';
});

// malformed inputs: a label as a preference, a missing pair, rationale checks in the wrong shape
const bad = round('bad', (b, i) => ({
  mapping: { A: 'no-skill', B: 'suite-0.8.1' },
  judge: (j) => ({ scores: { A: { ...S(3), evidence: [] }, B: { ...S(4), evidence: [] } },
    pairs: i === 0 && j === 'J3' ? [] : [P('A', 'B', i === 0 && j === 'J2' ? 'B' : 'right')] }),
  arm: (a) => (a !== 'suite-0.8.1' ? {} : i === 1 ? { rationale: { claims: [{ claim: 'uses tabular figures', status: 'verified' }] } }
    : i === 2 ? { rationale: { claims: [], functions: { on_screen: 2 } } } : {}),
}));
const badRun = aggregate(bad, '--write');
check('aggregate: a preference outside left/right/tie is a PROBLEM', () => badRun.stdout.includes("PROBLEM 01-ops.s1: J2 prefers 'B'"));
check('aggregate: a missing pair is a PROBLEM', () => badRun.stdout.includes('PROBLEM 01-ops.s1: J3 gave no preference for A vs B'));
check('aggregate: a rationale claim without a verdict is a PROBLEM', () => badRun.stdout.includes("has verdict None"));
check('aggregate: rationale functions that are not a list are a PROBLEM', () => badRun.stdout.includes('functions must be a list'));
check('aggregate: with any PROBLEM it exits 1 and writes nothing', () => badRun.status === 1 && !existsSync(join(bad, 'results.json')));

// an exact mean-overall difference of 0.5, which floating point once put just below the threshold; no run.json
// carries dollars
const X = ['432232 322434 533232', '434433 423333 544453', '345233 443344 344242', '433435 242243 335244', '344534 343333 534453', '544333 534523 334445'];
const Y = ['432222 222424 433222', '423333 323332 433443', '344232 342334 244242', '432324 232233 234234', '343423 242322 423442', '433233 423423 233344'];
const edge = round('edge', (b, i) => ({
  mapping: { A: 'no-skill', B: 'suite-0.9.0' },
  judge: (j) => { const k = Number(j[1]) - 1; return { scores: { A: { ...S(Y[i].split(' ')[k]), evidence: [] }, B: { ...S(X[i].split(' ')[k]), evidence: [] } }, pairs: [P('A', 'B', 'right')] }; },
  arm: () => ({ run: { wall_seconds: 600, ended: 'completed' } }),
}));
const edgeRun = aggregate(edge, '--write'), rx = results(edge);
check('aggregate: an exact 0.5 difference with 6 of 6 briefs meets the claim rule', () => edgeRun.stdout.includes('CLAIM suite-0.9.0 is better than no-skill'));
check('aggregate: unknown cost is null and printed as unknown, not $0.00', () => rx.summary.arms['no-skill'].cost.usd === null
  && /\| no-skill \|[^\n]*\| unknown \| 10\.0 \|/.test(edgeRun.stdout));

// ---- run_round.sh and run_judges.sh with a stub claude ---------------------------------------------------------
const bin = join(root, 'bin');
write(join(bin, 'claude'), `#!/usr/bin/env bash
# stub claude: no model call. Logs where it ran and what that folder held, then answers per $STUB / the prompt.
echo "cwd=$PWD sees=$(ls "$PWD" | tr '\\n' ' ')" >> "$STUB_LOG"
case $STUB in
  limit) echo '{"type":"result","is_error":true,"api_error_status":429,"result":"You have hit your weekly limit"}'; exit 1 ;;
  design) echo '<p>done</p>' > out/index.html; echo '{"type":"result","is_error":false}'; exit 0 ;;
esac
prompt=$(cat)
S='{"fit":4,"hierarchy":4,"identity":4,"craft":4,"typography":4,"platform_a11y":4}'
case $prompt in
  *"judge J1."*) echo "Labels {A, B} checked. {\\"brief\\":\\"01-x\\",\\"judge\\":\\"J1\\",\\"scores\\":{\\"A\\":$S,\\"B\\":$S},\\"pairs\\":[{\\"left\\":\\"A\\",\\"right\\":\\"B\\",\\"prefer\\":\\"left\\",\\"reason\\":\\"r\\"}]}" ;;
  *"judge J2."*) echo 'I prefer A overall because its hierarchy is clearer.' ;;
  *"judge J3."*) [ "$STUB_J3" = fail ] && exit 1; echo '{"brief":"01-x","judge":"J3","scores":{},"pairs":[]}' ;;
esac
`);
chmodSync(join(bin, 'claude'), 0o755);
const log = join(root, 'stub.log');
const env = (extra) => ({ ...process.env, PATH: `${bin}:${process.env.PATH}`, STUB_LOG: log, ...extra });
const calls = () => (existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n').filter(Boolean) : []);
const sh = (script, args, opts) => run('bash', [join(here, script), ...args], opts);

// a throwaway repository holding run_round.sh, so a guard that lets a path through cannot touch this one
const repo = join(root, 'repo');
write(join(repo, 'package.json'), { devDependencies: { playwright: '1.0.0' } });
for (const b of ['01-x', '02-y']) write(join(repo, 'evals/briefs', `${b}.md`), `# brief ${b}\n<!-- JUDGE NOTES BELOW -->\nsecret\n`);
write(join(repo, 'evals/tools/run_round.sh'), readFileSync(join(here, 'run_round.sh'), 'utf8'));
run('git', ['init', '-q', repo]);
const roundSh = (args, opts) => run('bash', [join(repo, 'evals/tools/run_round.sh'), ...args], opts);
const fakePlaywright = (d) => mkdirSync(join(d, 'node_modules/playwright'), { recursive: true });
fakePlaywright(join(repo, 'evaltmp'));
const relative = roundSh(['prepare', 'evaltmp', 'a=none'], { cwd: repo });
check('run_round.sh: a relative path inside the repo is refused', () => relative.status === 2 && !existsSync(join(repo, 'evaltmp/work')));
if (existsSync(repo.toUpperCase())) { // a case-insensitive file system (macOS)
  const upper = roundSh(['prepare', join(repo.toUpperCase(), 'evaltmp'), 'a=none']);
  check('run_round.sh: a case-variant path inside the repo is refused', () => upper.status === 2 && !existsSync(join(repo, 'evaltmp/work')));
}
const tmp = `${repo}-evaltmp`;
fakePlaywright(tmp);
const sibling = roundSh(['prepare', tmp, 'a=none', 'b=none']);
check('run_round.sh: a sibling folder outside the repo is accepted', () => sibling.status === 0 && existsSync(join(tmp, 'work/01-x/a/BRIEF.md')));
const limited = roundSh(['run', tmp, '1'], { env: env({ STUB: 'limit' }) });
check('run_round.sh: an API limit stops the queue, exits non-zero and writes no run.json', () => limited.status !== 0 && calls().length === 1
  && !existsSync(join(tmp, 'work/01-x/a.run.json')));
check('run_round.sh: the failed attempt is kept and the work dir laid out afresh', () => existsSync(join(tmp, 'work/01-x/a.attempt-1/transcript.jsonl'))
  && json(join(tmp, 'work/01-x/a.attempt-1/run.json')).cause.includes('limit') && existsSync(join(tmp, 'work/01-x/a/BRIEF.md')));
const resumed = roundSh(['run', tmp, '2'], { env: env({ STUB: 'design' }) });
check('run_round.sh: resuming retries the failed run and records the attempt', () => resumed.status === 0 && calls().length === 5
  && json(join(tmp, 'work/01-x/a.run.json')).reruns[0].attempt === 1 && json(join(tmp, 'work/02-y/b.run.json')).reruns.length === 0);

// judges: J1 complete (with a brace in its preamble), J2 prose, J3 a failed session and then an incomplete object
writeFileSync(log, '');
const set = join(root, 'judge/01-x.s1');
for (const f of ['packet/brief.md', 'packet/facts.md', 'packet/A/index-01.png', 'packet/B/index-01.png']) write(join(set, f), 'x');
for (const j of ['J1', 'J2', 'J3']) write(join(set, `${j}.prompt.txt`), `You are judge ${j}. Read only ${set}/packet/brief.md ...`);
const judged = sh('run_judges.sh', ['judge', '3'], { cwd: root, env: env({ STUB_J3: 'fail' }) });
check('run_judges.sh: a relative judge_dir still runs every judge', () => calls().length === 3 && existsSync(join(set, 'J1.json')));
check('run_judges.sh: each judge can read only the packet, not prompts or replies', () => calls().length === 3 && calls().every((c) => c.includes('/packet sees=') && !/J\d/.test(c.split('sees=')[1])));
check('run_judges.sh: a reply missing labels, dimensions or pairs is not accepted', () => judged.status === 1 && !existsSync(join(set, 'J2.json')));
const rejudged = sh('run_judges.sh', [join(root, 'judge'), '3'], { env: env({}) });
check('run_judges.sh: a re-run never re-judges a completed reply, and names it for a follow-up', () => calls().length === 4
  && readFileSync(join(set, 'J2.reply.txt'), 'utf8').includes('I prefer A') && rejudged.stdout.includes(`follow up ${set} J2 in session`));
check('run_judges.sh: a failed session starts afresh, its reply kept', () => existsSync(join(set, 'J3.reply-1.txt')) && !existsSync(join(set, 'J3.json')));

for (const [name, ok] of checks) console.log(ok ? 'PASS' : 'FAIL', name);
if (!checks.every(([, ok]) => ok)) {
  console.log(`scratch kept in ${root}`);
  process.exit(1);
}
rmSync(root, { recursive: true, force: true });
