# Q&A — TASK-9.9 (autopilot)

## Q-1 — Row wording and met marker (user-visible)
Recommended: bulleted rows "<label>: <value> (needs <target>)" with a leading ✓/✗ glyph (shape, not colour) and visually hidden "Met: "/"Not met: "; "—" when a pool is empty. E.g. "Basic accuracy over the last 100 cards: — (needs 85.0%)", "Levels 1 to 3 unlocked: no (2 of 3)", "Situations in the last 200 cards: 7 of 8 (needs 8)", "Major errors in the last 100 cards: 1 (needs 0)".
**Answer: auto-accepted (recommended)**

## Q-2 — Placement (user-visible)
Recommended: inside the Rank section under "Current rank: X · Best: Y": "Next rank: <Name>" then the list; "Top rank reached" at Casino-ready; no new heading.
**Answer: auto-accepted (recommended)**

## Q-3 — Rule rows (AC#2 vs AC#3/#4 contradiction)
Recommended: show the "<previous rank> met" rule row for Regular, Solid and Casino-ready alike (REQ-031.7 "each condition"); AC#3/#4 read as partial lists.
**Answer: auto-accepted (recommended)**

## Locked-test edits
e2e/layout-sweep.spec.ts — lines appended to two existing states' checks plus one fixture state (additive); unlocked under its owners.
