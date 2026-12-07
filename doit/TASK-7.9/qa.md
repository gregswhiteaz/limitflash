# Q&A — TASK-7.9 (autopilot)

## Q-1 — How the discard question looks and reads (user-visible text/UX)
Recommended: an in-page screen on the drill's own route (no modal — the locked TASK-3.9 helper fails on any dialog); Back to Home at top; focused h1 "Discard the unfinished deck?"; a line in Home's resume words ("Basic · 16 cards left"); buttons in order "No, keep it", "Yes, discard it".
**Answer: auto-accepted (recommended)**

## Locked-test re-pins (each adds one "Yes, discard it" step; no assertion dropped)
- e2e/drills-without-lessons.spec.ts [TASK-3.9] — after :56
- src/ui/deck-drill.acceptance.test.tsx [TASK-7.15] — after :281-282
- src/ui/deck-retry.acceptance.test.tsx [TASK-7.5] — after :533-534
- e2e/layout-sweep.spec.ts [sweep owners] — append one state (additive)
