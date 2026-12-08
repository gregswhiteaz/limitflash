# Spec: TASK-10.4 — Answer against a countdown that times the card out at zero

Status: READY (approved 2026-12-08)
Task: TASK-10.4 · Parent/epic: TASK-10 (Tune the drills) · Requirements: REQ-008.1, REQ-033.2, REQ-034.1, REQ-034.2 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
While the Settings answer timer is 3, 5 or 10 s, every Basic, Advanced and Focus deck card shows a whole-second
countdown (rounded up) that starts when the card is shown. At zero the drill stores a timed-out record (answer
"Time-out", Wrong, not Major, timed-out true) through the existing `run.answer(TIME_OUT_ANSWER, …)` path, so the
TASK-6.8 "Time's up" feedback shows. An answer stops the countdown, and exactly one answer (click, key or time-out) is
ever accepted per card. With the timer Off nothing changes.

## 2. Scope
- In scope:
  - A pure countdown module (`src/core/timer/countdown.ts`) and a clock-injectable hook (`src/ui/countdown.ts`).
  - `useDeckRun` reads the timer at deck start, runs the countdown per card, exposes `secondsLeft`, and gets a
    synchronous one-answer-per-card guard.
  - `BasicDeck` and `AdvancedDeck` (Advanced and Focus) wire the time-out. `AdvancedDeck` passes `TIME_OUT_GRADE`
    (TASK-6.8 review NIT). `DeckProgress` shows the countdown on its line.
  - One new e2e journey (AC#3), jsdom acceptance and unit tests, 3 additive layout-sweep states, README.
- Not doing (owner in brackets):
  - Pausing while the app is hidden [TASK-10.5]. Storing the timer on the deck record or keeping it fixed for a
    resumed deck, and the retry-card check for time-outs [TASK-7.16]. Lesson practice opt-out tests [TASK-3.11]: the
    lesson runner does not use `useDeckRun`, so it stays untimed by construction.
  - A countdown in the test-hook stream modes (`BasicStream`, `AdvancedStream`) or anywhere outside a deck.
  - Any countdown animation, colour change or sound. Any change to `MOTION_ALLOWED`, the answer record format,
    `TIME_UP_TEXT`, Feedback, settings format, dependencies, npm scripts or CI.
  - Editing any assertion in another story's locked test (Q-2).
- Scope budget: files=13, lines=1000

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The timer is read once when a deck starts, like the deck size (`src/ui/deck-run.ts:93-106`), and kept for that deck. A resumed deck uses the current setting. | yes | The story says "read when the drill starts". The deck record has no timer field, and storing one is TASK-7.16. | Read live on every card. |
| A-2 | A time-out's `answerMs` is `run.elapsed()` at the moment it fires (3000 under the fake clock) and `answeredAt` is `Date.now()`, as for a click. | yes | Same fields and clocks as `BasicDrill.tsx:116-117`. | Store exactly `totalMs`. |
| A-3 | On a time-out `AdvancedDeck` still calls `onAnswered` once, with `grade: TIME_OUT_GRADE` and the timed-out record. | yes | Its contract is "called exactly once per card" (`AdvancedDrill.tsx:182`). | Skip it for time-outs. |
| A-4 | Focus decks are covered by `AdvancedDecks` with a `filter` (`FocusDrill.tsx:44-46`), tested once directly. | yes | Same component. No Focus-specific code. | A FocusDrill route test. |
| A-5 | The countdown is removed (not frozen) once an answer or time-out is accepted. Feedback states are then the same height as today. | yes | The tallest Advanced feedback already sits at about 653/659 px on CI (`doit/TASK-1.17/spec.md:108`). | Freeze it at the last value. |
| A-6 | `BasicDrill`, `AdvancedDrill` and `AdvancedDecks` get an optional `clock` test-hook prop, passed down to `useDeckRun`, like the existing `seeds`/`deckSize` hooks. | yes | Lets jsdom tests drive time without faking globals, which fake-indexeddb also uses. | `vi.useFakeTimers` over globals. |

## 3. Current system
- Stack: React 19 + TS, Vite, Vitest with happy-dom and fake-indexeddb, Playwright (Chromium and WebKit; non-sweep specs
  run only at 375×667, `playwright.config.ts:4-25`). Scripts: `package.json:10-22`.
- AC → code, and the smallest gap:
  - AC#1, AC#2: timer type and default Off at `src/core/settings/settings.ts:4,11`, `ANSWER_TIMERS` at `:17`. Decks read
    settings once at start (`src/ui/deck-run.ts:93-106`). Each card's start is set per card in an effect
    (`deck-run.ts:134-138`, `performance.now()`). **Gap:** nothing reads `timer`; there is no countdown or display.
  - AC#3: the one-answer guard is `if (ended || pick !== undefined || saving.current) return` (`deck-run.ts:183`). Key
    listeners: Basic 1–5 at `BasicDrill.tsx:240-251` (unmounted once picked), Advanced F/C/K/R at
    `AdvancedDrill.tsx:71-91` (detached once picked). **Gap:** no time-out trigger. `pick` is read from the render
    closure, so a guard that does not depend on a re-render is needed (D-5).
  - AC#4, AC#5: `buildAnswerRecord({answer: null})` already gives `Time-out`, Wrong, not Major, `timedOut: true`
    (`src/core/record/answer-record.ts:135-138,152-157`). **Gap:** no caller passes `answer: null`.
  - AC#6: **Gap:** the countdown must stop once an answer is accepted.
  - AC#7: default `timer: 'off'` (`settings.ts:11`). **Gap:** `off` must mean no countdown and no timer.
  - AC#8: the timed-out views exist. `BasicCardView` accepts `pick = TIME_OUT_ANSWER` (`BasicDrill.tsx:179,201-218`), and
    so does `AdvancedFeedback` (`AdvancedDrill.tsx:138,163`). **Gap:** `AdvancedDeck` grades
    `gradeAdvanced(shown.spot, shown.hand, pick)` (`AdvancedDrill.tsx:341`), which throws a `RangeError` for
    `'Time-out'` (`src/core/grade/grade.ts:76-79`). It must pass `TIME_OUT_GRADE`. No timed-out sweep state exists (TASK-6.8
    D-3 deferred it here).
- Fit: the tallest Advanced feedback measures about 623 px on macOS and 653 px on CI (`doit/TASK-1.17/spec.md:108`), against the 659 px
  assert (`e2e/layout-sweep.spec.ts:1907`). That leaves about 6 px on CI, so the countdown must add 0 px of height (D-2).
- Motion: only `.hole-cards > li, .feedback` may animate (`e2e/support/layout.ts:262`). The motion probe test is at
  `e2e/layout-sweep.spec.ts:3067`.
- Existing code to reuse:
  - `src/core/record/answer-record.ts:13-17` → `TIME_OUT_ANSWER` and `TIME_OUT_GRADE`. `buildAnswerRecord` with `answer: null`.
  - `src/ui/Feedback.tsx:37` `TIME_UP_TEXT`, and the timed-out branches of `BasicCardView` and `AdvancedFeedback`.
  - `src/ui/deck-run.ts:134-138,256` → the per-card `shownAt` and `elapsed()`. The countdown start reuses the same reading.
  - Test harness: `src/ui/deck-resume.acceptance.test.tsx:1-80` (mount, `settle`, StorageGate over fake-indexeddb, a
    resumed deck to pin an exact card). Fixtures: `src/ui/time-out-feedback.acceptance.test.tsx:58-80`.
  - Sweep fixtures: TASK-6.7 Basic tallest (`e2e/layout-sweep.spec.ts:2030-2060`), TASK-6.4 Advanced tallest (`:1819-1850`),
    TASK-7.3 tallest unanswered card (`:1174-1200`). E2E helpers: `readStoredSettings` and `readStoredAnswers`
    (`e2e/support/seed-answers.ts:89,116`). Settings UI pick + poll pattern (`layout-sweep.spec.ts:2974-2994`).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Countdown text, placement and screen-reader behaviour. See Q-1. | see Q-1 | User-visible text and accessibility | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-2 | The countdown is a `<span class="countdown">` floated right inside the `DeckProgress` line. It adds 0 px of height, and the sweep asserts this. It is removed once the card is answered or timed out (A-5). | A new line under the progress line (+20–24 px, which breaks the 659 px limit on CI); next to the h1 (End deck owns the top-right row) | The 6 px of CI headroom on the tallest feedback | no | n/a |
| D-3 | No animation or transition on the countdown. `MOTION_ALLOWED` is unchanged, so reduced motion is respected trivially. | A shrinking bar (it would need a `MOTION_ALLOWED` change and a reduced-motion variant) | Smallest. The motion sweep keeps proving it. | no | n/a |
| D-4 | Deadline-based scheduling. `deadline = shownAt + totalMs`. Each tick recomputes from `clock.now()` and schedules one `setTimeout` to the next whole-second boundary. There is no `setInterval` counting. | `setInterval(1000)` decrementing a counter | No drift. A late tick never delays the time-out past the deadline + one timer delay. | no | n/a |
| D-5 | `useDeckRun` gets a ref `taken` that is set synchronously when the first answer for the shown card is accepted and reset in `next()`. `answer()` returns early when it is set. The countdown stops on a `locked` state set at the same moment. | Rely on `pick`/`saving` only | `pick` comes from the render closure. A ref closes the click-vs-time-out race without depending on render timing. | no | n/a |
| D-6 | The AC#3 e2e uses Playwright clock control (`page.clock.install` before navigation, `pauseAt` before opening the drill, then `runFor`). It checks both tolerance edges: not timed out at +2.8 s, timed out at +3.2 s. Wall-clock timing is not used. | Real wall-clock measurement of 3.0 ± 0.2 s | It runs the app's real browser timers and `performance.now` path in both engines, and is deterministic. A ±0.2 s wall-clock window on a loaded CI container would flake (Lean CI: no retries, `playwright.config.ts:40`). D-4 rules out the drift only real time would show. Background throttling is TASK-10.5's concern. | no | n/a |
| D-7 | The timed-out sweep states are fixtures of the tallest cards (as TASK-6.4/6.7 did). The real-app wiring is proven by jsdom tests and the one e2e. | Drive the real route to a time-out in each sweep state (6 projects × clock setup) | Worst-case height is what the sweep must prove. Lean CI. | no | n/a |
| D-8 | Re-pins of locked tests: none. See Q-2. | see Q-2 | Locked tests have named owners | yes | Approved by Q-2 (auto-accepted, recommended) |

## 5. Design

### Files to create / modify
- `src/core/timer/countdown.ts` (new): pure `timerMs`, `secondsLeft`, `msToNextChange`.
- `src/core/timer/countdown.test.ts` (new): unit, SPEC-02.
- `src/ui/countdown.ts` (new): `Clock`, `BROWSER_CLOCK`, `useCountdown`.
- `src/ui/deck-run.ts`: read the timer at deck start. New options `onTimeOut` and `clock`. Return `secondsLeft`. Add the `taken` guard and `locked`.
- `src/ui/deck-view.tsx`: `DeckProgress` gets an optional `secondsLeft?: number | null`.
- `src/ui/BasicDrill.tsx`: `P = Tier | typeof TIME_OUT_ANSWER`, a `timeOut()` that builds `answer: null` records, the `clock` prop, and `secondsLeft` passed to `DeckProgress`.
- `src/ui/AdvancedDrill.tsx`: the same for `AdvancedDeck`, plus `grade = pick === TIME_OUT_ANSWER ? TIME_OUT_GRADE : gradeAdvanced(…)` at `:341` and `onAnswered` on a time-out (A-3). `clock` is passed through `AdvancedDrill` and `AdvancedDecks`.
- `src/ui/app.css`: `.countdown { float: right; font-variant-numeric: tabular-nums; }`, with no animation or transition.
- `src/ui/answer-timer.acceptance.test.tsx` (new): happy-dom, SPEC-01, 03, 05–08, 10, 11.
- `src/ui/answer-timer.test.tsx` (new): unit, SPEC-09 and SPEC-15 (the hook, the race, keys after a time-out).
- `e2e/answer-timer.spec.ts` (new): the one journey, SPEC-04.
- `e2e/layout-sweep.spec.ts` [locked, about 30 owners]: 3 additive `SWEEP_STATES` entries (SPEC-12). No existing line changes.
- `README.md`: the Settings paragraph (`:303-307`) and the time-out paragraph (`:145-149`).

### Components, interfaces and data
```ts
// src/core/timer/countdown.ts
export function timerMs(timer: AnswerTimer): number | null;          // off→null, '3s'→3000, '5s'→5000, '10s'→10000
export function secondsLeft(totalMs: number, elapsedMs: number): number; // max(0, ceil((totalMs - elapsedMs) / 1000))
export function msToNextChange(totalMs: number, elapsedMs: number): number; // remaining<=0 → 0; else ((remaining-1) % 1000) + 1

// src/ui/countdown.ts
export interface Clock {
  now(): number;                                   // ms, monotonic
  setTimeout(fn: () => void, ms: number): number;
  clearTimeout(id: number): void;
}
export const BROWSER_CLOCK: Clock;                 // performance.now / window.setTimeout / window.clearTimeout
/** Seconds left, or null when totalMs is null or stopped. Restarts from startedAt whenever `card` changes. Calls
 *  onZero (latest ref) exactly once per card when the deadline passes while not stopped. Clears its timer on stop,
 *  card change and unmount. */
export function useCountdown(o: { totalMs: number | null; card: unknown; startedAt: number; stopped: boolean;
  onZero: () => void; clock: Clock }): number | null;

// useDeckRun: new options and results
readonly onTimeOut?: () => void;   // kept in a ref; called once when the shown card's countdown reaches 0
readonly clock?: Clock;            // default BROWSER_CLOCK; shownAt and elapsed() also read it
readonly secondsLeft: number | null; // null when the timer is off, or the card is answered or timed out, or the deck ended
```
- `DeckProgress({ answered, total, secondsLeft })`: when `secondsLeft` is a number, it renders
  `<span className="countdown" role="timer">{TEXT(secondsLeft)}</span>` after the count text inside the same `<p>`. TEXT
  is per Q-1 (recommended: `` `${n} s left` ``). Otherwise the markup is unchanged.
- The drills' time-out: `buildAnswerRecord({ …same fields as a click…, answer: null, answerMs: run.elapsed(),
  answeredAt: Date.now() })`, then `run.answer(TIME_OUT_ANSWER, record[, onShown])`.

### Rules and algorithms
- Display (3 s timer): elapsed 0–999 ms shows 3, 1000–1999 shows 2, 2000–2999 shows 1, and at ≥3000 the card times out.
  `msToNextChange(3000, 0) = 1000`, `msToNextChange(3000, 2500) = 500`, `msToNextChange(3000, 2999) = 1`.
- Start: the card's `shownAt = clock.now()` in the existing per-card effect (`deck-run.ts:136-138`), and `startedAt`
  is that value. A new card (after `next()`) restarts the countdown from the full value. A deck that is behind
  `DiscardGate` only mounts after the question is answered, so time spent on the question never counts.
- Stop: `stopped = locked || ended`. `locked` becomes true in `answer()` as soon as it accepts (before the store
  write), and is reset in `next()`.
- Race: `answer()` checks and sets `taken.current` synchronously. The first of {click, key, time-out} wins. Every later
  call for that card returns without effect, including during the store write.

### Error handling and configuration
- A storage write failure follows the existing paths (`deck-run.ts:220-232`). A superseded store shows nothing, and the
  card stays locked. Settings: `timer` from `useSettings()`, defaulting to Off. No new configuration.

## 6. Behaviour specification

### SPEC-01: A 3 s Basic card counts down 3, 2, 1
- Verifies: AC#1
- Behaviour: Given a StorageGate over fake-indexeddb with settings `{ deckSize: 10, timer: '3s' }` and a fake clock, When
  the Basic deck card shows, Then `[role="timer"]` reads "3 s left" at +0 and +999 ms, "2 s left" at +1000 and +1999 ms,
  and "1 s left" at +2000 and +2999 ms. It is inside `.deck-progress`, and the five tier buttons are present
  throughout.
- Verification: acceptance `src/ui/answer-timer.acceptance.test.tsx::a 3 s Basic card shows 3, then 2, then 1 whole seconds left`

### SPEC-02: Countdown arithmetic
- Verifies: AC#1, DoD#3
- Behaviour: `timerMs` maps off/3s/5s/10s to null/3000/5000/10000. `secondsLeft(3000, e)` for
  e = 0, 1, 999, 1000, 1999, 2000, 2999, 3000, 4000 gives 3, 3, 3, 2, 2, 1, 1, 0, 0. `msToNextChange` gives the
  examples in §5 and 0 at or after the deadline.
- Verification: unit `src/core/timer/countdown.test.ts::countdown arithmetic rounds whole seconds up and schedules the next change`

### SPEC-03: The countdown starts when the card is shown
- Verifies: AC#2
- Behaviour: Given an Advanced deck with timer 5 s and a fake clock, When card 1 is answered, the feedback is left open
  for 4000 ms and Continue is pressed, Then card 2 reads "5 s left" at +0 ms after Continue and has not timed out at
  +4999 ms. At +5000 ms its feedback shows "Your answer: Time's up". Given a stored unfinished deck and the discard
  question left open for 4000 ms, When "Yes, discard it" is chosen, Then the new card 1 reads "5 s left".
- Verification: acceptance `src/ui/answer-timer.acceptance.test.tsx::a 5 s Advanced countdown starts when each card is shown, not when the screen opened`

### SPEC-04: E2E: a 3 s card times out at 3.0 s ± 0.2 s and takes no answer after
- Verifies: AC#3, AC#1
- Behaviour: In Chromium and WebKit at 375×667: `page.clock.install()`. Open Settings, check "3 s", and poll
  `readStoredSettings` until it is `{ deckSize: 20, timer: '3s' }`. Go Home, call `page.clock.pauseAt(<now + 10 s>)`, then
  open "Basic drill". The timer reads "3 s left". After `runFor(2800)`: it reads "1 s left", there is no status, and
  the "Premium" button is visible. After a further `runFor(400)` (3.2 s): the status is "Wrong" and the feedback
  shows "Your pick" "Time's up". Then press "1" and `runFor(1000)`. The feedback still shows "Time's up", there is no
  tier button, and `readStoredAnswers` holds exactly one record with `answer: 'Time-out'` and `timedOut: true`.
- Verification: acceptance `e2e/answer-timer.spec.ts::a 3 s card times out between 2.8 s and 3.2 s and takes no answer after`

### SPEC-15: Keys and clicks are blocked after a time-out
- Verifies: AC#3
- Behaviour: Given a timed-out Basic card whose store write is still pending, When "1"–"5" are pressed and a tier is
  clicked, Then after the write settles there is one record ("Time-out"). Given a timed-out Advanced card, When
  F/C/K/R are pressed and an answer button is clicked (during and after the write), Then there is one record and no
  button has `aria-pressed="true"`.
- Verification: unit `src/ui/answer-timer.test.tsx::after a time-out no key or click answers the card`

### SPEC-05: Advanced AA UTG unopened time-out record
- Verifies: AC#4
- Behaviour: Given a resumed Advanced deck whose next card is AA in UTG unopened, timer 3 s and a fake clock, When the
  clock passes 3000 ms, Then the stored record has `answer: 'Time-out'`, `grade: 'wrong'`, `major: false`,
  `timedOut: true`, `answerMs: 3000`, `mode: 'advanced'` and spot UTG unopened. The feedback status is "Wrong" with no
  "Major".
- Verification: acceptance `src/ui/answer-timer.acceptance.test.tsx::an Advanced AA UTG unopened card stores Time-out, Wrong, not Major, timed out`

### SPEC-06: Basic time-out record
- Verifies: AC#5
- Behaviour: Given a Basic deck with timer 3 s, When the card times out, Then its stored record has `answer:
  'Time-out'`, `grade: 'wrong'`, `major: false`, `timedOut: true` and `spot: null`.
- Verification: acceptance `src/ui/answer-timer.acceptance.test.tsx::a Basic card that times out stores Time-out, Wrong and not Major`

### SPEC-07: An answer at 2 s stops the countdown
- Verifies: AC#6
- Behaviour: Given an Advanced card with timer 5 s, When the chart answer's button is clicked at +2000 ms, Then
  `[role="timer"]` is gone and the feedback grade equals `gradeAdvanced(spot, hand, answer)`. After the clock advances
  10 000 ms more there is exactly one stored record for the card, with `timedOut: false`, `answerMs: 2000` and the
  clicked answer, and no "Time's up" text.
- Verification: acceptance `src/ui/answer-timer.acceptance.test.tsx::answering at 2 s of 5 s stops the countdown and records no time-out`

### SPEC-08: Timer Off: no countdown, never times out
- Verifies: AC#7
- Behaviour: Given settings timer Off (and, separately, no settings stored), When a Basic card and an Advanced card show
  and the fake clock advances 60 000 ms, Then there is no `[role="timer"]` or `.countdown`, no status, and the answers
  are still there. There are 0 answer records, and the fake clock has no pending timer from the countdown.
- Verification: acceptance `src/ui/answer-timer.acceptance.test.tsx::with the timer Off no countdown shows and the card never times out`

### SPEC-09: Click/time-out race and hook lifecycle
- Verifies: AC#3, AC#6
- Behaviour: (a) Given a 3 s card and a store whose `addAnswer` is held pending, When a tier is clicked at +2999 ms and
  the clock then passes 3000 ms, Then `onTimeOut` is never called and one record (the click) is stored. (b) When the
  time-out fires first and a click and a key follow in the same tick, Then one record ("Time-out") is stored.
  (c) `useCountdown` clears its timer on unmount (Back to Home) and on End deck: the fake clock's pending timers are 0
  and `onZero` is not called.
- Verification: unit `src/ui/answer-timer.test.tsx::exactly one answer per card wins the click and time-out race`

### SPEC-10: The time-out shows the TASK-6.8 feedback via run.answer
- Verifies: AC#8
- Behaviour: Given timer 3 s, When a Basic card times out, Then the feedback shows "Your pick" "Time's up", the status
  is "Wrong", and the deck progress reads "1 / 10". When an Advanced card times out, Then it shows "Your answer"
  "Time's up", status "Wrong" without "Major", no `aria-pressed="true"` button, and the chart grid. The same happens
  for a Focus deck (`AdvancedDecks` with a filter, A-4). No error is thrown (the `:341` grade fix).
- Verification: acceptance `src/ui/answer-timer.acceptance.test.tsx::a time-out shows Time's up feedback in Basic, Advanced and Focus decks`

### SPEC-11: The countdown restarts per card and hides after an answer
- Verifies: AC#1, AC#6
- Behaviour: Given a 10 s Basic deck, When card 1 is answered at +4000 ms and Continue is pressed, Then card 2 reads
  "10 s left". While the feedback shows, no `[role="timer"]` is rendered.
- Verification: acceptance `src/ui/answer-timer.acceptance.test.tsx::each new card restarts the countdown and feedback shows none`

### SPEC-12: Layout sweep: countdown card and Basic/Advanced timed-out states
- Verifies: AC#8, DoD#4, DoD#5, DoD#8
- Behaviour: Three additive `SWEEP_STATES` (`drillCard: true`). Each passes axe, 44 px targets, the origin check, no
  horizontal scroll at every width, the 375×667 fit and the motion check:
  1. "Advanced drill BB re-raise card with deck progress and 10 s countdown, three limpers": the TASK-7.3 fixture
     with `DeckProgress secondsLeft: 10`. `check`: the timer reads "10 s left" and `expectInView(page, '.countdown')`. At
     375×667, `#app-root` bottom ≤ 659, and it equals the bottom after the `.countdown` element is removed in-page (0 px
     added).
  2. "Basic drill timed out with tier grid, storage notice, deck progress and End deck, longest reason": the TASK-6.7
     fixture with `pick: TIME_OUT_ANSWER`. `check`: "Time's up" visible, status "Wrong", bottom ≤ 659.
  3. "Advanced drill timed out with chart grid, deck progress, End deck and level 6 unlocked, longest line": the TASK-6.4
     fixture with `AdvancedCardView pick: TIME_OUT_ANSWER` and `AdvancedFeedback pick: TIME_OUT_ANSWER, grade:
     TIME_OUT_GRADE, unlocked: [6]`. `check`: "Time's up", status "Wrong" (no "Major"), bottom ≤ 659.
- Verification: command `npm run build && npx playwright test e2e/layout-sweep.spec.ts -g "countdown|timed out"`

### SPEC-13: Quality gates
- Verifies: DoD#1, DoD#2, DoD#3, DoD#6
- Behaviour: The unit suite, coverage (`src/core/**` at least 90% lines, overall at least 70%), lint with 0 warnings, Prettier
  and typecheck pass. The e2e journey and the sweep pass in Chromium and WebKit. The privacy and origin checks see no
  new origin.
- Verification: command `npm test && npm run lint && npm run typecheck && npm run build && npx playwright test e2e/answer-timer.spec.ts e2e/layout-sweep.spec.ts e2e/privacy.spec.ts`

### SPEC-14: README
- Verifies: DoD#7
- Behaviour: The Settings paragraph says that a 3, 5 or 10 s timer shows a countdown on each Basic, Advanced and Focus
  deck card. The countdown starts when the card is shown and times the card out at zero. Lesson practice is never timed. The
  time-out paragraph no longer says "comes with … (TASK-10.4)".
- Verification: command `grep -n "countdown" README.md && ! grep -n "comes with the answer timer (TASK-10.4)" README.md`

## 7. Edge cases
- Answer at the last millisecond vs the time-out: SPEC-09a/b (D-5).
- Keys after a time-out, during and after the store write: SPEC-15 and SPEC-04.
- Leaving the screen, or End deck, mid-countdown: SPEC-09c (timers cleared, no record).
- A resumed deck or a deck behind the discard question: the countdown starts only when the card shows (SPEC-03, A-1).
- Retry cards: a timed-out card is Wrong, so the existing `addRetry` adds a retry. That is verified by TASK-7.16.
- Store write failure on a time-out: the existing failure path shows the feedback anyway (`deck-run.ts:220-232`). A
  superseded store leaves the card locked. Neither path is new.
- App hidden or tab throttled: N/A here (TASK-10.5). Lesson practice: untimed by construction (TASK-3.11).

## 8. Security considerations
N/A in substance. There is no new input, network, dependency, randomness or storage format. The timer value comes from
the existing validated settings (`parseSettings`). Records go through the existing `buildAnswerRecord` checks. React
escapes the countdown text.

## 9. Non-functional
- Fit: the countdown adds 0 px of height, asserted by SPEC-12.1. Timed-out feedback states stay at or under the
  graded heights (Wrong without Major) and at or under 659 px.
- Timing: a time-out fires within one browser timer delay of the deadline (D-4). In e2e it lies between 2.8 and 3.2 s on the
  page clock. CPU use is one `setTimeout` per second per shown card.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`. Then Settings → Answer timer 3 s → Home → Basic drill. Watch 3, 2, 1, then "Time's up".
- New tests: `src/core/timer/countdown.test.ts` covers SPEC-02. `src/ui/answer-timer.acceptance.test.tsx` covers SPEC-01, 03, 05, 06,
  07, 08, 10 and 11 (fake `Clock` via the `clock` prop, A-6). `src/ui/answer-timer.test.tsx` covers SPEC-15 and 09.
  `e2e/answer-timer.spec.ts` is the only new e2e journey and covers SPEC-04. `e2e/layout-sweep.spec.ts` gets 3 additive
  states (SPEC-12).
- Locked tests touched: only additive entries in `e2e/layout-sweep.spec.ts`. No assertion of another story changes (Q-2).
- End-to-end scenario for the Judge: `npm run build && npx playwright test e2e/answer-timer.spec.ts`. Or by hand,
  with timer 3 s: a Basic card counts 3, 2, 1, then shows "Your pick: Time's up" and Wrong, and pressing 1 does
  nothing. With 5 s on Advanced, answer within 2 s: the countdown disappears and the card is graded normally. With
  Off: no countdown.

## 11. Open questions
None — Q-1, Q-2 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-10.4/qa.md`.
