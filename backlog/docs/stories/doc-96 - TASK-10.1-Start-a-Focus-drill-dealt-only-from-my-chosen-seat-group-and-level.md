---
id: doc-96
title: 'TASK-10.1: Start a Focus drill dealt only from my chosen seat group and level'
type: other
created_date: '2026-12-08T02:02:00Z'
updated_date: '2026-12-08T02:02:00Z'
---
# TASK-10.1: Start a Focus drill dealt only from my chosen seat group and level

Status: Done · Completed: 2026-12-07 · Epic: TASK-10 — Tune the drills · Milestone: m-2 · Requirements: REQ-020, REQ-042 · Branch: doit/TASK-10.1

## What was asked
From the Focus chooser (TASK-10.7), the learner picks a seat group (Any, Early, Middle, Late, Blinds) and a level (any unlocked level, or one unlocked level 1-6), then starts a drill. Every card is an Advanced card from the existing dealer, limited to drillable spots in that group and level. Each answer is stored with mode `focus`. Example: Late + Level 2 deals only CO or BTN limpers spots. Spec: doit/TASK-10.1/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Start swaps the chooser for the drill inside `#/focus` (React state). The URL does not change. Leaving and returning shows the chooser at its defaults. | yes | Matches TASK-10.7 A-1. No new route. | Add a `#/focus/drill` route that carries the filter. |
| A-2 | Focus feedback shows no level-unlocked notice. | yes | Notices are wired into the deck run. How Focus counts toward levels belongs to TASK-9.11. | Pass `levelUnlocks` notices as the deck does. |
| A-3 | Feedback does not wait for the write. The answer is stored in the background (with its schedule), then added to the session, as in `LessonPractice.tsx`. A failed write logs `console.error('Answer could not be saved', error)`. | yes | REQ-028.1 is a deck-resume clause. Focus has no deck until TASK-7.12. | Wait for the write before feedback, as `deck-run.ts` does. |
| A-4 | Outside a StorageGate (`store === null`) the drill stores nothing. | yes | Same as `deck-run.ts`. | Use `appStorage().current()`. |
| A-5 | Unlocked levels are read from `StoredAnswersContext` for the Start check and for every card dealt. | yes | Same as `AdvancedStream`. | Read once at Start. |
| A-6 | The seed is `clockSeed()`, read once at Start. No seed test hook. | yes | The acceptance tests use the pure dealer with fixed seeds. | Add a `seed` prop. |

## Clarifications and decisions
No questions were asked. These were auto-accepted:
- Q-1: the button reads "Start".
- Q-2: the screen heading is "Focus drill".
- Q-3: the deckId is `focus-<startedAt>-<seed>`. This is noted on TASK-7.12 for real Focus decks.
- Q-4: Start is disabled when the choice has no dealable spot (for example Early + Level 6). This is a stopgap until TASK-10.6.
- Q-5: the locked TASK-10.7 test was re-pinned from "no buttons" to exactly one button labelled Start.
- D-2: `FocusRun` duplicates the `AdvancedStream` scaffolding instead of editing the locked `AdvancedDrill.tsx`.

## What was built
- `src/core/focus/focus-filter.ts`: `spotFilterOf`, `dealFocusCard`, `hasFocusSpots` map a Focus choice onto the level dealer's `SpotFilter`.
- `src/ui/FocusDrill.tsx`: Start button and the `FocusRun` drill. It deals a card per turn, grades it, stores the answer with mode `focus`, and shows feedback.
- `src/ui/app.css`: `.focus-start` with a 44 px touch target.
- Tests: `focus-filter.test.ts`, `focus-deal.acceptance.test.ts` (10,000-deal checks), `FocusDrill.drill.acceptance.test.tsx`, and the re-pinned `FocusDrill.acceptance.test.tsx`.
- e2e: three new entries in `e2e/layout-sweep.spec.ts`. `readStoredAnswers(page)` was added to `e2e/support/seed-answers.ts`.
- `README.md`: the Focus drill paragraph.
- No new dependencies.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01, 05, 07, 08 | AC#1 and the storage and layout ACs | e2e Late + Level 2 journey, happy-dom drill tests, layout sweep | Pass | Judge: 12 cards, all CO (Late) or BTN (Late) limpers; 12 stored records with mode `focus` and one shared deckId |
| SPEC-02..04 | Dealer restrictions | 10,000-deal acceptance tests; judge re-ran every seat group × level × unlocked-level set with its own seeds | Pass | Judge verdict-1.json |
| SPEC-06 | Choice-to-filter mapping and Start disabled | Unit test; judge checked a locked level and Early + Level 6 | Pass | focus-filter.test.ts |
| SPEC-09 | Docs | README | Pass | Code review |

- The judge passed 10 of 10 items in round 1, so there were no send-backs.
- Fit at 375x667: chooser 551, card 577/595, feedback 559 (limit 625 locally). Screenshots are in doit/TASK-10.1/judge/.
- CI run 47965179879 is green. There were 2 gate runs.

## Review
No blocking findings. Security review: clean.

### Non-blocking review notes (deliberately not fixed)
- MINOR: the failed-save `console.error` branch has no unit test. The judge verified it.
- NIT: `FocusRun` duplicates `AdvancedStream` (the intended D-2 trade-off).
- NIT: a `hasFocusSpots` test loop restates the implementation. Literal expectations would be stronger.

## How to try it
`npm test`, then `npm run e2e`. In the app, open `#/focus`, choose Late and Level 2, and press Start.

## Run metrics
Questions: 0 asked (5 auto-accepted) · assumptions: 6 · review rounds: 1 · judge rounds: 1 · gate runs: 2 · escalations: 0. Changed-line count was not recorded in the artifacts.

## Known limitations and follow-ups
- Focus answers count toward level unlocks but not toward mastery or rank yet. [trainer] Owned by the existing task TASK-9.11.
- The disabled Start for "No spots" combinations is a stopgap. [trainer] Owned by TASK-10.6.
- Real Focus decks (size, record, summary) will replace the ad hoc deckId. [trainer] Owned by TASK-7.12.
- [trainer] Add a happy-dom test with a store whose `appendAnswer` rejects, asserting the feedback shows and `console.error` is called. This pins the MINOR finding. It has no owning task; the orchestrator can fold it into TASK-10.1's neighbours or skip it as below the value bar.

## Lessons for the factory (proposals — not applied)
None. The run had no send-backs or escalations.
