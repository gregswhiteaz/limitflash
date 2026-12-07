# Q&A — TASK-7.4 (autopilot)

## Q-1 — Summary layout and text
Recommended (a): keep focused h1 "Deck complete" + "20 / 20"; dl: "Accuracy" "85.0% (2 Acceptable)", "Correct", "Acceptable", "Wrong", "Major", "Median answer time" "1.8 s"; then actions (button "Another deck", link "Home" to #/) above the list; then, only when there are Wrong cards, h2 "Wrong cards" with rows in answer order — Advanced "KQo · LJ (Middle) unopened" / "Your answer: Call · Chart: Raise"; Basic "AA" / "Your pick: Playable · Hand's tier: Premium".
**Answer: auto-accepted (recommended)**

## Q-2 — Unfinished-deck slot when a deck finishes
Recommended (a): leave the slot as written (position 20/20); only the record becomes finished + endedAt. TASK-7.6 resumes only when the slot's deck record is in-progress and position < total.
**Answer: auto-accepted (recommended)** — note added to TASK-7.6.

## Q-3 — AC#3 contradicts the chart (full-ring.expected.tsv: "LJ unopened KQo raise")
Recommended (a): AC#3 says chart answer Raise; keep KQo / Call.
**Answer: auto-accepted (recommended)** — AC#3 reworded on the task.

## Locked-test edits (no assertion removed)
- e2e/deck-end.spec.ts [TASK-7.3] :73: getByRole('button') toHaveCount(0) → toHaveText(['Another deck']) (+ header comment).
- e2e/layout-sweep.spec.ts (16 owners): 2 states appended.
**Answer: auto-accepted (recommended)** — unlocked under each owner; noted there.
