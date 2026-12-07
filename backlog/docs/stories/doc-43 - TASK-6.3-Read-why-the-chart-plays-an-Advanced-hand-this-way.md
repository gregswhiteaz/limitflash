---
id: doc-43
title: 'TASK-6.3: Read why the chart plays an Advanced hand this way'
type: other
created_date: '2026-12-07T02:04:00Z'
updated_date: '2026-12-07T02:04:00Z'
---
# TASK-6.3: Read why the chart plays an Advanced hand this way

Status: Done · Completed: 2026-12-06 · Epic: TASK-6 — Learn from each answer · Milestone: m-1 · Requirements: REQ-021.3, REQ-022.1, REQ-022.3, REQ-003.2, REQ-005.3 · Branch: doit/TASK-6.3

## What was asked
After an Advanced answer, show one reason sentence that names the situation, the exact seat as "<seat> (<group>)", the chart's action in a word that fits (re-raise against a raise, check for the BB against limpers) and the hand in words. Example: "Facing a raise in HJ (Middle), re-raise with ace-king suited." It must be one clean sentence of at most 200 characters for all 47 spots × 169 hands, and the answered card must still fit 375 × 667. Spec: doit/TASK-6.3/spec.md.

## Assumptions made without asking — please review
Q-1 to Q-3 were auto-accepted at the recommended option (autopilot), so they are assumptions too. Q-2 and Q-3 are user-visible wording.

| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| Q-1 / D-1 | Once answered, the table diagram is hidden. Hole cards, action line and marked answers stay. The badge + Continue row has the reason on its own line below. | yes | Measured 491 px at 375 × 667 (176 px to spare for TASK-6.5). Keeping the table plus the reason did not fit (691 px). | Show the table again and put the reason in the action line's place (647 px, fits by 20 px). |
| Q-2 / D-2 | Situation phrases: "Unopened pot in {seat}", "Facing limpers…", "Facing a raise…", "Facing a raise and callers…", "Facing a re-raise of your raise…", "Facing a raise and a re-raise…", "Defending {seat} against a raise from UTG to LJ" / "…from HJ or later". | yes | Distinct, short (longest sentence 88 chars), and the blind-defence ranges match the dealt raisers. | Edit the `CONTEXTS` table in `src/core/reason/reason.ts` and the tests that spell the sentences. |
| Q-3 / D-3 | Action words: "re-raise" facing a raise, raise-and-callers and blind defence; "cap" when raising a re-raise; "complete" for the SB call in unopened and limpers; "check" for the BB against limpers; "fold <hand>" with no "with". | yes | Matches the on-screen vocabulary ("completes") and limit-poker terms. | Edit the action-word rule in `reason.ts` and SPEC-06's test. |
| A-1 | Module is `src/core/reason/reason.ts`, function `advancedReason(spot, hand, cell)`. TASK-6.6 adds `basicReason` there. | yes | The pure-module lint and coverage rules apply to `src/core/**`. | Move or rename. |
| A-2 | Hand words copied from TLH Trainer: "ace-king suited", "a pair of sevens". | yes | Task notes point to it. | Change `handWords`. |
| A-3 | The reason states only the main action. A borderline alternative is not mentioned. | yes | "Also OK" belongs to TASK-6.5's answer lines. | Append the alternative. |
| A-4 | The reason is computed at render time and not stored in the answer record. | yes | It is a pure function of spot, hand and the bundled chart. | Compute in the answer handler. |
| A-5 | `Feedback` gets an optional `reason` prop. DOM order is grade, reason, Continue. Continue's `aria-describedby` lists grade, reason, then lines. | yes | A tap on the reason continues, and screen readers hear it. | Put the reason outside the section. |
| A-6 | An unknown hand throws `RangeError('Unknown hand class …')`. | yes | No "undefined" can reach the screen. | Return an empty string. |
| A-7 | No new e2e journey. One new layout-sweep state covers fit, axe, width and touch targets. | yes | Lean CI rule. | Extend `e2e/advanced-answers.spec.ts`. |
| A-8 | A chart "call" that chart v1 never uses still gets "call" (except SB unopened/limpers → "complete", BB limpers → "check"). | yes | The function must fill for any cell. | — |

## Clarifications and decisions
- Q-1, Q-2, Q-3: see the table above (auto-accepted, `qa.md`).
- D-4: hand words follow TLH. D-5: the sentence is about the chart, not the pick, so it is the same whatever the learner answered.
- Cross-story: `e2e/layout-sweep.spec.ts` is locked by 8 owners (TASK-2.1, 2.7, 2.9, 3.1, 4.1, 5.8, 6.1, 6.2). It was unlocked for one additive state and re-locks at the next green gate. The diff is 55 additions and 0 deletions.

## What was built
- `src/core/reason/reason.ts` (new, pure): `handWords(hand)` and `advancedReason(spot, hand, cell)`. It uses `answerFor` for the BB-limpers check mapping and `seatLabel` for "<seat> (<group>)".
- `src/ui/Feedback.tsx`: optional `reason` renders `p.feedback-reason[data-part="reason"]` inside the feedback section. Without it the markup is unchanged.
- `src/ui/AdvancedDrill.tsx`: passes `advancedReason(..., readCell(...))` to `Feedback`. `AdvancedCardView` stops rendering `TableDiagram` once a pick exists, and the table returns with the next card.
- `src/ui/app.css`: `.feedback-reason`, and in the row layout `order: 1; flex-basis: 100%` so it sits on its own line.
- `README.md`: describes the reason and the hidden table.
- Tests: `reason.test.ts`, `reason-rules.test.ts`, `AdvancedDrill.reason.test.tsx` (new), plus one test in `Feedback.test.tsx` and the new sweep state "Advanced drill feedback with reason, longest line" in `e2e/layout-sweep.spec.ts`.
- No new dependencies. Changes are listed in `doit/TASK-6.3/changes.md`.

## How it was verified
| SPEC | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| 01–04 | AC1–4 | `src/core/reason/reason.test.ts`: exact AKs HJ sentence, 8 situations, BB limpers check, all 7,943 cells one clean sentence ≤ 200 chars | PASS | Judge round 1 |
| 05–06 | AC2–3 | `reason-rules.test.ts`: 169 hand words, unknown-hand error, action word for every spot × action | PASS | Judge round 1 |
| 07–08 | AC5 | `AdvancedDrill.reason.test.tsx`: one reason per answered card for any pick, tap on the reason continues, table hides then returns | PASS | Judge round 1 |
| 09 | AC5 | `Feedback.test.tsx`: reason placement, describedby, no-reason markup unchanged | PASS | Judge round 1 |
| 10 | AC5, DoD | New sweep state in all 6 projects (axe, 44 px targets, no horizontal scroll, fit 375 × 667) | PASS | `npm run e2e`: 186 listed, 164 passed, 22 skipped, 0 failed |
| 11–12 | DoD | lint, typecheck, `npm test`, `test:tooling`, README grep | PASS | `npm test`: 81 files, 320 tests, 99.66% lines. `test:tooling`: 32 tests |

- Gate runs: 2 (build-1, fix-2), all checks pass. The scope check was 625 changed lines against a budget of 640, and 10 files against 10.
- Judge round 1 PASS. It also ran the app in Chromium and WebKit over 60 cards each: 0 table elements after an answer, one reason in Feedback, no scroll. A BB-limpers card is not dealt at fresh progress, so "check" was verified through the component.

## Review
Round 1: code review had no blocking findings. Security review was skipped (pure-logic story, no new trust boundary).

### Non-blocking review notes (deliberately not fixed)
- NIT: one README line (about line 118) runs past the paragraph's wrap width. The judge's LOW J-1-01 is the same finding.

## How to try it
- `npm run build && npm run preview`, open `http://localhost:4173/limitflash/`, choose "Advanced drill", tap an answer and read the reason under the grade badge.
- `npm test`, and `npm run e2e -- e2e/layout-sweep.spec.ts` for the layout.

## Run metrics
Questions asked 0 (3 auto-accepted) · assumptions logged 8 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 625 (budget 640, 10 files).

## Known limitations and follow-ups
- The sentence ignores borderline alternatives (A-3). TASK-6.5 adds "also OK".
- Basic reasons come in TASK-6.6, which adds `basicReason` to the same module.
- Already handled: TASK-6.4 has notes on the grid fit budget (the table is now hidden after an answer, so 176 px are free).
- Not tracked (below the value bar): the README NIT.

## Lessons for the factory (proposals — not applied)
- None from this run. It had one build, one review round and one judge round with no send-backs.
