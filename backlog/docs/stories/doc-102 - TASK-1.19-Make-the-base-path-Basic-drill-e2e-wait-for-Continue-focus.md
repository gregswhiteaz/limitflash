---
id: doc-102
title: 'TASK-1.19: Make the base-path Basic drill e2e wait for Continue focus'
type: other
created_date: '2026-12-08T06:12:00Z'
updated_date: '2026-12-08T06:12:00Z'
---
# TASK-1.19: Make the base-path Basic drill e2e wait for Continue focus before pressing Enter

Status: Done · Completed: 2026-12-07 · Epic: TASK-1 — Trust every answer to the chart · Milestone: m-2 · Branch: doit/TASK-1.19

## What was asked
Stop `e2e/pages-base-path.spec.ts` from flaking. TASK-2.13's branch CI run 47994602811 had one WebKit failure, apparently because the test pressed Enter on Continue before it had focus. Spec: doit/TASK-1.19/spec.md.

## Assumptions made without asking — please review
None logged (0 assumptions, 0 questions). One caveat from the spec: React flushes the focus effect and the listener effect in the same update. So the race may not be what caused that single failure. If the test fails again, the error now names the step that failed.

## What was built
- `e2e/pages-base-path.spec.ts` (3 lines added): `await expect(continue).toBeFocused()` runs before the Enter keypress.

## How it was verified
| SPEC item | Result | Evidence |
|---|---|---|
| SPEC-01, SPEC-02 | Pass | Judge round 1 passed both items |

- WebKit repeat run, 50 times: 100 passed. The builder and the judge each ran it.
- Mutation check: with the focus call in `Feedback.tsx:87` commented out, the test fails at `toBeFocused()`, as expected.

## Review
There were no blocking findings. The security review was skipped.

### Non-blocking review notes
One NIT, not fixed. The review JSON files hold the wording.

## Run metrics
0 questions · 0 assumptions · 1 review round · 1 judge round · 2 gate runs · 0 escalations · 4 insertions and 1 deletion in one file.

## Known limitations and follow-ups
None. The fix may not address the true cause of the original failure (see the caveat above).

## Lessons for the factory
None.
