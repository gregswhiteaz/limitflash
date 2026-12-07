# Q&A — TASK-3.3 (autopilot)

## Q-1 — Persisted lesson tick format (D-2)
Recommended: `{ lessonId, completedAt }` (epoch ms) under the lesson id in the existing lessonTicks store; a replay keeps the first value. Alternatives: ISO string; plain `true`; keep the latest.
**Answer: auto-accepted (recommended)**

## Q-2 — Tick look and label (D-3)
Recommended: after the lesson button, an aria-hidden tick icon (Correct feedback shape) plus visible "Completed", linked to the button by aria-describedby. Text inside the button is impossible (locked Learn.practice.test.tsx:111).
**Answer: auto-accepted (recommended)**

## Q-3 — Completion message (D-4)
Recommended: after the 5th Continue, Learn shows the status line "<lesson title> completed" ("Hand tiers completed") above the list until a lesson is opened or Learn is left.
**Answer: auto-accepted (recommended)**

## D-1 (codebase, no question)
The lesson is completed when the 5th card is answered (AC#2 and the description); leaving between the 5th answer and Continue still ticks it.

## Unlock — e2e/layout-sweep.spec.ts
Additive state "Learn, lesson 1 completed"; unlocked under its 11 owners.
**Answer: auto-accepted (recommended)**
