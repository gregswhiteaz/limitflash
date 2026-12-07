# Spec: TASK-6.10 — Keep the feedback on screen when I double-tap an answer

Status: READY (approved 2026-12-06)
Task: TASK-6.10 · Parent/epic: TASK-6 (Learn from each answer) · Requirements: REQ-021.6 (context only) · Dream: limit-flash

## 1. Summary
A quick second tap after answering lands on the new feedback block, and today that tap continues at once, so the
learner never reads the feedback. The cause is in the shared `src/ui/Feedback.tsx`: the whole `<section>` has
`onClick={onContinue}` (`src/ui/Feedback.tsx:102-106`), and the feedback appears where the answers were. This task
adds a 500 ms tap guard to `Feedback`. For 500 ms after the feedback renders, pointer taps on it do nothing.
Keyboard Enter/Space and later taps work as they do today. The fix is in `Feedback`, so it covers the Basic drill,
lesson practice and the Advanced drill.

## 2. Scope
- In scope:
  - `src/ui/Feedback.tsx`: the tap guard (attribute + timer + click check), and the exported constant
    `TAP_GUARD_MS = 500`.
  - `src/ui/app.css`: one rule, `.feedback[data-tap-guard] { pointer-events: none; }`.
  - New Feedback-level acceptance test `src/ui/Feedback.tap-guard.test.tsx` (fake timers, no real sleeps).
  - New screen-level acceptance test `src/ui/Feedback.double-tap.test.tsx` (Basic drill, Advanced drill, lesson
    practice incl. the 5th card; grading/record/tick written once).
  - One new real-browser e2e spec `e2e/feedback-double-tap.spec.ts` (Basic drill, one test).
  - Locked-file edit, only if Q-1 is approved: `e2e/basic-drill-seed.spec.ts` gets one added line,
    `test.setTimeout(60_000);` (see §5 "Locked files").
  - README: one sentence in the Basic feedback paragraph (`README.md:73-78`).
- Not doing:
  - Time-guarding keyboard continue (Enter/Space). Today's handling stays as it is, including the existing
    `event.repeat` guard (`src/ui/Feedback.tsx:86-90`) (A-2).
  - Any visual change during the guard (no dimming, no disabled look, no animation) (A-1).
  - `aria-disabled`/`disabled` on Continue during the guard. Focus still moves to Continue on mount
    (`src/ui/Feedback.tsx:79-81`), and screen readers would announce it as "dimmed/unavailable" on every card (D-2).
  - The opposite case: a double-click on Continue whose second click lands on the next card's answer buttons and
    answers it. This is a different bug, raised as a scope concern and not fixed here.
  - Changes to `BasicDrill.tsx`, `AdvancedDrill.tsx` or `LessonPractice.tsx`. The guard lives only in `Feedback`.
  - Timeouts / "Time's up" feedback [TASK-6.8] and motion [TASK-6.9].
  - Any new dependency, npm script, CI job, or a second e2e journey.
- Scope budget: files=7, lines=400   (Feedback.tsx ~+25; app.css ~+5; Feedback.tap-guard.test ~120; Feedback.double-tap.test ~170; e2e/feedback-double-tap.spec ~55; basic-drill-seed.spec +1; README ~+3)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Nothing about the feedback looks different during the 500 ms guard. Continue is drawn and focused at once as today | yes | 500 ms is shorter than reading the grade. A changing look would flash on every card | Dim Continue for 500 ms; fade the feedback in |
| A-2 | Only pointer taps/clicks are guarded, meaning `click` events with `detail >= 1`. Keyboard activation (Enter/Space on the focused Continue, which fires `click` with `detail === 0`) and the document Enter/Space handler are never guarded | yes | The AC describe taps. A held key that answered is already ignored through `event.repeat` (`src/ui/Feedback.tsx:86-90`). A Space held on an answer cannot click Continue either: its repeats are `preventDefault`ed, so Continue never becomes active and the keyup does not activate it. Every locked unit test continues with `element.click()` (`detail === 0`), so all of them keep passing unchanged | Also guard Enter/Space for 500 ms. That would break the locked `e2e/pages-base-path.spec.ts:80-84` (Enter right after answering) |
| A-3 | The window starts when the feedback is committed (a `useLayoutEffect` on mount), not at the answer click | yes | Both happen in the same discrete React update, so the difference is far below 1 ms. Mount is the only moment `Feedback` can see | Pass the answer time in as a prop |
| A-4 | Programmatic or synthetic clicks with `detail === 0` (`element.click()`, keyboard activation) are not guarded | yes | A11y tools and keyboard users must never be blocked. This is what keeps the locked tests unchanged | Guard all clicks |

## 3. Current system
- Stack: React 19 + Vite + TypeScript. `npm test` = `vitest run --coverage` (`package.json:13`). The node environment
  is the default, and UI tests opt in to happy-dom with `// @vitest-environment happy-dom`
  (`src/ui/Feedback.test.tsx:1`). E2E is Playwright (`playwright.config.ts`). Non-matrix specs run at 375×667 in
  Chromium and WebKit, and the default test timeout is 30 s.
- `src/ui/Feedback.tsx:63-136`: `Feedback` focuses Continue on mount (`:79-81`). A document `keydown` listener
  continues on Enter/Space, ignores `repeat` (it calls `preventDefault`), and ignores keys whose target is a control
  (`:83-98`). The `<section onClick={onContinue}>` (`:101-106`) is the tap area. Continue has no handler of its own
  (`:126-133`).
- Users of `Feedback`:
  - `BasicCardView` swaps the tier answers for `Feedback` in place (`src/ui/BasicDrill.tsx:66-85`). It is used by
    `BasicDrill` (`:37`) and `LessonPractice` (`src/ui/LessonPractice.tsx:97`).
  - `AdvancedDrill` renders `Feedback` below the answers, which stay visible with `aria-disabled`. The table diagram
    is removed on answer, so the content moves up (`src/ui/AdvancedDrill.tsx:44-58, 129-141`).
- Grading and records happen in the answer handlers, never in `Feedback`. `AdvancedDrill.answer` returns early once
  answered (`src/ui/AdvancedDrill.tsx:95-115`), and `LessonPractice.answer` saves the record and, on the 5th card,
  the tick (`src/ui/LessonPractice.tsx:50-80`). `LessonPractice.next` calls `onDone` once (`:83-90`). The guard
  never touches these paths, so AC#5 holds by construction and is checked by tests.
- happy-dom's `HTMLElement.click()` dispatches a `PointerEvent('click')` with no `detail`, so `detail === 0`
  (`node_modules/happy-dom/lib/nodes/html-element/HTMLElement.js:774-780`; `UIEvent` defaults `detail` to 0,
  `node_modules/happy-dom/lib/event/UIEvent.js:23`). A test simulates a real tap with
  `new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 })`.
- Playwright click actionability includes a hit-target check. When another element receives the click point, the
  click is retried with back-off `[0, 20, 100, 100, 500]` ms (`node_modules/playwright-core/lib/coreBundle.js`,
  `_retryAction`). So a Playwright click on Continue during the guard waits (about 0.7–0.9 s after the answer)
  and then clicks once. It is never swallowed.
- **Locked tests and the guard.** Every locked unit test continues with `element.click()` or keyboard events, so
  `detail === 0` and none of them change. That covers `src/ui/BasicDrill.feedback.test.tsx`, `BasicDrill.test.tsx`
  (TASK-4.1/6.1/6.6), `AdvancedDrill.*.test.tsx` (TASK-5.x/6.2/6.3/6.5), `Feedback.grades.test.tsx` (TASK-6.2),
  `LessonPractice.test.tsx` and `Learn.practice.test.tsx` (TASK-3.2), and `Learn.ticks.test.tsx` (TASK-3.3). The
  "10 seconds with no input" fake-timer tests (`BasicDrill.feedback.test.tsx:155`, `AdvancedDrill.feedback.test.tsx:164`)
  fire the guard timer. That timer only removes a DOM attribute and sets no React state, so the tests see no change
  and get no act() warning. No unit test dispatches a `MouseEvent`/`PointerEvent` with `detail` (grep of `src`, `e2e`).
  The locked e2e specs that click Continue with Playwright right after answering:
  | File:line | Owner(s) | Effect of the guard | Change? |
  |---|---|---|---|
  | `e2e/basic-drill-seed.spec.ts:43` (30 cards) | TASK-4.2 | Each Continue click waits ~0.9 s, adding ~27 s. The last run took 4.2 s in WebKit, so it would reach ~31 s and pass the 30 s default timeout | **Yes**: one added line `test.setTimeout(60_000);` (Q-1). No assertion changes |
  | `e2e/lesson-tick.spec.ts:56` (5 cards) | TASK-3.3 | +~4.5 s; last run 4.3 s, so ~9 s | No |
  | `e2e/layout-sweep.spec.ts:509` "Learn, lesson 1 completed" (5 cards) | TASK-2.1, 2.7, 2.9, 3.1, 3.3, 4.1, 5.8, 6.1, 6.2, 6.3, 6.5, 6.6 | +~4.5 s; last run ≤ 1.8 s | No |
  | `e2e/pages-base-path.spec.ts:75` (1 click) and `:79` (Enter, unguarded) | TASK-2.2, 4.1, 6.1 | +~0.9 s | No |
  The layout-sweep fixture pages that mount `Feedback` directly (`e2e/layout-sweep.spec.ts:74-114, 164-310`) only
  check visibility and layout, and those are unaffected.
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/ui/Feedback.test.tsx:10-60` → the `mount`/`cleanup`/`key`/`click` helper pattern (copy it into the new test
    files; that file is not locked, but leave it unchanged).
  - `src/ui/LessonPractice.test.tsx:62-90` → `deal(hands)`, `practice(cards, store, onDone)`, `position`, `section`
    helpers; `createMemoryProgressStore` (`src/storage/memory-store.ts`) for the record/tick spies.
  - `src/ui/advanced-fixtures.ts:15` → `ADVANCED_FIXTURES` for a fixed Advanced card.
  - `e2e/basic-drill-seed.spec.ts:9-17` → the fixed-clock seed pattern (`page.clock.setFixedTime`,
    `clockSeed`, `createRandom`, `dealRandomBasicCard`, `formatCard`) for the known first/second deals.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Window = exactly 500 ms (`TAP_GUARD_MS = 500`), from the feedback's mount | 300 ms; 700 ms; the OS double-click interval | The AC set the value ("about 500 ms", AC#1). 500 ms is also the common OS double-click interval. Settled by the task, so not asked | no | n/a (AC#1) |
| D-2 | Mechanism: while the guard is on, the `<section>` carries the `data-tap-guard` attribute. CSS `pointer-events: none` makes real taps fall through to the page behind, and the section's click handler also ignores clicks with `detail >= 1` while the attribute is present. The attribute is added in a `useLayoutEffect` on mount and removed by a `setTimeout(TAP_GUARD_MS)`. No React state is involved | (b) a time check only in the click handler. Locked Playwright specs would click Continue during the window, the click would be swallowed, and `lesson-tick`, `layout-sweep` and `pages-base-path` would fail. (c) `aria-disabled` on Continue for 500 ms. Playwright would wait too, but screen readers would hear "dimmed" on every card because focus moves to Continue at mount. (d) Ignore only `detail >= 2` clicks (browser double-click detection). No timing at all, but touch taps on iOS Safari do not reliably count up `detail`, so the bug could stay on phones. (e) React state + timer. Its state update outside `act()` would log warnings in long-running tests | Real taps really don't land, and Playwright's hit-target check waits for the guard to end, so locked e2e specs pass with no change except Q-1. The handler check makes the guard testable at the `Feedback` level in happy-dom (AC#6). There is no a11y announcement change | no | n/a |
| D-3 | Unlock `e2e/basic-drill-seed.spec.ts` (owner TASK-4.2) to add `test.setTimeout(60_000);` as the first line of its test body. This follows the precedent of `e2e/deployed.spec.ts:7` (`test.setTimeout(90_000)`). No other line changes | (b) A guard shorter than ~350 ms, so Playwright's 4th retry (~360 ms) lands. Flaky, and against AC#1's "about 500 ms". (c) Mechanism (d) above. (d) Leave it and risk a timeout on WebKit | The 30-card journey gains ~27 s from 30 guarded Continue clicks | yes | Approved by Q-1 (auto-accepted) |

## 5. Design

### Files to create / modify
- `src/ui/Feedback.tsx` — modify: `TAP_GUARD_MS`, the section ref, the layout effect, and the guarded click handler.
- `src/ui/app.css` — modify: `.feedback[data-tap-guard] { pointer-events: none; }` after the `.feedback` rule (`src/ui/app.css:95-100`).
- `src/ui/Feedback.tap-guard.test.tsx` — create: SPEC-01, SPEC-04, SPEC-05, SPEC-06.
- `src/ui/Feedback.double-tap.test.tsx` — create: SPEC-02, SPEC-03, SPEC-07, SPEC-08.
- `e2e/feedback-double-tap.spec.ts` — create: SPEC-09.
- `e2e/basic-drill-seed.spec.ts` — modify (locked; one added line; only if Q-1 approved): SPEC-10.
- `README.md` — modify: one sentence after "Continue, a tap anywhere on the feedback, or Enter or Space." (`README.md:78`): SPEC-11.

### Locked files
`e2e/basic-drill-seed.spec.ts` is in `locked_tests` of TASK-4.2 only. If Q-1 is approved, the orchestrator runs
`doit.py unlock TASK-6.10 e2e/basic-drill-seed.spec.ts --reason "TASK-6.10 tap guard: 30 guarded Continue clicks; add test.setTimeout(60_000)"`
before the build. The edit adds exactly one line, `  test.setTimeout(60_000);`, as the first statement inside
the test body (before `await page.clock.setFixedTime(FIXED_TIME_MS);`, `e2e/basic-drill-seed.spec.ts:28`). No
assertion, step or other line changes. Every other locked file (listed in §3) stays byte-identical and must pass.

### Components, interfaces and data
- `export const TAP_GUARD_MS = 500;` in `src/ui/Feedback.tsx`.
- `FeedbackProps` is unchanged. Update the `onContinue` doc comment to: "Called exactly once per continue action: a
  click on the feedback, or Enter or Space. Pointer taps in the first `TAP_GUARD_MS` after the feedback appears are
  ignored."
- Inside `Feedback`:
  - `const sectionRef = useRef<HTMLElement>(null);` on the `<section>`.
  - ```ts
    useLayoutEffect(() => {
      const section = sectionRef.current;
      if (section === null) return;
      section.setAttribute('data-tap-guard', '');
      const timer = setTimeout(() => section.removeAttribute('data-tap-guard'), TAP_GUARD_MS);
      return () => clearTimeout(timer);
    }, []);
    ```
    The attribute is not in the JSX. React never owns it, so a re-render cannot add it back or remove it.
    Under StrictMode the mount → cleanup → mount sequence sets it again and restarts the timer, which is harmless.
  - Section click handler:
    ```ts
    const onSectionClick = (event: React.MouseEvent<HTMLElement>): void => {
      // A tap that lands in the first TAP_GUARD_MS (the second tap of a double-tap on an answer) is ignored.
      if (event.detail > 0 && event.currentTarget.hasAttribute('data-tap-guard')) return;
      onContinue();
    };
    ```
  - Update the comment on the section (`src/ui/Feedback.tsx:101`) to mention the guard.
- Invariant: the attribute is present from the commit that shows the feedback until `TAP_GUARD_MS` later (or until
  unmount). While it is present, no click with `detail >= 1` calls `onContinue`. Clicks with `detail === 0` and the
  Enter/Space path behave exactly as before.

### Rules and algorithms
- t = 0 is when the feedback mounts (the answer).
  - A pointer click at t = 120 ms with `detail` 1 or 2 is ignored. In a real browser it never reaches the section,
    because of `pointer-events: none`.
  - A pointer click at t = 499 ms is ignored. At t = 500 ms the timer has run, the attribute is gone, and the click
    continues once.
  - Enter on the body at t = 10 ms continues once (unchanged).
  - A keyboard activation of the focused Continue at t = 10 ms (a `click` with `detail` 0) continues once
    (unchanged).
- Each new feedback, whether a new card or a remount, starts its own window.

### Error handling and configuration
- No errors are possible. If the ref is null (it cannot be after mount), the effect does nothing and the guard is
  off. There is no configuration: the value is a constant.

## 6. Behaviour specification

### SPEC-01: Feedback ignores pointer taps for 500 ms after it appears, then continues once
- Verifies: AC#1, AC#2, AC#3, AC#6
- Behaviour: Given `vi.useFakeTimers()` and a mounted `<Feedback grade={{grade:'correct',major:false}} lines={LINES} onContinue={spy} />`
  (both the stacked and the `layout="row"` variant), When a `MouseEvent('click', {bubbles:true, cancelable:true, detail})`
  is dispatched with detail 1 and then with detail 2 on each of the section, the status `<p>` and the Continue button
  at t = 0, and again after `vi.advanceTimersByTime(TAP_GUARD_MS - 1)`, Then `spy` has 0 calls. The section has the
  attribute `data-tap-guard`, and `TAP_GUARD_MS === 500`. And When `vi.advanceTimersByTime(1)` runs and one
  detail-1 click is dispatched on the Continue button, Then `spy` has exactly 1 call and the section no longer has
  `data-tap-guard`.
- Verification: acceptance `src/ui/Feedback.tap-guard.test.tsx::Feedback ignores pointer taps for 500 ms after it appears and then a tap continues once`

### SPEC-02: Basic drill — a double-tap on an answer keeps the feedback and deals no new card
- Verifies: AC#1, AC#5
- Behaviour: Given `<BasicDrill seed={1} />` showing the first twin deal, When `act(() => Premium.click())` runs and
  then, synchronously with no await or timer in between, a detail-1 click and a detail-2 click are dispatched on the
  feedback section and on Continue, Then the status still shows the same grade text, the lines still read "Your
  pick: Premium" and "Hand's tier: <tier of deal 1>", the hole cards still equal deal 1, and no tier answer buttons
  are shown. And When Continue is then activated with `element.click()` (detail 0), Then the hole cards equal twin
  deal 2 (exactly one new card).
- Verification: acceptance `src/ui/Feedback.double-tap.test.tsx::Basic drill keeps the feedback and deals no card on a double-tap after answering`

### SPEC-03: Advanced drill — a double-tap keeps the feedback, deals no card, and grades once
- Verifies: AC#2, AC#5
- Behaviour: Given `<AdvancedDrill seed={1} onAnswered={spy} />`, When the first answer button is clicked and then,
  synchronously, detail-1 and detail-2 clicks are dispatched on the feedback section, on Continue and on the
  (aria-disabled) answer that was picked, Then `spy` has been called exactly once, with the same `grade` and `record`
  as the first call. The status text and the hole cards are unchanged, and the picked answer still has
  `aria-pressed="true"`. And When Continue is activated with `element.click()`, Then twin deal 2 is shown (hole
  cards, seat and situation as in `AdvancedDrill.feedback.test.tsx`'s `twinDeals`), exactly one new card.
- Verification: acceptance `src/ui/Feedback.double-tap.test.tsx::Advanced drill keeps the feedback, deals no card and grades once on a double-tap`

### SPEC-04: Continue after the window works for click, tap, Enter and Space exactly once
- Verifies: AC#4, AC#6
- Behaviour: Given fake timers and a mounted `Feedback` after `vi.advanceTimersByTime(TAP_GUARD_MS)`, When each of
  the following is done on a freshly mounted Feedback, Then `onContinue` has exactly 1 call:
  - a detail-1 click on Continue ("click"),
  - a detail-1 click on the section ("tap"),
  - a keydown Enter on `document.body`,
  - a keydown Space on `document.body`,
  - `Continue.click()` (detail 0, which is what a browser fires for Enter/Space on the focused button).
  And a keydown Enter with `repeat: true` gives 0 calls and `defaultPrevented === true` (unchanged).
- Verification: acceptance `src/ui/Feedback.tap-guard.test.tsx::after the window Continue click, tap, Enter or Space each continue exactly once`

### SPEC-05: Keyboard continue is never delayed by the guard
- Verifies: AC#4
- Behaviour: Given fake timers and a freshly mounted `Feedback` at t = 0 (guard on), When a keydown Enter on
  `document.body`, or a keydown Space on `document.body`, or `Continue.click()` (detail 0, keyboard activation)
  happens, Then `onContinue` has exactly 1 call each time (one fresh mount per case), and Continue is
  `document.activeElement`.
- Verification: acceptance `src/ui/Feedback.tap-guard.test.tsx::Enter, Space and keyboard activation of Continue continue at once during the window`

### SPEC-06: Each new feedback starts its own window; unmount clears the timer
- Verifies: AC#1, AC#6
- Behaviour: Given fake timers, When a Feedback is mounted, `vi.advanceTimersByTime(TAP_GUARD_MS)` runs, it is
  unmounted, and a new Feedback is mounted, Then the new section has `data-tap-guard` and a detail-1 click on it
  gives 0 calls. And When a Feedback is unmounted at t = 100 ms, Then `vi.getTimerCount()` is 0.
- Verification: unit `src/ui/Feedback.tap-guard.test.tsx::a new feedback starts its own guard and unmount clears the timer`

### SPEC-07: Lesson practice — a double-tap on any card, including the 5th, does not move on; record and tick are written once
- Verifies: AC#3, AC#5
- Behaviour: Given `<LessonPractice lesson={LESSONS[0]} cards={deal(['AA','K8s','72o','QQ','T9s'])} store={store} onDone={onDone} />`,
  where `store = createMemoryProgressStore()` has `vi.spyOn(store, 'addAnswer')` and `vi.spyOn(store, 'putEntry')`,
  When on each card the learner clicks "Premium" and then, synchronously, detail-1 and detail-2 clicks are
  dispatched on the feedback section and on Continue, Then the position still reads `"<n> / 5"`, the feedback is
  still shown, and `onDone` has not been called. Then Continue is activated with `element.click()`. After the 5th
  card's double-tap, the position reads "5 / 5" and `onDone` has 0 calls. After its `Continue.click()`, `onDone` has
  exactly 1 call. After `vi.waitFor`, `addAnswer` has exactly 5 calls with hands `AA, K8s, 72o, QQ, T9s` in order,
  and `putEntry` has exactly 1 call whose store argument is `'lessonTicks'`, with key `LESSONS[0].id`.
- Verification: acceptance `src/ui/Feedback.double-tap.test.tsx::lesson practice does not move on after a double-tap on any card and writes each record and the tick once`

### SPEC-08: A tap outside the feedback still does nothing, during and after the window
- Verifies: AC#1
- Behaviour: Given `<BasicDrill seed={1} />` answered "Premium", When a detail-1 click is dispatched on the `h1` and
  on a hole card, both inside the window and after it, Then the feedback stays and the hole cards still equal deal 1.
  (Inside the window, real timers are used and the clicks are dispatched synchronously after the answer. "After the
  window" uses fake timers set up before mounting, with `vi.advanceTimersByTime(TAP_GUARD_MS)`.)
- Verification: unit `src/ui/Feedback.double-tap.test.tsx::taps outside the feedback never continue`

### SPEC-09: Real browser — a double-click on a Basic answer keeps the feedback; Continue after the window deals exactly one card
- Verifies: AC#1, AC#4, AC#6
- Behaviour: Given the built app at 375×667 (Chromium and WebKit) with `page.clock.setFixedTime(Date.UTC(2026, 0, 1))`,
  so the first two deals are known from `dealRandomBasicCard(createRandom(clockSeed(t)))`, When the learner opens
  Home → "Basic drill" and `dblclick()`s the "Premium" button (exact name), Then
  `getByRole('status')` is visible, the hole-card codes (`ul[aria-label="Hole cards"] [data-card]`) equal deal 1,
  and `getByRole('button')` has exactly the text `['Continue']`. And When the learner clicks Continue (Playwright
  waits for the guard), Then `getByRole('status')` has count 0, the five tier answers are shown, and the hole-card
  codes equal deal 2 (not deal 3). The spec has one test and no `waitForTimeout`. The builder confirms it fails in
  Chromium against the unfixed `Feedback.tsx` (git stash), which is noted in build-log.md.
- Verification: acceptance `e2e/feedback-double-tap.spec.ts::a double-click on a Basic answer keeps the feedback and Continue then deals exactly the next card`

### SPEC-10: Existing journeys and tests still pass (locked tests unchanged except the Q-1 line)
- Verifies: AC#4, AC#5
- Behaviour: Given the change, When the full unit suite and the full e2e suite run, Then all pass. Every locked file
  is byte-identical to its snapshot, except `e2e/basic-drill-seed.spec.ts`, which differs by exactly the added
  `test.setTimeout(60_000);` line (if Q-1 is approved). Lint and typecheck pass with zero warnings, and coverage
  thresholds hold.
- Verification: command `npm run lint && npm run typecheck && npm test && npx playwright test`

### SPEC-11: README states the guard
- Verifies: AC#4
- Behaviour: Given `README.md`, When read, Then right after "Continue, a tap anywhere on the feedback, or Enter or
  Space." it says: "A tap in the first half second after answering is ignored, so a quick double tap on an answer
  never skips the feedback; Enter and Space are never delayed."
- Verification: manual Judge reads `README.md` around line 78

## 7. Edge cases
- Double tap (detail 2) and triple tap: SPEC-01, SPEC-02, SPEC-03, SPEC-07.
- Boundary at 499/500 ms: SPEC-01.
- The 5th lesson card (the lesson would end): SPEC-07.
- Held key / key repeat: unchanged and still covered (SPEC-04 repeat case; existing locked
  `BasicDrill.feedback.test.tsx:250`).
- Keyboard right after answering: SPEC-05.
- Tap outside the feedback: SPEC-08.
- Unmount during the window (leaving the screen): SPEC-06 (timer cleared, no leak).
- A new card's feedback after Continue: SPEC-06 (fresh window).
- StrictMode double effect: harmless by design (§5). Not separately tested.
- Advanced answers stay on screen (aria-disabled) under the feedback. A tap on them already does nothing
  (`src/ui/AdvancedDrill.tsx:56`), and SPEC-03 includes it.
- Concurrency, permissions, dependency failure: N/A. The change is purely local UI timing.

## 8. Security considerations
- No new trust boundary, input, storage, network, dependency or randomness. N/A.

## 9. Non-functional
- Guard window 500 ms ±0 in fake-timer tests (SPEC-01).
- No real sleeps in unit tests. The e2e uses no `waitForTimeout`.
- REQ-044 (Continue-to-card ≤ 100 ms p95) is unaffected, because the guard delays nothing after a valid continue.
- E2E cost: one new spec (2 projects, ~3 s each). The existing journeys gain ~0.9 s per Continue click
  (basic-drill-seed ~+27 s, covered by Q-1). No slow-group test is needed: nothing here is a speed/scale check.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview -- --port 4173` then open `http://localhost:4173/limitflash/`, Basic drill, double-click an answer
- New tests (path → SPEC ids):
  - `src/ui/Feedback.tap-guard.test.tsx` → SPEC-01, SPEC-04, SPEC-05, SPEC-06
  - `src/ui/Feedback.double-tap.test.tsx` → SPEC-02, SPEC-03, SPEC-07, SPEC-08
  - `e2e/feedback-double-tap.spec.ts` → SPEC-09 (`npx playwright test e2e/feedback-double-tap.spec.ts`)
- Test helper for a real tap: `function tap(el: Element | null | undefined, detail = 1): void { expect(el).toBeTruthy(); act(() => { (el as Element).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail })); }); }`
- Judge end-to-end scenario: run the built app in Chromium and WebKit at 375×667.
  1. Basic drill: double-click an answer. The feedback stays. Wait about 1 s and click Continue: exactly one new card.
  2. Lesson 1 practice: double-click each of the 5 answers. The position never skips, the 5th stays on its
     feedback, and Continue returns to Learn with the tick.
  3. Advanced drill: double-click an answer. The feedback stays.
  4. Answer with the keyboard (Tab to an answer, Enter), then press Enter at once. It continues immediately, as
     today.

## 11. Open questions
- None. Q-1 answered yes (recommended), auto-accepted — e2e/basic-drill-seed.spec.ts unlocked under TASK-4.2 to add `test.setTimeout(60_000);` only; see qa.md.

## 12. Clarifications log
See `doit/TASK-6.10/qa.md`.
