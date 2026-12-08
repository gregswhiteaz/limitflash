---
id: doc-113
title: 'TASK-9.11: Count Focus cards toward my levels, mastery and rank'
type: other
created_date: '2026-12-08T10:36:00Z'
updated_date: '2026-12-08T10:36:00Z'
---
# TASK-9.11: Count Focus cards toward my levels, mastery and rank

Status: Done · Completed: 2026-12-08 · Epic: TASK-9 — Track mastery and rank · Milestone: m-2 · Branch: doit/TASK-9.11

## What was asked
Focus drill answers should count like Advanced answers toward levels, mastery and rank (REQ-020.4). Spec: doit/TASK-9.11/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Keep the name `isAdvancedCard` and its place in `mastery.ts`; update its doc comment. | yes | It is the one shared selector; a rename touches rank.ts and tests for no gain. | Rename to `isAdvancedOrFocusCard`. |
| A-2 | A Focus answer is in the same seat-group and level categories as an Advanced answer in the same spot. | yes | REQ-020.4. | n/a |
| A-3 | Focus-deck rank-change lines (TASK-7.12 A-2) now fire for Focus answers. No code change, since `rankChanges` uses the widened pool. | yes | Follows from REQ-020.4. | n/a |

## Clarifications and decisions
- Q-1 (auto-accepted, recommended; D-2): stored Focus answers count from the next load. There is no migration and no notice. Existing mastery, Next rank and current/Best rank numbers may change for users with Focus history.
- Q-2 (auto-accepted, recommended; D-3): unit assertions that expected Focus to be excluded were re-pinned, not dropped. The Focus record became `retry: true` where the test means "excluded". Owners are TASK-9.1, 9.2 and 9.3.
- D-1: widen `advancedSpot` (behind `isAdvancedCard`) to accept `mode` `'advanced'` or `'focus'`.

## What was built
- `src/core/mastery/mastery.ts`: the one-line widening. Advanced overall, seat-group and level mastery, and the rank pool now include Focus. Levels, recall and the decks chart already counted Focus.
- `mastery.test.ts`, `rank.test.ts`: re-pins per Q-2, plus a new Focus-counts test and a focus null-spot `false` case.
- New acceptance tests: `src/core/rank/focus-counted.acceptance.test.ts` (SPEC-01, 03, 06) and `src/ui/Progress.focus.acceptance.test.tsx` (SPEC-02, 04, 05, 06).
- `README.md`: Progress paragraph updated.

## How it was verified
- Judge round 1: PASS, 10/10 items, with holdout data.
- Mutation check: reverting the widening fails 4 tests.
- Gate runs: 2. Branch CI is green.

## Review
Round 1 had no blocking findings. The security review was skipped (pure logic).

### Non-blocking review notes (deliberately not fixed)
- NIT: one long line in the README.

## How to try it
`npm test`, then open Progress after answering Focus cards.

## Run metrics
Questions 0 (2 auto-accepted) · assumptions 3 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0.

## Known limitations and follow-ups
- Users with Focus history will see their numbers and rank shift on the next load (Q-1).

### Not tracked (infra, below the value bar)
- `doit.py test-integrity` run standalone reports a false-positive skip-marker error for e2e/deployed.spec.ts (from TASK-2.8, env-gated skips). The gate's own integrity check passes, so it caused no failure.

## Lessons for the factory (proposals — not applied)
None. The run was clean.
