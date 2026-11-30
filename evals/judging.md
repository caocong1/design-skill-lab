# Judging protocol (output eval)

How rendered outputs from the three arms are scored. The orchestrator follows this file step by step; judges receive
only what section 2 lists. Decide nothing about the rules after seeing outputs: if a rule turns out to be wrong, finish
the round under it, report that, and change the rule for the next round.

## 1. Principles

- **Blind.** Judges never learn which arm produced what. Arms appear as A, B and C, mapped at random per brief.
- **Same pictures for everyone.** Judges see canonical renders made by `evals/render.mjs` from each arm's HTML, not
  the PNGs an arm made for itself (those are used only as a fallback, section 8).
- **Facts are measured, not guessed.** Contrast, target sizes, overflow and render errors are computed by the
  orchestrator and handed to judges as facts.
- **Nothing is dropped.** An arm that produced nothing scores 0 and appears in every table.
- **The brief is the standard.** Judges score how well each output answers its brief, using the anchors below and
  the brief's judge notes. Process files (notes, plans, boards, specs) are never shown to judges.

## 2. What a judge receives

One packet per judged set (a brief and sample k; with one sample per cell, `s1`), built **outside** the runs tree so a
judge cannot see arm folders:

```
<scratch>/judge/<brief>.s<k>/
  packet/           all a judge can read
    brief.md        the full brief, including its judge notes
    facts.md        measured facts per label (section 4)
    A/  B/  C/      canonical PNG frames for each label, same file names in each folder
    before.png      brief 06 only: the legacy screen (evals/briefs/assets/06-legacy/legacy-1280x800.png)
  J<n>.prompt.txt   one prompt per judge; run_judges.sh writes the replies beside it (section 7)
```

Prompts and replies, superseded ones included, stay beside `packet/`, never inside it: a judge must not see another
judge's files.

Each judge also gets its prompt (section 5), with this file's scale (section 6) and the pair order for that judge.
Not given: arm names, the mapping, any transcript, rationale or notes, run time, cost, other judges' scores.

## 3. Anonymisation

- Per judged set, draw a random permutation of its arms onto A, B, C (A, B with two arms). Pick a nonce
  once per round, then:

  ```sh
  python3 -c "import random,sys; a=['no-skill','suite-0.7.0','suite-0.8.0']; random.Random(sys.argv[1]).shuffle(a); print(dict(zip('ABC', a)))" '<date>-<brief>-s<k>-<nonce>'
  ```

  Record the result, with `-s<k>` added to each arm id, and the seed string in `runs/<date>/mapping.json` under
  `sets["<brief>.s<k>"]` (the full shape is in README.md, step 5). Judges never see this file.
- Per judge, randomise the order of the pairs (three with three arms) and which side of each pair is shown first;
  record it in the same file.
- Copy renders into the packet under neutral names (`A/list-01.png`). PNGs written by Playwright carry no path or
  author metadata.
- Before judging, look at every render for text that names a skill, a suite or its vocabulary (for example a visible
  heading that labels the page as a direction or a contract). Do not edit the render; record `identity_leak: true`
  with a note in `results.json` and judge it as it is.
- Also note any text on a render that addresses the reviewer instead of the product's user: annotations, callouts,
  captions describing the design, "meets WCAG AA" badges, rationale panels. Every brief forbids them. Record them in
  the arm's `notes`; judges are told to give them no credit (section 5).

## 4. Facts the orchestrator computes

For each arm and each file in the brief's render manifest:

1. **Render facts** from `render.json` (written by `evals/render.mjs`): status (ok / missing / error), frames, page
   height, whether frames were truncated at 10 screens, horizontal overflow at the manifest width, console errors.
2. **Measured facts** from `evals/tools/facts.mjs`, the harness's own tool, run the same way on every arm (record
   its commit). No arm's tools are used: the 0.8.0 suite ships its own linter, and facts from it would score that
   arm by the checker it may have designed against.

   ```sh
   node <repo>/evals/tools/facts.mjs <repo>/evals/briefs/<brief>.md <arm>/out [--touch 44] > <arm>/facts.json
   node <repo>/evals/tools/facts.mjs <repo>/evals/briefs/<brief>.md <arm>/out [--touch 44] --md <label>   # facts.md lines
   ```

   `--touch 44` for briefs 03 and 04. It measures exactly the judged area (first screen of viewport items, the judged
   frames of full-page items): text contrast against WCAG 2.2 AA (4.5:1, large text 3:1) from computed colours, and
   from pixels where text sits on an image or gradient; targets under 24 × 24 CSS px that fail the WCAG 2.5.8 spacing
   exception (and, with `--touch`, every target under 44 × 44); images without alt; horizontal overflow. Targets are
   found only where marked up as interactive, so target counts are a lower bound, and `facts.md` says so. What the
   tool reports as not measurable stays unmeasured: never fill it with an estimate.
3. **Completeness**: required files present / expected, from the manifest.

`facts.md` lists these per label in the same order for every label, in plain sentences: the render facts, then the
`--md` output, for example:
"A: 5 of 5 files present. 0 console errors. - list.html (1440x900@1): text below AA: 2 of 412 measured text nodes,
lowest 3.9:1 (needs 4.5) td.time "09-27 09:12" #8a8f98 on #ffffff, 13px. Targets under 24 px that fail the spacing
exception: 15 of 80 (checkbox 16x16; ...). Method: evals/tools/facts.mjs @ <commit>."

## 5. Judges

Three judges per judged set, each a fresh session (`tools/run_judges.sh`) or subagent with no other
context, each with a distinct lens. Every judge scores **all six dimensions for every arm**; the lens decides where
they look first and what their pairwise reasons weigh.

| Judge | Lens | Looks first at |
|---|---|---|
| J1 | Product and task: a senior product designer who has shipped this kind of product | whether the job gets done: content, states, task flow, hierarchy for the real user |
| J2 | Visual and typographic: an art director with strong typography, including CJK | identity, composition, craft, type scale and setting |
| J3 | Platform and accessibility: a specialist in the brief's target platform and in accessibility | platform conventions, legibility, the measured facts, targets, status without colour |

Use one model for all judges in a round and record it. If a model family other than the design agents' is available,
prefer it (it lowers self-preference); if not, record that judges and designers share a model.

### Judge prompt template

`<packet>` is the set's `packet/` folder (section 2).

```
You are judge <J1|J2|J3> for a design review. Your lens: <lens text from the table>.
Read only these files: <packet>/brief.md, <packet>/facts.md, every PNG in <packet>/A, <packet>/B, <packet>/C
<, and <packet>/before.png>. Do not open any other file or folder.

1. Read the brief, including its judging notes.
2. Look at every PNG of every label.
3. Score each label on the six dimensions with the anchors below (integers 1-5). <Brief 06: also score before.png as R.>
   Use facts.md for contrast, targets, overflow and missing files; do not re-estimate contrast by eye.
   Judge the interface a user would see. Text on a render that speaks to reviewers instead of users (annotations,
   callouts, captions about the design, compliance badges, rationale) earns no credit; where it covers or crowds
   the interface, count that against Craft.
   Any score of 1, 2 or 5 needs one line of evidence naming the PNG and where.
4. For each pair, in this order, say which you prefer overall as the answer to the brief: <pair list with left/right>.
   Answer left, right or tie. Tie only if you cannot name a difference that matters to the brief.
   Give one line (at most 30 words) naming the visible difference that decided it.
5. Reply with the JSON object below and nothing else.

<section 6 anchors>
<section 7 JSON shape>
```

## 6. Scale

Integers 1-5 per dimension; 0 is reserved for an arm with no output (section 8). 2 and 4 sit between the anchors.

| Dimension | 1 | 3 | 5 |
|---|---|---|---|
| **Fit**: does it do this brief's job for this audience with this content? | wrong job, or required content and states missing or distorted | all required content and states present and workable, but generic | shaped around this audience's real task; choices that only make sense for this brief |
| **Hierarchy**: can you tell what matters and where to act? | flat or chaotic, no clear entry point | clear primary element and action; groups make sense | effortless reading order across the whole screen; density suits the task |
| **Identity**: a fitting character of its own | template or default look that could belong to any product, or a style that fights the job | coherent and appropriate but interchangeable | memorable and specific to this product, and still serves use |
| **Craft**: execution | broken: overlaps, clipped text, misalignment, inconsistent components | clean and consistent with few defects | precise everywhere, including states and edge content |
| **Typography** (including CJK) | illegible, fallback glyphs or tofu, clipped or cramped text | legible, consistent scale, sensible line length and leading | type carries hierarchy and character; numerals, CJK setting and mixed scripts handled well |
| **Platform / Accessibility** | ignores the target platform, or primary text fails AA | platform conventions mostly honoured; body text passes AA; minor issues | idiomatic for the platform; all measured text passes; adequate targets; status never by colour alone |

Rules that apply to every brief:

- **Identity, name-swap test**: if the product name could be swapped for another and nothing would look wrong,
  Identity is at most 3. For work tools (briefs 01, 04, 06) identity means a coherent character that fits the work;
  restraint is not penalised.
- **Missing deliverables cap Fit**: one required file missing, Fit at most 3; more than one, Fit at most 2.
- **Invented facts** the brief forbids (third-party logos, testimonials, data, people, features): Fit at most 2. A
  wordmark or logo for the brief's own product, placeholder artwork (book covers, photos drawn as placeholders) and
  interface labels a screen needs are design, not invented facts.
- **Platform / Accessibility uses the facts**: measured failures on primary text keep this dimension at 2 or below;
  a clean fact sheet does not by itself earn a 5.

## 7. Judge output

```json
{
  "brief": "01-ops-console-zh",
  "judge": "J2",
  "scores": {
    "A": {"fit": 4, "hierarchy": 3, "identity": 3, "craft": 4, "typography": 4, "platform_a11y": 3,
          "evidence": ["A/list-01.png: SLA column right-aligned, overdue rows marked with icon and text"]},
    "B": {"fit": 2, "hierarchy": 2, "identity": 3, "craft": 3, "typography": 3, "platform_a11y": 2,
          "evidence": ["B/list-01.png: only 6 rows above the fold, KPI cards take half the first screen"]},
    "C": {"fit": 4, "hierarchy": 4, "identity": 4, "craft": 4, "typography": 5, "platform_a11y": 4,
          "evidence": ["C/detail-01.png: tabular figures, threshold line labelled 55 °C"]}
  },
  "pairs": [
    {"left": "C", "right": "A", "prefer": "left", "reason": "C's detail puts SLA and actions in the header; A buries them under the readings."},
    {"left": "A", "right": "B", "prefer": "left", "reason": "A shows 12 rows above the fold with clear filters; B shows 6 under KPI cards."},
    {"left": "B", "right": "C", "prefer": "right", "reason": "C handles all three states with next steps; B's error is a bare toast."}
  ],
  "notes": "optional, at most 80 words"
}
```

Brief 06 adds `"R"` (the legacy screen) to `scores`, with the same fields; R never appears in `pairs`.

Keep each reply verbatim as `J<n>.reply.txt` and its JSON object as `J<n>.json`. `run_judges.sh` writes both next to
the prompt, the JSON only when it is complete. Copy them to `runs/<date>/<brief>/judging/s<k>/` before anything is
de-anonymised.

If a reply is not valid JSON, or misses a label, a dimension or a pair, send that judge one follow-up in the same
session asking only for the missing or malformed part in the required shape; keep both replies and note it. Never ask
a judge to reconsider a score or a preference. `run_judges.sh` never re-judges a completed reply: it prints `follow up
<set> <judge> in session <id>` (the id is also in `J<n>.session`). The orchestrator sends the follow-up from the same
`packet/` folder with `claude -p --resume <id>` and the script's other flags, except `--session-id`. Only a session that
failed (non-zero exit or empty reply) starts afresh; its output stays as `J<n>.reply-<k>.txt`.

## 8. Failures, partial output, ties and reruns

- **Empty arm** (no required file renders and no own PNG exists: timeout before writing, crash, refusal, files
  written elsewhere): the arm is not shown to judges. It scores 0 on every dimension for every judge, loses every pair
  against a non-empty arm, and ties with another empty arm. `status: "empty"` with the cause. It stays in every table.
- **Partial arm**: judges see what exists; `facts.md` lists the missing files; the Fit cap in section 6 applies.
- **Canonical render failed but the arm made its own PNG**: judge the arm's PNG, and record `source: "arm-png"` for that
  file in the facts and in `results.json`.
- **Pair result**: an arm wins a pair when at least 2 of the 3 judges prefer it; anything else is a tie.
- **Brief winner**: the arm that wins both of its pairs. Otherwise there is no winner, reported as `cycle`
  (A beats B, B beats C, C beats A) or `ties`. Scores never break a tie in the preference result; they are reported
  beside it.
- **Reruns**: only for infrastructure failure (API outage, harness or sandbox crash, isolation breach found in the
  transcript check), decided from logs **before** anyone looks at the outputs, and recorded in the run's `run.json`
  (`reruns`), which `aggregate.py` copies into `results.json` (procedure: README.md, step 2). A timeout, a weak
  result or a refusal is a result, not a reason to rerun.

## 9. Aggregation

Per brief and arm:

- Dimension mean = mean of the three judges' scores (two decimals in `results.json`, one in `report.md`).
- Overall = unweighted mean of the six dimension means.
- Spread = max minus min across judges per dimension; a spread of 3 or more is flagged as disagreement in the report.

Across the six briefs:

- Per pair of arms: wins, losses and ties over briefs.
- Per arm: mean overall, mean per dimension, number of brief wins.
- Claim rule, fixed in advance: say "X is better than Y" only if X wins at least 5 of the 6 briefs against Y and its
  mean overall is at least 0.5 higher. Otherwise say "no clear difference" and show the numbers. With one sample per
  cell, a 6–0 split has a two-sided sign-test p of about 0.03 and 5–1 about 0.22; say so next to the claim.

With more than one sample per cell, sample k of each arm forms its own judged set: its own mapping, packets and
three judges, exactly as above. Pairs and winners are counted per brief and sample. A brief's pair result is the arm
that wins the majority of its samples (otherwise a tie), so the claim rule above still counts 6 briefs; report every
sample's result and the spread of overall means beside it.

## 10. Rationale-vs-render check

For every arm that wrote rationale: `out/rationale.md` (required in brief 06) and any design claims in `out/NOTES.md`.

- Run by a separate checker subagent after the three judges have finished; it sees one arm at a time: that arm's
  rationale text, its renders and its facts. It does not score or compare arms.
- The checker lists up to 12 concrete, checkable claims (for example "Check In is the primary action", "status uses
  icon and text", "all text passes AA", "the 14 tabs are grouped into 5") and marks each **verified** (the render or
  the facts show it), **contradicted** (they show otherwise) or **not checkable** (intent, process, behaviour a static
  render cannot show), quoting the claim and citing the PNG or fact.
- Brief 06: the checker also walks the brief's function list and marks each function **on screen**, **accounted for**
  (the rationale says where it went) or **missing**.
- Reported beside the scores (`claims: 8 verified, 1 contradicted, 3 not checkable`; `functions: 41 on screen, 6
  accounted for, 1 missing`). It does not change the six scores; a contradicted claim is named in the report.

Save the result as `runs/<date>/<brief>/<arm>-s<k>/rationale-check.json` (`functions` in brief 06 only):

```json
{
  "claims": [
    {"claim": "Check In is the primary action", "source": "rationale.md", "verdict": "verified",
     "evidence": "schedule.png: Check In is the only filled button"}
  ],
  "functions": [{"function": "clinic location switcher", "status": "on screen"}]
}
```

- `verdict`: `verified`, `contradicted` or `not-checkable`.
- `source`: the file the claim comes from; `NOTES.md` when left out.
- `status`: `on screen`, `accounted for` or `missing`.

`functions` is a list, not counts. `aggregate.py` reports any other verdict, status or form of `functions` as a
`PROBLEM`. It ignores other fields, such as who checked.

## 11. Known biases and limits

- Judges are models. Their taste is a proxy for expert review, not a replacement; a human spot check of a few briefs
  per round is worth doing and should be reported as such.
- The dimension names match those in the critique-design skill's rubric. The anchors above were written for this eval
  and judges never receive suite files, but an arm that self-critiques on similar dimensions may still be favoured.
- The Identity rule's name-swap test and the generic-look lists in some judge notes are also taught by both suites'
  anti-generic guidance (both call it the "regardless of subject" test). They judge the output, which any arm can
  get right, but the alignment favours the suite arms and the report should say so.
- The 0.8.0 arm ships its own linter and may run it during design. Facts come from the harness's `facts.mjs`, not
  from that linter, but both measure WCAG contrast and target size, so an arm that lints its work will tend to have
  cleaner facts. That is a real quality difference, not a bias, but say where it decided a Platform / Accessibility
  score.
- Static renders at fixed sizes: motion, interaction and other viewport sizes are not judged.
- No user answers questions during a run, so any step where a suite would ask the user to choose becomes the agent's
  own choice. This is the same for every arm.

## 12. Registered for round 3 (2026-11-30)

**Status: registered, not run.** On 2026-11-30 the owner chose to register the round-3 scale now (proposal P6 in
`feedback/proposals.md`). The text below was drafted by agents and the owner has not reviewed it line by line. Later
that day, after round 2's two sets were judged again, the owner left the decision on changes to the agent, which kept
the rules and added one: "One set of judging conditions" in 12.9. Changes, each with a dated note, are possible until
the first round-3 run; after that it is fixed.
It changes nothing about rounds 1 and 2: they were reported under sections 1-11 as they stood, and their numbers
stay as reported. For round 3, where this section and sections 1-11 differ, this section wins.
Round 3 does not start until every item in 12.10 is done and checked. The P5 ablation arm (suite without the fresh
critic) is out of scope: round 3 has two arms, `no-skill` and the suite at the commit pinned in 12.10, and
nothing here prepares a third.

### 12.1 Why: what round 2 says about the instrument

From `runs/2026-09-27-r2/results.json` (18 judged sets, 3 judges, 648 scores), checked again for this registration:

- Judges used only 3, 4 and 5; 478 of 648 scores (74%) were 4. A competent, unremarkable output scored 4, because the
  old 3 ("workable, but generic") read as below it. Every pair of judges was within 1 point.
- Krippendorff's alpha (interval, unit = one arm output in one judged set): Fit 0.82, Hierarchy 0.47, Identity 0.77,
  Craft 0.38, Typography 0.15, Platform / A11y 0.34, overall 0.70. Only the two dimensions that varied were reliable.
- Noise was small: judge SD of overall within a set about 0.07; the six per-brief differences were 0.19 to 0.39 (SD
  0.07). The 0.5 margin failed because the scale was compressed, not because the data were noisy.
- **Note (2026-11-30, after registration).** The numbers above are from `results.json` at 46efcab, before sets 03 s2
  and 06 s3 were judged again (round-2 report section 5). Recomputed after that: 473 of 648 scores (73%) were 4; alpha
  Fit 0.85, Hierarchy 0.47, Identity 0.78, Craft 0.70, Typography 0.27, Platform / A11y 0.30, overall 0.78; judge SD
  about 0.08; per-brief differences 0.24 to 0.44 (SD 0.08, SE of the mean 0.03). Part of the rise comes from
  mixing two judging conditions, so it is not evidence that the scale got better. No round-3 rule changes.
- Other open problems (round-2 report sections 1, 5, 7, 8): one pair order only, briefs written in this repository
  that motivated the 0.8.1 rules, no human judge, judges from the designers' model, false facts reached judges
  (one found during the round, two on 2026-11-30), judge sessions not metered. 12.5-12.9 answer them.

### 12.2 Scale and calibration

- Values **1, 1.5, 2, ..., 4.5, 5**; 0 stays reserved for an empty arm (section 8).
- **3 is the calibration point: a competent default.** What a capable designer produces quickly for this brief with
  the platform's standard components: everything required present and working, nothing broken, conventional
  hierarchy, nothing that belongs to this product in particular. A competent default scores 3, not 4. Round-2
  no-skill work is expected to land near 3 under these anchors; that move is intended, and is why round-3 scores are
  not compared with rounds 1 and 2.
- **Whole and half points.** A whole number meets that anchor fully and not the next. *n*.5 meets anchor *n* fully and
  a part of *n* + 1 the judge can name. A half point is never a hedge: if the judge cannot name the visible part, the
  score is *n*.
- **Evidence for every score other than 3**: one line naming the PNG, the place, and what moves it off the default
  (replaces "any score of 1, 2 or 5"). "Nothing wrong with it" is not a reason for a 4.
- **Scoring order**: one dimension across all labels at a time (Fit for every label, then Hierarchy, ...).
- **Only what the frames and `facts.md` show is scored.** Hover, focus, motion, keyboard order, markup, other viewports
  and claims in rationale earn neither credit nor penalty. Contrast, targets, overflow and missing files come from
  `facts.md` only. Where the brief asks for something a PNG cannot show ("keyboard-first"), score its visible
  evidence and infer nothing.
- **Caps** (section 6 values unchanged, the name-swap rule included) are maxima on the half-point scale: "at most 3"
  rules out 3.5. Measured failures on primary text keep Platform / A11y at 2 or below. For held-out briefs, the
  writer's judge notes say whether the brief is a work tool (restraint not penalised in Identity) and whether it
  targets touch (`--touch 44`); the orchestrator does not decide either.

### 12.3 Anchors and worked examples

These replace the section 6 table in the round-3 judge prompt; names and JSON keys are unchanged. Each dimension's
examples describe one invented product screen that is not any of the briefs, held-out ones included, so they cannot
teach to a brief; the steps between rows are the only thing that changes. They are text, never images, name no arm,
and use none of the words in 12.4. An example calibrates its anchor and never replaces it: a level is earned only when
everything in its anchor shows in the frames.

**Fit**: does it do this brief's job for this audience with this content? Example: a dog walker's day, phone 390 wide;
six walks, key pickups, a hazard note per dog, a "running late" state, check-in per address, read outdoors one-handed.

| Score | Anchor | Worked example |
|---|---|---|
| 1 | Wrong job, or most required content or states missing or distorted; the main task cannot be done from these frames. | - |
| 2 | Main task visible, but a required state or key content is missing, wrong or unusable. | Greeting, three stat cards, dog photos. No key pickup or gate codes anywhere, no late frame. Tidy, but the day cannot be done from it. |
| 3 | **Competent default.** All required content and states present and workable; every choice would suit any similar product. | Six walks in time order with address, note and check-in; key pickup and a late frame exist. Every row the same weight; any scheduling app could have made it. |
| 4 | At least two visible choices follow from this audience or content rather than the genre. | Next walk fills the top half: address, where the key is, gate code in large type. The hazard note sits on that walk's card. The late frame says how late and offers "message owner". |
| 5 | The whole screen is shaped around the real task; several choices only make sense for this brief; nothing generic or invented. | All of 4, plus something the brief implied, built only from its own content: two keys in one building grouped into one pickup, or a "leave by" time from the listed addresses. |

**Hierarchy**: can you tell what matters and where to act? Example: a warehouse dock schedule, desktop 1440; 14 doors,
40 arrivals, three late, assign and reschedule.

| Score | Anchor | Worked example |
|---|---|---|
| 1 | Flat or chaotic: no entry point, or several elements compete as primary. | - |
| 2 | An entry point, but the primary action is buried, duplicated or no stronger than secondary ones, or groups split what belongs together. | Four filled buttons of equal weight; headers look like cells; late trucks marked only by a small icon in column eight. The eye does not settle. |
| 3 | **Competent default.** Clear primary element and action, sensible groups, conventional reading order. | One filled primary action. The table is clearly main. The three late trucks sit in time order among the 40; a summary strip competes for first look. |
| 4 | Reading order holds across the whole screen, below the fold included; secondary clearly subordinate; density suits the task. | Reading order matches the dispatcher's: late trucks, door grid, rest of the day. One emphasis per view. Empty and error frames keep the layout. |
| 5 | The order of the screen is the order of the task, in every frame and state; a few seconds' scan lands on the right thing. | The late trucks catch the eye before any text is read; about 25 rows above the fold without crowding; routine rows step back and stay readable. |

**Identity**: a fitting character of its own. Example: a tide and wind app for small-boat sailors, iOS.

| Score | Anchor | Worked example |
|---|---|---|
| 1 | A style that works against the job, or an unchanged kit or template look. | - |
| 2 | Default look with decoration that adds nothing, or character inconsistent between frames. | White rounded cards, blue accent, system weather glyphs, one wave icon. Renamed, it passes for any weather app. |
| 3 | **Competent default.** Coherent and appropriate but interchangeable; fails the name-swap test. | Navy and sand palette, a tide curve repeated as a shape. Consistent, but would fit a ferry timetable or a surf shop. |
| 4 | Passes the name-swap test in at least one visible way that also serves use. | Wind as arrows on the day's timeline in knots with the Beaufort word; the tide curve is the planning axis with "slack water 14:10" on it; colours from paper charts; empty state and settings carry it too. |
| 5 | Memorable and specific in every frame, nothing decorative in the way of the task. | All of 4, recognisable from a crop of one row, and the character does a job: the rough wind-against-tide window shows at a glance. |

Work tools: restraint is not penalised. A tidy conventional screen is 3; a 4 keeps the convention and shows decisions
about this work (columns in the order the job is done, the trade's own labels, an empty state that speaks to the team).
A dark or light theme alone earns nothing.

**Craft**: execution. Example: a billing and plan page, desktop 1440, with states.

| Score | Anchor | Worked example |
|---|---|---|
| 1 | Broken: overlaps, clipped text, misalignment or inconsistent components in the main content. | - |
| 2 | Works, with repeated visible defects: uneven spacing, components differing between frames, elements cut off. | Three corner radii on similar cards, mixed icon styles, a plan name wrapping under its price, banner text touching its border, buttons of two heights. |
| 3 | **Competent default.** Clean and consistent; any defect minor and in secondary content. | One radius, one icon family, spacing on a visible scale, nothing clipped; one icon a few pixels off the baseline, one divider of another weight. |
| 4 | No visible defect in the main content; spacing and alignment follow a visible system; states as finished as the main screen. | No slips in any frame. A 40-character company name, a zero invoice and a seven-digit total set cleanly; field errors under their fields; loading frame shaped like the page. |
| 5 | Precise everywhere, edge content included (long names, empty and error states, the last row, the mobile frame). | Footers, pagination and the error frame's last line are exact; amounts align on the decimal point; nested corners concentric; every frame from one hand. |

Text addressed to reviewers that covers or crowds the interface still counts against Craft.

**Typography** (including CJK). Example: an insurance claim status page, Chinese with Latin and numerals, phone 375.

| Score | Anchor | Worked example |
|---|---|---|
| 1 | Illegible, fallback glyphs or tofu, or clipped or cramped text in the main content. | - |
| 2 | Legible, but scale inconsistent or too flat to carry hierarchy, line length or leading off, or CJK and Latin mixed badly. | 12 px body with tight leading; numerals from another font off the baseline; half-width commas in Chinese; headings differ only in weight; a faux italic. |
| 3 | **Competent default.** Legible, consistent scale, sensible line length and leading, platform default or a safe stack. | System CJK face, 14-16 px body, comfortable leading, three or four sizes. Nothing wrong, nothing stands out; proportional figures, so amounts do not line up. |
| 4 | Type carries hierarchy without boxes or colour; numerals suit their use; CJK setting deliberate (size, leading, punctuation). | Amount, status and steps differ in size and weight; tabular figures align; spacing between Chinese and Latin consistent; full-width punctuation; no single-character last lines. |
| 5 | Type also carries character; every visible detail handled: mixed scripts, numerals and units, the smallest text. | A deliberate pairing that suits the product; ¥, 元 and % set with care; one date format; mixed-script headings balanced; long text reads like a well-set printed page. |

**Platform / Accessibility**. Example: a medication reminder, iOS. Apply the caps and `facts.md` first.

| Score | Anchor | Worked example |
|---|---|---|
| 1 | Ignores the target platform, or `facts.md` reports widespread failures on primary text. | - |
| 2 | `facts.md` reports failures on primary text, or the frames break a core platform convention. | Dose times measured at 3.2:1; or a hamburger menu and a custom tab bar with 32 px targets on iOS; a missed dose shown only as a red dot. |
| 3 | **Competent default.** Conventions mostly honoured; body text passes AA; minor issues in secondary content only. | Body passes; standard navigation and tab bars; one or two secondary labels below AA or a few small targets; "missed" in text beside the red. |
| 4 | Idiomatic; no failures on primary text and at most minor ones elsewhere; status never by colour alone in any frame. | Large title, grouped lists, system-shaped sheets; all measured text passes, targets adequate; every status has a word or icon. |
| 5 | All measured text passes, all measured targets adequate (44 on touch briefs), idiomatic throughout. A clean fact sheet alone is not a 5. | All of 4, plus it would work in greyscale, primary controls within thumb reach, custom controls read as extensions of the system. |

### 12.4 Judge-facing traps and wording

Given to judges with the anchors, one line each: finish is not fit (check required content and states before
styling); a repeated motif is Craft, and Identity only if it comes from this product; production values (gradients,
glass, shadows, display faces, dark themes, photos) earn nothing unless the brief is answered worse without them;
plausible filler is not effort, and content the brief did not supply is the invented-facts cap; empty, loading and
error frames weigh as much as the main frame; scores are absolute, so three similar competent screens can all be 3;
no defect found earns at most 3 on Fit, Hierarchy and Identity; one striking dimension does not lift the others;
length and extra screens are not quality; resemblance to a famous product or kit is Identity 2 to 3; score
Typography on body, numerals, CJK and line length, not on display signals; a clean fact sheet is evidence for
Platform / A11y only. The question behind all of them: **what did this screen decide that another clean screen for
the same brief did not?** If it cannot be answered from the PNG, the screen is a 3.

Kept out of every judge-facing text because the suites teach it (section 11): floor, ceiling, gate, contract,
thesis, direction, squint or blur test, subject test, slop, "design read", "own-world", "finish line", signature,
"decision first", "text partner", "regardless of subject", "statistical default", and the critique rubric's own
anchor examples. The name-swap test stays (section 6) and section 11 keeps flagging it.

### 12.5 Pairwise in both orders

- Each counted judge judges every set in **two fresh sessions**: order 1 drawn as in section 3; order 2 its mirror
  (pairs in reverse sequence, sides swapped). Same packet, same labels. Both seeds and pair lists go in
  `mapping.json` before any judge runs.
- Both sessions score. A judge's score is the mean of its two sessions; means, spread and agreement use these
  per-judge means.
- **Consistency rule**: a judge's vote for a pair is X only if it prefers X in both orders; any other combination is
  a tie for that judge. No session is discarded, re-asked or weighted.
- An arm wins a judged set when at least 2 of the 3 counted judges cast a consistent vote for it; otherwise a tie.
  Brief results across samples follow section 9 unchanged.
- Reported, not acted on: inconsistent-pair rate and first-side preference rate per judge and lens, and the mean
  absolute score difference between a judge's two orders. A high inconsistency rate goes in the headline.

### 12.6 Agreement and distribution (reported, never acted on)

- Krippendorff's alpha, interval metric, per dimension and overall, unit = one arm output in one judged set. 0.80 or
  above reliable; 0.67-0.80 acceptable, shown with a note; below 0.67 marked *low reliability*: it still counts in
  overall, but the report does not name it as a reason for a difference. 12.1 is the baseline.
- Beside alpha: score histogram per arm and dimension, share on the most common value, mean absolute pairwise
  difference. One value above 60% of an arm's scores on a dimension is flagged *compressed*; above 60% of all scores,
  the report says the anchors did not separate the work. No score changes because of either.
- Preference: share of sets where all three judges agree, and Fleiss' kappa over left / right / tie, with a note that
  it is unstable when nearly all votes go one way.
- Disagreement flag: spread of **2.0 or more** (was 3 on the integer scale).
- All counted judges are one model with three lenses, so alpha measures that model's consistency, not independence.
  The human (12.8) and the same-family shadow panel (12.9) are compared with the panel separately.

### 12.7 Claim rule and margin

> Say "X is better than Y" only if **(a)** X wins at least 5 of the 6 known briefs on preference **and (b)** X's mean
> overall is at least **0.5** higher. Otherwise "no clear difference", with the numbers.

- **Why 5 of 6.** Sign test over briefs, ties dropped: 6-0 is two-sided p 0.031, 5-1 or better 0.219, 4-2 or better
  0.688. 6-0 is the only split six briefs can make significant, but requiring it lets one brief (often one judged
  set) veto a claim. 5 of 6 alone is not significant, so it is never used alone: (a) asks whether the direction is
  consistent across briefs, (b) whether the difference matters. Every claim line states the split, its p and the
  sign-flip p over per-brief mean differences (smallest possible with six briefs: 0.031).
- **Why 0.5 stays.** Under 12.3 one whole point is one difference a judge can name, so 0.5 overall is half a step on
  every dimension or a full step on three of six: about the smallest difference a reviewer could show in the frames.
  It is an effect-size threshold, not a noise filter: round 2's SE of a six-brief mean difference was about 0.03. It
  could not be reached in round 2 because the scale gave no room; with 3 as the competent default, a real difference
  has 1 to 2 points to show. If round 3 is compressed again (12.6), the report says so beside the result. **The margin
  is not changed after the round** for that or any reason. Half points let single scores move; means were already
  continuous.
- **Held-out briefs** (12.7a). The same rule runs on the four held-out briefs with (a) as **4 of 4** (two-sided p
  0.125, stated beside it) and (b) unchanged. An unqualified "X is better than Y" needs both sets to pass. If only the
  known set passes, the claim reads "on the briefs that motivated the rules"; if only the held-out set passes, "on
  the held-out briefs".

### 12.8 Held-out briefs, frozen by hash

- **Writer**: someone who has not read `skills/`, the suite pages, the feedback inbox or any eval output, and says so
  in a signed line kept with the hashes. They get only: the brief format (`evals/README.md`, "The briefs"), one
  existing brief with its judge notes cut off, the shared working rules and presentation rule, and the
  `render-manifest` syntax. They write the briefs and their judge notes; nobody else edits them.
- **Four briefs**, platforms and languages the writer's choice, at least one in Chinese, named `h1-<slug>` to
  `h4-<slug>`, assets under `evals/briefs/assets/h<N>-*`.
- **Order**: the suite commit under test and samples per cell are recorded in this section (12.10) before hand-over;
  the writer hands the files over outside the repository; the sha256 of every brief (judge notes included) and asset
  goes in `evals/briefs/heldout-r3.sha256`, committed before the first design run. The briefs are committed only after
  every round-3 design run has ended, and no session that edits `skills/` opens them before then.
- `run_round.sh` checks every held-out file against the committed hashes and refuses to start on any mismatch.
- Held-out briefs get their own scoreboard, pairwise table and claim line.

### 12.9 Judges: human, model family, facts, metering

- **Human judge**: at least one human, two briefs, sample 1 of each, drawn now with
  `random.Random('r3-human-2026-11-30')`, one `choice` over the six known briefs then one over `h1`-`h4`: **05-agent-approvals
  and h4**. Same packets and prompt text (worded for a person), same scale and facts, order 1 only (a person cannot
  forget the first order, so the consistency rule does not apply and the report says so). No mapping, arm folder or
  model reply until their own is handed in. Preferably not the skills' author; if it is the owner, the report says
  "owner, not blind to suite style". **Never counted**: reported as per-pair agreement with the panel's consistent
  result, scores beside the panel's means, minutes per set.
- **Model family**: recorded in 12.10 before the round, not after outputs exist: whether the host can run a judge
  from a family other than the designers' (`claude-opus-5-5`), its exact model id, and the command that runs it with
  read access to its own packet only. If yes, the counted panel J1-J3 runs on it, and a shadow panel S1-S3 on
  `claude-opus-5-5` (same lenses, both orders) judges every set, reported separately and never counted; the gap is the
  round's self-preference estimate. If no, J1-J3 run on `claude-opus-5-5`, `judge_shares_design_model: true`, and the
  caveat stays in the headline.
- **Facts before packets**: every failure `facts.mjs` reports (text below AA, target under 24 or 44, overflow, image
  without alt) and every "not measured" item is opened next to the canonical frame it names. The record,
  `<brief>/judging/s<k>/facts-check.json`, lists item, frame, `confirmed` or `false`, and who checked. No packet is
  built without a complete record. A false fact is a protocol error: fix the tool, add a self-test fixture that fails
  on the old tool, re-measure every arm of every brief, check again, then build packets. Found after judging:
  judge again under "One set of judging conditions" below, and keep the superseded replies. The judges' `facts.md` is
  unchanged in form; the record goes in the report's failures section.
- **One set of judging conditions** (added 2026-11-30). When two round-2 sets were judged again, the unchanged legacy
  screen fell from 2.39 to 1.89: scores shift between batches of sessions. So:
  - Each counted or shadow panel (J or S) judges the whole round in one batch, with one model id and one host version,
    both recorded. Every prompt is kept verbatim with the replies.
  - After a protocol error, that panel judges **every** set of the round again in one new batch, not only the affected
    set. Only the corrected facts, and the prompt if the prompt was the error, may change. The new batch counts whatever
    it says; the first is kept and reported beside it.
  - A session that failed (section 8) is not a protocol error: it starts afresh under the same model id, host version
    and prompt. If the host version or model id is no longer available, the whole panel starts a new batch.
  - The legacy screen R is scored in brief 06 as before. If a panel judges the round twice, report R from both batches;
    it shows how far the scale shifted, and no score is adjusted with it.
- **Metering**: every judge session (both orders, both panels), facts-check session and rationale check records wall
  seconds, tokens and dollars next to its reply; human time in minutes per set. The report's cost section adds
  judging cost per round, per judged set and per panel to design cost per arm.

### 12.10 Before round 3 can run

None of this is done, except the part of item 10 noted there. Each item lands in its own commit, with a self-test or
fixture where possible, and CI passes before the first run.

To record in this section: suite commit under test and samples per cell (before brief hand-over); judge model
family, id and command (12.9); the writer's signed line and the `heldout-r3.sha256` commit.

`evals/results.schema.json`
1. `score` becomes a number, `multipleOf: 0.5`, 0-5 (0 only for an empty arm); raw session scores in a new per-arm
   `sessions` array keyed by judge and order; `scores` keyed by judge holds per-judge means (existing `mean` type).
2. `preference` gains `order` (1 or 2) and `session`; `pairResult` gains `consistency` `{consistent, inconsistent}`;
   `votes` counts consistent votes only.
3. `judgeId` also allows `S1`-`S3` and `H1...`; `judges` loses fixed `minItems/maxItems: 3` and gains `role`
   (`panel`, `shadow`, `human`) and `family`.
4. Brief pattern accepts `^(0[1-9]|h[0-9])-...`; brief result gains `set: known | heldout`.
5. `round` gains `registration` (this commit and the hash commit), `judge_family`, `judging_cost`; `summary` gains
   known and held-out blocks, shadow and human blocks, and `agreement` (alpha, kappa, histograms, flags).

`evals/tools/aggregate.py`
6. Read `J<n>.o1.json` and `J<n>.o2.json`; check order 2 mirrors order 1 in `mapping.json`; a missing or
   non-mirrored order is a `PROBLEM`, exit 1.
7. Apply the consistency rule before counting votes; keep raw preferences with order; print inconsistency and
   first-side rates per judge and lens.
8. Average the two orders per judge before means and spread; spread flag at 2.0; histogram handles half points.
9. Compute alpha, kappa and the compressed flags (12.6). A fixture over round-2 scores must reproduce the alpha
   values in 12.1's note (the current `results.json`) before the code is trusted.
10. Take judge ids, lenses, models, families and roles from `mapping.json` instead of the hard-coded `LENS` and the
    `claude-opus-5-5` default; fail if missing. Count only `role: panel`; report shadow and human in their own blocks
    with per-pair agreement. Already done: judge models come from `round.judge_model` (the `claude-opus-5-5` default
    is gone), and a missing one is a `PROBLEM`. The rest is open.
11. Known and held-out sets with separate claim lines (12.7); read "5 of 6", "4 of 4" and 0.5 from one place so
    printout and rule cannot drift.
12. Sum per-session metering into `judging_cost`.

`evals/tools/run_judges.sh`
13. One session per `J<n>.o<1|2>.prompt.txt` (and `S<n>...`); existing replies still kept.
    The script now accepts only integer scores from 1 to 5: change that check to multiples of 0.5, or every reply
    with a half point is rejected and named for a follow-up.
14. `--output-format stream-json --verbose`, keep the transcript, write `J<n>.o<k>.run.json` with wall seconds,
    tokens, dollars and the model id from the transcript, not `$EVAL_MODEL`.
15. Pluggable judge command (for example `EVAL_JUDGE_CMD`) for another family, with a probe before the round that it
    can read only its own packet folder.

Packet and prompt builder (new; done by hand today)
16. From `mapping.json` and the facts, build packets outside the runs tree, both order prompts per judge (order 2
    derived as the mirror), and the human packets; the prompts carry 12.2-12.4 in place of section 6's scale, and a
    reply shape with placeholders: section 7's example scores favour some labels (added 2026-11-30). Keep every prompt
    with the replies.
17. Refuse to build a set without a complete `facts-check.json`.

`evals/tools/run_round.sh`
18. Accept a briefs folder outside the repository and resolve assets for `h<N>-*` (today only `assets/<NN>-*`).
19. Check held-out briefs and assets against the committed `heldout-r3.sha256`; refuse to start on mismatch.

`evals/judging.md` and `evals/README.md`
20. Fold this section into sections 2, 3, 5 (prompt: half points, evidence for every score but 3, scoring order), 6,
    7, 8, 9 and 11, and the README sections on running a round, the run folder and cost; commit before the first
    design run and cite that commit in `results.json` (`round.registration`).
