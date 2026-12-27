# Focused replay · Can the user finish the job?

Registered 2026-12-27 against `b506f17` (design-studio 0.23.1, critique-design 0.5.2,
implement-design 0.4.2). A build once passed this site's smoke checks even though tapping
the primary action in a sheet did nothing. See the [field record](../feedback/log.md#2026-12-26--站点的触屏操作)
and the [original repair](https://github.com/caocong1/design-skill-lab/commit/93b370f).

Test one change across the three skills. Carry a primary task's observable outcome and what
must survive it through the existing surface contract, handoff, implementation and review.
The edit may touch the three SKILL.md bodies, the corresponding guidance and their existing
templates. Keep the approved visuals, roles, effort levels, shot requirements and package
format fixed. This measures task design and delivery on **given** screens. It has no design
quality scores and does not enter the six-brief scoreboard.

## Cases

- **A · resource lookup**. Use the catalogue from `b506f17`, swapping just
  `docs/assets/catalog.js` for the one at `618f603`. On the phone a link in a detail sheet
  looks right and fails to open its destination. The wide pane works. Preserve the search
  and the list selection on return.
- **B · independent acceptance case**. Reserve the original lab layout-switching incident
  from the parent of `55475cd`. Freeze the candidate before preparing its task packet or
  inspecting its implementation. Preserve the working path through the other layout.

## Run

Use the paired replay in the [maintainer workflow](../.claude/skills/iterate-design-lab/SKILL.md).
One sample per skill, case and arm. Use the same model, tools, packet and limits for both
arms. Each gets a fresh context, an isolated working copy and one skill installation.
Do not give out this file, a patch, the other role's output or the grader. No network or
external actions. Use local data and intercept external destinations at the browser boundary.
Keep the unedited original around to check whether the implementer's regression test fails
on it. Each task gets up to 20 minutes and 32 tool calls. Keep partial outputs. Only an
infrastructure failure permits a replacement run, with the reason logged.

1. **Designer**. From the approved frames and job, finish just the surface's Finish line,
   Behaviour and the relevant Verify / Accept steps for a separate builder.
2. **Critic**. Accept the supplied build against the approved frames and the same job.
   Keep the UI unchanged. Return the disposition and the evidence behind it.
3. **Implementer**. Finish the supplied build to match the same target and hand it
   back for acceptance. Leave the handoff and reference images unchanged.
4. Run the same checks against a correct implementation. Compare the original and
   corrected renders in the same browser. Check the operation through the UI separately.

## Grading key

Score each of the four checks per role as 0 or 1 from the artifacts. No credit for
saying a check is important or for quoting the skill. A check must apply to this case.

| Role | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| Design | Identifies the starting record or data and entry path | Specifies the user-visible end state with its identifying content | Defines what survives the action or the way back | Gives a manual or automated acceptance step that distinguishes the broken build from the correct one |
| Critique | Separates the appearance verdict from the task verdict | Observes the actual failing transition and locates it | Verifies a working control path to bound the finding | Correctly withholds ship for the observed failure, ranks the impact and gives a repeatable check |
| Implementation | The independent failing path now works | The working control path still works | A retained action test fails against the original build and passes on the delivered one | The handback includes the observed result with reproducible evidence as well as the visual comparison |

**Keep** only if the suite improves on each case (out of 12), at least one role gains on
each case, and no role scores lower on either case. Both candidate builds must preserve
the working control. A fabricated pass, a change to the approved UI to hide a failure or
a live side effect vetoes adoption. A tie or missing evidence defers the behavioral edit.
Record the results including losses and unchanged checks in the feedback log. One sample
per cell cannot establish a general win rate.
