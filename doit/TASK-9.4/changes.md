# Changes — TASK-9.4

- `src/core/recall/recall.ts` — new: `missedCardRecall`, `recallTargetMark`, `reviewsText`, `RECALL_TARGET_PERCENT` (REQ-030.7, REQ-030.9).
- `src/core/recall/recall.acceptance.test.ts` — new: SPEC-01–07 acceptance tests.
- `src/core/recall/recall.test.ts` — new: SPEC-08 unit edges.
- `src/ui/Progress.tsx` — modified: "Missed-card recall" section between the Mastery table and Levels.
- `src/ui/Progress.recall.acceptance.test.tsx` — new (happy-dom): SPEC-09.
- `e2e/layout-sweep.spec.ts` — modified (locked): 3 additive `expect`s in the "Progress with seeded history" check (A-5); no existing line changed.
- `README.md` — modified: Progress paragraph describes Missed-card recall.

No new dependencies.
