---
id: doc-69
title: 'TASK-8.1: View the chart grid for a chosen seat and situation'
type: other
created_date: '2026-12-07T12:49:00Z'
updated_date: '2026-12-07T12:49:00Z'
---
# TASK-8.1: View the chart grid for a chosen seat and situation

Status: Done · Completed: 2026-12-07 · Epic: TASK-8 — Browse the chart · Milestone: m-1 · Requirements: REQ-029.1, REQ-029.2, REQ-005.3, REQ-010.1, REQ-046.2 · Branch: doit/TASK-8.1

## What was asked
A learner can open a Chart screen, pick a seat and one of that seat's drillable situations, and see the 13x13 grid the drills are graded against. Each cell shows its hand class, an action letter and a borderline mark. Spec: doit/TASK-8.1/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The borderline mark shows when `chartAnswer(spot, cell).alternative !== null`, the same rule as feedback's "(X also OK)". | yes | Grid and feedback agree. It matches `cell.borderline` on all 47 spots. | Use `cell.borderline` directly. |
| A-2 | The picked spot is React state only. Each visit starts at the default spot. | yes | Nothing new is stored. | Store it in the session or URL. |
| A-3 | The situation picker lists only the seat's drillable situations. The others are left out, not shown disabled. | yes | AC#2 says the choices "offer … but not …". | Disabled options. |
| A-4 | Situations are listed in `SITUATIONS` order, which equals level order. | yes | Both orders are the same. | n/a |

## Clarifications and decisions
All four questions were auto-accepted at the recommended answer (see qa.md).
- Q-1: two native selects, "Seat" and "Situation". The screen opens at UTG unopened (`DRILLABLE_SPOTS[0]`).
- Q-2: tokens `--action-raise #b42318`, `--action-call #1d6b3a`, `--action-fold #dfe2e6`. K (check) uses the call token. Text contrast is 6.57, 6.53 and 13.82.
- Q-3: heading "Chart". The caption comes from `spotText`. The borderline mark is "*" after the letter ("F*"). The cell's accessible name is e.g. "K9s Fold (Call also OK)". The legend reads "R Raise · C Call · F Fold · K Check · * another action also OK".
- Q-4: AC#2 as written could not happen, because UTG+1 raise-and-calls is not drillable. It was reworded to "MP with raise-and-calls, switch to UTG, falls back to UTG unopened".
- D-6: no new e2e spec (Lean CI). One additive layout-sweep state covers the real-browser checks.

## What was built
- `src/core/chart/chart-grid.ts` (new, pure): `chartGrid`, `situationsFor`, `switchSeat` and `FIRST_CHART_SPOT`. It reuses the existing chart and answer modules.
- `src/ui/ChartGrid.tsx` (new): a shared `<table>` with a caption, scoped rank headers, a letter plus "*" in each cell and visually hidden spoken text. It takes no click handler. TASK-6.4 can reuse it.
- `src/ui/Chart.tsx` (new): the screen, with the heading, two selects, a legend and the grid.
- `src/ui/routes.ts`: `chart` route at order 5. `src/ui/app.css`: the three tokens and the grid rules. README: a paragraph on the Chart screen.
- Tests: `chart-grid.test.ts`, `Chart.acceptance.test.tsx` (locked), and one sweep state "Chart CO limpers".
- Locked re-pins under TASK-5.8, 7.6, 3.1, 4.1 and 6.1, plus two unlocked tests. Each only appends the Chart entry, and no assertion was dropped. The AdvancedDrill stub filter no longer lists 'chart', so Chart is not listed twice.
- No new dependencies.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..13 | AC 1-8, DoD 1-8 | Unit and acceptance tests, plus the layout sweep | Pass | gates/build-1.json, judge/verdict-1.json |
| SPEC-11 | Grid data | Every cell of all 47 spots against `full-ring.expected.tsv` | Pass | `chart-grid.test.ts` |
| SPEC-10 | Real browser | Sweep state in Chromium and WebKit. axe found 0 violations. | Pass | judge round 1 |

- `npm test`: 139 files, 625 tests, 99.11% statement coverage. `npx playwright test`: 396 passed, 22 skipped (probe tests outside 375x667).
- Judge round 1: PASS 13/13 on the first try. It ran the end-to-end flow at 320 and 375 px and re-checked all 47 spots × 169 cells against the TSV independently. There were no send-backs.

## Review
No blocking findings. Security review was skipped. The change is static chart data rendered as text, with no storage, network or URL parsing.

### Non-blocking review notes (deliberately not fixed)
- NIT, `src/ui/ChartGrid.tsx:13`: the header corner cell is an empty `<td>` with no accessible name. axe did not flag it. Add a hidden "Hand" label if the sweep ever does.

## How to try it
`npm run dev`, open Home, choose Chart. Pick CO then limpers: 22 shows C, AA shows R, 72o shows F, K9s shows F*. `npm test` runs the unit and acceptance tests. `npx playwright test e2e/layout-sweep.spec.ts -g "Chart CO limpers"` runs the browser check.

## Run metrics
Questions 4 (auto-accepted) · assumptions 4 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 755 (14 files outside doit/).

## Known limitations and follow-ups
- [trainer] TASK-2.15 (dark palette): re-check contrast of the three action tokens, especially `--action-fold #dfe2e6` with dark text. The tokens sit in `:root` of `app.css`. This is a user-visible accessibility risk, so add it as an AC on TASK-2.15.
- [trainer] The REQ-029 fit criterion (tap 22) belongs to TASK-8.2, which owns cell taps. Pin it there.

## Lessons for the factory (proposals — not applied)
- AC#2 named a spot that is never dealt (UTG+1 raise-and-calls), and this was only found during spec. Proposal: when a task AC names a spot, the task writer checks it against `DRILLABLE_SPOTS`.
- Re-pinning five locked tests for a new Home entry is predictable. Proposal: Home-list tests read `ROUTES`, so a new route doesn't touch locked files.
