# Q&A — TASK-9.7 (autopilot)

## Q-1 — Where the rank sits on Home (user-visible)
Recommended: directly under the "LimitFlash" title, above "Resume deck" and the activities.
**Answer: auto-accepted (recommended)**

## Q-2 — Rank wording (user-visible)
Recommended: "Current rank: Novice" (same as Progress; leaves room for TASK-9.8's best rank).
**Answer: auto-accepted (recommended)**

## Decisions without a question
D-2: keep data-part="rank"; tests scope it as strong[data-part="rank"] (no PlayingCard on Home) — resolves TASK-9.2 J-1-02 with no locked re-pins.

## Locked-test edits
e2e/layout-sweep.spec.ts — additive checks on existing Home states (rank text, expectInView); unlocked under its owners. src/ui/App.test.tsx (not locked) gets the rank <p> in its expected markup.
