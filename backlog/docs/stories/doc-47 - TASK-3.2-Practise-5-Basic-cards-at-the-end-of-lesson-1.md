---
id: doc-47
title: 'TASK-3.2: Practise 5 Basic cards at the end of lesson 1'
type: other
created_date: '2026-12-07T03:24:00Z'
updated_date: '2026-12-07T03:24:00Z'
---
# TASK-3.2: Practise 5 Basic cards at the end of lesson 1

Status: Done · Completed: 2026-12-06 · Epic: TASK-3 — Learn the chart · Milestone: m-1 · Requirements: REQ-012.3, REQ-014.2, REQ-042.4 · Branch: doit/TASK-3.2

## What was asked
Lesson 1's last page gets a button that starts a practice of 5 Basic cards. The hand classes are drawn without repeats from the 169 classes with the seeded random source. Each card looks and grades like a Basic drill card, with a "n / 5" count. Every answer is stored as an answer record (mode `lesson`, lesson id `lesson-1`, no deck id). The card's Leitner schedule is then updated. There is no retry card. After the 5th card the learner is back on the lesson list. Spec: doit/TASK-3.2/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | After the 5th Continue the Learn lesson list is shown. There is no end screen | yes | The completion message and tick belong to TASK-3.3 | Add an end screen in TASK-3.3 |
| A-2 | No "All lessons" button during practice. "Back to Home" is the exit. Answers already given stay stored | yes | Keeps card and feedback within 375 × 667 | Add a button under the card |
| A-3 | Saves run in the background, in answer order. Feedback is not delayed. A failed save is logged (`Answer could not be saved`) and the practice continues | yes | Lessons have no deck to resume. "Saved before feedback" is a deck rule (TASK-7.15) | Await the save before showing feedback |
| A-4 | `storeAnswer` reads the previous schedule with `readEntries('schedules')`, not a single-key read. Read and write are two transactions | yes | No `ProgressStore` interface change | Add a single-key read (TASK-7.15) |
| A-5 | A stored schedule that fails `isCardSchedule` counts as never answered. It is overwritten and logged | yes | Throwing would lose the schedule for good | Throw instead |
| A-6 | `answeredAt` = `Date.now()`, `answerMs` = `performance.now()` minus the card's appearance time, both read in the click handler. The same `answeredAt` is the schedule's `now` | yes | Same pattern as AdvancedDrill | Separate clock reads |
| A-7 | One deal per practice open, from `createRandom(seed ?? clockSeed())`. A new "Start practice" click deals afresh | yes | Same rule as BasicDrill | One seed per launch |
| A-8 | "Start practice" shows only where `hasBasicPractice(lesson)` is true (lesson 1) | yes | Lessons 2–7 practise Advanced cards (TASK-3.6–3.8) | Show on every lesson |
| A-9 | No new e2e journey. Component tests with fake-indexeddb, plus 2 additive layout-sweep states | yes | Lean CI rule | Add a Learn → practice → restart e2e |

## Clarifications and decisions
- Q-1 (auto-accepted): the count is the position of the card being answered, "1 / 5" to "5 / 5", kept while feedback shows.
- Q-2 (auto-accepted): button "Start practice", practice heading "Hand tiers practice" (`<lesson title> practice`).
- Unlock (auto-accepted): `e2e/layout-sweep.spec.ts` edited, additive only.
- D-1: `BasicCardView` is extracted from `BasicDrill.tsx` and rendered by both, so the practice card matches the drill by construction.
- D-2: shared writer `storeAnswer` in `src/storage/`, to be reused by TASK-7.15 and TASK-7.3.

## What was built
- `src/core/lesson/practice.ts`: `PRACTICE_CARD_COUNT = 5`, `hasBasicPractice(lesson)`, `dealBasicPractice(random)` (partial Fisher–Yates on a copy of `BASIC_CARD_SET`, 5 distinct classes).
- `src/storage/store-answer.ts`: `storeAnswer(store, record)` appends the record, reads the card's schedule, applies `scheduleAnswer` and puts the new one under `basic:<hand>`.
- `src/ui/BasicDrill.tsx`: exported `BasicCardView`. The `BasicDrill` DOM is unchanged.
- `src/ui/LessonPractice.tsx`: the practice runner. It builds `lesson` records with `deckId: null`, serialises saves and calls `onDone` once.
- `src/ui/Learn.tsx`: "Start practice" on lesson 1's last page, practice mode, and a `store` test hook.
- `e2e/layout-sweep.spec.ts`: states "Hand tiers practice card" and "Hand tiers practice feedback, longest reason", plus a "Start practice" expect in "Hand tiers last page".
- `README.md`: the "Lessons" section describes the practice.
- No new dependencies. Changed lines: 755 (gate count).

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01, 11 | AC#1, AC#6 | `Learn.practice.test.tsx` | pass | Practice card with five tiers and "1 / 5"; back on the list after card 5 |
| SPEC-02, 03 | AC#2 | `practice.test.ts` | pass | 1,000 seeded runs with 5 distinct classes; same seed gives the same cards |
| SPEC-04 | AC#3 | `LessonPractice.test.tsx` | pass | AA answered Strong is Wrong and shows Basic feedback |
| SPEC-05 | AC#4 | `LessonPractice.test.tsx` | pass | Record stored with mode lesson, lesson id, no deck id, 2,300 ms |
| SPEC-06, 07, 08 | AC#5 | `LessonPractice.test.tsx`, `store-answer.test.ts` | pass | Wrong goes to box 1 due at once; Correct from box 2 goes to box 3 (3 days); invalid stored schedule rescheduled; memory and fake-indexeddb stores |
| SPEC-09 | AC#6 | `LessonPractice.test.tsx` | pass | No retry card and no deck record after a Wrong |
| SPEC-10 | AC#4 | `LessonPractice.test.tsx` | pass | A failed save is logged and the practice continues |
| SPEC-12 | DoD#4–6, 8 | `npx playwright test e2e/layout-sweep.spec.ts` | pass | Fit, axe, widths and touch targets |
| SPEC-13 | DoD#1–3 | lint, typecheck, `npm test`, playwright | pass | Overall coverage 99.69% lines; gate runs 2, both PASS |
| SPEC-14 | DoD#6, 7 | grep README; no network calls in new files | pass | |

Judge round 1: PASS on all ACs and DoD, no findings. No send-backs.
Recorded deviation: SPEC-07 uses JJ picked Strong instead of QQ for the Acceptable-over-box-4 case, because QQ can never grade Acceptable. The test still checks box 4 and 7 days on both stores.

## Review
Code review round 1: clean (recorded by the orchestrator from the reviewer's hand-back, since the reviewer had no write access). Security review: clean. No blocking findings.

### Non-blocking review notes (deliberately not fixed)
- Judge observation: two tier clicks batched in one React update could store two records. This only happens in synthetic tests and has the same pattern as BasicDrill, so it is below the value bar.

## How to try it
- `npm run dev`, open Learn, lesson 1, go to the last page and press "Start practice".
- `npm test` and `npx playwright test e2e/layout-sweep.spec.ts`.

## Run metrics
Questions asked 0 (2 auto-accepted) · assumptions logged 9 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 755.

## Known limitations and follow-ups
- [trainer] TASK-7.15 and TASK-7.3 should reuse `storeAnswer` (`src/storage/store-answer.ts`) and add the retry skip and save-before-feedback on top (note appended to both).
- [trainer] `storeAnswer` reads the whole schedules store per answer (up to 8,112 entries). TASK-7.15 may want a single-key read.
- [trainer] `StoredAnswersContext` is not refreshed after practice answers. Owner: TASK-7.15 AC#4. TASK-3.5 depends on it.
- Completion tick, replay rules, "Start here" marker and excluding lesson answers from accuracy: TASK-3.3, 3.4, 3.5, 3.12.

## Lessons for the factory (proposals — not applied)
- The code reviewer had no write access this run, so the orchestrator recorded its result by hand. Check the reviewer's tool grants.
