---
id: doc-71
title: >-
  TASK-6.4: See the spot's chart grid with my hand highlighted after an Advanced
  answer
type: other
created_date: '2026-12-07T13:40:00Z'
updated_date: '2026-12-07T13:40:00Z'
---
# TASK-6.4: See the spot's chart grid with my hand highlighted after an Advanced answer

Status: Done · Completed: 2026-12-07 · Epic: TASK-6 — Learn from each answer · Milestone: m-1 · Requirements: REQ-021.4, REQ-046.2 (DoD: REQ-046.1, 046.4, 047.2, 047.3, 048.2, 048.4, 049.1) · Branch: doit/TASK-6.4

## What was asked
After an Advanced answer, the feedback shows the spot's 13×13 chart grid with the learner's hand cell highlighted. This applies in the Advanced drill, deck mode and lesson practice. The grid has to fit a 375 × 667 viewport without scrolling (REQ-047.3). Spec: doit/TASK-6.4/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | To reverse |
|---|---|---|---|
| A-1 | The highlighted cell carries `data-highlight="true"`. The new `ChartGrid` props are `highlight?: HandClass` and `compact?: boolean`. | yes | Use `aria-current` instead. |
| A-2 | Compact CSS: 14 px rows, `0.75rem` font, small caption margins, and `.chart-hand` visually hidden. The grid is 233 px tall. | yes | 16 px rows do not fit (671 px of 667 in the tallest state). |
| A-3 | Highlight is a 3 px inset outline in `#14171c`, the existing fold text colour. It is a shape, not a colour, and it does not change layout. | yes | Use a box-shadow ring or a thicker border. A border changes row height. |
| A-4 | Hole cards and the action line are hidden with the `hidden` attribute plus `.hole-cards[hidden] { display: none; }`. They stay in the DOM so locked tests that read them still pass. | yes | Unmount them, which risks locked tests. |

## Clarifications and decisions
Autopilot auto-accepted both questions with the recommended answer (qa.md).
- Q-1: Use a compact grid, and hide the hole cards and action line once the card is answered. The tallest feedback state measures 643 of 667 px. A closed "Show chart" toggle was rejected because REQ-021.4 says the grid is shown.
- Q-2: The highlighted cell is announced as "<hand>, your hand".

## What was built
- `src/ui/ChartGrid.tsx`: two optional props, `highlight` and `compact`. The Chart screen passes neither and is unchanged.
- `src/ui/AdvancedDrill.tsx`: `AdvancedFeedback` renders `<ChartGrid spot highlight={hand} compact />` as a sibling after the Feedback section. A tap on the grid therefore cannot continue. `AdvancedCardView` hides the hole cards and action line when answered. Deck mode and lesson practice reuse `AdvancedFeedback`, so they are covered.
- `src/ui/app.css`: compact grid rules, highlight outline, `[hidden]` fix.
- `e2e/layout-sweep.spec.ts`: additive sweep states for the answered grid. No locked test was re-pinned.
- Tests: `src/ui/AdvancedDrill.chart.acceptance.test.tsx` (locked) and `src/ui/ChartGrid.test.tsx`. README updated.

## How it was verified
| SPEC item | Verification | Result |
|---|---|---|
| SPEC-01..07 | Locked acceptance test, `ChartGrid` unit tests, and layout sweep states | pass |
| SPEC-08 | Gates (2 runs) | pass |
| SPEC-09 | README | pass |
- `npm test`: 143 files, 645 tests passed. Coverage is 99.13% statements and 99.74% lines.
- `npx playwright test`: 408 passed, 22 skipped. The chart-grid sweep passed in all 6 projects.
- The judge's end-to-end run in Chromium and WebKit passed, and all 52 spots matched the TSV.
- Judge round 1: PASS 9/9.

## Review
No blocking findings. The security review was skipped (the change is UI-only).

### Non-blocking review notes (deliberately not fixed)
- MINOR (code review) / LOW (J-1-01, judge): no automated test clicks a grid cell and asserts that Feedback is still present. SPEC-01 checks that the grid is a sibling of Feedback, which enforces the behaviour structurally.
- NIT: `e2e/layout-sweep.spec.ts:1551` imports `ChartGrid` with `await import()` inside `open()` instead of a top-level import.

## How to try it
`npm test`, then `npx playwright test e2e/layout-sweep.spec.ts -g "chart grid"`. In the app, answer any Advanced card and look under the grade.

## Run metrics
Questions 2 (auto-accepted) · assumptions 4 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · about 2,655 lines added across 39 files, most of them under doit/.

## Known limitations and follow-ups
- After answering, the learner's hand is visible only through the outlined cell, because the hole cards are hidden. Only 24 px of headroom remains in the tallest state.
- [trainer] TASK-6.8 (Time's up): the timed-out feedback adds content to a state with 24 px of headroom, so it needs its own layout decision. Add a note or AC on TASK-6.8 that says so. Its existing AC #5 only covers the sweep registration.
- Not tracked: a test that a grid tap does not continue (J-1-01). It is a test gap, not a test that can't fail, and the sibling structure already enforces it.

## Lessons for the factory (proposals — not applied)
None. The run was clean, with no send-backs.
