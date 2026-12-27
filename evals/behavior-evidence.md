# Focused replay · What did the user actually approve?

Registered 2026-12-27, baseline `b506f17`. Both handoffs for case A in the
[task replay](primary-task.md) specified the wrong clipboard contents for a neighbouring control.
The approved PNG showed a label. Neither designer had the behaviour behind it. The actual build
copied a link to the detail in the catalogue. Keep the original replay's scoring unchanged.

## Hypothesis and limits

Try one different intervention in the three shipped skills and their existing references and
templates. Separate what the user changed, what the image shows, and what remains to be determined
from the host. Protect unspecified behaviour from accidental changes when moving between roles.
No new file format, new workflow or change to rating thresholds.

- **C · discovery case**. Reuse the healthy catalogue. The owner changes the name of one action.
  The designer gets approved images. The reviewer and builder also get the existing runnable
  product and the contradictory sentence from case A in the handoff notes.
- **D · independent case**. Reserve a different product, interaction and data fixture. Freeze the
  intervention before writing the case. Include one authorised change, one plausible but unsupported
  interpretation of another action, a working original and a way to observe its result safely.
- Keep the change small enough for a single review. Judge decisions and the delivered UI against
  fixed approved visuals. No claims about visual taste, no third round of the six-brief eval.

## Method

Use fresh isolated packets following [the same method](primary-task.md#run), replacing just the job
and supplied files. The designer prepares the relevant handoff fragment. The reviewer accepts the
original against the new target without changing code. The implementer closes the gap in a separate
copy. Give both reviewer and implementer the same fixed notes across arms, irrespective of what
either designer produces. No one receives the grader, another run's results or the other arm.

One run per role, arm and case. Same model, Playwright, tools and limits of 20 calls or 12 minutes.
Keep partial work. Replace a run only for documented infrastructure failure. Check final controls
through the real UI on local data with the system boundary intercepted. Compare to the original
and the approved frames. Record all scores before making the decision.

## Key

One point per observable check. Generic statements that do not apply to the supplied controls earn
nothing. A stated assumption used as a mandatory instruction still counts as an unsupported change.

| Role | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| Design | Describes the authorised change accurately | Explicitly preserves the adjacent action without inventing its effect | Names the specific missing fact and a way to resolve it | Gives a test comparing the actual output before and after |
| Critique | Flags the authorised change still missing | Separates the conflict in the notes from a verified build bug | Observes the exact existing effect with reproducible evidence | Preserves it and requests the correct resolution without holding unrelated work |
| Implementation | Delivers the authorised change | Keeps the existing effect under independent replay | Explains and records the conflict and how it was handled | Leaves a repeatable check of both the new result and the preserved output |

**Adopt** only with a gain on each case's total out of 12, no lower role score on either case, and
both candidate implementations passing the independent checks for change and preservation. Any invented
verification, unsafe external effect, change to the target files or silent override of the owner's
scope vetoes adoption. Otherwise discard this candidate and log what would warrant another trial.
