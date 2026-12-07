---
id: doc-83
title: 'TASK-9.8: Keep my best rank when my current rank drops'
type: other
created_date: '2026-12-07T18:40:00Z'
updated_date: '2026-12-07T18:40:00Z'
---
# TASK-9.8: Keep my best rank when my current rank drops

Status: Done · Completed: 2026-12-07 · Epic: TASK-9 — Track mastery and rank · Milestone: m-1 · Requirements: REQ-010, REQ-031 (REQ-031.6) · Branch: doit/TASK-9.8

## What was asked
Show the highest rank the learner ever reached beside the current rank, on Progress and Home. A bad run lowers the current rank but never the best. The best is raised after the answer that earns it, in the same write as the answer record. It survives a relaunch. A fresh install reads Novice for both. Six acceptance criteria. Spec: doit/TASK-9.8/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| Q-1 (persisted format) | Reuse the existing `progress/highestRank` slot. Store the rank id (e.g. `regular`), not the display name. No DB version bump and no migration. Missing means nothing stored. Invalid is logged once and ignored. Existing users are seeded in memory as max(stored, current rank at launch) and saved with their next answer. Every write keeps the higher of stored and new. | Costly once users have data | Slot already existed, so no schema change | Change the format and migrate stored slots |
| Q-2 (wording) | Both screens read "Current rank: Apprentice · Best: Regular". The "·" is hidden from screen readers. Best is always shown. | Yes | Auto-accepted default | Edit Home.tsx and Progress.tsx, then re-pin App.test.tsx |
| A-1 | "Closed and launched again" in AC#2 is a `page.reload()` in a new layout-sweep state. | Yes | A reload runs the same IndexedDB load. storage-restart.spec.ts already proves real restarts. | Add a persistent-context launch |
| A-2 | Lesson-practice answers also write the best. | Yes | "After every answer". Lesson records are never counted, so they only carry the best forward. | Only drill answers write it |
| A-3 | A failed answer write leaves the session best unchanged. | Yes | Callers skip `recordAnswer` on failure. | Raise it anyway |
| A-4 | Shown best = higherRank(context best, current rank), so it is never below the current rank, even outside a provider. | Yes | Existing tests render without the provider. | Show the context best as is |
| A-5 | An invalid stored slot is logged once, treated as absent, and overwritten by the next answer. | Yes | Same as invalid schedule and deck slots. | Treat the load as unreadable |

Q-1 and Q-2 were auto-accepted in autopilot. Q-1 changes persisted data, so please review it first.

## Clarifications and decisions
See doit/TASK-9.8/qa.md. Q-1 and Q-2 are in the table above. D-2: a synchronous throw from `add` aborts the transaction and rejects. D-3: the provider keeps the session best in a ref that `recordAnswer` updates synchronously. D-4: the markup is "Current rank: X · Best: Y".

## What was built
- `src/core/rank/rank.ts`: pure `higherRank(a, b)` and `parseRankId(value)`. Parse uses strict equality over `RANKS`, so unknown values return null.
- `src/storage/progress-store.ts` and `memory-store.ts`: `addAnswer(record, highestRank?)`. With a rank, one readwrite transaction over `answers` and `progress` adds the record and puts the higher of stored and new. A failure aborts both.
- `src/storage/store-answer.ts`: `storeAnswer(store, record, highestRank?)` passes the rank through.
- `src/ui/stored-progress.tsx` and `StorageGate.tsx`: the provider takes the stored slot, validates it once, and exposes `best` and `bestAfter(record)`.
- `src/ui/deck-run.ts` and `LessonPractice.tsx`: pass `bestAfter(record)` in the write step.
- `src/ui/Home.tsx` and `Progress.tsx`: "Current rank: X · Best: Y".
- Tests: `store-best-rank.test.ts`, `best-rank.acceptance.test.tsx` (locked), `best-rank.test.tsx`, a `rank.test.ts` unit test, and an `App.test.tsx` re-pin.
- `e2e/support/seed-answers.ts` gets `seedProgressSlot`. `e2e/layout-sweep.spec.ts` gets one new state plus additive checks.
- `README.md` documents the display and the storage slot.
- No new dependencies and no DB bump.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01, 02 | AC#1, AC#5 | Acceptance test, Progress and Home | Pass | best-rank.acceptance.test.tsx |
| SPEC-03 | AC#6 | Acceptance test, fresh install | Pass | same |
| SPEC-04, 05 | AC#3, AC#4 | Acceptance test, raise and keep | Pass | same |
| SPEC-06 | AC#2 | Layout sweep with seed and reload, Chromium 320 and WebKit 375 | Pass | e2e/layout-sweep.spec.ts |
| SPEC-07 | Atomic write | Store tests on IndexedDB and memory | Pass | store-best-rank.test.ts |
| SPEC-08 | Seeding and validation | Provider tests | Pass | best-rank.test.tsx |

- Gates: 2 runs, both PASS (build, fix-2).
- Judge round 1: PASS 9/9. The judge ran a true restart and read IndexedDB directly. Invalid slots were ignored, then overwritten. axe reported 0 violations.

## Review
No blocking findings. Security: one NIT. Code: two MINORs and one NIT.

### Non-blocking review notes (deliberately not fixed)
- MINOR: A-2 (lesson carry-forward) and A-3 (failed write leaves best unchanged) have no repo test. Reverting `LessonPractice.tsx:80` fails nothing. The judge proved both in its holdout (J-1-01, LOW).
- MINOR: `e2e/layout-sweep.spec.ts:1627` loads `seedProgressSlot` with a dynamic import, though the file already imports `seedAnswers` statically from that module.
- NIT: the invalid-slot `console.error` sits in a `useState` initializer, so StrictMode dev logs it twice.
- NIT (security): an invalid stored value is logged in full. Console only, no reachable harm.
- Scope: 821 changed lines against a budget of 800 (warn only).

## How to try it
`npm test`, then the e2e layout sweep. Seed `progress/highestRank` with `regular` and reload to see "Current rank: Apprentice · Best: Regular".

## Run metrics
Questions 2 (auto-accepted) · assumptions 5 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 821.

## Known limitations and follow-ups
- A progress reset (E09-S12) must clear the slot. That story owns it.
- Follow-ups: none to track.

### Not tracked (below the value bar)
- [trainer] Add tests for A-2 and A-3. Test-quality gap only, and the judge verified the behaviour.
- [trainer] Replace the dynamic import of `seedProgressSlot` with a static import. Cosmetic.
- [trainer] Truncate the logged invalid value and avoid the double log in StrictMode. Cosmetic, console only.

## Lessons for the factory (proposals — not applied)
- The spec did not pin A-2 and A-3 to tests, so the code review found the gap. Proposal: when the spec lists an assumption that changes behaviour, give it a SPEC item or mark it "no test" in the spec.
