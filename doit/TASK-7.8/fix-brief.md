# Fix brief — TASK-7.8 (review round 1)

Fix exactly these items. Nothing else: no MINOR/NIT changes, no refactors, no new features.
Acceptance tests and the spec are locked. If an item is wrong or impossible, write blocked.json and stop.

## 1. [MAJOR] src/ui/AdvancedDrill.tsx:summary-deckid-filter-untested (code review)
- Where: src/ui/AdvancedDrill.tsx:253
- Problem: The summary's deckId filter (A-2/D-3) is not pinned by any test. Mutating `u.answer.deckId === run.record.id` to `true` leaves all 30 tests in level-unlocked.*, src/core/level passing.
- Evidence: Mutation run: all 30 pass. Without the filter, any later deck's summary would repeat a level unlocked in an earlier deck, a user-visible bug.
- Expected fix: Add an acceptance case where the stored history already contains an earlier deck's unlock (for example 50 level-1 answers with deckId 'old' that unlocked level 2, and the deck then plays at levels 1-2), and assert the new deck's summary has no [data-part=level-unlocked]. A UI unit test with a foreign-deck unlock would also work.

