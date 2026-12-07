---
id: doc-40
title: 'TASK-5.10: Answer an Advanced card with only the legal actions'
type: other
created_date: '2026-12-07T00:50:00Z'
updated_date: '2026-12-07T00:50:00Z'
---
# TASK-5.10: Answer an Advanced card with only the legal actions

Status: Done · Completed: 2026-12-06 · Epic: TASK-5 — Drill Advanced: make the play · Milestone: m-1 · Requirements: REQ-005.1-005.4, REQ-016.5 · Branch: doit/TASK-5.10

## What was asked
The Advanced drill card gets answer buttons showing only the legal actions of its spot: Check and Raise in BB limpers, Fold, Call and Raise everywhere else. A tap grades the answer, builds the answer record and hands both on. Spec: doit/TASK-5.10/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| Q-1 (a) | After a tap the picked button is marked (`aria-pressed`, thicker border, bold) and all answers lock. No feedback or Continue is shown until TASK-6.2 | yes | Feedback rendering belongs to TASK-6.2 | Render `Feedback` in `AdvancedDrill` (option b) |
| Q-2 (a) | One row of equal-width buttons (min-height 44, gap 8) under the action line, no visible prompt. The group is labelled "Your action" for screen readers | yes | About 52 px, fits 375x667 | Stacked column with visible prompt (about 180 px, likely overflows) |
| A-1 | Hand-off record `deckId` is `advanced-<seed>` (seed read once per mount). Nothing is stored | yes | `buildAnswerRecord` needs a non-empty Advanced deck id; real deck ids come from TASK-7.15 | Pass a `deckId` prop |
| A-2 | `answeredAt = Date.now()` and `answerMs` from `performance.now()` at the click minus a mount-effect reading | yes | Caller supplies the clock (TASK-1.9); keeps render pure; TASK-10.4 owns precise timing | A `now` prop |
| A-3 | Hand-off is `AdvancedAnswered = { card, grade, record }` | yes | Feedback stories need the spot and cards | `{ grade, record }` only |
| A-4 | One answer per card. Locked buttons use `aria-disabled`, not native `disabled`, so the picked one keeps its text contrast | yes | Matches Basic's single answer | Native `disabled`, or allow changing the answer |

## Clarifications and decisions
Q-1 and Q-2 were auto-accepted at the recommended option (see qa.md). D-4 in the spec builds the hand-off in the click handler, so StrictMode cannot double-fire it.

## What was built
- `src/ui/AdvancedDrill.tsx`: `AdvancedCardView` has a "Your action" group (buttons from `legalAnswers(card.spot)`, text from `ANSWER_NAMES`) with the pick mark and lock. `AdvancedDrill` gains a `card` test hook (so fixture cards such as BB limpers can be driven, as the route still deals unopened spots only) and an `onAnswered` callback. It grades with `gradeAdvanced`, builds the record with `buildAnswerRecord` and calls `onAnswered` once. New types are `AdvancedAnswered` and `AdvancedCardViewProps`.
- `src/ui/app.css`: `.advanced-answers` row and the picked-button mark.
- `README.md`: answer-buttons paragraph.
- Tests: `src/ui/AdvancedDrill.answers.test.tsx` (acceptance, locked), `src/ui/AdvancedDrill.answer-rules.test.tsx` (unit), `e2e/advanced-answers.spec.ts` (BB limpers and SB unopened buttons), `e2e/layout-sweep.spec.ts` (card now waits for its buttons; new "Advanced drill answered" state).
- No new dependencies.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01, 02 | BB limpers shows Check, Raise; SB unopened shows Fold, Call, Raise | acceptance test | PASS | AdvancedDrill.answers.test.tsx |
| SPEC-03 | Pick is marked; graded record handed over | acceptance test | PASS | same |
| SPEC-04 to 07 | Every drillable spot's legal answers; one answer per card; deck id and clock; routed drill without handler | unit tests | PASS | AdvancedDrill.answer-rules.test.tsx |
| SPEC-08 | BB limpers and SB unopened buttons in Chromium and WebKit | e2e | PASS | advanced-answers.spec.ts |
| SPEC-09 | Fit 375x667, axe, 44 px targets, no horizontal scroll | layout sweep | PASS | layout-sweep.spec.ts |
| SPEC-10, 11 | README; full suite, lint, typecheck, format | gates | PASS | gates/build-1.json, fix-2.json |

- `npm test`: 72 files, 292 tests, line coverage 99.64 %. `npm run e2e`: 140 passed, 22 skipped (probe tests outside the 375x667 projects), 0 failed.
- Judge round 1: PASS, all 3 ACs and 9 DoD items proven, no sendbacks.

## Review
Round 1 code review: no blocking findings. Security review skipped (pure UI logic, no untrusted input or new requests).

### Non-blocking review notes (deliberately not fixed)
- NIT, `src/ui/AdvancedDrill.tsx:78`: the `if (pick !== undefined) return` guard in the handler duplicates the view, which already drops `onClick` once answered. It was kept as belt-and-braces.
- Judge LOW J-1-01: locked buttons use `aria-disabled`, so Playwright clicks on them in later e2e need `force`. Below the value bar and not tracked.

## How to try it
`npm test`, `npm run e2e`. In the app, open Advanced from Home and tap an answer. The card marks it and locks. Back to Home returns.

## Run metrics
Questions 2 (auto-accepted) · assumptions 4 logged (A-1 to A-4) · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 386 (7 files).

## Known limitations and follow-ups
- After answering, the screen stays on the answered card with no feedback or next card until Back to Home. This is owned by TASK-6.2, so there is no new follow-up.
- Fixture cards (BB limpers) are reachable only through the `card` test hook until the routed dealer covers non-unopened spots (TASK-5.7, already planned).

## Lessons for the factory (proposals — not applied)
None. The run had no sendbacks or slowdowns.
