---
id: doc-122
title: >-
  TASK-3.14: Show the corrected Trash tier definition everywhere tiers are
  taught
type: other
created_date: '2026-12-08T15:15:00Z'
updated_date: '2026-12-08T15:15:00Z'
---
# TASK-3.14: Show the corrected Trash tier definition everywhere tiers are taught

Status: Done · Completed: 2026-12-08 · Epic: TASK-3 — Learn the chart · Milestone: m-2 · Requirements: REQ-004.8, REQ-022.2 · Branch: doit/TASK-3.14

## What was asked
In TASK-3.13 the user decided that the Trash tier "folds outside the big blind", not "folds everywhere". All 96 trash hands check or call in the big blind. The app still showed the old text. This story makes lesson 1, the Chart Tiers legend, Basic and lesson 1 practice feedback reasons, and the README show the new wording. Playable stays "opens from the middle seats". Spec: doit/TASK-3.14/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | AC#2 (Trash reason in Basic feedback) is proven by the re-pinned pure test `basic-reason.test.ts` plus the unchanged `BasicDrill.reason.test.tsx`, which shows the drill feedback is exactly `basicReason(hand)`. No new UI test. | yes | That chain is already locked; a new file would repeat it. Lean CI. | Add a jsdom test that drills 72o and reads the reason |
| A-2 | "App source" means `src/**` (including tests), `index.html` and `README.md`. Build output is git-ignored. | yes | Those are the files that reach the user or the docs. History stays as history. | Also rewrite backlog, dreams and doit history |
| A-3 | No layout-sweep edit. The sweep states measure the live text, and the new Trash reason (35 chars) is shorter than the longest reason, Speculative (58 chars). | yes | See spec section 9. | Add a "Trash reason" sweep state |
| A-4 | Changed test literals are reformatted only if Prettier asks. | yes | `npm run lint` runs `prettier --check`. | n/a |

## Clarifications and decisions
- No questions were asked in this story (0).
- D-1: the Trash text is exactly `folds outside the big blind`. The user decided this in TASK-3.13 (Q-1, 2026-12-08).
- D-2: Playable and the other three definitions are unchanged (TASK-3.13 Q-2, user).
- D-3: the five locked tests are re-pinned by string swaps only. The assertion count in each file is unchanged.

## What was built
`TIER_DEFINITIONS.trash` in `src/core/tier/tier.ts:24` is now `'folds outside the big blind'`. This is the single source that lesson 1 page 4, the Chart Tiers legend and `basicReason` read from. Resulting strings:
- Lesson 1: `Trash: folds outside the big blind.`
- Chart legend: `5 Trash: folds outside the big blind`
- Basic / lesson 1 practice reason for any of the 96 trash hands: `Trash: folds outside the big blind.`

Files changed (7, 16 changed lines, budget 20):
- `src/core/tier/tier.ts` — the product change.
- `README.md` — the Tiers legend example (line 271).
- Five locked tests, string swaps only (6 literals). Their locks were lifted by the orchestrator under each owner:
  - `src/core/tier/tier.test.ts` (TASK-1.3)
  - `src/core/reason/basic-reason.test.ts` (TASK-6.6, two literals)
  - `src/core/lesson/lessons.content.test.ts` (TASK-3.1)
  - `src/ui/Learn.test.tsx` (TASK-3.1)
  - `src/ui/Chart.tiers.acceptance.test.tsx` (TASK-8.4)

No new tests, dependencies or interface changes.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | Definition table | `tier.test.ts` | PASS | build gate 1 |
| SPEC-02 | Lesson 1 word for word | `lessons.content.test.ts`, `Learn.test.tsx` | PASS | build gate 1 |
| SPEC-03 | Reason per tier | `basic-reason.test.ts`, `BasicDrill.reason.test.tsx` | PASS | build gate 1 |
| SPEC-04 | 96 trash reasons, 169 hands valid | `basic-reason.test.ts` | PASS | build gate 1 |
| SPEC-05 | Chart legend | `Chart.tiers.acceptance.test.tsx` | PASS | build gate 1 |
| SPEC-06 | No "folds everywhere" in README, index.html, src | grep command | PASS | build-log.md |
| SPEC-07 | Layout sweep | `npm run build` + Playwright `Hand tiers|Chart Tiers view|longest reason` | PASS (60 passed) | build-log.md |

- `npm test`: 206 files, 904 tests passed. Lint and typecheck are clean. Gate run 1 passed.
- Judge round 1: PASS, no failed items, no unproven AC or DoD. There were no send-backs.

## Review
Code review round 1: no findings. The diff is the 7 spec'd files and string swaps only. The reviewer did not re-run the layout sweep; the builder ran it (60 passed) and the judge passed. Security review was skipped (a constant string and test literals change).

### Non-blocking review notes (deliberately not fixed)
None.

## How to try it
`npm run dev`. Open Learn, then "1 Hand tiers", and press Next to page 4. Open Chart, then Tiers, to see legend item 5. Drill Basic until a trash hand such as 72o appears. Each place reads "Trash: folds outside the big blind". Checks: `npm run lint && npm run typecheck && npm test`.

## Run metrics
Questions 0 · assumptions logged 4 · review rounds 1 · judge rounds 1 · gate runs 1 · escalations 0 · changed lines 16.

## Known limitations and follow-ups
No follow-up tasks are needed.

### Not tracked
- Lesson 3's line "Hands no seat plays stay out everywhere" (`src/core/lesson/lessons.ts:228`) is about unopened pots (72o at BTN), not the Trash definition. It was left as it is.
- Historical backlog and dream files (backlog tasks and docs, `dreams/limit-flash/*`, earlier `doit/TASK-*/` files) still contain the old wording, as history. They were not edited.

## Lessons for the factory (proposals — not applied)
None. The run was clean and fast.
