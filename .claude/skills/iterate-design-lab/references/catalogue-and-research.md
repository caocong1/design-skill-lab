---
title: Catalogue and research maintenance
evidence: practice
sources: []
reviewed: 2026-12-02
review_by: 2027-12-02
---

# Catalogue and research maintenance

## add-resources

1. Deduplicate: `grep -i <host> catalog/resources.jsonl`, and
   `python3 skills/design-studio/scripts/catalog.py find <term>` for near-duplicates under another name.
2. Visit each site (fetch, or a real browser for JavaScript sites) and write a v2 row from what is there:
   `id` (kebab, permanent) · `name` (+ `name_zh`) · `url` (https, canonical, no tracking parameters) · `domain` +
   `section` (from `catalog/taxonomy.json`; `also` for a second home) · `kind` (taxonomy `kinds`) · `tags` (≤ 6,
   lowercase, kebab where possible) · `best_for` (one specific sentence, no praise) · `how_to_use` (filters,
   deep-link patterns, API) · `zh` (required Chinese one-liner; `zh_how` optional) · `access` · `login` · `license` (fonts, icons, assets, code) ·
   `tier` · `status` · `lang` · `region` · `entry_points` / `api` / `caveats` when useful · `origin`
   (`user-YYYY-MM-DD` or `research-YYYY-MM-DD`) · `added` (a real date, no later than tomorrow).
   Each text field stays on one line.
   Tier: S = the first place a senior designer looks (≤ 15% of a domain, and agent-reachable or with
   `entry_points` / `api`); A = strong and reliable; B = niche or with a stated weakness. Owner-supplied sites are
   always included; weak ones go to B with the reason in `best_for`.
3. `scripts/check-links.py --ids a,b,c` appends observations (verdict, `agent_access`) to `catalog/observed.jsonl`.
4. `npm run shoot -- --ids a,b,c --sheet <scratch>/sheet.png`, then look at the sheet (see refresh-thumbnails).
5. `scripts/build-catalog.py`, then `scripts/check-lab-invariants.sh`.
6. Release: PATCH (see [release](../SKILL.md#release)). Update a section note in `catalog/taxonomy.json` only when it no longer describes
   its rows.

## link-check

1. `scripts/check-links.py --report <scratch>/links.md` (full run; appends to `catalog/observed.jsonl`).
2. Triage by verdict. `dead` / `soft404`: find the new URL (a deep link that decayed to the home page counts), else
   set `status: sunset` and keep the row as history. Redirected to another host: usually an acquisition or rename;
   update the URL and say so in `best_for` when people search for the old name. `parked`: the domain lapsed; sunset
   or replace. `blocked` / `js`: true for this network, not a verdict on quality; an S row needs `entry_points` or
   `api` an agent can use (the build warns). `unreachable`: confirm with a web search or another network before
   touching the row; never delete on unreachable.
3. Re-read a sample of S rows for paywalls, decline and licence changes; demote or annotate.
4. Rebuild, gates, one line in `research/log.md`.

## refresh-thumbnails

1. `npm run shoot` shoots rows without an ok thumbnail; add `--stale 90` to refresh old ones, `--only-failing` to
   retry failures, `--ids a,b --force` to reshoot specific rows. Always pass `--sheet <scratch>/sheet.png`.
2. Review the contact sheet by eye: bot walls, consent banners, loading states, blank or header-only frames, a
   generic page where a better deep link exists. Pixel QA catches most, not all.
3. Fix a bad capture in `catalog/shot-overrides.json` (`url`, `hide`, `css`, `wait`, `ready`, `scroll`,
   `localStorage`, `force`, `image`, `fit`, `block`, and always a `note` saying why), then reshoot those ids.
   Placeholders are fine: the page draws a designed card; a wrong picture is worse than none.
4. `scripts/build-catalog.py` (regenerates `docs/data/thumbs.js`), gates; `npm run smoke` when the site changed.

## add-source

1. Follow `research/README.md` (怎么加一份来源): pick a permanent id, fetch the primary source (structured APIs and
   pinned repo commits first), write `research/sources/<id>.md` with the header block, `## Key facts` (exact
   numbers and rules with the URL fragment), `## What it changes for the skills`, `## Not verified / open`.
   Paraphrase; never mirror. A new version of a source gets a new id and `superseded_by` on the old one.
2. Edit the skill references it changes and add the id to their frontmatter `sources:`; test any change in
   design decisions with the [paired replay](../SKILL.md#paired-replay-for-a-behavioral-change). Set `reviewed` and
   `review_by` (+90 days perishable, +365 durable). Update the `research/topics/` file whose conclusion moved.
3. `python3 scripts/build-research-index.py`, a line in `research/log.md`, gates.
4. Re-review (a `review_by` passed, so gates fail): re-fetch, correct the digest and say what changed, move
   `fetched` and `review_by`, rebuild the index.
