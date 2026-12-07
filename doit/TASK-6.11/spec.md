# Spec: TASK-6.11 — Do not answer the next card when I double-tap Continue

Status: READY (approved 2026-12-06)
Task: TASK-6.11 · Parent/epic: TASK-6 (Learn from each answer) · Requirements: n/a (bug; context REQ-021.6) · Dream: limit-flash

## 1. Summary
When the learner double-clicks Continue, the first click deals the next card. The Basic answers then appear where
Continue was, and the second click answers a card the learner never read. This task reuses the TASK-6.10 tap
guard (500 ms, pointer clicks with `detail >= 1` only, keyboard never guarded, no visual change) on the answer
group of every card dealt by Continue: the Basic tier answers in `BasicCardView` (Basic drill and lesson
practice) and, as a safeguard, the Advanced answers. A browser check showed the Advanced layout cannot be hit
today (§3). The guard only starts on Continue, so the first card of a screen is unchanged.

## 2. Scope
- In scope:
  - New `src/ui/tap-guard.ts`: a small shared hook `useTapGuard` and the check `isGuardedTap`. They reuse
    `TAP_GUARD_MS` from `src/ui/Feedback.tsx`.
  - `src/ui/BasicDrill.tsx`: `BasicCardView` remembers that Continue was used. The tier answers move into a
    module-private `TierAnswers` component that is guarded on every mount after a Continue.
  - `src/ui/AdvancedDrill.tsx`: an optional `guardAnswers` prop on `AdvancedCardView`. `AdvancedDrill` sets it
    after its first Continue, and the answer group is guarded each time Continue deals a new card.
  - `src/ui/app.css`: one rule, `.tier-answers[data-tap-guard], .advanced-answers[data-tap-guard] { pointer-events: none; }`.
  - New acceptance test `src/ui/continue-tap-guard.test.tsx` (fake timers; Basic drill, lesson practice,
    Advanced drill).
  - New e2e spec `e2e/continue-double-tap.spec.ts`: one test, Basic drill, Chromium and WebKit at 375×667.
  - README: one sentence after the TASK-6.10 sentence (`README.md:77-79`).
  - Locked e2e re-pins, only as approved in Q-1 (§5 "Locked files").
- Not doing:
  - Any change to `src/ui/Feedback.tsx`. It stays byte-identical, so the TASK-6.10 answer-side guard cannot
    change (AC#7).
  - Guarding the first card of a screen (Home → Basic drill, Learn → Start practice, Home → Advanced drill).
    The browser check found that a double-click on "Start practice" answers lesson card 1 (§3). That is a separate
    bug, raised as a scope concern and not fixed here.
  - Time-guarding keyboard answers. Enter, Space and `element.click()` give `detail === 0` and are never delayed.
  - Any visual change during the guard: no dimming, no `disabled`/`aria-disabled`, no animation.
  - Changes to `LessonPractice.tsx`, grading, records, scheduling or lesson ticks.
  - Any new dependency, npm script, CI job or a second e2e journey.
- Scope budget: files=11, lines=420   (tap-guard.ts ~30; BasicDrill.tsx ~+30; AdvancedDrill.tsx ~+15; app.css ~+5; continue-tap-guard.test ~250; e2e/continue-double-tap.spec ~50; README ~+3; re-pins 4 lines across 3 locked e2e files if Q-1 = recommended)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The window starts when the new card's answers are committed, triggered by any Continue (pointer, Enter/Space, `element.click()`), not only by a pointer Continue | yes | Arming only on a pointer Continue saves no e2e time: Playwright's `click()` is a real pointer click (`detail` 1), and every locked e2e that answers after Continue uses `.click()` on Continue (§3 table). It would add a code path (Feedback would have to report how it was continued, which changes `Feedback.tsx`) for no gain. A keyboard user's answers are never guarded anyway (`detail 0`) | Arm only after a pointer Continue. That needs an argument on `Feedback`'s `onContinue` |
| A-2 | The first card of a screen is not guarded | yes | The task is about Continue. Locked e2e specs answer the first card right after opening the screen (for example `e2e/pages-base-path.spec.ts:68`, `e2e/offline.spec.ts:74`, `e2e/feedback-double-tap.spec.ts:29`), so guarding it would add e2e time across many specs | Guard every mount of the answers, including the first card (fixes the "Start practice" double-click too). That belongs to a follow-up |
| A-3 | The Advanced answers get the same guard even though a double-click on Continue cannot reach them today (§3) | yes | AC#3 asks for a pin. A guard plus a unit test holds even if the layout changes later (for example motion in TASK-6.9, or a shorter table). No locked e2e answers an Advanced card after Continue, so this adds no e2e time. The user sees nothing different | Only record the browser finding, and pin the geometry with a second e2e test. That breaks the one-journey rule |
| A-4 | `TAP_GUARD_MS` is imported from `./Feedback` into `tap-guard.ts`. Feedback is not refactored to use the hook | yes | This keeps `Feedback.tsx` byte-identical (AC#7). No import cycle: Feedback does not import tap-guard | Move the constant to tap-guard.ts and re-export it from Feedback |
| A-5 | README gets one sentence: "Likewise, a tap on the answers in the first half second after Continue is ignored, so a quick double tap on Continue never answers the next card." | yes | It matches the TASK-6.10 sentence's style. `tests/readme.test.ts` only checks other strings | No README change |

## 3. Current system
- Stack: React 19 + Vite + TypeScript. `npm test` = `vitest run --coverage` (`package.json:16`). UI tests opt in to
  happy-dom with `// @vitest-environment happy-dom`. E2E is Playwright (`playwright.config.ts`). Non-matrix specs
  run at 375×667 in Chromium and WebKit (`playwright.config.ts:3-26`), with `fullyParallel: true` and the 30 s
  default timeout. CI runs `npm run e2e` in the Playwright container (`.github/workflows/ci.yml:52-65`).
- TASK-6.10 guard, reused as a pattern: `TAP_GUARD_MS = 500` (`src/ui/Feedback.tsx:34`). It is a `useLayoutEffect`
  that sets `data-tap-guard` on mount and removes it with `setTimeout(TAP_GUARD_MS)`, with no React state
  (`src/ui/Feedback.tsx:90-97`). The click check is `event.detail > 0 && currentTarget.hasAttribute('data-tap-guard')`
  (`src/ui/Feedback.tsx:99-103`). The CSS is `.feedback[data-tap-guard] { pointer-events: none; }`
  (`src/ui/app.css:102-105`).
- `BasicCardView` (`src/ui/BasicDrill.tsx:51-88`) swaps the tier-answer group (`:66-74`) for `Feedback` (`:76-84`) in
  the same place. It is used by `BasicDrill` (`:37`) and `LessonPractice` (`src/ui/LessonPractice.tsx:97`). Both keep
  one `BasicCardView` instance for the whole screen, because there is no `key`. So the answer group mounts again
  after each Continue, and `BasicCardView` state survives across cards.
- `AdvancedCardView` (`src/ui/AdvancedDrill.tsx:32-64`) always renders the answer group (`:49-61`). It is not
  remounted on a new card. The table diagram is hidden while answered (`:45`) and returns on the next card.
  `AdvancedDrill.onContinue` deals the next card (`:118-123`). `AdvancedCardView` is also rendered directly
  (no drill) by locked tests (`src/ui/AdvancedDrill.actions.test.tsx:115-162`, `AdvancedDrill.raise.test.tsx:33`)
  and by the layout-sweep fixtures, so a new prop must be optional with no change by default.
- **Browser check (AC#3), done for this spec.** I built the app into the scratchpad and ran a scratch Playwright
  probe with `page.mouse.dblclick` at Continue's centre, 700 ms after answering:
  - Basic drill, 375×667, 6 seeds × Chromium and WebKit: in **12/12** runs the second click answered the next
    card. Continue sits at y 392–454, where the next card's tier answers appear. The bug is real.
  - Advanced drill, Chromium and WebKit, 60 cards each at 375×667, 390×844, 1280×800 and 320×568:
    the Continue rectangle **never** overlaps the next card's answer group. The gap is at least 104 px (65 px at
    320×568). The returning table diagram sits under Continue's old place, and a double-click never answered.
    So Advanced is not affected today. It is pinned by SPEC-05 and guarded anyway (A-3).
  - Out of scope: a double-click on Learn → "Start practice" answers lesson card 1 (1/1 run, Chromium).
    A double-click on Home → "Basic drill" does not.
  - The orchestrator records this finding in the task's implementation notes (AC#3 "record that in the task").
- Playwright click actionability includes a hit-target check. While `pointer-events: none` is on, the click is
  retried with back-off `[0, 20, 100, 100, 500]` ms, so one guarded click costs about +0.8 s. TASK-6.10 measured it:
  basic-drill-seed went from 2.4/4.0 s to 26.9/28.3 s over 30 guarded Continue clicks
  (`doit/TASK-6.10/story-doc.md:38`). The full suite took 38.9 s wall time (`doit/TASK-6.10/build-log.md:8`).
  `Locator.press('Enter')` focuses the element and presses a key, with no hit-target check. The browser then fires
  `click` with `detail` 0, so it is never guarded and never waits (`e2e/pages-base-path.spec.ts:80-84` already
  answers and continues this way).
- **Locked e2e specs that answer a card dealt by Continue with a Playwright pointer click.** Each such answer waits
  about +0.8 s under this guard:
  | File:line | Owner(s) (`locked_tests`) | Guarded answers per run | Added time if unchanged | Re-pin (Q-1 recommended) |
  |---|---|---|---|---|
  | `e2e/basic-drill-seed.spec.ts:42` (answer) and `:44` (Continue) | TASK-4.2 | 29 | ≈ +23 s per browser: ~27 s → ~50 s (Chromium) / ~51 s (WebKit), against its 60 s limit (`:28`). It is already the e2e critical path, so the suite wall time grows by ≈ +23 s (38.9 s → ~62 s) | `:42` `.click()` → `.press('Enter')`; `:44` `.click()` → `.press('Enter')` |
  | `e2e/lesson-tick.spec.ts:55` | TASK-3.3 | 4 (cards 2–5) | ≈ +3.3 s × 2 projects (5.6/6.7 s → ~9/10 s) | `:55` `.click()` → `.press('Enter')` |
  | `e2e/layout-sweep.spec.ts:508` ("Learn, lesson 1 completed") | TASK-2.1, 2.7, 2.9, 3.1, 3.3, 4.1, 5.8, 6.1, 6.2, 6.3, 6.5, 6.6 | 4 | ≈ +3.3 s × 6 projects (full matrix) | `:508` `.click()` → `.press('Enter')` |
  | `e2e/pages-base-path.spec.ts:80-81` | TASK-2.2, 4.1, 6.1 | 0 (keyboard answer after the Continue at `:75`) | 0 | none |
  | `e2e/feedback-double-tap.spec.ts` | TASK-6.10 | 0 (it answers only the first card) | 0 | none |
  | all other e2e specs (Advanced specs, offline, storage-*, hole-cards, smoke) | — | 0 (first card only, or no answer after Continue) | 0 | none |
  No locked e2e answers an Advanced card after Continue. Without re-pins: ≈ +46 s for basic-drill-seed, +7 s for
  lesson-tick and +20 s for layout-sweep, ≈ +73 s of test time in total, and ≈ +23 s suite wall time. With Q-1 as
  recommended: the three journeys gain 0 s, basic-drill-seed also drops back to about 3–5 s (it loses TASK-6.10's
  ~23 s), and the only added e2e time is the new spec (≈ 3 s × 2 browsers). The suite wall time goes down.
- **Locked unit tests.** All of them answer with `element.click()` (`detail` 0), which is never guarded. No locked
  unit test outside `Feedback.*` dispatches a `MouseEvent` with `detail` (grep of `src/ui/*.test.tsx`). The
  TASK-6.10 tests `src/ui/Feedback.double-tap.test.tsx` and `Feedback.tap-guard.test.tsx` tap only the feedback,
  the Continue button and the aria-disabled picked Advanced answer before Continue, and answer later cards with
  `click()`. So they are unaffected. The new timer only removes a DOM attribute and sets no React state, so fake-timer
  tests ("10 seconds with no input") see no change and get no act() warning. No UI test snapshots the answer
  group's HTML.
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/ui/Feedback.tsx:34` → `TAP_GUARD_MS` (import it; do not redefine 500).
  - `src/ui/Feedback.tsx:90-103` → the attribute + timer + `detail > 0` pattern (generalise it in `tap-guard.ts`; do
    not edit Feedback).
  - `src/ui/Feedback.double-tap.test.tsx:28-100` → the `mount`/`cleanup`/`click`/`tap`/`codes`/`position`/`status`
    helper pattern, and `basicTwinDeals` (copy them; that file is locked and must not change).
  - `src/ui/LessonPractice.test.tsx:62-90` and `createMemoryProgressStore` (`src/storage/memory-store.ts`) → the
    lesson practice harness and the record/tick spies.
  - `e2e/feedback-double-tap.spec.ts:8-27` → the fixed-clock deal pattern (`page.clock.setFixedTime`, `clockSeed`,
    `createRandom`, `dealRandomBasicCard`, `formatCard`, `shownCodes`).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Same mechanism as TASK-6.10: a `data-tap-guard` attribute set in a `useLayoutEffect`, removed after `TAP_GUARD_MS` by a timer, with no React state. CSS `pointer-events: none` on the answer group, and each answer's click handler ignores `detail > 0` clicks inside a guarded group | (b) Handler time check only. Playwright clicks would be swallowed and the locked journeys would fail instead of waiting. (c) Ignore only `detail >= 2` clicks. Touch double-taps on iOS do not reliably count up `detail` (TASK-6.10 D-2(d)). (d) A shorter window. Against "about 500 ms" | Proven in TASK-6.10. Real taps really pass through, and happy-dom can test the handler check | no | n/a (task: "Reuse the TASK-6.10 guard pattern") |
| D-2 | One shared hook `useTapGuard(ref, armed, key?)` and `isGuardedTap(event)` in `src/ui/tap-guard.ts`, used by Basic and Advanced. Feedback is left alone (A-4) | Copy the effect into both components | One place for the timing and the check; small | no | n/a |
| D-3 | Basic: `BasicCardView` holds `const [continued, setContinued] = useState(false)` and gives Feedback a wrapped `onContinue` that calls `setContinued(true)` then the parent's `onContinue`. The tier answers are a private `TierAnswers` component that calls `useTapGuard(ref, guarded)` on mount | A ref written during render (flagged by eslint-plugin-react-hooks 7); a new prop on `BasicDrill`/`LessonPractice` | No change to `LessonPractice.tsx`. The guard starts exactly when Continue is used, and the first card is untouched (A-2) | no | n/a |
| D-4 | Advanced: `AdvancedCardView` gets an optional `guardAnswers?: boolean` (default false, so direct renders are unchanged). `AdvancedDrill` holds `continued` state, set to true in `onContinue`. The hook gets `key = card`, so the group re-arms on every new card | Remount the group with a React `key` (would drop focus and the buttons on every card) | The group is never remounted (§3), so the effect must re-run when the card changes | no | n/a |
| D-5 | Locked e2e journeys that answer after Continue switch those clicks to `Locator.press('Enter')`, so CI time does not grow | See Q-1 | See Q-1 | yes | Approved by Q-1 (auto-accepted, option a) |

## 5. Design

### Files to create / modify
- `src/ui/tap-guard.ts` — create: `useTapGuard`, `isGuardedTap`.
- `src/ui/BasicDrill.tsx` — modify: `continued` state and the wrapped continue in `BasicCardView`; the `TierAnswers` component with the guard.
- `src/ui/AdvancedDrill.tsx` — modify: the optional `guardAnswers` prop, the group ref and the guarded answer click; `continued` state in `AdvancedDrill`.
- `src/ui/app.css` — modify: `.tier-answers[data-tap-guard], .advanced-answers[data-tap-guard] { pointer-events: none; }` after the `.feedback[data-tap-guard]` rule (`src/ui/app.css:102-105`), with a one-line comment.
- `src/ui/continue-tap-guard.test.tsx` — create: SPEC-01 … SPEC-07.
- `e2e/continue-double-tap.spec.ts` — create: SPEC-08.
- `README.md` — modify: one sentence after "…Enter and Space are never delayed." (`README.md:78-79`): SPEC-10.
- `e2e/basic-drill-seed.spec.ts` — modify (locked, only per Q-1): lines 42 and 44 (SPEC-09).
- `e2e/lesson-tick.spec.ts` — modify (locked, only per Q-1): line 55 (SPEC-09).
- `e2e/layout-sweep.spec.ts` — modify (locked, only per Q-1): line 508 (SPEC-09).

### Locked files
Q-1 approved (a). The orchestrator has unlocked these files under their owning tasks (locks are per task): basic-drill-seed under TASK-4.2, lesson-tick under TASK-3.3, layout-sweep under its 12 owners. The builder does not unlock anything.
(Unlock commands already run; see qa.md.)
Exact edits (no other line changes, no
assertion added or dropped):
- `e2e/basic-drill-seed.spec.ts:42`: `await page.getByRole('button', { name: TIER_NAMES[tier], exact: true }).click();`
  → `… .press('Enter');`
- `e2e/basic-drill-seed.spec.ts:44`: `await page.getByRole('button', { name: 'Continue' }).click();` → `… .press('Enter');`
  (`test.setTimeout(60_000);` at `:28` stays.)
- `e2e/lesson-tick.spec.ts:55`: `await page.getByRole('button', { name: 'Premium' }).click();` → `… .press('Enter');`
- `e2e/layout-sweep.spec.ts:508`: `await page.getByRole('button', { name: 'Premium' }).click();` → `… .press('Enter');`
If Q-1 picks option (b), only `e2e/basic-drill-seed.spec.ts:42` changes. With (c), no locked file changes.
Every other locked file stays byte-identical.

### Components, interfaces and data
- `src/ui/tap-guard.ts`:
  ```ts
  import { useLayoutEffect, type RefObject } from 'react';
  import { TAP_GUARD_MS } from './Feedback';

  /**
   * While `armed`, sets `data-tap-guard` on the element for TAP_GUARD_MS after each commit in which `armed` or
   * `key` changed (and on mount). app.css makes real taps pass through while it is set.
   */
  export function useTapGuard(ref: RefObject<HTMLElement | null>, armed: boolean, key?: unknown): void {
    useLayoutEffect(() => {
      const el = ref.current;
      if (!armed || el === null) return;
      el.setAttribute('data-tap-guard', '');
      const timer = setTimeout(() => el.removeAttribute('data-tap-guard'), TAP_GUARD_MS);
      return () => {
        clearTimeout(timer);
        el.removeAttribute('data-tap-guard');
      };
    }, [ref, armed, key]);
  }

  /** A pointer click (detail >= 1) inside a guarded element. Keyboard activation (detail 0) never is. */
  export function isGuardedTap(event: { readonly detail: number; readonly currentTarget: EventTarget }): boolean {
    return (
      event.detail > 0 &&
      event.currentTarget instanceof Element &&
      event.currentTarget.closest('[data-tap-guard]') !== null
    );
  }
  ```
  The attribute is never in JSX, so React never owns it. Under StrictMode, mount → cleanup → mount re-arms, which
  is harmless.
- `BasicCardView` (props unchanged):
  - `const [continued, setContinued] = useState(false);`
  - `const continueAndGuard = (): void => { setContinued(true); onContinue(); };` is passed to `Feedback` as
    `onContinue`.
  - `pick === undefined` renders `<TierAnswers guarded={continued} onAnswer={onAnswer} />`. It renders the same
    markup as today (`div.tier-answers[role=group][aria-labelledby=basic-prompt]`, the prompt `<p>`, five buttons),
    plus `ref`. Each button: `onClick={(event) => { if (!isGuardedTap(event)) onAnswer(tier); }}`.
  - `TierAnswers` calls `useTapGuard(ref, guarded)`. It mounts fresh after each Continue, so the window starts at
    that commit.
- `AdvancedCardView`: new optional prop
  `/** Guard the answers for TAP_GUARD_MS whenever the card changes (set after a Continue). Default false. */ readonly guardAnswers?: boolean;`.
  `const groupRef = useRef<HTMLDivElement>(null); useTapGuard(groupRef, guardAnswers === true, card);`. The group
  `div` gets `ref={groupRef}`. The answer `onClick` becomes
  `answered ? undefined : (event) => { if (!isGuardedTap(event)) onAnswer?.(a); }`.
- `AdvancedDrill`: `const [continued, setContinued] = useState(false);`, `onContinue` adds `setContinued(true);`,
  and it renders `<AdvancedCardView card={drill.card} pick={pick} onAnswer={answer} guardAnswers={continued} />`.
- Invariant: from the commit that shows a card dealt by Continue until `TAP_GUARD_MS` later (or unmount / next card),
  its answer group has `data-tap-guard`. While it does, no click with `detail >= 1` on an answer calls `onAnswer`.
  `detail === 0` clicks behave exactly as before. The first card of a screen never has the attribute.

### Rules and algorithms
- t = 0 is the commit after Continue.
  - The second click of a double-click on Continue arrives on an answer at t ≈ 50–300 ms with `detail` 2 (or 1 on
    touch). It is ignored; in a real browser it passes through to `main`.
  - A pointer click on an answer at t = 499 ms is ignored. At t = 500 ms the attribute is gone, and a click answers
    once.
  - `Premium.click()` (detail 0, which is what Enter/Space on a focused answer fires) at t = 0 answers at once.
  - On the first card (no Continue yet), a pointer click at t = 0 answers at once, as today.
- Lesson practice 4 → 5: Continue on card 4 shows "5 / 5" with the answers guarded, and the second click is ignored.
  So no 5th record and no tick are written until a real answer.

### Error handling and configuration
- No errors are possible. If the ref is null, the hook does nothing (guard off). No configuration: `TAP_GUARD_MS` is
  a constant.

## 6. Behaviour specification

Test helpers (copied from `src/ui/Feedback.double-tap.test.tsx`): `click(el)` = `act(() => el.click())` (detail 0);
`tap(el, detail = 1)` = dispatch `new MouseEvent('click', { bubbles: true, cancelable: true, detail })` in `act`.
"Double-click Continue" in a unit test = `tap(Continue, 1)` and then, synchronously, `tap(b, 2)` on **each** of the
new card's answer buttons (the second click could land on any of them).

### SPEC-01: Basic drill — a double-click on Continue deals one card and does not answer it
- Verifies: AC#1, AC#6
- Behaviour: Given `vi.useFakeTimers()`, `<BasicDrill seed={1} />` and the twin deals `[d1, d2, d3]`, the learner
  answers "Premium" with `click()` and `vi.advanceTimersByTime(TAP_GUARD_MS)` runs (the feedback's own window ends),
  When Continue is double-clicked, Then the hole cards equal d2, `[role=status]` is absent, the buttons read exactly
  `['Premium','Strong','Playable','Speculative','Trash']`, and the group `.tier-answers` has `data-tap-guard`.
- Verification: acceptance `src/ui/continue-tap-guard.test.tsx::Basic drill: a double-click on Continue deals one card and does not answer it`

### SPEC-02: The window is exactly 500 ms (499 ignored, 500 answers once)
- Verifies: AC#4, AC#6
- Behaviour: Given the state right after SPEC-01's double-click (t = 0), When `vi.advanceTimersByTime(TAP_GUARD_MS - 1)`
  runs and `tap(Premium, 1)` is dispatched, Then there is still no status and the hole cards equal d2. When
  `vi.advanceTimersByTime(1)` runs, Then `.tier-answers` no longer has `data-tap-guard`. When `tap(Strong, 1)` then
  runs, Then the status is shown, the feedback lines read `[['Your pick','Strong'],["Hand's tier", TIER_NAMES[tierOf(d2.hand)]]]`,
  and the hole cards equal d2. Answered exactly once: the only button is Continue, and a following `click(Continue)`
  shows d3. `TAP_GUARD_MS === 500`.
- Verification: acceptance `src/ui/continue-tap-guard.test.tsx::the next card's answers ignore taps for 500 ms after Continue and then answer once`

### SPEC-03: Keyboard answers on a new card are never delayed
- Verifies: AC#5, AC#6
- Behaviour: Given fake timers, `<BasicDrill seed={1} />` answered, the feedback window passed, and Continue used
  (a) with `tap(Continue, 1)` and (b) with `click(Continue)` (keyboard activation) on a fresh mount each, When at
  t = 0 (no timer advanced) `click(Premium)` runs (detail 0, what Enter/Space on a focused answer fires), Then the
  status is shown at once, "Your pick" is "Premium", and the hole cards equal d2.
- Verification: acceptance `src/ui/continue-tap-guard.test.tsx::a keyboard answer right after Continue answers at once`

### SPEC-04: Lesson practice — a double-click on Continue (including 4th → 5th) advances by one and answers nothing
- Verifies: AC#2, AC#6, AC#7
- Behaviour: Given fake timers, `store = createMemoryProgressStore()` with `vi.spyOn(store,'addAnswer')` and
  `vi.spyOn(store,'putEntry')`, `onDone = vi.fn()`, and
  `<LessonPractice lesson={LESSONS[0]} cards={['AA','K8s','72o','QQ','T9s'].map(h => dealBasicCard(createRandom(1), h))} store={store} onDone={onDone} />`.
  When for n = 1…4 the learner answers "Premium" with `click()`, advances `TAP_GUARD_MS`, and double-clicks
  Continue, Then after each double-click the position reads `"<n+1> / 5"`, there is no status, the five tier
  buttons are shown, and `onDone` has 0 calls. After card 4 → 5, flushing microtasks
  (`await vi.advanceTimersByTimeAsync(0)`), `addAnswer` has exactly 4 calls with hands `AA,K8s,72o,QQ` and `putEntry`
  has 0 `'lessonTicks'` calls. When `vi.advanceTimersByTime(TAP_GUARD_MS)` runs and the 5th card is answered with
  `tap(Premium, 1)`, then after `TAP_GUARD_MS` Continue is clicked with `click()`, Then `onDone` has exactly 1 call,
  `addAnswer` exactly 5 calls (`AA,K8s,72o,QQ,T9s`), and `putEntry` exactly 1 `'lessonTicks'` call with key
  `LESSONS[0].id`.
- Verification: acceptance `src/ui/continue-tap-guard.test.tsx::lesson practice: a double-click on Continue advances by one card and answers nothing, records and tick written once`

### SPEC-05: Advanced drill — the second click after Continue never answers; first card unguarded
- Verifies: AC#3, AC#6, AC#7
- Behaviour: Given fake timers, `onAnswered = vi.fn()` and `<AdvancedDrill seed={1} onAnswered={onAnswered} />`
  with twin deals `[a1, a2]` (`dealLevelCard(createRandom(1), unlockedLevels([]))` twice). The group
  `[role=group][aria-label="Your action"]` has no `data-tap-guard` on the first card. When the first answer is
  clicked with `tap(b, 1)` at t = 0, Then `onAnswered` has 1 call (the first card is not guarded). When
  `TAP_GUARD_MS` passes and Continue is double-clicked (`tap(Continue,1)`, then `tap(b,2)` on each answer), Then
  the hole cards equal a2, there is no status, no answer has `aria-pressed`, the group has `data-tap-guard`, and
  `onAnswered` still has 1 call. After `vi.advanceTimersByTime(TAP_GUARD_MS - 1)` a `tap(b,1)` is still ignored.
  After `vi.advanceTimersByTime(1)` a `tap(first,1)` makes `onAnswered` have exactly 2 calls, and the second call's
  `record.hand` is `a2.hand`. Also, `click(first)` (detail 0) at t = 0 after another Continue answers at once.
  (The browser check in §3 found that Advanced cannot be hit today; this test pins the outcome whatever the layout.)
- Verification: acceptance `src/ui/continue-tap-guard.test.tsx::Advanced drill: the second click of a double-click on Continue never answers the next card`

### SPEC-06: The first card of a screen is not guarded
- Verifies: AC#7
- Behaviour: Given fake timers and a fresh `<BasicDrill seed={1} />`, When nothing has been advanced, Then
  `.tier-answers` has no `data-tap-guard`, and `tap(Premium, 1)` at t = 0 shows the status with "Your pick" Premium.
  The same holds for a fresh `LessonPractice` card 1 ("1 / 5").
- Verification: unit `src/ui/continue-tap-guard.test.tsx::the first card of a screen answers a tap at once`

### SPEC-07: Each new card starts its own window; unmount clears the timer
- Verifies: AC#1, AC#6
- Behaviour: Given fake timers and `<BasicDrill seed={1} />`, When card 2 is reached by Continue, `TAP_GUARD_MS`
  passes, card 2 is answered, and the feedback window passes, and Continue is used again, Then card 3's
  `.tier-answers` has `data-tap-guard` and a `tap(b,1)` on it is ignored. When the drill is unmounted at
  t = 100 ms, Then `vi.getTimerCount()` is 0.
- Verification: unit `src/ui/continue-tap-guard.test.tsx::each card dealt by Continue starts its own guard and unmount clears it`

### SPEC-08: Real browser — a double-click on Continue does not answer the next card; a later tap answers it
- Verifies: AC#1, AC#4, AC#6
- Behaviour: Given the built app at 375×667 (Chromium and WebKit) with `page.clock.setFixedTime(Date.UTC(2026, 0, 1))`
  and deals `[d1, d2]` from `dealRandomBasicCard(createRandom(clockSeed(t)))`, When the learner opens Home →
  "Basic drill", clicks "Premium" (exact), sees `getByRole('status')`, and then
  `getByRole('button', { name: 'Continue' }).dblclick()`, Then `getByRole('status')` has count 0,
  `getByRole('button')` has exactly the five tier texts, and the hole-card codes equal d2. And When the learner then
  clicks "Strong" (exact; Playwright waits out the guard), Then the status is visible, the feedback region contains
  "Your pick" and "Strong", the hole-card codes still equal d2, and `getByRole('button')` has exactly `['Continue']`.
  One test, no `waitForTimeout`. The builder confirms it fails in Chromium against the unfixed code (git stash of
  `src/`) and notes this in build-log.md. The scratch probe in §3 reproduced the failure with this exact seed in both
  browsers.
- Verification: acceptance `e2e/continue-double-tap.spec.ts::a double-click on Continue deals the next card without answering it and a later tap answers it`

### SPEC-09: Locked journeys stay green; the TASK-6.10 guard is unchanged; e2e time is stated
- Verifies: AC#7
- Behaviour: Given the change, When the full unit and e2e suites run, Then all pass. `src/ui/Feedback.tsx` and every
  locked file are byte-identical to their snapshots, except the Q-1 re-pins listed in §5 "Locked files" (each a
  `.click()` → `.press('Enter')` swap, no assertion changed). Lint (0 warnings) and typecheck pass, and coverage
  thresholds hold. build-log.md records the per-spec times of `basic-drill-seed`, `lesson-tick`, `layout-sweep`
  and `continue-double-tap` in both browsers, plus the full-suite wall time against TASK-6.10's 38.9 s.
- Verification: command `npm run lint && npm run typecheck && npm test && npx playwright test && git diff --exit-code baf943d -- src/ui/Feedback.tsx`

### SPEC-10: README states the Continue guard
- Verifies: AC#4
- Behaviour: Given `README.md`, When read, Then right after "Enter and Space are never delayed." (and before "It
  never advances on a timer.") it says: "Likewise, a tap on the answers in the first half second after Continue is
  ignored, so a quick double tap on Continue never answers the next card."
- Verification: manual Judge reads `README.md` around lines 77-80

## 7. Edge cases
- Double and triple click (detail 2/3) on any answer of the new card: SPEC-01, SPEC-04, SPEC-05 (detail 2 on every button).
- Boundary at 499/500 ms: SPEC-02, SPEC-05.
- 4th → 5th lesson card (records and tick): SPEC-04.
- Keyboard answer at once (Enter/Space give `detail` 0): SPEC-03, SPEC-05.
- First card of a screen: SPEC-06 (deliberately unguarded, A-2).
- Next card while a guard timer is pending (fast keyboard answer + Continue): the hook cleanup clears the old timer;
  SPEC-07 covers a fresh window per card and unmount.
- Leaving the screen during the window: SPEC-07 (no leaked timer).
- The last lesson card's Continue unmounts the practice: `setContinued` on an unmounting component is a no-op in
  React 19. Covered by SPEC-04's `onDone` count.
- StrictMode double effect: harmless by design (§5), not separately tested.
- Concurrency, permissions, dependency failure: N/A, purely local UI timing.

## 8. Security considerations
- No new trust boundary, input, storage, network, dependency or randomness. N/A.

## 9. Non-functional
- Guard window 500 ms ±0 in fake-timer tests. No real sleeps in unit tests, and no `waitForTimeout` in the e2e.
- REQ-044 (Continue-to-card ≤ 100 ms p95) is unaffected: the guard delays nothing a valid input does, and keyboard
  is never delayed.
- E2E cost (AC#7). New spec: ≈ 3 s per browser (it waits out two guards of ≈ 0.8 s each). With Q-1 as recommended,
  the locked journeys gain 0 s and basic-drill-seed drops from ~27 s to ~3–5 s, so the suite wall time (38.9 s after
  TASK-6.10) goes down. Without re-pins: ≈ +73 s of test time and ≈ +23 s suite wall time (§3 table). No slow-group
  test is needed, because nothing here is a speed or scale check.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview -- --port 4173` then open `http://localhost:4173/limitflash/` → Basic drill, answer, wait 1 s, double-click Continue
- New tests (path → SPEC ids):
  - `src/ui/continue-tap-guard.test.tsx` → SPEC-01, SPEC-02, SPEC-03, SPEC-04, SPEC-05, SPEC-06, SPEC-07
  - `e2e/continue-double-tap.spec.ts` → SPEC-08 (`npx playwright test e2e/continue-double-tap.spec.ts`)
- Judge end-to-end scenario: run the built app in Chromium and WebKit at 375×667.
  1. Basic drill: answer, wait about 1 s, double-click Continue. The next card shows unanswered. Wait about 1 s
     and tap an answer: it is graded once.
  2. Lesson 1 practice: double-click Continue on cards 1–4. The position goes up by one each time and each card is
     unanswered. Finish card 5: back on Learn with the tick.
  3. Advanced drill: answer, wait, double-click Continue. The next card is unanswered.
  4. Keyboard: Continue with Enter, then Tab to an answer and press Enter at once. It answers immediately.

## 11. Open questions
- None. Q-1 answered (a), auto-accepted — see qa.md and D-5.

## 12. Clarifications log
See `doit/TASK-6.11/qa.md`.
