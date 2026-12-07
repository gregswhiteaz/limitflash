# Q&A — TASK-9.1 (autopilot)

## Q-1 — Mastery table layout and text
Recommended: h2 "Mastery", line "Accuracy over your last 50 cards in each category.", table Category / Accuracy / Based on; Accuracy = formatAccuracy or "Not enough cards yet"; Based on = "50 cards" / "1 card", count shown even below 10.
**Answer: auto-accepted (recommended)**

## Q-2 — How unlocked levels show
Recommended: h2 "Levels", list of 6 items like "Level 1 (unopened): unlocked", situations by id.
**Answer: auto-accepted (recommended)**

## Q-3 — Where the two storage notices go
Recommended: two plain paragraphs directly under the h1, no colour styling.
**Answer: auto-accepted (recommended)**

## Locked-test re-pins (each only adds the Progress entry; no assertion dropped)
- e2e/smoke.spec.ts [TASK-1.1, 2.2, 3.1, 4.1, 5.8] — counts 4→5, add 'Progress'
- src/ui/Chart.acceptance.test.tsx:289-294 [TASK-8.1]
- src/ui/AdvancedDrill.test.tsx:76-81, 89 [TASK-5.8] — add entry; drop 'progress' from the stub filter (input)
- src/ui/Learn.test.tsx [TASK-3.1]
- src/ui/BasicDrill.test.tsx [TASK-4.1, 6.1]
- src/ui/deck-resume.acceptance.test.tsx:192 [TASK-7.6]
- e2e/layout-sweep.spec.ts [sweep owners] — one state appended (additive)
