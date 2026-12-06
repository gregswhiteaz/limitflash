---
id: doc-32
title: 'TASK-5.6: Unlock the next situation level at 90% accuracy on the newest level'
type: other
created_date: '2026-12-06T21:34:00Z'
updated_date: '2026-12-06T21:34:00Z'
---
# TASK-5.6: Unlock the next situation level at 90% accuracy on the newest level

Status: Done · Completed: 2026-12-06 · Epic: TASK-5 — Drill Advanced: make the play · Milestone: m-1 · Requirements: REQ-019 (.1-.5) · Branch: doit/TASK-5.6

## What was asked
As a learner, I want the next situation level to unlock once I reach 90% over my last 50 cards in the newest level, so I build up from simple spots. Acceptance criteria (AC#1-7): six levels with their situations and all unlockable; a fresh install has only level 1; 88.0% stays locked and 90.0% unlocks; time-outs count as Wrong; fewer than 50 cards never unlock; an unlocked level never locks again; a progress reset returns to level 1. Spec: doit/TASK-5.6/spec.md. This task is a pure module only: no UI, no storage.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Module lives in `src/core/level/level.ts`, with `level.test.ts` (acceptance) and `level-rules.test.ts` (unit) | yes | Same layout as `src/core/accuracy/` and `src/core/grade/`; gets the pure-module lint rule and 90% coverage threshold | Move to `src/core/deal/` |
| A-2 | History is replayed in the order the caller gives it (oldest first); `answeredAt` is not read and nothing is sorted | yes | The answers store is autoIncrement and returns insertion order, the true answer order even if the clock jumps | Stable sort by `answeredAt` |
| A-3 | A record counts only if `mode` is advanced or focus and `spot` is not null. Basic, lesson and null-spot records are skipped | yes | Task says the window reads Advanced and Focus records. `isAnswerRecord` does not check mode/spot consistency, so the null-spot skip stops a corrupt record from throwing | Throw on a null-spot advanced record |
| A-4 | The window is the last 50 counted cards of the level anywhere earlier in the history, not only cards after the unlock. The check repeats after an unlock, so one answer can unlock several levels if the history already holds enough higher-level cards | yes | Literal reading of REQ-019.3. The dealer will only deal unlocked levels (TASK-5.7), so this matters only for hand-built histories | Count only cards after the unlock; no cascade |
| A-5 | 90% is tested in integers: `10 x (correct + acceptable) >= 9 x 50` (at least 45 of 50) | yes | Avoids floating-point doubt at exactly 45/50 | `ratio >= 0.9` |
| A-6 | No README change | yes | Nothing a user or developer runs or sees changes until TASK-5.7; README "Pure modules" already covers `src/core/` | Add a line under "Pure modules" |

## Clarifications and decisions
No questions were asked (qa.md: no ask items).
- D-1: Exported API is `Level`, `LEVELS`, `LEVEL_SITUATIONS`, `UNLOCK_WINDOW`, `levelOf`, `LevelAnswer`, `newestUnlockedLevel`, `unlockedLevels`. Not material (internal API, nothing persisted).
- D-2: Unlocked levels are derived by replaying the history and keeping the highest level reached. No stored marker, so "never locks again" holds and a reset (cleared history) gives level 1.

## What was built
Files (all new, under `src/core/level/`):
- `level.ts`: level table (1 unopened; 2 limpers; 3 raise; 4 raise-and-calls; 5 re-raise and re-raise-not-mine; 6 blind-defence-early and blind-defence), `levelOf(situation)` (throws `RangeError('Unknown situation <value>')`, value cut to 20 characters), and the replay.
- `level.test.ts`: acceptance tests SPEC-01..07 (7 tests).
- `level-rules.test.ts`: unit tests SPEC-08..11 (4 tests).

How it works: `newestUnlockedLevel(history)` starts at 1 and walks the records oldest first. It keeps the counted cards per level, skipping records that are not advanced/focus or have no spot. After each card, while the newest level has at least 50 cards and the last 50 score at least 45 credited (using the existing `accuracyOf`, so time-outs are Wrong), it moves up one level, to a maximum of 6. The result only rises. `unlockedLevels(history)` returns `[1..newest]`. An `AnswerRecord` fits `LevelAnswer` without mapping.

```ts
unlockedLevels([])                  // [1]
unlockedLevels(fiftyCorrectLevel1)  // [1, 2]
```

No config, no dependency, no README change.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1 | acceptance test: table and all six levels, stop at 6 | PASS | level.test.ts |
| SPEC-02 | AC#2 | acceptance: empty history gives [1] | PASS | level.test.ts |
| SPEC-03 | AC#3 | acceptance: 44/50 locked, 45/50 unlocks | PASS | level.test.ts |
| SPEC-04 | AC#4 | acceptance: time-outs are Wrong; other levels' cards don't fill the window | PASS | level.test.ts (see review note) |
| SPEC-05 | AC#5 | acceptance: 49 cards nothing, 50th unlocks | PASS | level.test.ts |
| SPEC-06 | AC#6 | acceptance: accuracy drop never relocks | PASS | level.test.ts |
| SPEC-07 | AC#7 | acceptance: cleared history gives [1] | PASS | level.test.ts |
| SPEC-08..11 | AC#3-5 | unit: sliding window, Acceptable credited, mode filter, replay order, errors, real `buildAnswerRecord` records | PASS | level-rules.test.ts |
| SPEC-12 | DoD#1-3 | lint, typecheck, `npm test`, `npm run test:tooling`; level.ts coverage | PASS | gates/build-1.json, fix-2.json; branch CI run 47704131526 green |
| SPEC-13 | DoD#4-8 | diff touches only `src/core/level/**`; no network API | PASS | judge round 1 |

- Judge round 1: PASS on all 13 SPEC items, no failures, no sendbacks; all 7 ACs and 8 DoD items proven and ticked. Judge holdout checks confirmed the 5-vs-6 time-out boundary.
- Gate runs: 2. Change size: 3 new files under `src/` (about 340 lines budgeted).

## Review
Round 1 (code and security): no BLOCKER or MAJOR findings.

### Non-blocking review notes (deliberately not fixed)
- Code MINOR / judge J-1-01 (MEDIUM): the SPEC-04 time-out case passes even if time-outs were ignored (46 Correct plus 4 time-outs is still above 90% only when time-outs are counted as Wrong, but the case does not sit on the boundary). The product is correct and the holdout confirms the 5-vs-6 boundary. Tracked as an AC on TASK-7.5, which changes the same level code.
- Security MINOR / judge J-1-02: one corrupt record with an unknown situation makes the replay throw a RangeError. Not tracked: `isAnswerRecord` already rejects unknown situations and grades, and storage loading validates every record (TASK-2.7).
- NIT (both reviewers): per-level arrays keep the full history, though only the last 50 matter. Not tracked.

## How to try it
`npx vitest run src/core/level` then `npm run lint && npm run typecheck && npm test && npm run test:tooling`. There is no UI yet; TASK-5.7 wires it into the dealer.

## Run metrics
Questions 0 · assumptions logged 6 (A-1..A-6) · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · sendbacks 0 · 11 new tests (212 to 223 expected).

## Known limitations and follow-ups
- Callers (TASK-5.7, TASK-7.8, TASK-9.x) must handle the RangeError thrown by a record with an unknown situation or grade.
- Retry-flagged records are not excluded here; TASK-7.5 adds that.
- Follow-up [trainer]: pin that time-outs count as Wrong in the SPEC-04 case so it fails if time-outs are ignored. Owner: TASK-7.5 (already added as an AC).

Not tracked (infra, below the value bar): none.

## Lessons for the factory (proposals — not applied)
None from this run: no sendbacks, no escalations, one review round. One small note: the spec's time-out example should sit exactly on the 90% boundary so that mutation checks catch a dropped rule.
