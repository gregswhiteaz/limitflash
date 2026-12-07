# Build log — TASK-7.5

## BUILD round 1 (blocked)
- Done: implemented the core and UI from spec §5: record v2 + `retry`, `countedAnswers`, `retry.ts`, slot retries, summary counted figures + retry rows, level filter, `gradeText` move, APP_SCHEMA v2 with the 1→2 step, `recordAnswer(…, null)`, `useDeckRun` retries, the `deckSize` hook, and the "Retry cards" list.
- Re-pins applied: answer-record.test, LessonPractice.test, migrations.acceptance, app-storage.acceptance, StorageGate.test. Unlocked follow-ons applied: answer-record-rules, is-answer-record, progress-store.test, migrations.test.
- `npx tsc -p tsconfig.json`: clean. `npx vitest run src/storage src/core`: 293/293 passed. The re-pinned StorageGate and LessonPractice tests pass.
- Blocked (blocked.json, SPEC-05/R3): the markup `ul.wrong-cards.retry-cards` makes the locked selector `ul.wrong-cards li` (src/ui/deck-summary.acceptance.test.tsx:116, e2e/deck-summary.spec.ts:116) also match retry rows, so 3 locked assertions on Wrong rows fail. Changing those selectors is outside the values/inputs re-pin allowance.
- Not started, waiting on the decision: the deck-drill.test, deck-progress / deck-summary acceptance and e2e re-pins, new acceptance/unit/e2e tests, the sweep state, README, the full suites.

## BUILD round 2 (after DEV-1)
- DEV-1 applied: retry list is `<ul class="retry-cards">`; `.retry-cards` added to the `.wrong-cards` CSS rules. No
  locked selector changed.
- Re-pins: deck-progress.acceptance (4 tests), deck-summary.acceptance (play helpers + 40-deck test),
  e2e/deck-summary.spec ("23 / 23"), e2e/basic-drill-seed.spec. In the seed spec, deck 2 also gets a retry within
  the 30 cards (card 1 of deck 2 is Wrong under the TIERS cycle), so `expectedCodes()` walks both decks with
  `addRetry` (expected values only; CARD_COUNT 30, every assertion kept).
- Unlocked deck-drill.test re-pinned + SPEC-14 test. New tests: deck-retry.acceptance (8), level-counted (2),
  answer-migration.acceptance (3), counted-answers (3), retry (9), e2e/deck-retry. Sweep state appended.
- SPEC-06 note: the spec's "discriminating set" (5 counted at 1000 ms, 3 retries at 9000 ms) gives 1.0 s either
  way, so the test uses 5 counted + 5 retries (median 5.0 s if retries counted, 1.0 s as counted).
- README updated (`grep "Retry cards"`, `grep "now 2"`, tests/readme.test.ts 3/3).
- SPEC-11 grep: prints nothing.
- `npm run lint`, `npm run typecheck`: clean. `npm test`: 128 files, 512/512 passed, wall 13.8 s, coverage all files
  99.11% lines. `npm run e2e`: 352 passed, 22 skipped, 0 failed, wall 51.8 s. `npm run format` run.
- Scope: 37 files, ~1929 changed lines vs budget 1900 (warn level).
