# Fix brief — TASK-3.1 (review round 2)

Fix exactly these items. Nothing else: no MINOR/NIT changes, no refactors, no new features.
Acceptance tests and the spec are locked. If an item is wrong or impossible, write blocked.json and stop.

## 1. [MAJOR] src/core/lesson/lessons.ts:a9s-opens-only-from-middle-seats-false (code review)
- Where: src/core/lesson/lessons.ts:44
- Problem: Page 3 says 'Once you reach the middle seats the chart opens it: A9s at HJ, unopened: Raise'. 'Once you reach the middle seats' tells the learner that A9s is not opened before the middle seats. The bundled chart opens A9s from UTG+1, which is an Early seat (seat-group.ts:18). So a learner who folds A9s at UTG+1 is marked wrong by the drill. This is the same kind of error as the r1 72o MAJOR: a prose claim the chart contradicts. The content check cannot catch it. The sentence did not change in this round; I missed it in round 1.
- Evidence: Scratch query over FULL_RING_CHART: A9s unopened = UTG fold, UTG+1 raise, MP raise, LJ raise, HJ raise, CO raise, BTN raise, SB raise. Playable hands also open at UTG+1 (KTs, KQo) and at MP (A8s, A5s, QTs, ATo, T9s, 55 and others). REQ-004.8's 'Playable: opens from the middle seats' is a fixed requirement string and is not part of this finding. The builder's own 'Once you reach' wording is.
- Expected fix: Make the sentence claim only the referenced spot, e.g. '. In a middle seat the chart opens it: ' + the HJ action ref. Or add a second action ref for UTG+1 and say it opens from the second seat on. Keep the D-4 rule (no 'raise'/'open' variants are banned; 'opens' is fine) and stay under 120 words on page 3 (now 71).

