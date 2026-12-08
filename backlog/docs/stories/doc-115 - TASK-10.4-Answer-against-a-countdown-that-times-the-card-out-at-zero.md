---
id: doc-115
title: 'TASK-10.4: Answer against a countdown that times the card out at zero'
type: other
created_date: '2026-12-08T11:27:00Z'
updated_date: '2026-12-08T11:27:00Z'
---
# TASK-10.4: Answer against a countdown that times the card out at zero

Status: Done · Completed: 2026-12-08 · Epic: TASK-10 (Tune the drills) · Milestone: not recorded in the artifacts · Requirements: REQ-008.1, REQ-033.2, REQ-034.1, REQ-034.2 · Branch: doit/TASK-10.4

## What was asked
When the Settings answer timer is 3, 5 or 10 s, every Basic, Advanced and Focus deck card shows a whole-second countdown that starts when the card is shown. At zero the card is stored as a time-out (answer "Time-out", Wrong, not Major, timedOut true) and shows the existing "Time's up" feedback. An answer stops the countdown. Exactly one answer (click, key or time-out) is accepted per card. With the timer Off nothing changes. Spec: doit/TASK-10.4/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The timer is read once at deck start. A resumed deck uses the current setting. | yes | The deck record has no timer field. TASK-7.16 owns the per-deck snapshot. | Read the setting live per card. |
| A-2 | A time-out's `answerMs` is `run.elapsed()` when it fires (3000 under the fake clock). `answeredAt` is `Date.now()`. | yes | Same fields as a click. | Store exactly `totalMs`. |
| A-3 | On a time-out `AdvancedDeck` still calls `onAnswered` once, with `TIME_OUT_GRADE`. | yes | Its contract is once per card. | Skip it for time-outs. |
| A-4 | Focus decks are covered by `AdvancedDecks` with a filter, with no Focus-specific code. | yes | Same component. | A FocusDrill route test. |
| A-5 | The countdown is removed, not frozen, once the card is answered or timed out. | yes | Keeps the feedback states at today's height. | Freeze at the last value. |
| A-6 | `BasicDrill`, `AdvancedDrill` and `AdvancedDecks` take an optional `clock` test-hook prop. | yes | Lets jsdom tests drive time without faking globals. | Fake timers over globals. |

## Clarifications and decisions
- Q-1 (auto-accepted, recommended): the text is "N s left", right-aligned on the deck progress line as `<span role="timer">`. There is no colour change or animation. Screen readers do not get a per-second announcement. The time-out is announced once by the existing Feedback status.
- Q-2 (auto-accepted, recommended): no re-pins of other stories' locked tests. The layout sweep gets only additive entries.
- D-2: the countdown is floated inside the progress line and adds 0 px of height. The tallest Advanced feedback has about 6 px of headroom on CI.
- D-3: no animation, so `MOTION_ALLOWED` is unchanged.
- D-4: deadline-based scheduling. Each tick recomputes from the clock and schedules one `setTimeout` to the next whole-second boundary, so it does not drift.
- D-5: a synchronous `taken` ref in `useDeckRun` makes the click, key and time-out race resolve to one answer.
- D-6: the e2e uses the Playwright clock, not wall-clock timing, so it is deterministic.
- D-7: the sweep timed-out states are fixtures of the tallest cards. The real wiring is proven by jsdom tests and the one e2e.

## What was built
- `src/core/timer/countdown.ts` (new): pure `timerMs`, `secondsLeft`, `msToNextChange`.
- `src/ui/countdown.ts` (new): `Clock`, `BROWSER_CLOCK` and the `useCountdown` hook. It calls `onZero` once per card and clears its timer on stop, card change and unmount.
- `src/ui/deck-run.ts`: reads the timer at deck start. New `onTimeOut` and `clock` options. Returns `secondsLeft`. Adds the `taken` guard and `locked` state, reset in `next()`.
- `src/ui/deck-view.tsx`: `DeckProgress` renders the countdown when `secondsLeft` is a number.
- `src/ui/BasicDrill.tsx` and `src/ui/AdvancedDrill.tsx`: a time-out builds an `answer: null` record and goes through `run.answer(TIME_OUT_ANSWER, …)`.
- Bug fix: `AdvancedDeck` graded a time-out with `gradeAdvanced`, which throws a `RangeError` for "Time-out". It now uses `TIME_OUT_GRADE`.
- `src/ui/app.css`: `.countdown { float: right; font-variant-numeric: tabular-nums; }`.
- `README.md`: the Settings and time-out paragraphs describe the countdown. Lesson practice is never timed, because it does not use `useDeckRun`.
- Tests: `src/core/timer/countdown.test.ts`, `src/ui/answer-timer.acceptance.test.tsx`, `src/ui/answer-timer.test.tsx`, `e2e/answer-timer.spec.ts`, and 3 additive states in `e2e/layout-sweep.spec.ts`.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01, 03, 05–08, 10, 11 | AC#1–8 | jsdom acceptance `answer-timer.acceptance.test.tsx` | pass | judge r1 |
| SPEC-02 | AC#1 | unit `countdown.test.ts` | pass | judge r1 |
| SPEC-09, 15 | AC#3, 6 | unit `answer-timer.test.tsx` (race, keys after time-out, timers cleared) | pass | judge r1 |
| SPEC-04 | AC#3 | e2e with the Playwright clock, Chromium and WebKit | pass | judge r1 |
| SPEC-12 | AC#8, DoD | 3 sweep states, tallest about 605 px locally, countdown adds 0 px | pass | judge r1 |
| SPEC-13, 14 | DoD | test, lint, typecheck, build and README grep | pass | gates 3 runs, branch CI green |

- Judge r1 PASS, 15/15, with a real-browser holdout. No failed items, no send-backs.

## Review
Review r1 found no blockers or majors, only 2 NITs. The security review was skipped (UI timer logic, no new storage format, network or HTML).

Recorded deviation: after a time-out the progress reads "1 / 11", not the spec's "1 / 10" (SPEC-10). A time-out is graded Wrong, and the existing retry rule adds a retry card. The test asserts 1 / 11. The reviewer judged this sound.

### Non-blocking review notes (deliberately not fixed)
- NIT, `answer-timer.acceptance.test.tsx:390`: the SPEC-10 wording says "1 / 10", but the test and behaviour are "1 / 11" (see the deviation above).
- NIT, `src/ui/countdown.ts:37`: the no-deps effect that refreshes the latest-value refs runs every render. It is correct and needed, and is only a readability note.

## How to try it
- `npm test && npm run lint && npm run typecheck`
- `npm run build && npx playwright test e2e/answer-timer.spec.ts`
- By hand: `npm run dev`, then Settings, Answer timer 3 s, Home, Basic drill. Watch 3, 2, 1, then "Time's up".

## Run metrics
Questions 2 (both auto-accepted) · assumptions logged A-1..A-6 · review rounds 1 · judge rounds 1 · gate runs 3 · escalations 0 · changed lines about 1,276 (budget 1,000, mostly tests).

## Known limitations and follow-ups
- Pausing while the app is hidden: owned by TASK-10.5.
- A resumed deck uses the current timer setting, and the retry-card check for time-outs: owned by TASK-7.16 (A-1).
- No new follow-ups.

## Lessons for the factory (proposals — not applied)
- The scope budget (1,000 lines) was exceeded by about 276 lines, mostly tests. When the spec lists three new test files plus sweep states, set the budget with test lines in mind.
- Spec SPEC-10 predicted "1 / 10" without checking the retry rule. Specs that state a progress count after a Wrong answer should check `addRetry`.
