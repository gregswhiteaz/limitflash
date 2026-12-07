---
id: doc-77
title: 'TASK-6.7: See the tier grid with my hand highlighted after a Basic answer'
type: other
created_date: '2026-12-07T16:12:00Z'
updated_date: '2026-12-07T16:12:00Z'
---
# TASK-6.7: See the tier grid with my hand highlighted after a Basic answer

Status: Done · Completed: 2026-12-07 · Epic: TASK-6 — Learn from each answer · Milestone: m-1 · Requirements: REQ-021.5, REQ-046.2 (also REQ-047.3) · Branch: doit/TASK-6.7

## What was asked
After a Basic answer, show the 13x13 tier grid (169 cells, tier number beside the hand class, tier colour) with the learner's hand class highlighted by a non-colour marker and read as "..., your hand". It must work in greyscale and for screen readers, and fit 375 x 667 with no horizontal scroll at 320 px and axe clean in Chromium and WebKit. Spec: doit/TASK-6.7/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | `TierGrid` gets `compact?: boolean` and the class `chart-grid-tiers-compact`. It does not reuse `chart-grid-compact`. | yes | `.chart-grid-compact .chart-hand` is visually hidden, and the hand class must stay visible. | Reuse `chart-grid-compact` and override the hiding rule. |
| A-2 | Hole cards are hidden with `hidden` once answered (still in the DOM). | yes | Same as TASK-6.4. Existing tests that read `[data-card]` keep working. | Unmount the hole cards. |
| A-3 | The new sweep state includes the "Progress won't be saved" notice, deck progress, End deck and the longest reason. | yes | This is the tallest real Basic state. Leaving the notice out would give 26 px less and a weaker proof. | Drop the notice from the fixture. |

## Clarifications and decisions
- Q-1 (option A, auto-accepted): below 560 px the cells use 8 px two-line text (hand over number). From 560 px they use 12 px one-line text with 13 px rows. The caption is kept. This extends the 8 px legibility flag from TASK-8.4 to Basic feedback. Option B (numbers only) and option C (caption hidden) were rejected.
- D-2: the grid is the next sibling after the Feedback section, below Continue, and is inert. A tap does not continue. It is not part of Continue's `aria-describedby`.
- D-3: no new strings. The caption "Tiers" and "<hand> <Tier>, your hand" come from `TierGrid`.
- D-4: no new e2e file. One `SWEEP_STATES` entry was added.

## What was built
- `src/ui/TierGrid.tsx`: optional `compact` prop that only adds the class. The Chart screen is unchanged.
- `src/ui/BasicDrill.tsx`: `BasicCardView` hides the hole cards once answered and renders `<TierGrid highlight={card.hand} compact />` after Feedback. This covers the stream, decks (including retries) and lesson 1 practice.
- `src/ui/app.css`: the compact rules.
- Tests: `src/ui/BasicDrill.tiers.acceptance.test.tsx` (new, locked), a unit test in `src/ui/TierGrid.test.tsx`, and a sweep state in `e2e/layout-sweep.spec.ts`.
- Re-pin: `src/ui/BasicDrill.feedback.test.tsx` (owners TASK-6.1 and TASK-6.6) now counts tier words outside the grid table. The same word list is kept and no assertion was dropped.
- `README.md`: a paragraph on the Basic feedback grid.
- No new dependencies. 8 files, 410 insertions and 19 deletions.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..04 | AC1-3: placement, one highlight, tier number and colour, spoken text | Locked acceptance test (37 asserts) and a judge real-browser check | PASS | Judge round 1 |
| SPEC-05 | Chart screen unchanged | TierGrid unit test, judge check of the Chart Tiers view | PASS | Judge round 1 |
| SPEC-06 | AC4: fit, no clipping, axe | Sweep state in 6 projects. CI Linux container run. | PASS | CI run 47861433297 |
| SPEC-09 | README | Judge review | PASS | Judge round 1 |

- `npm test`: 681/681. Lint and typecheck clean. Branch CI run 47861433297 is green, with e2e 434 passed and 26 skipped.
- The judge checked all 169 cells against the TSV (counts 6/14/21/32/96) in Chromium and WebKit, at 375x667, 320x568 and 1280x800. Greyscale showed the outline on only AKo. Grid taps did not advance. Lesson practice showed the same grid. axe found 0 violations.
- The tallest Basic state is 626/667 on macOS and fits on CI. The sweep bound is 659.
- Judge round 1: PASS, 9/9. No sendbacks.

## Review
No blocking findings. Security review skipped (UI and CSS over static data).

### Non-blocking review notes (deliberately not fixed)
- NIT: the sweep entry computes the longest-reason hand twice (once in `open`, once in `check`). Optional hoist.

## How to try it
`npm test`, then `npm run build && npm run preview`. Answer a Basic card and check the grid below Continue. `npx playwright test layout-sweep` runs the fit sweep.

## Run metrics
Questions 1 (auto-accepted) · assumptions 3 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 429 (gate count).

## Known limitations and follow-ups
- [trainer] J-1-01 (MEDIUM, user-visible): below 560 px the 3 px inset highlight outline covers the top ~3 px of the 8 px hand text in the highlighted cell, in Chromium and WebKit. Change the highlight so the hand text stays fully legible in compact mode, for example by adding padding or using an outline that does not overlap the text, and pin it in the sweep. Owner: a new follow-up task.
- Note added to TASK-6.8 (time's-up feedback): the layout has 33 px of headroom to the 659 line.
- 8 px text legibility remains flagged (TASK-8.4, now also Basic feedback).

### Not tracked
- The sweep entry computes the longest-reason hand twice (NIT).

## Lessons for the factory (proposals — not applied)
None. The run was clean, with one judge round and no sendbacks.
