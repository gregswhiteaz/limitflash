---
id: doc-107
title: 'TASK-6.8: See Time''s up and the chart answer when a card times out'
type: other
created_date: '2026-12-08T07:49:00Z'
updated_date: '2026-12-08T07:49:00Z'
---
# TASK-6.8: See Time's up and the chart answer when a card times out

Status: Done · Completed: 2026-12-08 · Epic: TASK-6 — Learn from each answer · Milestone: m-2 · Requirements: REQ-008 (REQ-008.2) · Branch: doit/TASK-6.8

## What was asked
When a card times out, the Basic and Advanced feedback views should show "Time's up" in place of the learner's answer, the grade "Wrong" (never "Major"), and the chart answer (Advanced) or the hand's tier (Basic), with the reason and grid as before. Spec: doit/TASK-6.8/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The views accept `TIME_OUT_ANSWER` as `pick`; no drill/deck code calls it yet. TASK-10.4 passes it when its countdown reaches zero. | yes | Nothing can trigger a time-out until TASK-10.4; wiring now would be dead code. | Widen `useDeckRun`'s `P` and add a `timeOut()`. |
| A-2 | On a time-out the Advanced answer buttons stay visible and disabled, none pressed. | yes | Same as any answered state; layout identical. | Hide the buttons. |

## Clarifications and decisions
- Q-1 (auto-accepted, recommended): "Time's up" is the value of the existing answer line ("Your pick" / "Your answer"), so no height is added.
- Q-2 (auto-accepted, recommended): layout sweep, axe and 44 px coverage of the timed-out state is registered by TASK-10.4; this story proves structure parity with the graded state in happy-dom (SPEC-06).
- D-2: `TIME_OUT_GRADE = { grade: 'wrong', major: false }` is the single source for the time-out grade.

## What was built
- `src/core/record/answer-record.ts`: exports `TIME_OUT_GRADE`; `buildAnswerRecord` uses it.
- `src/ui/Feedback.tsx`: exports `TIME_UP_TEXT = "Time's up"`.
- `src/ui/BasicDrill.tsx`: `BasicCardView` accepts `pick = TIME_OUT_ANSWER`; shows "Your pick: Time's up", "Hand's tier: <tier>", grade `TIME_OUT_GRADE`; reason and tier grid unchanged.
- `src/ui/AdvancedDrill.tsx`: `AdvancedCardView` and `AdvancedFeedback` accept `TIME_OUT_ANSWER`; shows "Your answer: Time's up" and "Chart: <chartAnswerText>" (including "also OK"); buttons disabled, none pressed.
- `src/ui/time-out-feedback.acceptance.test.tsx`: new acceptance tests.
- `README.md`: a paragraph in the feedback section.
- The answer record and storage format are unchanged.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | Advanced AA UTG: Time's up, Wrong, Raise | acceptance test | pass | judge r1 |
| SPEC-02 | Basic Strong: Time's up, Wrong, Strong | acceptance test | pass | judge r1 |
| SPEC-03 | Continue rules (Enter, tap guard) | unit | pass | judge r1 |
| SPEC-04 | also-OK alternative | unit | pass | judge r1 |
| SPEC-05 | lint, typecheck, tests, coverage | gates (build-1, fix-2) | pass | gates/*.json; branch CI green |
| SPEC-06 | graded structure parity | unit | pass | judge r1 |
| SPEC-07 | README | grep | pass | judge r1 |

- Judge round 1: PASS 7/7. Its holdout rendered 235 Advanced combinations and all 169 Basic hands.
- 2 gate runs, 0 send-backs.

## Review
Round 1: 2 NITs, no blocking findings. The security review was skipped (no input, storage, network or dependency change).

### Non-blocking review notes (deliberately not fixed)
- NIT: `AdvancedFeedback` takes its grade from the caller rather than defaulting to `TIME_OUT_GRADE`. Noted on TASK-10.4.
- NIT: `TIME_OUT_GRADE` is a mutable object (not frozen).

## How to try it
`npx vitest run src/ui/time-out-feedback` and `npm run lint && npm run typecheck && npm test`. The app cannot trigger a time-out until TASK-10.4.

## Run metrics
Questions 2 (auto-accepted) · assumptions 2 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines about 283 added / 13 removed across 6 files (250 of them the new test).

## Known limitations and follow-ups
- The countdown does not exist, so nothing in the app can time a card out. TASK-10.4 now has an AC to trigger the time-out and add it to the layout sweep, and a note to pass `TIME_OUT_GRADE` to `AdvancedFeedback`. [trainer] No new task needed.

## Lessons for the factory (proposals — not applied)
None; the run was clean.
