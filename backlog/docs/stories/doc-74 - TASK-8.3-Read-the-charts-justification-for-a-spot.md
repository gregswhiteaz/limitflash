---
id: doc-74
title: 'TASK-8.3: Read the chart''s justification for a spot'
type: other
created_date: '2026-12-07T14:50:00Z'
updated_date: '2026-12-07T14:50:00Z'
---
# TASK-8.3: Read the chart's justification for a spot

Status: Done · Completed: 2026-12-07 · Epic: TASK-8 — Browse the chart · Milestone: m-1 · Requirements: REQ-029.4 · Branch: doit/TASK-8.3

## What was asked
The Chart screen shows the chosen spot's justification text from the bundled `full-ring.json` under the grid. The text changes when the seat or situation changes. Spec: doit/TASK-8.3/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The text section has no `aria-live`. | yes | Texts run 180–816 characters, so re-reading on each picker change would be noisy. | Add `aria-live="polite"` |
| A-2 | The text renders as one `<p>`, exactly as stored. | yes | Every spot's text is one paragraph in the file. | Split by sentence |
| A-3 | Styling is a 16 px top margin and normal line height. The h2 follows the existing h2 look. | yes | No fit claim on Chart. | Edit `src/ui/app.css` |

## Clarifications and decisions
- Q-1 (auto-accepted): the section heading is "Why this range".

## What was built
- `src/core/chart/chart.ts`: `ChartSpot` now keeps `justification`. The parser rejects missing, blank and non-string values. New `spotJustification` lookup reuses `spotIndex` and throws a `RangeError` for an unknown spot.
- `src/ui/Chart.tsx`, `src/ui/app.css`: the text section under the grid, with the h2 "Why this range".
- `e2e/layout-sweep.spec.ts`: one additive state. It adds 2 imports and a constant, and needed no re-pins.
- `README.md`: 4 lines.

## How it was verified
| SPEC item | Verification | Result |
|---|---|---|
| SPEC-01..06 | Acceptance test `src/ui/Chart.justification.acceptance.test.tsx` (14 asserts), unit tests in `chart.test.ts`, and the layout sweep | Pass |

- Judge r1: PASS 6/6. End to end passed in Chromium and WebKit. All 47 spots matched the raw JSON. axe found 0 violations.
- Gate runs: 2.

## Review
No blocking findings. Security review skipped (logic and UI text only).

### Non-blocking review notes
- NIT: the sweep state uses `spotJustification(FULL_RING_CHART)` as its expected text, so the loader is the oracle there. The spec asked for this, and the acceptance test compares against the raw JSON.

## How to try it
`npm test`, then run the e2e layout sweep, and open the Chart screen to switch seats.

## Run metrics
Questions 0 (1 auto-accepted) · assumptions 3 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines about +241/−17 across 8 files, counting the task file.

## Known limitations and follow-ups
None. The chart-level `justification` and the Tiers view (TASK-8.4) are out of scope.

## Lessons for the factory
None. The run had no failures or slow spots.
