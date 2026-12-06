---
id: doc-36
title: 'TASK-1.15: Keep the 10,000-story raise test inside CI''s time limit'
type: other
created_date: '2026-12-06T23:19:00Z'
updated_date: '2026-12-06T23:19:00Z'
---
# TASK-1.15: Keep the 10,000-story raise test inside CI's time limit

Status: Done · Completed: 2026-12-06 · Epic: TASK-1 — Trust every answer to the chart · Milestone: m-1 · Requirements: n/a (follow-up to TASK-5.2) · Branch: doit/TASK-1.15

## What was asked
Main CI run 47711748297 failed once: the 10,000-prior-actions raise test took 5623 ms under coverage, past vitest's 5000 ms default (the re-run passed). Fix the timing without weakening any assertion or lowering the 10,000-per-spot count. Spec: doit/TASK-1.15/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Timeout is 30,000 ms | yes | 5.3x the 5623 ms worst case (AC floor is 3x = 16,869 ms); matches `}, 30_000);` in `src/storage/migrations.acceptance.test.ts` | Change the literal |
| A-2 | Bare `30_000` literal at each call plus one comment, not a named constant (revised mid-build) | yes | Prettier 3.10.1 expands `it(name, fn, IDENT)` into a ~170-line reformat but keeps `}, 30_000);` hugged | Introduce a constant and accept the reformat |
| A-3 | The classifier test (2 x 10,000 draws, ~100 ms) also gets the timeout | yes | AC#1 says "none can exceed"; zero cost | Remove its third argument |

## Clarifications and decisions
No questions asked. D-1: fix with a per-test timeout, not a faster implementation. Production code is not slow (~0.1 ms per draw), and restructuring assertions could look like loosening under AC#2.

## What was built
`src/core/deal/advanced-card.raise.test.ts` (locked by TASK-5.2, unlocked with a reason citing TASK-1.15): a comment after `DRAWS` citing the CI run, and `}, 30_000);` closers on the three 10,000-draw `it` calls. No assertion, `DRAWS`, seed or test name changed. 7 changed lines.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1 | `grep -c "}, 30_000);"` prints 3; `DRAWS = 10_000` kept | PASS | build-log.md |
| SPEC-02 | AC#1 | `npm test` with coverage: 61 files, 257 tests passed | PASS | gates/fix-2.json |
| SPEC-03 | AC#2 | Diff has only 3 `-});` and 4 `+` lines (comment and 3 closers) | PASS | build-log.md |

Gates (test, lint, typecheck, spec unchanged) pass. Judge round 1: PASS. Local raise-test times were about 0.8 to 1.4 s.

## Review
Round 1 code review: no findings. Security review skipped (test-only change).

### Non-blocking review notes (deliberately not fixed)
None.

## How to try it
`npm test`, then `grep -c "}, 30_000);" src/core/deal/advanced-card.raise.test.ts` (expect 3).

## Run metrics
Questions 0 · assumptions 3 (A-1 to A-3; state.json counter reads 0) · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 7.

## Known limitations and follow-ups
None. The timeout only raises the limit; a real hang now fails at 30 s instead of 5 s. Other 10,000-draw tests outside this file were out of scope, and none has failed.

## Lessons for the factory (proposals — not applied)
- The spec assumed a named constant and the build was blocked because Prettier expands `it(name, fn, IDENT)`. Proposal: when a spec prescribes formatting-sensitive code, the spec writer runs `npm run format` on a sketch first. Cost was one blocked build and a spec revision.
