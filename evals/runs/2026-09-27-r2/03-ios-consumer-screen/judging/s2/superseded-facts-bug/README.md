# Superseded judging of set 03-ios-consumer-screen, sample 2

These are the first facts sheet and the first three judge replies for this set. They are kept for the record and
are not counted.

The facts sheet told the judges that label A (suite-0.8.1) had a text node below AA on `today.html`: the "Today" tab
label at 2.68:1, "#2e6b55 on #a1abb4". That was false: it measures 5.13:1 on #e5eae2. The tool skipped an opaque
fade with `pointer-events: none` and measured the label over a book cover that the fade hides. All three judges
cited it.

`evals/tools/facts.mjs` was fixed in 46efcab, with a regression fixture. All four outputs of the two affected sets
were measured again with it. On 2026-11-30 the owner decided to judge both sets again, as evals/README.md requires
for a protocol error. Each got three fresh judges, once, with the same frames, label mapping and pair order.
First result: A preferred 3-0. Second result, the one that counts: A preferred 3-0. See report.md section 5 for why the
score changes cannot be put down to the facts alone.
