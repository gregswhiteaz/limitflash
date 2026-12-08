---
id: doc-116
title: 'TASK-7.16: Keep the answer timer fixed for the whole deck'
type: other
created_date: '2026-12-08T11:46:00Z'
updated_date: '2026-12-08T11:46:00Z'
---
# TASK-7.16: Keep the answer timer fixed for the whole deck

Status: Done · Completed: 2026-12-08 · Epic: TASK-7 — Review the deck · Requirements: REQ-023.4, REQ-033.2 · Branch: doit/TASK-7.16

## What was asked
A deck keeps the answer timer it started with. If the learner starts a deck with the timer Off, changes Settings to 3 s and resumes, the rest of that deck shows no countdown. The next deck counts down from 3 s (AC#1). A card that times out counts as Wrong and gets its retry as card 6 (AC#2). Spec: doit/TASK-7.16/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Only Basic is tested end to end. Advanced and Focus get the fix through the same `useDeckRun` resume path. | yes | One shared code path; keeps the test small. | Add one test per mode. |
| A-2 | `resumableOf` and `unfinishedDeckOf` take the timer as a new last optional parameter, so about 10 existing test files compile unchanged. | yes | No edits to other stories' locked tests. | Make it a required parameter and re-pin those tests. |

## Clarifications and decisions
- **Q-1 (persisted-format change, auto-accepted as recommended — please review):** the unfinished-deck slot gets an optional `timer` field, written on every new slot. There is no DB version bump (stays 2), no slot `schemaVersion` bump (stays 1) and no migration. A slot saved earlier has no `timer` and resumes with the current setting, as before. Side effect: if the app is rolled back, an older version sees the extra key as invalid and skips resuming a new slot (one log line).
- D-1: the timer goes in the slot, not the deck record. Deck history reads the record with an exact key list.
- D-3: no new e2e journey. jsdom tests over StorageGate and fake-indexeddb drive the real Home → Settings → Resume deck flow.

## What was built
- `src/core/deck/deck-record.ts`: `UnfinishedDeck.timer?`. `unfinishedDeckOf(…, timer = 'off')` always writes it.
- `src/core/deck/resume.ts`: the slot parser accepts the keys with or without `timer`. A present `timer` must be in `ANSWER_TIMERS`, else the slot is invalid. `resumableOf(…, timer?)` copies it.
- `src/ui/deck-run.ts`: the deck timer is `resume?.timer ?? settingsTimer`, read once per mount. It is passed to every slot write and `noteDeck`.
- `README.md`: the Settings paragraph says a deck keeps its timer, also when resumed.
- AC#2 already worked, because a time-out is Wrong in `retry.ts` and the retry lands at index 5 (card 6). This task only adds a test.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1 | `src/ui/deck-timer-fixed.acceptance.test.tsx` (Off → 3 s → Resume: no countdown; next deck "3 s left") | PASS | Judge r1; real-browser holdout |
| SPEC-02 | AC#1 | same file (relaunch resume keeps the stored timer; a legacy slot uses the current setting) | PASS | Judge r1 |
| SPEC-03 | AC#2 | same file (timed-out card 2 is Wrong, retry is card 6 at "5 / 11") | PASS | Judge r1 |
| SPEC-04 | AC#1 | `src/core/deck/slot-timer.test.ts` (write, read and validate the field) | PASS | Judge r1 |
| SPEC-05 | DoD gates | tests, lint, typecheck, build, layout-sweep, privacy and deck-resume e2e | PASS | gates/build-1.json, gates/fix-2.json; branch CI green |
| SPEC-06 | DoD#7 | README wording | PASS | Judge r1 |

- Judge r1: PASS, no failures. The holdout ran in a real browser: Off → change to 3 s → resume, then reload, showed no countdown, and the next deck showed "3 s left".
- Gate runs: 2. Locked tests touched: none.

## Review
Round 1: 1 MINOR, no blocking findings. The security review was clean (the new slot field is validated against `ANSWER_TIMERS` before use).

### Non-blocking review notes (deliberately not fixed)
- MINOR: `unfinishedDeckOf` defaults `timer` to `'off'`, so a future caller that forgets the argument would store `'off'`. Not tracked (below the value bar). The only caller passes it, and the default keeps existing tests unchanged (A-2).

## How to try it
- `npx vitest run src/ui/deck-timer-fixed.acceptance.test.tsx src/core/deck/slot-timer.test.ts`
- `npm run dev`. Set the timer to Off, start a Basic drill and answer one card. Go Back to Home, then Settings → 3 s, then Home → Resume deck. There is no countdown for the rest of the deck. "Another deck" shows "3 s left".

## Run metrics
Questions 1 (auto-accepted) · assumptions 2 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · send-backs 0 · changed lines about 125 in src (3 source files, 2 new test files, README) plus about 370 in tests.

## Known limitations and follow-ups
- None to track.
- Not tracked: after the last answer, "Another deck" ignores taps for a moment. This is the existing 500 ms double-tap guard (`TAP_GUARD_MS` in Feedback.tsx and deck-view.tsx). It is intentional and predates this task.
- Not tracked (below the value bar): the `unfinishedDeckOf` default-`'off'` MINOR above.

## Lessons for the factory (proposals — not applied)
None. The run had no send-backs or slow spots.
