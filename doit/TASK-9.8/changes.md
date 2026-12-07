# Changes — TASK-9.8

- `src/core/rank/rank.ts` — `higherRank(a, b)` and `parseRankId(value)` (pure).
- `src/core/rank/rank.test.ts` — unit test "higherRank and parseRankId" (SPEC-08).
- `src/storage/progress-store.ts` — `addAnswer(record, highestRank?)`: with a rank, one strict `readwrite` transaction over `answers` and `progress` adds the record and puts `higherRank(parseRankId(stored) ?? 'novice', highestRank)` in `highestRank`; a synchronous throw from `add` aborts the transaction and rejects (D-2). Interface doc updated.
- `src/storage/memory-store.ts` — same semantics; the record is cloned before anything changes.
- `src/storage/store-answer.ts` — `storeAnswer(store, record, highestRank?)` passes the rank to `addAnswer`.
- `src/storage/store-best-rank.test.ts` — new; SPEC-07 (a)–(f) against the IndexedDB and memory stores.
- `src/ui/stored-progress.tsx` — `highestRank?: StoredValue` prop (validated once, invalid logged, A-5); `best` and `bestAfter` in the context, backed by a ref that `recordAnswer` updates synchronously (D-3).
- `src/ui/StorageGate.tsx` — passes `highestRank={view.progress.highestRank}` in both provider branches.
- `src/ui/deck-run.ts` — `store.addAnswer(answered, bestAfter(answered))` inside the chain step.
- `src/ui/LessonPractice.tsx` — `storeAnswer(…, record, bestAfter(record))` inside the chain step (A-2).
- `src/ui/Home.tsx`, `src/ui/Progress.tsx` — "Current rank: X · Best: Y" markup (D-4), best = `higherRank(best, current)` (A-4).
- `src/ui/best-rank.acceptance.test.tsx` — new; SPEC-01 to SPEC-05.
- `src/ui/best-rank.test.tsx` — new; SPEC-08 provider seeding and validation.
- `src/ui/App.test.tsx` — re-pin per spec §10 (expected markup and title).
- `e2e/support/seed-answers.ts` — `seedProgressSlot(page, key, value)`.
- `e2e/layout-sweep.spec.ts` — additive only: new state "Home with best rank Regular above current rank Apprentice" (SPEC-06) and appended best-rank checks in "Home", "Home with seven stub activities" and "Progress with seeded history".
- `README.md` — best rank on Home and Progress; `progress/highestRank` storage paragraph.

No new dependencies. No DB version bump.
