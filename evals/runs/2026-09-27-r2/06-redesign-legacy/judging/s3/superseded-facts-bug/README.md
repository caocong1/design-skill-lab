# Superseded judging of set 06-redesign-legacy, sample 3

These are the first facts sheet and the first three judge replies for this set. They are kept for the record and
are not counted.

The facts sheet told the judges that label B (no-skill) had a text node at 1:1 on `schedule.html`: `label.sr`
"Find patient". That was false: the label is visually hidden text for screen readers, so contrast does not apply.
All three judges said it was not visible.

`evals/tools/facts.mjs` was fixed in 46efcab, with a regression fixture. All four outputs of the two affected sets
were measured again with it. On 2026-11-30 the owner decided to judge both sets again, as evals/README.md requires
for a protocol error. Each got three fresh judges, once, with the same frames, label mapping and pair order.
First result: A preferred 3-0. Second result, the one that counts: A preferred 3-0. See report.md section 5 for why the
score changes cannot be put down to the facts alone.
