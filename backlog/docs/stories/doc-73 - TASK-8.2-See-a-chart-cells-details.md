---
id: doc-73
title: 'TASK-8.2: See a chart cell''s details'
type: other
created_date: '2026-12-07T14:32:00Z'
updated_date: '2026-12-07T14:32:00Z'
---
# TASK-8.2: See a chart cell's details

Status: Done · Completed: 2026-12-07 · Epic: TASK-8 — Browse the chart · Milestone: m-1 · Requirements: REQ-029.3, REQ-005.3 (DoD REQ-046.1, 046.4, 047.2, 048.2, 048.4, 049.1) · Branch: doit/TASK-8.2

## What was asked
On the Chart screen, tapping a grid cell, or pressing Enter on it, shows that hand's details: the hand, the action in words, the alternative answer (if any) and the Basic tier. Spec: doit/TASK-8.2/spec.md.

## Decision needing your review: touch-target exemption (Q-1)
Auto-accepted (Q-1, recommended option), and it is a **requirement-level exception**. Chart cells are exempt from the 44x44 touch-target check (REQ-046.4, DoD#8). A cell is about 20.6 px wide at 320 px and at most about 43.4 px at 672 px or wider, so no cell can reach 44 px. The exemption is one named selector, `CHART_CELL_EXEMPTION` (`table.chart-grid > tbody > tr > td`), in `e2e/support/layout.ts`. A sweep probe checks that it exempts chart body cells and nothing else. To reverse it, remove the exemption and redesign the grid (for example scroll or zoom). That is a design change, not a tweak.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Moving focus never selects. Only Enter, Space or a click does. | yes | AC#4 separates moving to 22 from pressing Enter. | Select on focus. |
| A-2 | The selected cell gets an inset 3 px dark ring and `aria-selected="true"`. The focused cell gets a separate 3 px blue `:focus-visible` outline, so both can show at once. | yes | Shape, not colour alone (REQ-046.2). Mirrors the TASK-6.4 highlight. | Reuse `data-highlight`. |
| A-3 | The panel reserves 4 text lines (`min-height: 6rem`) so the grid doesn't move when the first cell is selected. The layout sweep checks this in CI. | yes | Avoids a mis-tap from a shifting grid. | Accept a one-time shift. |
| A-4 | The grid's tab stop starts at AA on every spot. A selected cell becomes the active cell. | yes | First cell in reading order (WAI-ARIA grid). | Last selected. |

## Clarifications and decisions
All auto-accepted at the recommended option. None were asked of the user live.
- Q-1 / D-3: touch-target exemption (above).
- Q-2 / D-2: `<table role="grid">` with a roving tabindex. Arrow keys, Home/End and Ctrl+Home/End move. Enter, Space and click select.
- Q-3, Q-4 / D-4: a "Cell details" panel sits above the grid, with a placeholder when nothing is selected.
- Q-5 / D-5: the selection is kept when the seat or situation changes. The details recompute for the new spot.

## What was built
- `src/core/chart/chart-grid.ts`: `cellDetails(chart, spot, hand)` returns the `chartAnswer` result plus `tierOf`. The panel and grid use the same rules as the drills.
- `src/ui/ChartGrid.tsx`: an opt-in selectable mode via `selected` and `onSelect`. The compact Advanced-feedback grid stays inert.
- `src/ui/Chart.tsx`: selected-hand state, the details panel, and the grid keyed by spot so the tab stop restarts.
- `src/ui/app.css`: panel, selected ring and focus outline.
- `e2e/support/layout.ts` and `e2e/layout-sweep.spec.ts` (additive only): the exemption, the new state "Chart CO limpers with 22 details", and the exemption probe.
- Tests: `chart-grid.test.ts`, `ChartGrid.test.tsx`, and the new `Chart.details.acceptance.test.tsx`.
- `README.md`: the Chart paragraph. No new dependencies.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1-3, 5 | Unit: four AC values, all 47 spots x 169 hands against the grid and the tiers TSV, RangeError | Pass | `chart-grid.test.ts` |
| SPEC-02..07 | AC#1-5 | UI acceptance tests (locked) | Pass | `Chart.details.acceptance.test.tsx` |
| SPEC-08 | REQ-029 fit, DoD#8 | Layout sweep state (320-1440) and exemption probe | Pass | `layout-sweep.spec.ts` |
| SPEC-09 | AC#4 | Compact grid inert; key rules; moving never selects | Pass | `ChartGrid.test.tsx` |
| SPEC-10 | DoD | Lint, typecheck, axe | Pass | axe 0 violations |

- Build: `npm test` 144 files / 653 tests pass with coverage thresholds met. Playwright: 416 passed, 26 skipped, 0 failed (Chromium and WebKit). The end-to-end run checked all 47x169 cells against the TSVs.
- Gates: 2 runs, both PASS. Branch CI run 47840975179 was green.
- Judge r1: PASS, 10/10 items. No unproven AC or DoD.

## Review
Code review r1 had no blocking findings. Security review was skipped (pure chart logic and UI over static data, with no storage, network or URL parsing).

### Non-blocking review notes (deliberately not fixed)
- MINOR (code review, same as judge J-1-01): `ChartGrid.tsx:62` handles keys without checking `altKey` or `metaKey`. `preventDefault` on Alt+Arrow and Cmd+Arrow blocks the browser's back/forward shortcuts on a focused cell. Cmd+Arrow and Ctrl+Enter also act as plain keys. Tracked below.
- NIT: `setActive(target)` before `focus()` is redundant, because `onFocus` already calls `setActive`.
- NIT: import order.

## How to try it
`npm test`, `npx playwright test`, or `npm run dev`. Open Chart, choose CO with limpers, tap 22, and expect 22 / Call / no alternative / Speculative.

## Run metrics
Questions: 5 (all auto-accepted) · assumptions logged: 4 · review rounds: 1 · judge rounds: 1 · gate runs: 2 · escalations: 0 · sendbacks: 0 · changed lines: about 617 (10 source and test files, plus README).

## Known limitations and follow-ups
- [trainer] Stop the grid key handler from hijacking browser shortcuts. When `e.altKey || e.metaKey` is true, `ChartGrid` `onKeyDown` must return without `preventDefault` or selecting. Add a `ChartGrid.test.tsx` assertion that Alt+ArrowLeft and Cmd+ArrowRight are not default-prevented and that Ctrl+Enter doesn't select. Candidate owner: TASK-8.4 (the Tiers view is in the same chart viewer and may reuse `ChartGrid`). If TASK-8.4 does not touch it, make it a small new task, labels follow-up and dream-limit-flash, parent TASK-8, `--dep TASK-8.2`, `--ref` this doc.
- Out of scope by design: the justification text (TASK-8.3), the Tiers view (TASK-8.4), remembering the selection across visits.

### Not tracked (infra, below the value bar)
- The redundant `setActive` call and the import order are NITs with no failure impact.

## Lessons for the factory (proposals — not applied)
- A reviewer checklist item for custom key handlers could be added: "modifier keys (Alt/Meta/Ctrl) must not be swallowed". The same gap could recur in the TASK-8.4 grid and in other keyboard widgets.
- The spec flagged the 44 px conflict only as Q-1, after the arithmetic had been done. Add a spec-template prompt: "does any DoD rule from the requirements make this UI impossible?" so conflicts like this surface early.
