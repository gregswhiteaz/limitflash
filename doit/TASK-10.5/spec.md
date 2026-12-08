# Spec: TASK-10.5 — Pause the countdown while the app is hidden

Status: READY (approved 2026-12-08)
Task: TASK-10.5 · Parent/epic: TASK-10 (Tune the drills) · Requirements: REQ-034.3 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
While the answer timer is on, a deck card's countdown pauses when the page becomes hidden (`visibilitychange`,
`document.visibilityState === 'hidden'`) and resumes with the same remaining time when it is shown again. The card
never times out while hidden. The visibility source is part of the injectable `Clock`, so jsdom tests drive it
with a fake one. Nothing changes with the timer Off.

## 2. Scope
- In scope:
  - `Clock` gets optional `hidden()` and `onVisibilityChange()`. `BROWSER_CLOCK` implements them over `document`.
  - `useCountdown` gets a `paused` option: no timer while paused, and the shown value stays frozen.
  - `useDeckRun` tracks the hidden time of the shown card (timer on only) and moves the countdown's start by it.
  - New jsdom acceptance and unit tests, one new e2e journey (AC#1), README.
- Not doing:
  - Pausing anything when the timer is Off, in lesson practice or in the test-hook stream modes.
  - Any new markup, text, control or sweep state (the countdown markup is unchanged, so there is no new screen state).
  - Pausing on window `blur`/focus loss, `pagehide` or `freeze` events. Only `visibilitychange` counts.
  - Changing the answer record format, settings, dependencies, npm scripts or CI.
  - Editing any assertion in TASK-10.4's locked tests (`e2e/answer-timer.spec.ts`,
    `src/ui/answer-timer.acceptance.test.tsx`), see Q-2.
- Scope budget: files=7, lines=550

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The visibility source is two optional members of the existing `Clock` (`hidden?()`, `onVisibilityChange?(fn)`), not a new prop. A clock without them is treated as always visible. | yes | `clock` is already threaded through `BasicDrill`, `AdvancedDrill`, `AdvancedDecks` and `useDeckRun` (`BasicDrill.tsx:35,54,82,117`, `AdvancedDrill.tsx:193,220,241,257,284,302`). That avoids about 20 lines of prop threading, and TASK-10.4's fake clocks still type-check. | A separate `Visibility` prop threaded beside `clock`. |
| A-2 | While hidden the countdown keeps its last value (it is not removed). | yes | Nothing is visible while hidden, but the iOS app switcher snapshot then shows the frozen value, and on show the right value is there with no flash. | Remove the span while hidden. |
| A-3 | A card that is first shown while the page is hidden starts paused: its full time starts when the page is shown. | yes | It follows from "pauses while hidden". It can happen when a deck mounts after the async store open (`StorageGate`) while the user has switched away. | Start counting at mount. |
| A-4 | If the deadline has already passed when the hide event is handled (the tick was not yet run), the card times out as soon as the page is shown again (a 0 ms timer), not while hidden. | yes | Deadline arithmetic: active elapsed ≥ total, so `msToNextChange` is 0 (`countdown.ts:21-24`). No time-out ever fires while hidden. | Fire the time-out from the hide handler. |
| A-5 | The page-visibility subscription runs only while the timer is on, so with Off nothing about elapsed time changes. | yes | Smallest change. Keeps the timer-Off answer time exactly as today. | Subscribe always. |

## 3. Current system
- Stack: React 19 + TS, Vitest with happy-dom and fake-indexeddb, Playwright Chromium and WebKit (non-sweep specs at
  375×667 only, `playwright.config.ts:3-25`), no retries (`playwright.config.ts:40`).
- AC → code, and the smallest gap:
  - AC#1, AC#2: the per-card start is `shownAt.current = clock.now()` (`src/ui/deck-run.ts:161-163`). The countdown is
    `useCountdown({ totalMs, card: index, startedAt: () => shownAt.current, stopped: locked || ended, … })`
    (`deck-run.ts:165-172`). `useCountdown` reads `startedAt()` once per effect run (`src/ui/countdown.ts:46-48`) and
    schedules to the next whole-second change from the deadline (`countdown.ts:50-62`). `BROWSER_CLOCK` has no
    visibility (`countdown.ts:14-18`). Nothing in `src` listens to `visibilitychange` (grep finds none).
    **Gap:** no pause. The effect must stop its timer on hide and re-run on show with `startedAt` moved on by the
    hidden time. Because `startedAt` is already a function read per effect run, a `paused` dep plus
    `shownAt + pausedMs` is enough.
  - AC#3: the answer path is unchanged (`deck-run.ts:216-218` guard, `BasicDrill.tsx:121-135`,
    `AdvancedDrill.tsx:312-326`). **Gap:** none beyond AC#1/#2, except the `answerMs` value (Q-1).
- `answerMs` is `run.elapsed()` = `clock.now() - shownAt.current` (`deck-run.ts:294`, used at `BasicDrill.tsx:129`
  and `AdvancedDrill.tsx:320`). It is persisted in every answer record (`src/core/record/answer-record.ts:33,155`) and
  shown to the user as the deck summary's median answer time (`src/core/deck/deck-summary.ts:99`, REQ-027.1).
  TASK-10.4 A-2 set a time-out's `answerMs` to `run.elapsed()` at firing (3000 under a fake clock). README states
  "the answer time of each card counts from when that card was shown" (`README.md:212`).
- Existing code to reuse:
  - `src/core/timer/countdown.ts` → `secondsLeft`, `msToNextChange` unchanged.
  - `src/ui/countdown.ts` → `Clock`, `BROWSER_CLOCK`, `useCountdown` (extend, not replace).
  - `src/ui/answer-timer.acceptance.test.tsx:61-183` → the `mount`/`settle`/`launch`/`seed`/`storedAnswers` helpers
    and the `fakeClock` (copy into the new file and add `hide()`/`show()`/`skip(ms)`; the old file is locked and
    exports nothing).
  - `e2e/answer-timer.spec.ts` → the Settings pick, `page.clock.install()`/`pauseAt`/`runFor` pattern, and
    `readStoredSettings`/`readStoredAnswers` (`e2e/support/seed-answers.ts`).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Whether hidden time counts in the stored `answerMs`. See Q-1. | see Q-1 | Persisted data and the user-visible median answer time | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-2 | Pause = clear the timer on hide; on show, re-run the effect with `startedAt() = shownAt + pausedMs`. No remaining-time state is stored. | Store `remainingMs` and restart a new deadline | Keeps one deadline formula (TASK-10.4 D-4). Active elapsed is `now − shownAt − pausedMs − (hiddenSince ? now − hiddenSince : 0)`. | no | n/a |
| D-3 | E2E hidden/visible is emulated in-page in both engines: `page.evaluate` defines own properties `document.visibilityState` and `document.hidden` (configurable, shadowing the `Document.prototype` getters) and dispatches `new Event('visibilitychange')` on `document`. Time is `page.clock` (`install`, `pauseAt`, `runFor`). | Chromium-only CDP `Page.setWebLifecycleState` (WebKit has none, and it freezes rather than hides); a second tab (headless does not reliably hide the first in either engine) | The only approach that behaves the same in Chromium and WebKit and is deterministic. It proves the real `BROWSER_CLOCK` wiring and the real browser timers under `page.clock`. Real OS backgrounding and throttling cannot be emulated; that is acceptable because no timer runs while hidden (D-2). | no | n/a |
| D-4 | One e2e journey for AC#1 only. AC#2, AC#3 and the edge cases are jsdom acceptance tests with the fake clock. | An e2e per AC | Lean CI allows at most one journey. AC#1 is the headline and exercises the same code path as AC#2. | no | n/a |
| D-5 | Re-pins of TASK-10.4 locked tests: none. See Q-2. | see Q-2 | Locked tests have owners | yes | Approved by Q-2 (auto-accepted, recommended) |

## 5. Design

### Files to create / modify
- `src/ui/countdown.ts`: `Clock` gets `hidden?(): boolean` and `onVisibilityChange?(fn: () => void): () => void`.
  `BROWSER_CLOCK` implements them over `document`. `useCountdown` gets `paused?: boolean`.
- `src/ui/deck-run.ts`: the hidden-time refs, the visibility subscription (timer on only), `paused` and `startedAt`
  passed to `useCountdown`, and `elapsed()` per Q-1.
- `src/ui/answer-timer-hidden.acceptance.test.tsx` (new): SPEC-01, 02, 03, 04.
- `src/ui/answer-timer-hidden.test.tsx` (new): unit, SPEC-05, 06, 07.
- `e2e/answer-timer-hidden.spec.ts` (new): the one journey, SPEC-08.
- `README.md`: the answer-timer paragraph (`:306-314`) and, if Q-1 changes it, the answer-time sentence (`:212`).

### Components, interfaces and data
```ts
// src/ui/countdown.ts
export interface Clock {
  now(): number; setTimeout(fn: () => void, ms: number): number; clearTimeout(id: number): void;
  /** True while the page is hidden; absent means always visible. */
  hidden?(): boolean;
  /** Calls fn on every visibility change; returns the unsubscribe. Absent means never. */
  onVisibilityChange?(fn: () => void): () => void;
}
// BROWSER_CLOCK.hidden = () => document.visibilityState === 'hidden'
// BROWSER_CLOCK.onVisibilityChange = (fn) => { document.addEventListener('visibilitychange', fn);
//                                              return () => document.removeEventListener('visibilitychange', fn); }

useCountdown(o: { …existing…; readonly paused?: boolean })
// paused: no timer is scheduled (effect dep), onZero is not called, and the return value is the last shown value
// for this card (or secondsLeft(totalMs, 0) if none). stopped still wins (null).
```
- `useDeckRun` (timer on only, A-5):
  - refs `pausedMs` (number) and `hiddenSince` (number | null); state `hidden` (boolean).
  - Per-card effect (`deck-run.ts:161-163`): `shownAt = now`, `pausedMs = 0`, `hiddenSince = clock.hidden?.() ? now : null`.
  - Effect on `[clock, totalMs]`: if `totalMs !== null`, subscribe with `onVisibilityChange`. On a change: if now hidden
    and `hiddenSince === null`, set `hiddenSince = now`; if now visible and `hiddenSince !== null`, add
    `now − hiddenSince` to `pausedMs` and set `hiddenSince = null`. Then `setHidden(clock.hidden())`. Unsubscribe on
    cleanup. Refs are updated before `setHidden`, so the re-run effect reads the new `pausedMs`.
  - `useCountdown({ …, startedAt: () => shownAt.current + pausedMs.current, paused: hidden })`.
  - `elapsed()` per Q-1. Recommended: `clock.now() − shownAt − pausedMs − (hiddenSince !== null ? now − hiddenSince : 0)`.

### Rules and algorithms
- AC#1 worked example (5 s): shown at t=0. Hidden at 1200 → `hiddenSince=1200`, timer cleared, display stays "4 s
  left". Shown at 11 200 → `pausedMs=10 000`, `start=10 000`, active elapsed 1200, display "4 s left" (ceil 3.8),
  next tick in `msToNextChange(5000,1200)=800` ms → "3 s left" at 12 000; time-out at 15 000 = show + 3800.
- AC#2 (3 s): hidden at 2500 for 5000 → no tick while hidden; on show `msToNextChange(3000,2500)=500` → time-out 500 ms later.
- Repeated hide/show sums into `pausedMs`. Duplicate events with the same state are ignored.
- A new card resets `pausedMs` and starts paused if hidden (A-3).

### Error handling and configuration
- No new errors. If `document` lacks `visibilityState` (not in supported browsers), `hidden()` is false and the
  countdown behaves as in TASK-10.4. No configuration.

## 6. Behaviour specification

### SPEC-01: Hidden for 10 s at 1.2 s of 5 s resumes with 3.8 s
- Verifies: AC#1
- Behaviour: Given settings `{ deckSize: 10, timer: '5s' }`, a Basic deck and a fake clock with visibility, When the
  clock advances 1200 ms, the page is hidden, the clock advances 10 000 ms and the page is shown, Then while hidden
  there is no status, and after show `[role="timer"]` reads "4 s left" and the tier buttons are present. At +3600 ms
  after show there is still no status. At +3800 ms the status is "Wrong" and the feedback shows "Your pick" "Time's up".
- Verification: acceptance `src/ui/answer-timer-hidden.acceptance.test.tsx::hidden for 10 s at 1.2 s of a 5 s card resumes with 3.8 s left`

### SPEC-02: Hidden at 2.5 s of 3 s never times out while hidden
- Verifies: AC#2
- Behaviour: Given an Advanced deck with timer 3 s, When the clock advances 2500 ms, the page is hidden and the clock
  advances 5000 ms, Then there is no status, no stored record, and the fake clock has 0 pending timers. When the page
  is shown, Then at +300 ms there is no status, and at +500 ms the status is "Wrong" with "Your answer" "Time's up",
  and exactly one record with `timedOut: true`.
- Verification: acceptance `src/ui/answer-timer-hidden.acceptance.test.tsx::hidden at 2.5 s of a 3 s card never times out while hidden and times out 0.5 s after show`

### SPEC-03: An answer after pause and resume is graded, no time-out
- Verifies: AC#3
- Behaviour: Given an Advanced deck with timer 5 s, When the clock advances 1000 ms, the page is hidden for 20 000 ms
  and shown, and the chart answer is clicked 1000 ms later, Then the feedback grade equals
  `gradeAdvanced(spot, hand, answer)`, no "Time's up" shows, and after a further 10 000 ms there is exactly one
  stored record with the clicked answer, `timedOut: false` and `answerMs` per Q-1 (recommended: 2000).
- Verification: acceptance `src/ui/answer-timer-hidden.acceptance.test.tsx::an answer after a pause and resume is graded against the chart with no time-out`

### SPEC-04: A card first shown while hidden starts paused
- Verifies: AC#1, AC#2
- Behaviour: Given timer 5 s and the fake clock hidden before the Basic deck mounts, When the clock advances 30 000 ms,
  Then no time-out happens and the timer reads "5 s left". When the page is shown, Then it times out exactly 5000 ms
  later and not at 4999 ms.
- Verification: acceptance `src/ui/answer-timer-hidden.acceptance.test.tsx::a card first shown while hidden keeps its full time until shown`

### SPEC-05: Exact zero and repeated hides
- Verifies: AC#2
- Behaviour: (a) Given a 3 s card, When time moves 3000 ms without firing timers (`skip`) and the page is hidden,
  Then no time-out happens while hidden (pending timers 0, `onTimeOut` not called), and on show it fires once after
  0 ms (A-4). (b) Given a 5 s card hidden twice (1000–4000 and 4500–9500), Then it times out at 13 000 (5000 active
  ms). (c) A second "hidden" event while hidden does not reset `hiddenSince`.
- Verification: unit `src/ui/answer-timer-hidden.test.tsx::the countdown pauses at exact zero and across repeated hides`

### SPEC-06: Off, answered and unmounted cards ignore visibility
- Verifies: AC#3, DoD#3
- Behaviour: (a) With timer Off, a fake clock's `onVisibilityChange` is never subscribed and `answerMs` equals wall
  time. (b) After an answer, hide/show changes nothing and no time-out happens. (c) On unmount (Back to Home) the
  visibility listener is removed (the fake reports 0 subscribers) and pending timers are 0.
- Verification: unit `src/ui/answer-timer-hidden.test.tsx::visibility is ignored when the timer is off, after an answer and after unmount`

### SPEC-07: BROWSER_CLOCK reads document visibility
- Verifies: AC#1, DoD#3
- Behaviour: In happy-dom, with `document.visibilityState` defined as 'hidden', `BROWSER_CLOCK.hidden()` is true, and
  'visible' gives false. A listener passed to `onVisibilityChange` is called on a dispatched `visibilitychange`, and
  not after the returned unsubscribe is called.
- Verification: unit `src/ui/answer-timer-hidden.test.tsx::the browser clock reads and follows document visibility`

### SPEC-08: E2E: hidden 10 s at 1.2 s of 5 s, then times out 3.8 s ± 0.2 s after show
- Verifies: AC#1, DoD#1
- Behaviour: In Chromium and WebKit at 375×667: `page.clock.install()`, Settings → "5 s", poll `readStoredSettings`
  until `{ deckSize: 20, timer: '5s' }`, Home, `page.clock.pauseAt(Date.now() + 10_000)`, open "Basic drill". The
  timer reads "5 s left". `runFor(1200)`. Hide per D-3. `runFor(10_000)`: there is no status. Show per D-3: the timer
  reads "4 s left". `runFor(3600)`: no status, "Premium" visible. `runFor(400)`: the status is "Wrong", the
  feedback shows "Time's up", and `readStoredAnswers` holds one record with `timedOut: true`.
- Verification: acceptance `e2e/answer-timer-hidden.spec.ts::a card hidden for 10 s at 1.2 s of 5 s resumes with 3.8 s and times out 3.6 to 4.0 s after show`

### SPEC-09: No new screen, control or origin; README
- Verifies: DoD#4, DoD#5, DoD#6, DoD#7, DoD#8
- Behaviour: No markup, CSS or control changes, so the existing TASK-10.4 countdown sweep state still covers the
  screen (axe, 44 px, widths, fit, origins). The README answer-timer paragraph says the countdown pauses while the
  app is hidden (app switched, tab in background, phone locked) and resumes with the same time left, plus the
  `answerMs` rule from Q-1.
- Verification: command `npm run build && npx playwright test e2e/layout-sweep.spec.ts e2e/privacy.spec.ts -g "countdown|origin" && grep -n "pauses while the app is hidden" README.md`

### SPEC-10: Quality gates
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: The unit suite, coverage (`src/core/**` ≥ 90% lines, overall ≥ 70%), lint with 0 warnings, Prettier and
  typecheck pass, and TASK-10.4's locked tests pass unchanged.
- Verification: command `npm test && npm run lint && npm run typecheck && npm run build && npx playwright test e2e/answer-timer.spec.ts e2e/answer-timer-hidden.spec.ts`

## 7. Edge cases
- Card shown while hidden: SPEC-04 (A-3).
- Hidden at the exact moment of zero: SPEC-05a (A-4). A time-out that fired before the hide stays a time-out.
- Repeated or duplicate events: SPEC-05b/c.
- Hidden after answering, timer Off, unmount mid-pause: SPEC-06.
- Answer while hidden: cannot happen (no input reaches a hidden page). Continue while hidden: same.
- Throttled or frozen timers while hidden: no countdown timer exists while hidden (D-2), so late ticks cannot fire.

## 8. Security considerations
N/A in substance: no input, network, dependency, randomness or storage format change. `visibilitychange` is a
same-document browser event.

## 9. Non-functional
- Timing: after show, the time-out fires within one browser timer delay of `show + remaining`; asserted in e2e as
  3.6–4.0 s on the page clock (SPEC-08). No timers run while hidden.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, Settings → Answer timer 5 s → Basic drill. After about 1 s switch tabs for 10 s, come
  back: it reads "4 s left" and times out about 3.8 s later.
- New tests: `src/ui/answer-timer-hidden.acceptance.test.tsx` → SPEC-01–04; `src/ui/answer-timer-hidden.test.tsx` →
  SPEC-05–07; `e2e/answer-timer-hidden.spec.ts` → SPEC-08 (the only new e2e journey).
- Locked tests touched: none (Q-2).
- Judge scenario: `npm run build && npx playwright test e2e/answer-timer-hidden.spec.ts`, then the manual run above.

## 11. Open questions
None — Q-1, Q-2 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-10.5/qa.md`.
