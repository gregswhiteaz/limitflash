---
id: doc-63
title: 'TASK-7.5: Retry a card I got wrong later in the same deck'
type: other
created_date: '2026-12-07T10:12:00Z'
updated_date: '2026-12-07T10:12:00Z'
---
# TASK-7.5: Retry a card I got wrong later in the same deck

Status: Done · Completed: 2026-12-07 · Epic: TASK-7 — Review the deck · Milestone: m-1 · Requirements: REQ-019.2, REQ-019.3, REQ-023.2, REQ-023.4–.7, REQ-027.1 · Branch: doit/TASK-7.5

## What was asked
A deck card answered Wrong (a time-out counts) comes back once as an extra retry card after 3 other cards, or at the end when fewer than 3 remain. At most 5 retries per deck, and a retry is never retried. The progress total grows with each retry. A retry is graded with feedback and stored with `retry: true`. It never moves the card's Leitner box and is excluded from every counted figure through one selector. The summary keeps its figures over non-retry cards and lists retries separately, marked "Retry" with their grade. Spec: doit/TASK-7.5/spec.md.

## Assumptions made without asking — please review
**Q-1 is the one to look at first: it bumps the IndexedDB version to 2, and a database version cannot be lowered afterwards.** An older app build facing a v2 database gets a VersionError and falls back to the in-memory store with the notice (never the Reset prompt).

| ID | Assumption | Reversible? | To reverse |
|---|---|---|---|
| Q-1 | Answer record gains an always-present `retry: boolean`. Record schemaVersion 2, IndexedDB version 2, with a 1→2 migration that adds `retry: false` to existing answers. | Code yes; the DB version no | Revert the code, but v2 databases already created stay v2 |
| Q-2 | A `deckSize` test-hook prop on the drills (deck mode only; the route passes none) lets tests build 10-card decks while the real size is fixed at 20 until TASK-7.13. | yes | Remove the prop once 7.13 ships |
| Q-3 | Slot `retries` entries are `SlotCard & { index }`, ascending by played index. `cards` stays the base deck. Slot schemaVersion stays 1. A note was added on TASK-7.6, which resumes from it. | yes | Change the format before 7.6 reads it |
| Q-4 | AC#8 is reworded to start from 45 counted level-1 answers (the AC as written could not occur). | yes | Restate the AC |
| Q-5 | Summary gets a "Retry cards" section (h2 plus a list) after the Wrong list, one row per retry in answer order: tag "Retry", hand, spot, grade, answer, chart. | yes | Change the markup |
| A-1 | Retry of the card at played index `at` is inserted at `min(at + 4, total)`. Pending retries count among the "3 other cards". | yes | One constant/rule in `retry.ts` |
| A-2 | Retry suits are seeded: `retrySeed(deckSeed, k)`, k = retry ordinal. Hand, spot, prior action and key are copied. | yes | `retrySeed` |
| A-3 | "Wrong" = `grade === 'wrong' \|\| timedOut`. Acceptable never retries and Major does. | yes | `isWrong` |
| A-4 | The retry is added and the total grows when the Wrong card's feedback shows, not on Continue. | yes | `useDeckRun` |
| A-5 | A retry answer writes no schedule and calls `recordAnswer(record, null)`. | yes | `useDeckRun` |
| A-6 | A Wrong answer whose write failed still adds its retry. | yes | `useDeckRun` |
| A-7 | `gradeText` moved from `Feedback.tsx` to `core/grade/grade.ts` and is shared with the summary. | yes | Move back |
| A-8 | Home's "Start here" keeps reading all records. | yes | Route it through `countedAnswers` |
| A-9 | The 1→2 step rewrites only plain-object values with `schemaVersion === 1` and no `retry` key. Anything else stays and the load reports it unreadable. | yes | Migration step |
| A-10 | `AnsweredCard.retry?` is optional. A lesson record with `retry: true` throws `RangeError`. | yes | Make it required |
| A-11 | AC#6 is checked by rendering `DeckSummary` from 11 records. | yes | n/a |

## Clarifications and decisions
All five questions (Q-1 to Q-5) were auto-accepted at their recommended option. No user questions were asked (state.json `questions: 0`).

- **DEV-1 (recorded deviation).** The spec's list markup `ul.wrong-cards.retry-cards` made locked selectors `ul.wrong-cards li` (deck-summary acceptance and e2e) also match retry rows. The first build stopped (blocked). The fix: the retry list uses class `retry-cards` only, and `.retry-cards` shares the `.wrong-cards` CSS rules. No locked selector changed.
- **SPEC-06 strengthened by the builder.** The spec's "discriminating set" (5 counted at 1000 ms, 3 retries at 9000 ms) gives a 1.0 s median whether or not retries are counted, so it could not fail. The test uses 5 counted plus 5 retries: the median is 5.0 s if retries leak in and 1.0 s as counted.

## What was built
- `src/core/record/counted-answers.ts`: `countedAnswers` / `isCounted`, the one selector. `level.ts` (before windowing) and `summarizeDeck` read through it. `accuracyOf` stays generic.
- `src/core/deck/retry.ts`: `isWrong`, `retrySeed`, `retryCard`, `playedCards`, `addRetry` (cap 5, gap 3, never a retry of a retry). Pure and seeded.
- `answer-record.ts`: 15 keys, version 2, validated on load. `progress-store.ts`: `APP_SCHEMA` v2 with the 1→2 step in the single versionchange transaction. A failed step rolls back to v1.
- `deck-run.ts`: retries in the played order, total growth, `retry` flag, no schedule write for retries, `deckSize` option. `stored-progress.tsx`: `recordAnswer(record, schedule | null)`.
- `deck-record.ts`: `SlotRetry` entries. Nothing reads the slot yet (TASK-7.6).
- `deck-view.tsx` / `deck-summary.ts`: figures over counted records, "Retry cards" list, progress line "played / played".
- `BasicDrill` / `AdvancedDrill`: `deckSize` test hook; `retry: run.retry` written into records. README updated.
- New tests: `deck-retry.acceptance.test.tsx` (8), `level-counted.test.ts` (2), `answer-migration.acceptance.test.ts` (3), `counted-answers.test.ts`, `retry.test.ts` (9), `e2e/deck-retry.spec.ts`, plus one appended layout-sweep state (20 Wrong rows and 5 Retry rows).

### Locked re-pins (expected values and inputs only, assertions kept)
- Version 2 / `retry: false` / DB version: `answer-record.test`, `LessonPractice.test`, `migrations.acceptance`, `app-storage.acceptance`, `StorageGate.test`.
- Decks that now add retries: `deck-progress.acceptance` (4 tests), `deck-summary.acceptance` (play helpers walk `playedCards`; 40-deck test), `e2e/deck-summary.spec` ("23 / 23").
- `e2e/basic-drill-seed.spec`: deck 2's card 1 is also Wrong under the TIERS cycle, so it gets a retry within the 30 cards. `expectedCodes()` walks both decks with `addRetry`; schedules come only from non-retry answers.

## How it was verified
| SPEC | Covers | Verification | Result |
|---|---|---|---|
| 01–08 | AC#1–#8 | `src/ui/deck-retry.acceptance.test.tsx` | PASS |
| 09 | AC#9 (6 vs 5 time-outs) | `src/core/level/level-counted.test.ts` | PASS |
| 10 | AC#1 e2e | `e2e/deck-retry.spec.ts` (Chromium + WebKit, 375 × 667) | PASS |
| 11–12 | selector, placement/cap | unit tests, SPEC-11 grep prints nothing | PASS |
| 13+ | migration, slot, layout | `answer-migration.acceptance`, sweep state | PASS |

- `npm test`: 128 files, 512/512 pass, 99.11% line coverage. `npm run e2e`: 352 passed, 22 skipped (pre-existing), 0 failed. Lint and typecheck clean.
- The browser migration test went v1 → v2 with no data loss.
- Gates: build-1 PASS, fix-2 PASS. Judge round 1: PASS, 20/20, no findings.

## Review
No blocking findings. Code review: 1 NIT. Security review: none (migration rolls back as one transaction; stored values render only as text nodes; no new origin).

### Non-blocking review notes (deliberately not fixed)
- NIT `src/storage/progress-store.ts:107`: no test opens an already-migrated store twice to pin the "has `retry` key" guard. The guard is belt-and-braces, because `runMigrations` is version-gated.

## How to try it
`npm test`, `npm run e2e`, `npm run dev`. Play a Basic drill, answer card 2 wrong, and card 6 is its retry ("2 / 21"). The summary lists it under "Retry cards".

## Run metrics
Questions asked 0 (5 auto-accepted) · assumptions logged 11 plus Q-1..Q-5 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · sendbacks 0 · one block (DEV-1) · changed lines about 1929 across 37 files vs budget 1900 (warn).

## Known limitations and follow-ups
- [trainer] TASK-7.6 must validate slot `retries` on read. The note is already on TASK-7.6. No new action.
- [trainer] TASK-3.12 adds Lesson exclusion inside `countedAnswers` (already in the spec's ownership). No new action.
- SC-1: the e2e uses the route's fixed 20-card deck (21 shown) until TASK-7.13 ships deck size. A 10-card e2e is below the value bar, because the acceptance tests already cover 10-card decks through the hook. Nothing to add on TASK-7.13. Once 7.13 ships, the `deckSize` hook can go.
- Not tracked (infra, below the value bar): nothing real failed.
- Git state: after the commits `git status` is clean and nothing is staged. The stray intent-to-add entries the builder left are gone.

## Lessons for the factory (proposals — not applied)
- Spec stage: before fixing new markup classes or selectors, grep locked tests for selectors the new markup would also match. DEV-1 cost a blocked build round.
- Spec stage: check that "discriminating" test data fails when the behaviour is wrong (SPEC-06's set gave 1.0 s either way).
- Builder: don't leave `git add -N` intent-to-add entries. Commit or clean up.
