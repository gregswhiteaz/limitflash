---
id: doc-44
title: 'TASK-6.5: Compare my answer with the chart answer and its also-OK alternative'
type: other
created_date: '2026-12-07T02:22:00Z'
updated_date: '2026-12-07T02:22:00Z'
---
# TASK-6.5: Compare my answer with the chart answer and its also-OK alternative

Status: Done · Completed: 2026-12-06 · Epic: TASK-6 — Learn from each answer · Milestone: m-1 · Requirements: REQ-021.2, REQ-005.3, REQ-046.2 · Branch: doit/TASK-6.5

## What was asked
After each answered Advanced card, show "Your answer" (the learner's action) and "Chart" (the chart's action), plus the also-OK alternative for a borderline cell. The BB's call against limpers reads Check, never Call. Spec: doit/TASK-6.5/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| Q-1 | The alternative is folded into the Chart value: "Raise (Call also OK)" (auto-accepted recommendation) | yes | Reuses Feedback's `lines` and reads naturally to screen readers | Change `chartAnswerText` in `src/core/answer/answer.ts`; or add a separate "also OK" line (needs a new Feedback prop) |
| A-1 | Labels are `Your answer` and `Chart`, with no colon, as `<dt>`/`<dd>` like Basic | yes | Same look as Basic | Change the label strings in `AdvancedDrill.tsx` |
| A-2 | Order: grade/Continue row, then the answer lines, then the reason (DOM order matches visual order) | yes | Learner sees what they did vs. the chart, then why | Move the `<dl>` back after the reason in `Feedback.tsx` and the CSS order |
| A-3 | No colour or icon on the answer lines | yes | Words carry the meaning; the grade badge already has colour and icon | Add styling in `app.css` |
| A-4 | `chartAnswerText` lives in `answer.ts` and is exported for TASK-6.8 | yes | Pure, covered module; one place builds the text | Move the helper |

## Clarifications and decisions
- Q-1 (autopilot): how the alternative reads. Auto-accepted the recommendation, "Raise (Call also OK)".
- `e2e/layout-sweep.spec.ts` was unlocked under its 9 owners for one additive state only. The change is noted on each owner.

## What was built
- `src/core/answer/answer.ts`: pure `chartAnswerText(spot, cell)` returns "Raise" or "Raise (Call also OK)". It builds on `chartAnswer`, so it uses the same answer the grade uses, and BB limpers show Check.
- `src/ui/AdvancedDrill.tsx`: passes the Your answer / Chart lines to `Feedback`. It reads the cell once for the lines and the reason.
- `src/ui/Feedback.tsx`: the lines `<dl>` renders before the reason. Ids and `aria-describedby` are unchanged.
- `src/ui/app.css`: in the row layout the lines sit on a full-width line under the badge/Continue row, with the reason under them.
- `README.md`: Advanced feedback paragraph updated.
- Tests: `src/core/answer/chart-answer-text.test.ts` (new), `src/ui/AdvancedDrill.compare.test.tsx` (new), and one additive state in `e2e/layout-sweep.spec.ts`.
- No new dependencies. Changed lines: 346 (budget 360).

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..04 | AC1-4 | `AdvancedDrill.compare.test.tsx`: KQo LJ unopened (Call vs Raise), JJ UTG+1 (Raise, Call also OK), AJo UTG (Raise, Fold also OK), 72o BB limpers (Check, no "Call") | pass | judge r1 |
| SPEC-05 | AC5 | Same file: action words, order grade → lines → reason, lines describe Continue | pass | judge r1 |
| SPEC-06 | AC1-4, DoD3 | Unit test over every drillable cell; 91 also-OK texts | pass | judge r1 |
| SPEC-07 | AC5, DoD4-6, DoD8 | New layout-sweep state "Advanced drill feedback with answer lines, longest line" | pass | judge r1 |
| SPEC-08 | DoD1-3, DoD6 | `npm run lint && npm run typecheck && npm test && npm run e2e` | pass | gates build-1, fix-2: npm test 83 files, 326 tests |
| SPEC-09 | DoD7 | grep of README for `chartAnswerText` and `Raise (Call also OK)` | pass | judge r1 |

Judge round 1: PASS on all ACs and DoD items, with no findings. Gate runs: 2.

## Review
Code review round 1 was clean. Security review was skipped (pure-logic story). No blocking findings.

### Non-blocking review notes (deliberately not fixed)
- NIT, `src/ui/AdvancedDrill.tsx:127`: the render guard checks `grade`, `pick` and `cell` for undefined, but they are set together. It is only needed for TypeScript narrowing.

## How to try it
`npm test`, `npm run e2e`, or `npm run dev`. Open Advanced, answer a card, and read the two lines under the grade.

## Run metrics
Questions 1 (auto-accepted) · assumptions logged 5 (Q-1, A-1..A-4) · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 346.

## Known limitations and follow-ups
- Out of scope: the chart grid (TASK-6.4) and Time's up feedback (TASK-6.8, which can reuse `chartAnswerText`).
- Cross-story: TASK-6.4's grid-fit concern is already in its notes. The answered screen now has 132 px free, measured on the longest card with the longest reason.
- No new follow-ups.

## Lessons for the factory (proposals — not applied)
None. The run was smooth.
