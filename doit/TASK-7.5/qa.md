# Q&A — TASK-7.5 (autopilot)

## Q-1 — Retry flag format (persisted; DB version bump)
Recommended (a): every answer record carries `retry: boolean`; record schemaVersion 2; IndexedDB version 2 with a 1→2 migration (TASK-2.6's APP_SCHEMA/runMigrations) adding `retry: false`; loader accepts exactly the 15 keys. (b) keep v1 and treat missing as false — an older cached app would then see new records as invalid and offer Reset (data-loss risk); with (a) an older app falls back to in-memory with its notice.
**Answer: auto-accepted (recommended)** — judged a routine forward migration with existing machinery that preserves all data (not a destructive/irreversible user-data operation); the DB version cannot be lowered later. FLAGGED for user review in the final report.

## Q-2 — 10-card ACs while deck size is fixed at 20 (Settings size is TASK-7.13)
Recommended (a): a `deckSize` test-hook prop for acceptance tests (10-card decks as the ACs say); the one e2e uses the route's 20-card deck ("2 / 21", retry as card 6).
**Answer: auto-accepted (recommended)**

## Q-3 — Slot `retries` format (TASK-7.6 resumes from it)
Recommended (a): `retries: [{ index, key, cards, prior }]`; `cards` stays the base deck; `position` counts played cards; slot schemaVersion stays 1.
**Answer: auto-accepted (recommended)** — validation rules noted on TASK-7.6.

## Q-4 — AC#8 cannot happen as written (the Wrong answer that creates the retry is itself counted, so 49 Correct + 1 unlocks level 2)
Recommended (a): start from 45 counted Correct; card 1 Wrong, cards 2–4 Correct, retry Correct → 49 counted, level 2 stays locked, next deck level-1 only.
**Answer: auto-accepted (recommended)** — AC#8 reworded on the task (order kept).

## Q-5 — Retry rows in the summary
Recommended (a): h2 "Retry cards" after the Wrong list; rows "Retry · KQo · LJ (Middle) unopened" / "Correct · Your answer: Raise · Chart: Raise"; Basic rows use "Your pick" / "Hand's tier", no spot.
**Answer: auto-accepted (recommended)**

## Locked-test re-pins (expected values / inputs only; no assertion dropped)
- [TASK-1.9] src/core/record/answer-record.test.ts: 3 literals schemaVersion 1→2 + retry:false.
- [TASK-3.2] src/ui/LessonPractice.test.tsx: same in its record literal.
- [TASK-2.6] src/storage/migrations.acceptance.test.ts: seedV1 opens with step-0-only schema; version expectation 1→2; comment.
- [TASK-2.7] src/storage/app-storage.acceptance.test.ts: invalid variant schemaVersion 2→3.
- [TASK-2.7] src/ui/StorageGate.test.tsx: "newer version" DB opens at 3 instead of 2.
- [TASK-7.3] src/ui/deck-progress.acceptance.test.tsx: 4 tests re-pinned (answer Correct / seed 5→18 with precondition / play order incl. retry).
- [TASK-7.4] src/ui/deck-summary.acceptance.test.tsx: play helpers walk retry order; 40-deck test answers Correct.
- [TASK-7.4] e2e/deck-summary.spec.ts: play order with retries; "20 / 20" → "23 / 23".
- [TASK-4.2] e2e/basic-drill-seed.spec.ts: expectedCodes() includes deck 1's retries; deck-end index follows played length; CARD_COUNT 30.
- e2e/layout-sweep.spec.ts (16 owners): one state appended.
**Answer: auto-accepted (recommended)** — unlocked under each owner; noted there.
