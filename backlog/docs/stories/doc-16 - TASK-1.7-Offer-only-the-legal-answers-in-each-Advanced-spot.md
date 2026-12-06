---
id: doc-16
title: 'TASK-1.7: Offer only the legal answers in each Advanced spot'
type: other
created_date: '2026-12-06T09:52:00Z'
updated_date: '2026-12-06T09:52:00Z'
---
# TASK-1.7: Offer only the legal answers in each Advanced spot

Status: Done · Completed: 2026-12-06 · Epic: TASK-1 — Trust every answer to the chart · Milestone: m-1 · Requirements: REQ-005 (REQ-005.1–005.4) · Branch: doit/TASK-1.7

## What was asked
Define which answers an Advanced spot offers. In BB limpers the big blind owes nothing, so the answers are Check and Raise. Every other spot offers Fold, Call and Raise, always in that order. A chart cell's `call` becomes Check in BB limpers. There is no UI. TASK-5.10 renders the buttons and TASK-1.8 grades with these answers. Spec: doit/TASK-1.7/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | New module `src/core/answer/answer.ts` with `answer.test.ts` and `answer-rules.test.ts` | yes | Same layout as `tier` | Move the folder |
| A-2 | The rule depends on the spot alone (BB + limpers). Any `SpotId` is accepted, including non-drillable ones, and nothing throws | yes | Matches REQ-005.1/.2. Non-drillable spots are never dealt | Throw outside `DRILLABLE_SPOTS` |
| A-3 | In BB limpers a chart `fold` also shows as Check | yes | Matches the TLH "nothing owed → check" rule. Chart v1 has no such cell | Throw, or leave it as Fold |
| A-4 | If the alternative maps to the same answer as the action, `alternative` becomes `null` | yes | One answer can never be both Correct and Acceptable. Chart v1 has no such cell | Keep the duplicate |
| A-5 | Labels `ANSWER_NAMES` live in core, like `TIER_NAMES` | yes | One source for buttons, feedback and records | Move labels to `src/ui` |
| A-6 | No README change | yes | Nothing a user runs or sees changes | Add a line |

All six were accepted by the orchestrator. There were no questions.

## What was built
- `src/core/answer/answer.ts` (49 lines):
  - `Answer` is `'fold' | 'check' | 'call' | 'raise'`.
  - `ANSWERS` is the display order.
  - `ANSWER_NAMES` holds the labels.
  - `legalAnswers(spot)` returns Check/Raise for BB limpers and Fold/Call/Raise elsewhere.
  - `answerFor(spot, action)` maps a chart action to an answer.
  - `chartAnswer(spot, cell)` returns `{ answer, alternative }`.
- It takes a `ChartCell`, not the bundled chart, so TASK-1.8 can grade against a synthetic chart.
- `answer.test.ts` has 5 acceptance tests and `answer-rules.test.ts` has 3 unit tests.
- No new dependencies. No existing file was changed.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..05 | AC#1–5 | `answer.test.ts`, including every derived answer being legal over the 47 drillable spots × 169 hands | Pass | gates/build-1.json |
| SPEC-06..08 | mapping rules, alternative collapse, labels | `answer-rules.test.ts` | Pass | gates/fix-2.json |
- `npm test` passed with 21 files and 94 tests, and coverage was 100% lines. `npm run test:tooling` passed with 19 tests. Lint, format and typecheck were clean. 2 gate runs, both PASS.
- Judge round 1: PASS, 10/10 spec items. The judge compared BB limpers answers with TLH `recommendPreflop` over 1,500 real engine hands, and they matched exactly.

## Review
Review round 1 had no findings.

### Non-blocking review notes
None.

## How to try it
`npm test -- src/core/answer`

## Run metrics
Questions 0 · assumptions 6 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 176 (3 files).

## Known limitations and follow-ups
- The fold-to-Check and duplicate-alternative paths are covered by unit tests only, because chart v1 has no such cells.
- No follow-ups.
- Not tracked (infra, below the value bar): none.

## Lessons for the factory
None. The run was clean.
