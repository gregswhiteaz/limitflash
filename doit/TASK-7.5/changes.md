# Changes — TASK-7.5

## Source
- `src/core/record/answer-record.ts` — record schemaVersion 2, always-present `retry` key (15 keys), `AnsweredCard.retry?`, lesson+retry RangeError, validator checks boolean `retry`.
- `src/core/record/counted-answers.ts` — new: `countedAnswers` / `isCounted`, the one counted-answers selector.
- `src/core/deck/retry.ts` — new: `RETRY_GAP`, `MAX_RETRIES`, `isWrong`, `retrySeed`, `retryCard`, `playedCards`, `addRetry`.
- `src/core/deck/deck-record.ts` — `SlotRetry`; `unfinishedDeckOf(record, cards, position, retries = [])`.
- `src/core/deck/deck-summary.ts` — figures over counted records; `RetryRow`, `retryRow`, `retries` in `DeckSummaryData`.
- `src/core/level/level.ts` — `LevelAnswer.retry?`; history replayed through `countedAnswers`.
- `src/core/grade/grade.ts` — exported `gradeText` (moved from Feedback, A-7).
- `src/ui/Feedback.tsx` — imports `gradeText`.
- `src/storage/progress-store.ts` — `APP_SCHEMA` version 2 with the 1→2 step that adds `retry: false` (A-9).
- `src/ui/stored-progress.tsx` — `recordAnswer(record, schedule | null)`.
- `src/ui/deck-run.ts` — retries in played order, total growth, `retry` flag, no schedule write for retries, slot retries, `deckSize` option.
- `src/ui/deck-view.tsx` — "Retry cards" list, `<ul class="retry-cards">` without `wrong-cards` (DEV-1).
- `src/ui/app.css` — `.retry-cards` / `.retry-cards li` share the `.wrong-cards` rules (DEV-1).
- `src/ui/BasicDrill.tsx`, `src/ui/AdvancedDrill.tsx` — `deckSize` test hook; `retry: run.retry` in records.

## Tests
- `src/core/record/answer-record.test.ts` — locked re-pin: version 2 + `retry: false` in the three literals.
- `src/ui/LessonPractice.test.tsx` — locked re-pin: same in its record literal.
- `src/storage/migrations.acceptance.test.ts` — locked re-pin: comment, `seedV1` at version 1 (step 0), version 2 expectation.
- `src/storage/app-storage.acceptance.test.ts` — locked re-pin: invalid variant schemaVersion 3.
- `src/ui/StorageGate.test.tsx` — locked re-pin: "newer" DB opened at 3.
- `src/core/record/answer-record-rules.test.ts` — unlocked follow-on: version 2, 15 keys, lesson+retry cases.
- `src/core/record/is-answer-record.test.ts` — unlocked follow-on: version 1/3 and retry rule breaks.
- `src/storage/progress-store.test.ts` — unlocked follow-on: database version 2.
- `src/storage/migrations.test.ts` — unlocked follow-on: v1 stores opened with a step-0-only schema.
- `src/ui/deck-progress.acceptance.test.tsx` — locked re-pin (TASK-7.3): 4 tests answer each card with its tier /
  chart answer, seed 5→18 with the Fold precondition, the Wrong-card test walks card 0's retry.
- `src/ui/deck-summary.acceptance.test.tsx` — locked re-pin (TASK-7.4): `playAdvanced` / `playBasic` take the seed
  and walk `playedCards` with `addRetry`; the 40-deck test answers each card with its own tier.
- `e2e/deck-summary.spec.ts` — locked re-pin (TASK-7.4): plays the 3 retries after card 4; "23 / 23".
- `e2e/basic-drill-seed.spec.ts` — locked re-pin (TASK-4.2): expected cards walk both decks' retries under the
  TIERS cycle, schedules only from non-retry answers; deck end at deck 1's played length. CARD_COUNT 30.
- `e2e/layout-sweep.spec.ts` — one appended state: summary with 20 Wrong and 5 Retry rows (SPEC-19).
- `src/ui/deck-drill.test.tsx` — unlocked: answers that now add retries re-pinned, `playTiers` walks retries,
  new "retry cards in a deck run" test (SPEC-14).
- `src/ui/deck-retry.acceptance.test.tsx` — new: AC#1–#8 (SPEC-01..08).
- `src/core/level/level-counted.test.ts` — new: AC#9 and the AC#8 unit part (SPEC-09).
- `src/storage/answer-migration.acceptance.test.ts` — new: the 1→2 migration (SPEC-13).
- `src/core/record/counted-answers.test.ts` — new: the selector (SPEC-11).
- `src/core/deck/retry.test.ts` — new: placement, cap, suits (SPEC-12).
- `e2e/deck-retry.spec.ts` — new: the AC#1 journey (SPEC-10).

## Docs
- `README.md` — retry cards paragraph, `retry` records, slot `retries`, schema version now 2, seed-spec sentence.

No new dependencies.
