# Q&A — TASK-8.2 (autopilot)

## Q-1 — Touch targets: chart cells cannot reach 44×44 (story contradiction with DoD#8 / REQ-046.4)  ⚠ flagged for user review
A 14-column grid inside #app-root (≤640 px, 16 px padding) gives cells of ~20.6 px at 320 and ≤43.4 px at any width.
Recommended: a narrow, named exemption for chart-grid body cells (table.chart-grid td) in expectTouchTargets (e2e/support/layout.ts, not locked), plus one probe proving the exemption covers only chart cells; README notes cells are as large as a 13-column grid allows.
**Answer: auto-accepted (recommended)** — requirement-level exception; listed for the user in the final report.

## Q-2 — Keyboard/ARIA pattern
Recommended: roving-tabindex grid (<table role="grid">, one tab stop, arrows stop at edges, Home/End row ends, Ctrl+Home/End to AA/22, Enter/Space/click selects).
**Answer: auto-accepted (recommended)**

## Q-3 — Panel placement
Recommended: above the grid (between legend and grid), reserving 4 lines so the grid does not move on the first tap; fit at 320 and no shift checked in the sweep (CI-proven).
**Answer: auto-accepted (recommended)**

## Q-4 — Details text
Recommended: <dl> rows Hand / Action / Also OK / Tier (e.g. "Hand 22, Action Call, Also OK None, Tier Speculative"); placeholder "Tap a cell to see its details."; section aria-label "Cell details", aria-live polite.
**Answer: auto-accepted (recommended)**

## Q-5 — Changing seat or situation
Recommended: keep the selected hand and show its details for the new spot.
**Answer: auto-accepted (recommended)**

## Locked-test edits
e2e/layout-sweep.spec.ts — one state + one probe appended (additive); unlocked under its owners.
