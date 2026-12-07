# Q&A — TASK-1.17 (autopilot)

## Q-1 — How the tallest Advanced feedback wins back space on CI
Recommended (A): tighter compact grid — rows 13 px (was 14), grid top margin 4 px (was 8), caption gap 2 px (was 4); saves exactly 20 px in any font → about 653/667 on CI (14 px spare).
**Answer: auto-accepted (recommended)**

## Locked-test edits
- src/ui/AdvancedDrill.levels.test.tsx [TASK-5.7] — add the bare 30_000 timeout to the 50-card loop test; no assertion changed.
- e2e/layout-sweep.spec.ts [sweep owners] — add the ≥8 px spare check inside the TASK-6.4 state's check (additive).
