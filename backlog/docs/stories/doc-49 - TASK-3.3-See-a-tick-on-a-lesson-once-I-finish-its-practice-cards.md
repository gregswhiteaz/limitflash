---
id: doc-49
title: 'TASK-3.3: See a tick on a lesson once I finish its practice cards'
type: other
created_date: '2026-12-07T03:56:00Z'
updated_date: '2026-12-07T03:56:00Z'
---
# TASK-3.3: See a tick on a lesson once I finish its practice cards

Status: Done · Completed: 2026-12-06 · Epic: TASK-3 — Learn the chart · Milestone: m-1 · Requirements: REQ-012.4 (DoD REQ-046.1, 046.4, 047.2, 048.2, 048.4, 049.1) · Branch: doit/TASK-3.3

## What was asked
When the learner answers the 5th practice card of a lesson (any grades), the lesson counts as completed. The Learn list shows a tick with the text "Completed" next to it, a short status line appears when the learner returns to the list, and the tick survives a restart. Replays keep the first completion time. Spec: doit/TASK-3.3/spec.md.

## Assumptions made without asking — please review
All questions were auto-accepted (autopilot) at the recommended option. Details in spec.md section 2 and 4.

| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| Q-1 / D-2 | Stored tick = `{ lessonId, completedAt }`, `completedAt` in epoch ms, under the lesson id in the existing `lessonTicks` store. Replay keeps the first value | yes | Task notes; epoch ms matches other stored times | Change `src/core/lesson/tick.ts` and `store-lesson-tick.ts` |
| Q-2 / D-3 | Tick = aria-hidden SVG plus visible "Completed", placed beside (not inside) the lesson button, linked with `aria-describedby` | yes | Text inside the button breaks locked `Learn.practice.test.tsx:111` | Edit `Learn.tsx` and `app.css` |
| Q-3 / D-4 | After the 5th Continue, Learn shows `<p role="status">Hand tiers completed</p>` above the list | yes | Description wants the learner to see completion; no completion screen (locked test) | Remove the line in `Learn.tsx` |
| Unlock | `e2e/layout-sweep.spec.ts` unlocked under its 11 owners for one additive state, "Learn, lesson 1 completed" | yes | Layout rule needs the new row checked at 3 viewports | Delete the state |
| A-1 | `completedAt` = the 5th answer's `answeredAt` | yes | One clock reading, agrees with the answer record | Separate `Date.now()` |
| A-2 | Tick write is chained after the 5th answer's save and runs even if that save failed. A failed tick write is logged and the session still shows the tick | yes | Same non-blocking log-and-go-on rule as answer saves | Surface the error |
| A-3 | Context gets the tick only after the write settles | yes | "Tick visible implies stored" for the e2e | Optimistic update |
| A-4 | A stored tick that is invalid or whose id differs from its key is ignored silently on load; the next completion overwrites it | yes | Ticks are not answers; logging would break the locked StorageGate console allowlist | Treat as unreadable load |
| A-5 | `storeLessonTick` uses `readEntries` + `putEntry` (two transactions); no `ProgressStore` change | yes | Single user, writes chained | One readwrite transaction |
| A-6 | `Learn` gained a `seed?: number` test hook passed to `LessonPractice` | yes | Tests need known hands to answer Wrong | Read hands from the DOM |
| A-7 | The status line is local Learn state: shown only after `onDone`, gone when a lesson opens or Learn unmounts. Leaving between the 5th answer and Continue ticks but shows no line | yes | Tick is the lasting record | Keep the line until next completion |

## Clarifications and decisions
- D-1: completion happens when the 5th card is answered, not on Continue (task AC#2 and description). Leaving after 4 answers does not complete.
- D-5: session ticks live in `LessonTicksProvider` under StorageGate (seeded from the launch load), so the tick shows after going Home and back without a reload.

## What was built
- `src/core/lesson/tick.ts` (pure): `LessonTick`, `isLessonTick`, `lessonTicksFrom`.
- `src/storage/store-lesson-tick.ts`: `storeLessonTick(store, lessonId, completedAt)`, keeps the first completion.
- `src/ui/lesson-ticks.tsx`: `LessonTicksContext` and `LessonTicksProvider`; `StorageGate.tsx` wraps children in it ('loaded' and 'unavailable').
- `src/ui/LessonPractice.tsx`: on the 5th answer, writes the tick after the answer save, then adds it to the context.
- `src/ui/Learn.tsx`, `src/ui/app.css`: tick + "Completed" per completed lesson, status line, `seed` hook.
- Tests: `tick.test.ts`, `store-lesson-tick.test.ts`, `Learn.ticks.test.tsx`, `e2e/lesson-tick.spec.ts`, one added state in `e2e/layout-sweep.spec.ts`. README "Lessons" section updated. No new dependencies.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1, AC#4 | e2e journey: finish practice, tick, restart on same persistent profile (Chromium + WebKit) | PASS | `e2e/lesson-tick.spec.ts` |
| SPEC-02..05, 08 | AC#2, 3, 5 and replay rules | Acceptance tests with fake-indexeddb (all Wrong answers, leave after 4, replay keeps first time) | PASS | `src/ui/Learn.ticks.test.tsx` |
| SPEC-06, 07 | storage and validation | Unit tests | PASS | `store-lesson-tick.test.ts`, `tick.test.ts` |
| SPEC-09 | layout | New sweep state at 3 viewports | PASS | `e2e/layout-sweep.spec.ts` |
| SPEC-11 | README | Doc check | PASS | `README.md` |

- `npm test`: 94 files, 365 tests passed, coverage 99.7% lines. Lint and typecheck clean. Full Playwright: 196 passed, 22 pre-existing skips, 0 failed.
- Judge round 1: PASS, all ACs and DoD proven, no findings. The judge ran the built app in a real browser (persistent profile, Chromium and WebKit) and confirmed 4 answers + leave gives no tick, 5 gives tick and status line, restart keeps the tick, replay keeps `completedAt`.

## Review
No blocking findings. Security review: clean (stored ticks validated by exact keys, type and safe integer; no HTML sink; no network input).

### Non-blocking review notes (deliberately not fixed)
- NIT `src/ui/Learn.tsx:55`: the tick SVG is inline in the list map, making the row JSX long. Spec D-3 asked for inline markup.

## How to try it
`npm run dev`, open Learn, open "1 Hand tiers", answer 5 cards and press Continue. Tests: `npm test`; `npx playwright test e2e/lesson-tick.spec.ts`.

## Run metrics
Questions 3 (auto-accepted) + 1 unlock · assumptions 7 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines about 690 (src, e2e, README).

## Known limitations and follow-ups
- [trainer] TASK-6.10: a double-tap on an answer skips the feedback (found by the judge in a real browser; see below). Created as a task.
- Replay UI/rules [TASK-3.4], "Start here" marker [TASK-3.5], progress reset [TASK-9.12], practice for lessons 2-7 [TASK-3.6/3.7/3.8] remain with their own tasks.

### Double-tap skips the feedback (pre-existing, from TASK-3.2/6.1)
Cause confirmed in code. In `src/ui/Feedback.tsx` the whole `<section>` has `onClick={onContinue}` and the Continue button sits where the answer row was. A second tap in the same spot after answering lands on the new feedback and continues at once. `BasicCardView` (used by `BasicDrill` and `LessonPractice`) and `AdvancedDrill` all render this same `Feedback`, so all three are affected. The answer and tick are still saved once; only the learner's chance to read the feedback is lost.

### Not tracked (infra, below the value bar)
None.

## Lessons for the factory (proposals — not applied)
- The tick-in-Learn design had to route around locked tests (`Learn.practice.test.tsx:105-111`). Specs for UI additions could list locked-test constraints earlier; it was done here, no change needed.
- Real-browser interaction faults such as double-tap are only found by the judge. Proposal: add a "second tap in the same spot" step to the e2e checklist for any screen that swaps controls in place.
