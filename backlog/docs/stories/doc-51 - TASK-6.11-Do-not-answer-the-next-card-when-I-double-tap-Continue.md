---
id: doc-51
title: 'TASK-6.11: Do not answer the next card when I double-tap Continue'
type: other
created_date: '2026-12-07T04:46:00Z'
updated_date: '2026-12-07T04:46:00Z'
---
# TASK-6.11: Do not answer the next card when I double-tap Continue

Status: Done · Completed: 2026-12-06 · Epic: TASK-6 — Learn from each answer · Milestone: m-1 · Requirements: n/a (bug; context REQ-021.6) · Branch: doit/TASK-6.11

## What was asked
Follow-up to TASK-6.10 (guard against a double-tap on an answer). The reverse case: a double-click on Continue deals the next card on the first click, and the second click lands on the next card's answers (which appear where Continue was), so the learner is graded on a card they never read. Reuse the 500 ms guard pattern (pointer clicks with `detail >= 1` only, keyboard never guarded, no visual change) for the Basic drill, lesson practice and, if affected, the Advanced drill. Spec: doit/TASK-6.11/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The guard window starts when the new card's answers mount after any Continue (pointer, Enter/Space or `element.click()`), not only a pointer Continue | yes | Arming only on pointer Continue saves no e2e time, since Playwright `click()` is a real pointer click | Arm only when the Continue event has `detail > 0` |
| A-2 | The first card of a screen is not guarded | yes | The task is about Continue; locked e2e specs answer the first card straight after opening a screen. Side effect: Learn → Start practice double-click still answers card 1 (see follow-up TASK-6.12) | Guard every mount of the answers (TASK-6.12 does this for lesson practice) |
| A-3 | The Advanced answers get the same guard although a double-click cannot reach them today | yes | Pins AC#3 and holds if the layout changes later (for example TASK-6.9 motion). Adds no e2e time | Remove the `guardAnswers` prop and its test |
| A-4 | `TAP_GUARD_MS` is imported from `Feedback.tsx` into `tap-guard.ts`; Feedback is not refactored to use the hook | yes | Keeps `Feedback.tsx` byte-identical (AC#7) | Move the constant and re-export it |
| A-5 | README gets one sentence about the first half second after Continue | yes | Matches the TASK-6.10 sentence | Delete the sentence |

## Clarifications and decisions
- Q-1 (auto-accepted, recommended option): the new guard makes each pointer answer after Continue wait about 0.8 s in Playwright (hit-target retries). Locked e2e clicks that answer after Continue were changed from `.click()` to `.press('Enter')` (keyboard, `detail` 0, never guarded): `e2e/basic-drill-seed.spec.ts:42` and `:44` (TASK-4.2), `e2e/lesson-tick.spec.ts:55` (TASK-3.3), `e2e/layout-sweep.spec.ts:508` (12 owners). No assertion changed. Pointer Continue stays covered by pages-base-path, lesson-tick, layout-sweep, feedback-double-tap and the new spec. Locked files unlocked under each owner and noted there.
- AC#3 finding: the Advanced drill is not affected today. Over 60 cards per browser at 375×667, 390×844, 1280×800 and 320×568 (Chromium and WebKit), Continue never overlaps the next card's answers (gap at least 104 px; 65 px at 320×568) because the table diagram returns under Continue. Guarded anyway (A-3) and pinned by a unit test.
- Basic drill at 375×667: the bug reproduced in 12 of 12 runs (6 seeds × 2 browsers) before the fix.

## What was built
- `src/ui/tap-guard.ts` (new): `useTapGuard` sets `data-tap-guard` on an element for `TAP_GUARD_MS` (500 ms) with no React state; `isGuardedTap` is true for a pointer click (`detail > 0`) inside a guarded element.
- `src/ui/BasicDrill.tsx`: `BasicCardView` remembers that Continue was used; the tier answers moved into a private `TierAnswers` component that is guarded on every mount after a Continue. Covers Basic drill and lesson practice (same view).
- `src/ui/AdvancedDrill.tsx`: optional `guardAnswers` prop on `AdvancedCardView`; `AdvancedDrill` sets it after its first Continue and the answer group is guarded per new card.
- `src/ui/app.css`: one rule, `.tier-answers[data-tap-guard], .advanced-answers[data-tap-guard] { pointer-events: none; }` (no visual change).
- `README.md`: one sentence. `src/ui/Feedback.tsx`: unchanged (no diff against the base commit).
- Tests: `src/ui/continue-tap-guard.test.tsx` (fake timers; Basic drill, lesson practice, Advanced; 499/500 ms boundary; pointer vs keyboard; first card unguarded) and `e2e/continue-double-tap.spec.ts` (real double-click on Continue, Chromium and WebKit, 375×667).

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 to SPEC-07 | AC#1-#6 (unit) | `src/ui/continue-tap-guard.test.tsx` | Pass | Judge r1 PASS; red on old code: 5 failed, 2 passed (keyboard and first-card tests pass by design) |
| SPEC-08 | AC#1, #6 (e2e) | `e2e/continue-double-tap.spec.ts` | Pass | Red on old code: failed in Chromium and WebKit (second click answered next card) |
| SPEC-09, SPEC-10 | AC#7, README | Full suite, `git diff` on Feedback.tsx | Pass | No diff on `Feedback.tsx` |

- `npm test`: 97 files, 380 tests passed, coverage thresholds held. Lint, typecheck and format clean.
- `npx playwright test`: 200 passed, 22 skipped (slow opt-in), 0 failed.
- Gates: build-1 PASS, fix-2 PASS. Judge round 1 PASS: all 7 ACs proven, no blocking findings, no sendbacks.
- E2E cost (AC#7), Chromium / WebKit: basic-drill-seed 0.85 s / 1.7 s (was 26.9 s / 28.3 s under TASK-6.10); new spec 2.1 s / 2.8 s; lesson-tick 5.4 s / 7.5 s (baseline 5.6 / 6.7). Full suite wall time 37.3 s (38.9 s before).

## Review
Code review round 1: no blockers. Security review skipped (pure UI logic, no data or trust-boundary change).

### Non-blocking review notes (deliberately not fixed)
- NIT: 469 changed lines against the 420 budget (warn only). The new test file is 300 lines against about 250 estimated.

## How to try it
- `npm test` and `npx playwright test e2e/continue-double-tap.spec.ts`
- By hand: Home → Basic drill, answer a card, double-click Continue. The next card should show unanswered.

## Run metrics
Questions: 1 (auto-accepted) · assumptions: 5 · review rounds: 1 · judge rounds: 1 · gate runs: 2 · escalations: 0 · changed lines: 469 (10 files).

## Known limitations and follow-ups
- [trainer] TASK-6.12 (created, high): a double-click on Learn → Start practice answers lesson card 1, because the first card of a screen is not guarded (A-2). Reproduced in Chromium. Home → Basic drill is not affected. Also check other screens where a button is replaced in place by answers.
- The Advanced drill is guarded but cannot be hit today; revisit if TASK-6.9 motion or layout changes move Continue.

### Not tracked (infra, below the value bar)
None.

## Lessons for the factory (proposals — not applied)
- When a new guard slows pointer clicks in locked e2e specs, the spec stage should measure the added time up front. It did here (Q-1), which avoided a near-60 s timeout in basic-drill-seed. No change needed.
- Bug specs for a screen-wide interaction pattern should list every screen entry point in scope, to catch the first-card case (Start practice) earlier than a browser probe.
