---
id: doc-58
title: 'TASK-7.15: Keep my deck and each answer stored as I play'
type: other
created_date: '2026-12-07T07:53:00Z'
updated_date: '2026-12-07T07:53:00Z'
---
# TASK-7.15: Keep my deck and each answer stored as I play

Status: Done · Completed: 2026-12-07 · Epic: TASK-7 — Review the deck · Milestone: m-1 · Requirements: REQ-028.1, REQ-042.4, REQ-057.1, REQ-019.3 · Branch: doit/TASK-7.15

## What was asked
Basic and Advanced drills deal 20-card decks. Each deck gets a stored record. Each answer is saved with its deck id before the feedback shows, and the schedule is updated. A resumable "unfinished deck" slot is kept up to date. Spec: doit/TASK-7.15/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | To reverse |
|---|---|---|---|
| A-1 | Deck size is `DEFAULT_SETTINGS.deckSize` (20). Settings are not read; that is TASK-7.13 | yes | Read `LoadedProgress.settings.deckSize` |
| A-2 | A failed answer write is logged with `console.error`. Feedback still shows, and that answer's schedule, slot and session refresh are skipped. A failed deck, slot or schedule write is logged and play goes on. No new on-screen text | yes | Block feedback with an error message |
| A-3 | Stored schedules failing `isCardSchedule` are dropped silently (as `lessonTicksFrom` does) | yes | Log each dropped key |
| A-4 | Feedback waits only for `addAnswer`. The schedule and slot writes follow on the same serial chain in the background | yes | Await `storeAnswer` before feedback |
| A-5 | The session schedule is updated in memory at record time, so a rollover deck sees it even if the background write is pending | yes | Update the session when `storeSchedule` resolves |
| A-6 | While a card's record is saving, further answers to that card are ignored (no visual change) | yes | Mark buttons `aria-disabled` while saving |
| A-7 | Outside a StorageGate (unit tests), deck mode stores nothing and feedback shows at once | yes | Default to `appStorage().current()` |
| A-8 | Each deck's seed comes from a `seeds` test hook, default `nextAppSeed`, called once per deck | yes | `clockSeed()` per deck |
| A-9 | Back to Home then reopening a drill starts a new deck. The old record stays `in-progress` (resume and discard are TASK-7.6 and TASK-7.9) | yes | Reuse the unfinished deck |
| A-10 | The slot is written at deck start (`position` 0) and after each stored answer. It is never cleared here (TASK-7.4 and TASK-7.9) | yes | Write position only on Continue |
| A-11 | The e2e "page is closed" step is `page.close()` plus a new page in the same context, reading IndexedDB raw | yes | Persistent-context relaunch |

## Clarifications and decisions
Autopilot: all four questions were auto-accepted at the recommended option (qa.md).
- Q-1, deck record format: `{ schemaVersion: 1, id: 'deck-<startedAt>-<seed>', mode: 'basic'|'advanced', size: 20, startedAt, endedAt: null, status }`. Statuses are `in-progress`, `finished` and `discarded`. Seed-only ids were rejected because `clockSeed` wraps about every 49.7 days and would overwrite a record.
- Q-2, slot format: `{ schemaVersion: 1, deckId, mode, cards: [{ key, cards, prior }], position, retries: [] }`. It is written at deck start and after each stored answer, and the next deck replaces it.
- Q-3, rollover: after the 20th card's Continue a new deck of the same mode starts at once, with refreshed schedules and levels. The old record stays `in-progress` until TASK-7.3 and TASK-7.4 add the deck end. The drill stays endless for now.
- Q-4, AC#4 reworded: an unlock applies from the next deck built in the same session, not mid-deck. This matches E07-S07 and keeps TASK-7.6 resume deterministic. The task text was updated.
- Locked e2e re-pins (expected values only, every assertion kept; unlocked under each owner):
  - `e2e/basic-drill-seed.spec.ts` (TASK-4.2): expected codes are deck 1 plus the first 10 cards of deck 2.
  - `e2e/feedback-double-tap.spec.ts` (TASK-6.10): deals are deck cards 0–2.
  - `e2e/continue-double-tap.spec.ts` (TASK-6.11): deals are deck cards 0–1.
  - `e2e/hole-cards.spec.ts` (TASK-4.3): the clock offset changes from +735 to +4276 so card 0 is As Kh. The precondition uses `buildBasicDeck(...)[0]`.

## What was built
- Core, pure:
  - `src/core/deck/deck-record.ts` holds the formats and `deckId`, `startDeckRecord` and `unfinishedDeckOf`.
  - `schedulesFrom` was added to `src/core/schedule/schedule.ts`.
- Storage:
  - `putDeck` and `readDecks` were added to the IndexedDB and memory stores.
  - `storeSchedule` was split out of `storeAnswer`.
- UI:
  - `src/ui/stored-progress.tsx` provides session answers and validated schedules inside StorageGate. They are refreshed after each stored answer.
  - `src/ui/deck-run.ts` is the `useDeckRun` hook. Its serial chain is putDeck, slot, addAnswer (then session refresh and feedback), storeSchedule, slot.
  - `BasicDrill` and `AdvancedDrill` dispatch to deck mode, or to the unchanged seeded stream when test hooks are given. Both take a new `seeds` prop. Advanced builds decks from the session's unlocked levels.
- README paragraphs for drills and storage were updated.
- Builder deviations from the spec'd hook signature:
  - `useDeckRun` also returns `elapsed()`.
  - `answer` takes an optional `onShown` callback, used for Advanced `onAnswered`.
  - There are two type casts. One is `as unknown as StoredValue` where the slot and deck records cross into `StoredValue` (named in build-log). The other is not identified in the artifacts.

## How it was verified
| Check | Result |
|---|---|
| `npm test` (118 files, 448 tests, coverage thresholds met; `deck-record.ts` and `schedule.ts` at 100% lines) | PASS |
| `npm run lint`, `typecheck`, `test:tooling` (32 tests) | PASS |
| `npm run e2e` full | 300 passed, 22 skipped (pre-existing), 0 failed |
| Locked tests: `e2e/deck-storage.spec.ts`, `src/ui/deck-drill.acceptance.test.tsx` | PASS |
| Judge round 1: 21/21 SPEC items; live run in Chromium and WebKit | PASS |

The live run showed `commit, feedback` order for each answer. The record and slot matched Q-1 and Q-2. After `page.close()` the answers were still stored. Rollover started a new deck led by due box-1 cards. Gates: build-1 and fix-2 passed. There were no send-backs.

## Review
Security: no findings. Code review: no blocking findings.

### Non-blocking review notes (deliberately not fixed)
- NIT `src/ui/deck-run.ts:95`: `saving` is cleared just before `setPick` flushes, which leaves a sub-frame window where the A-6 guard is off. Judge J-1-01 (LOW) found the same and could not trigger it.
- NIT `e2e/deck-storage.spec.ts:59`: the e2e does not assert the slot after reopening. A unit test covers it, and one e2e is kept for Lean CI.

## How to try it
`npm test`, `npm run e2e`, or `npm run dev`. Answer a few Basic cards, then inspect IndexedDB: `decks`, `answers` and `unfinishedDeck`.

## Run metrics
Questions 4 (auto-accepted) · assumptions 11 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 1520 (4890 insertions across 46 files in git diff, including doit artifacts).

## Known limitations and follow-ups
- [trainer] Lesson practice answers do not refresh the session schedules. A lesson card can be dealt as "new" in a later deck in the same session. Add an AC to TASK-7.3, whose notes already flag that `StoredAnswersContext` is not refreshed after lesson practice.
- [trainer] TASK-9.5 should count only finished decks in "last 30 decks". Its AC#1 and AC#4 already pin this (30 most recent finished decks; in-progress and discarded excluded), so no new AC is needed. Rollover leaves `in-progress` records, which AC#4 already covers.
- Below the bar: the `saving` guard window (NIT, not triggerable). If TASK-7.5 or 7.6 touches `deck-run.ts`, optionally reset `saving` after `show()` there.
- Resume, discard and clearing the slot belong to TASK-7.6, 7.9 and 7.4. The deck end is TASK-7.3 and 7.4.

## Lessons for the factory (proposals — not applied)
- Re-pinning locked e2e specs for a behaviour change (four specs here) was foreseeable. The spec stage could list the affected locked tests up front, so the Q&A does not discover them.
