# Fix brief — TASK-3.1 (review round 1)

Fix exactly these items. Nothing else: no MINOR/NIT changes, no refactors, no new features.
Acceptance tests and the spec are locked. If an item is wrong or impossible, write blocked.json and stop.

## 1. [MAJOR] src/core/lesson/lessons.ts:72o-folds-in-every-seat-false (code review)
- Where: src/core/lesson/lessons.ts:63
- Problem: Page 4 says '. In the first seat, as in every other, the chart says 72o at UTG, unopened: Fold'. The claim 'as in every other' is false against the bundled chart: 72o is 'call' at BB/limpers. This is not limited to 72o: 105 trash-tier cells call at BB/limpers (Q7s, J5s, T6s and others). The lesson teaches a chart fact that the Basic/Advanced drills will contradict. The content check cannot catch it, because the claim sits in prose rather than in a reference.
- Evidence: Scratch query over FULL_RING_CHART.spots: 72o non-fold = ['BB limpers call']; trash-tier non-fold cells = 105, all at BB/limpers. The REQ-004.8 definition 'Trash: folds everywhere' is a fixed requirement string and is outside the builder's control, but the extra 'as in every other' is the builder's own claim.
- Expected fix: Drop 'as in every other' and state only the referenced spot, e.g. '. In the first seat the chart says ' + the action ref. Alternatively add 'except checking the big blind behind limpers'. Either way, flag the definition-vs-chart nuance for the user at DoD#1 sign-off.

