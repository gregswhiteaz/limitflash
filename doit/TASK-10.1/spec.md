# Spec: TASK-10.1 — Start a Focus drill dealt only from my chosen seat group and level

Status: READY (approved 2026-12-07)
Task: TASK-10.1 · Parent/epic: TASK-10 · Requirements: REQ-020, REQ-042 · Dream: limit-flash

## 1. Summary
The Focus drill chooser at `#/focus` (TASK-10.7) gets a Start button. Start replaces the chooser with an endless
stream of Advanced cards dealt by the existing level dealer, narrowed by the chosen seat group and level
(`dealLevelCard`'s `SpotFilter`, already in place since TASK-5.7). Each answer shows the usual Advanced feedback
and is stored as an answer record with mode `focus`. Focus decks are TASK-7.12, so this drill has no deck.

## 2. Scope
- In scope:
  - Pure helpers in `focus-filter.ts` that map a `FocusFilter` onto the dealer's `SpotFilter`, deal a Focus card,
    and say whether a choice has any dealable spot.
  - A Start button on the chooser. It is disabled when the choice has no dealable spot (Q-4).
  - The drill: heading, card, answers, feedback, Continue. Each answer is stored with its schedule, in the
    background, like lesson practice.
  - Three layout-sweep states (chooser with Start, drill card, drill feedback). The AC#1 journey runs in the card
    state's `check`.
- Not doing:
  - Focus decks: size, progress, End deck, summary, resume, discard prompt, deck record [TASK-7.12].
  - Disabled locked levels, the "No spots" note, and any reason text for a disabled Start [TASK-10.6].
  - Changing how Focus records count toward accuracy, levels, mastery or rank [TASK-9.11]. `level.ts` already
    counts them and `mastery.ts` does not. Both stay as they are.
  - Level-unlocked notices on Focus feedback (A-2).
  - Showing the chosen filter on the drill screen. Keeping the choice after leaving the screen (TASK-10.7 A-1).
  - Any change to `AdvancedDrill.tsx`, `level-deal.ts` or `answer-record.ts`.
  - A new e2e spec file (Lean CI).
- Scope budget: files=10, lines=540

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Start swaps the chooser for the drill inside the same `#/focus` screen (React state). The URL does not change. Back to Home leaves the drill, and reopening shows the chooser at its defaults. | yes | No route or hash format is added. This matches TASK-10.7 A-1, where the choice is local state. | A `#/focus/drill` route that carries the filter in the hash. |
| A-2 | Focus feedback shows no level-unlocked notice. | yes | Notices are wired into the deck run (`AdvancedDrill.tsx:238`, `:291`). How Focus counts toward levels belongs to TASK-9.11. | Pass `levelUnlocks` notices as the deck does. |
| A-3 | The feedback does not wait for the write. The answer is stored in the background on one serial chain, with its schedule (`storeAnswer`), and then added to the session (`recordAnswer`). This is the same as `LessonPractice.tsx:76-83`. A failed write is logged with `console.error('Answer could not be saved', error)`. | yes | REQ-028.1 (save before feedback) is a deck-resume clause, and Focus has no deck until TASK-7.12. | Wait for the write before feedback, as `deck-run.ts` does. |
| A-4 | Outside a StorageGate (`StoredProgressContext.store === null`) the drill stores nothing. | yes | Same as `deck-run.ts` (TASK-7.15 A-7), `stored-progress.tsx:22`. | `appStorage().current()` as LessonPractice does. |
| A-5 | The unlocked levels are read from `StoredAnswersContext` (`unlockedLevels(answers)`) for the Start check and again for every card dealt. | yes | Same as `AdvancedStream` (`AdvancedDrill.tsx:312`, `:349`). | Read once at Start. |
| A-6 | The drill's seed is `clockSeed()`, read once at Start. No seed test hook. | yes | ACs 2-4 test the pure dealer with fixed seeds. AC#1 and AC#5 hold for any seed. | A `seed` prop as `AdvancedDrill` has. |

## 3. Current system
- The stack is Vite + React 19 + TypeScript. Tests are vitest (happy-dom for UI) plus Playwright. Scripts are in
  `package.json` (`test`, `lint`, `typecheck`, `format`, `e2e`).
- The dealer filter already exists: `SpotFilter { group?: SeatGroup; level?: Level }`, `dealableSpots(unlocked,
  filter)` and `dealLevelCard(random, unlocked, filter)`, which throws `RangeError('No drillable spot to deal')`
  when empty (`src/core/deal/level-deal.ts:9-35`). It was added by TASK-5.7 and is unit-tested at
  `src/core/deal/level-deal-rules.test.ts:25`. So the task note ("add a filter to E05-S07's dealer") is already
  done. This story only maps onto it.
- The record format already has mode `focus`: `RecordMode = 'basic' | 'advanced' | 'focus' | 'lesson'`
  (`src/core/record/answer-record.ts:10-11`). `buildAnswerRecord` requires a spot and a non-empty `deckId` for
  `focus` (`answer-record.ts:111-118`). `isAnswerRecord` accepts `focus` (`:197`). **No format change.**
- Focus records already count toward levels (`src/core/level/level.ts:64`). Mastery and rank leave them out until
  TASK-9.11 (`src/core/mastery/mastery.ts:31-36`).
- TASK-7.12's description says "Focus cards share Advanced cards' schedules", so storing the schedule (A-3)
  matches the plan.
- The chooser `src/ui/FocusDrill.tsx` (TASK-10.7) has local `FocusFilter` state and two fieldsets, and no button.
  `App` renders "Back to Home" above every route screen (`src/ui/App.tsx:31-36`).
- Seat text is `seatLabel` (`src/core/seat/seat-group.ts:34`), rendered as `[data-part="your-seat"]`
  (`src/ui/TableDiagram.tsx:39`). Seat groups: early UTG, UTG+1; middle MP, LJ, HJ; late CO, BTN; blinds SB, BB
  (`seat-group.ts:16-25`).
- Level 2 unlocks after 50 counted level-1 Advanced or Focus answers that are at least 90% credited
  (`UNLOCK_WINDOW = 50`, `level.ts:20`).
- Tap guard: e2e answers and continues with `.press('Enter')` (keyboard detail 0 is never guarded,
  `src/ui/tap-guard.ts:27-35`, e.g. `e2e/deck-summary.spec.ts:90`).
- Sweep: `e2e/layout-sweep.spec.ts` is locked (22 owners) and changes are additive only. Entries go before the
  closing `];` (`:2591`). The TASK-10.7 chooser entry (`:2555-2590`) measures only the last fieldset, so it is
  untouched.
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/deal/level-deal.ts` → `dealableSpots`, `dealLevelCard`, `SpotFilter`. No second dealer.
  - `src/ui/AdvancedDrill.tsx` → exported `AdvancedCardView` (with `heading`, `guardAnswers`) and
    `AdvancedFeedback`.
  - `src/ui/LessonPractice.tsx:76-83` → the background save chain pattern (`storeAnswer` then `recordAnswer`).
  - `src/storage/store-answer.ts` → `storeAnswer(store, record, highestRank)`.
  - `src/ui/stored-progress.tsx` → `StoredProgressContext` (`store`, `recordAnswer`, `bestAfter`).
    `src/ui/stored-answers.ts` → `StoredAnswersContext`.
  - `src/core/level/level.ts` → `unlockedLevels`. `src/core/random/random.ts` → `clockSeed`, `createRandom`.
  - `src/storage/memory-store.ts` → `createMemoryProgressStore()` for the happy-dom test.
  - `e2e/support/seed-answers.ts` → `seedAnswers` to unlock level 2. `readStoredSettings` is the pattern for the
    new `readStoredAnswers`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | The Focus card is dealt by `dealLevelCard(random, unlocked, spotFilterOf(filter))`. `'any'` maps to an absent key. | A second Focus dealer | The task note asks for one place for drillable-spot and level rules. The filter already exists. | no | n/a |
| D-2 | The drill lives in `FocusDrill.tsx` (a `FocusRun` component) and reuses `AdvancedCardView` and `AdvancedFeedback`. `AdvancedDrill.tsx` is not touched. | Generalize the private `AdvancedStream` | `AdvancedStream` is a test-hook stream that stores nothing, and its tests are locked. A separate run keeps those tests stable. | no | n/a |
| D-3 | The AC#1 e2e journey runs inside the new sweep state "Focus drill card, Late + Level 2", and stored records are read back with a new `readStoredAnswers` helper. | A new e2e file. Extending `e2e/advanced-card.spec.ts` (fixture-only, no app). | Lean CI rule: one journey, no new spec file. The state needs the same setup anyway. | no | n/a |
| D-4 | Start label and drill heading. See Q-1, Q-2. | see Q-1, Q-2 | User-visible text | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-5 | The `deckId` value on Focus records. See Q-3. | see Q-3 | Persisted value | yes | Approved by Q-3 (auto-accepted, recommended) |
| D-6 | What Start does for a choice with no dealable spot. See Q-4. | see Q-4 | User-visible UX | yes | Approved by Q-4 (auto-accepted, recommended) |
| D-7 | Re-pin TASK-10.7's locked "no buttons" assertion. See Q-5. | see Q-5 | Locked test of another story | yes | Approved by Q-5 (auto-accepted, recommended) |

## 5. Design

### Files to create / modify
- `src/core/focus/focus-filter.ts` — add `spotFilterOf`, `dealFocusCard`, `hasFocusSpots` (below).
- `src/core/focus/focus-filter.test.ts` — unit tests for the three helpers (SPEC-06).
- `src/core/focus/focus-deal.acceptance.test.ts` — new. The 10,000-deal ACs (SPEC-02, SPEC-03, SPEC-04).
- `src/ui/FocusDrill.tsx` — Start button, and the `FocusRun` drill.
- `src/ui/FocusDrill.drill.acceptance.test.tsx` — new, happy-dom (SPEC-05, SPEC-07).
- `src/ui/FocusDrill.acceptance.test.tsx` [locked TASK-10.7] — re-pin one line, per Q-5.
- `src/ui/app.css` — `.focus-start` (44 px button).
- `e2e/layout-sweep.spec.ts` [locked, 22 owners] — additive only. Three entries before the closing `];`
  (SPEC-01, SPEC-08).
- `e2e/support/seed-answers.ts` — add `readStoredAnswers(page)`.
- `README.md` — extend the Focus drill paragraph (`README.md:191`) (SPEC-09).

### Components, interfaces and data
```ts
// src/core/focus/focus-filter.ts (pure; imports level-deal, which is core)
/** 'any' becomes an absent key: { group: 'late', level: 'any' } → { group: 'late' }. */
export function spotFilterOf(filter: FocusFilter): SpotFilter;
/** dealLevelCard(random, unlocked, spotFilterOf(filter)); RangeError('No drillable spot to deal') when empty. */
export function dealFocusCard(random: Random, unlocked: readonly Level[], filter: FocusFilter): DealtAdvancedCard;
/** dealableSpots(unlocked, spotFilterOf(filter)).length > 0 */
export function hasFocusSpots(unlocked: readonly Level[], filter: FocusFilter): boolean;
```
- `FocusDrill()` has state `started: { filter: FocusFilter; seed: number; startedAt: number } | null`.
  - When `started` is null, it renders the TASK-10.7 chooser unchanged. After the second fieldset it renders
    `<button type="button" className="focus-start" disabled={!hasFocusSpots(unlockedLevels(answers), filter)}>`
    with the Q-1 label. Its click sets `started` to `{ filter, seed: clockSeed(), startedAt: Date.now() }`.
  - Otherwise it renders `<FocusRun {...started} />`.
- `FocusRun` mirrors `AdvancedStream` (`AdvancedDrill.tsx:299-364`):
  - It keeps one `createRandom(seed)` per Start. The first card comes from the `useState` initialiser. Each later
    card is dealt in the Continue handler, never in a state updater.
  - It renders `<AdvancedCardView heading={Q-2 heading} card pick onAnswer guardAnswers={continued} />`, then
    `<AdvancedFeedback card pick grade onContinue />` once a pick is set. `unlocked` is not passed (A-2).
  - `answer(a)` ignores a second pick. It builds `buildAnswerRecord({ mode: 'focus', hand, cards, spot, answer: a,
    answerMs, answeredAt: Date.now(), deckId: <Q-3>, lessonId: null })`, sets the pick and grade, and if `store`
    is not null chains `storeAnswer(store, record, bestAfter(record)).then(s => recordAnswer(record, s), log)`
    (A-3, A-4).

### Rules and algorithms
- `spotFilterOf({ group: 'any', level: 'any' })` is `{}`. `spotFilterOf({ group: 'late', level: 2 })` is
  `{ group: 'late', level: 2 }`. `spotFilterOf({ group: 'early', level: 'any' })` is `{ group: 'early' }`.
- Late + level 2 with levels 1 and 2 unlocked gives exactly CO limpers and BTN limpers. Early + Any with levels
  1-3 gives UTG unopened, UTG+1 unopened, UTG+1 limpers and UTG+1 raise (UTG raise is not drillable,
  `advanced-deal.ts:12`). Blinds + Any with level 1 gives SB unopened only.
- `hasFocusSpots([1], { group: 'any', level: 2 })` is false. `hasFocusSpots(LEVELS, { group: 'early', level: 6 })`
  is false. `hasFocusSpots([1], DEFAULT_FOCUS_FILTER)` is true.

### Error handling and configuration
- `dealFocusCard` throws only on an empty choice, and Start is disabled for an empty choice (Q-4). Levels never
  re-lock during a run, because `newestUnlockedLevel` only rises (`level.ts:56-79`). So `FocusRun` does not catch
  the error.
- A failed write is logged and the drill continues (A-3).

## 6. Behaviour specification

### SPEC-01: Late + Level 2 deals only CO or BTN limpers in the real app
- Verifies: AC#1, DoD#1, DoD#4, DoD#6, DoD#8
- Behaviour: Given 50 Correct level-1 Advanced records seeded (`mode: 'advanced'`, `MP unopened`, hand `AA`,
  answer `raise`, `deckId: 'deck-0-0'`), so levels 1 and 2 are unlocked, after a reload, When the learner opens
  Focus drill, picks "Late" and "Level 2" and presses Start, then answers 8 cards in a row with the first answer
  button and Continue (both by `.press('Enter')`), Then:
  - before each answer `[data-part="your-seat"]` reads "CO (Late)" or "BTN (Late)", and `.action-line` contains
    "limps";
  - `readStoredAnswers` then returns (polled) 58 records whose last 8 all have `mode: 'focus'`, `spot.situation
    'limpers'` and `spot.seat` in {CO, BTN}.
  The shared sweep checks (axe, 44 px targets, no horizontal scroll, single origin, drill card fits) pass on the
  card state.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Focus drill card, Late + Level 2 passes the layout sweep`

### SPEC-02: Early + Any unlocked level with levels 1-3 deals the four Early spots and never UTG raise
- Verifies: AC#2
- Behaviour: Given unlocked `[1, 2, 3]` and `createRandom(101)`, When `dealFocusCard` is called 10,000 times with
  `{ group: 'early', level: 'any' }`, Then every spot's seat is UTG or UTG+1 and its situation is unopened,
  limpers or raise. The set of spots seen equals {UTG unopened, UTG+1 unopened, UTG+1 limpers, UTG+1 raise}, so
  UTG raise never occurs. The test ends with `}, 30_000);`.
- Verification: acceptance `src/core/focus/focus-deal.acceptance.test.ts::Early with Any unlocked level and levels 1 to 3 deals only UTG and UTG+1 unopened, limpers or raise, each of the four spots and never UTG raise`

### SPEC-03: Blinds + Any with only level 1 deals only SB unopened
- Verifies: AC#3
- Behaviour: Given unlocked `[1]` and `createRandom(102)`, When `dealFocusCard` is called 10,000 times with
  `{ group: 'blinds', level: 'any' }`, Then every spot equals `{ seat: 'SB', situation: 'unopened' }`.
  The test ends with `}, 30_000);`.
- Verification: acceptance `src/core/focus/focus-deal.acceptance.test.ts::Blinds with Any unlocked level and only level 1 deals only the SB unopened spot`

### SPEC-04: Any + Any with levels 1-2 deals unopened or limpers from every seat group
- Verifies: AC#4
- Behaviour: Given unlocked `[1, 2]` and `createRandom(103)`, When `dealFocusCard` is called 10,000 times with
  `DEFAULT_FOCUS_FILTER`, Then every situation is unopened or limpers, and the set of `seatGroupOf(spot.seat)`
  equals {early, middle, late, blinds}. The test ends with `}, 30_000);`.
- Verification: acceptance `src/core/focus/focus-deal.acceptance.test.ts::Any group with Any unlocked level and levels 1 and 2 deals only unopened or limpers spots and every seat group`

### SPEC-05: An answered Middle + Level 1 card is stored with mode focus and its spot
- Verifies: AC#5, DoD#1
- Behaviour: Given `<StoredProgressProvider store={createMemoryProgressStore()} answers={[]} schedules={new Map()}>
  <FocusDrill /></StoredProgressProvider>`, When the learner checks "Middle" and "Level 1", clicks Start, reads
  seat S from `[data-part="your-seat"]` and clicks the first button in the "Your action" group, Then after
  settling `store.readAnswers()` has exactly 1 record R. R passes `isAnswerRecord`. `R.mode === 'focus'`,
  `R.spot` deep-equals `{ seat: S, situation: 'unopened' }`, S is MP, LJ or HJ, `R.deckId` matches the Q-3
  format, and `R.lessonId === null`. The store's `schedules` entries have 1 entry.
- Verification: acceptance `src/ui/FocusDrill.drill.acceptance.test.tsx::a Middle and Level 1 Focus drill stores each answer with mode focus and the card's spot`

### SPEC-06: Filter mapping and spot check
- Verifies: AC#2, AC#3, AC#4, DoD#3
- Behaviour: The §5 examples hold for `spotFilterOf` and `hasFocusSpots`. `dealFocusCard(createRandom(1), [1],
  { group: 'any', level: 2 })` throws `RangeError('No drillable spot to deal')`. For seeds 0..199,
  `dealFocusCard(r, [1, 2], { group: 'late', level: 2 })` equals `dealLevelCard(r', [1, 2], { group: 'late',
  level: 2 })` on an equal seed. `focus-filter.ts` keeps 100% line coverage.
- Verification: unit `src/core/focus/focus-filter.test.ts::spotFilterOf drops Any, hasFocusSpots matches dealableSpots and dealFocusCard is the level dealer`

### SPEC-07: Start, disabled Start, heading, and leaving the drill
- Verifies: AC#1, AC#5
- Behaviour: Given `<App />` with no StorageGate (only level 1 unlocked), When Focus drill opens, Then exactly one
  button exists, with the Q-1 label, and it is enabled. When "Level 2" is checked, it has the `disabled`
  attribute, and clicking it changes nothing: the h1 is still "Focus drill" and both fieldsets remain (Q-4).
  When "Level 1" is checked and Start is clicked, Then the fieldsets are gone, the h1 reads the Q-2 heading, and
  the "Your action" group has buttons. When "Back to Home" and then "Focus drill" are clicked, Then the chooser
  shows again with "Any" and "Any unlocked level" checked.
- Verification: acceptance `src/ui/FocusDrill.drill.acceptance.test.tsx::Start opens the Focus drill, is disabled for a choice with no spot, and Home then Focus drill shows the chooser again`

### SPEC-08: Chooser with Start, and Focus feedback, pass the sweep and fit 375x667
- Verifies: DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Three new SWEEP_STATES, each passing the shared checks:
  - "Focus drill chooser with Start". Opens as the TASK-10.7 entry does. Its check says the Start button is
    visible, enabled, and its bottom at 375x667 is <= 625.
  - "Focus drill card, Late + Level 2" (`drillCard: true`, SPEC-01). Its check also says `#app-root`'s bottom at
    375x667 is <= 625 on the first card.
  - "Focus drill feedback, Late + Level 2" (`drillCard: true`). It opens the card state, presses the first answer
    by Enter, and waits for Continue. Its check says `#app-root`'s bottom at 375x667 is <= 625.
  The 625 limit leaves room for CI's ~31 px taller Linux fonts against 667.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Focus drill feedback, Late + Level 2 passes the layout sweep`

### SPEC-09: README documents Start and the drill
- Verifies: DoD#7
- Behaviour: The Focus drill paragraph (`README.md:191`) says that Start deals Advanced cards only from the chosen
  seat group and level, stores each answer with mode Focus, and is disabled for a choice with no dealable spot.
  It also says Focus decks come later.
- Verification: manual Read `README.md` Focus drill paragraph.

### SPEC-10: Gates
- Verifies: DoD#2, DoD#3
- Behaviour: Lint (`--max-warnings 0` plus prettier check), typecheck and `npm test` with coverage thresholds all
  pass.
- Verification: command `npm run lint && npm run typecheck && npm test`

## 7. Edge cases
- Choice with no dealable spot (a locked level, or Early + 6 etc.): Start disabled (SPEC-07, Q-4).
- Double pick on one card: ignored (`pick !== undefined`). A double tap after Continue is caught by the tap guard
  (`guardAnswers`), as in `AdvancedStream`.
- Storage write fails: logged, and the drill continues (A-3). There is no SPEC, because the pattern is the
  existing LessonPractice one.
- No StorageGate: nothing is stored (A-4), covered by SPEC-07 running `<App />` bare.
- Leaving mid-save: the chain finishes in the background, and nothing depends on the unmounted screen.
- Level locks mid-run: cannot happen (levels only rise).
- Concurrency and permissions: N/A (single tab, no new APIs).

## 8. Security considerations
- No new trust boundary. The filter comes from fixed radio values that map onto typed unions, and is never parsed
  from storage or the URL (A-1). Stored records go through the existing `buildAnswerRecord` validation.
- Randomness: `clockSeed()` as every drill uses. It is not security- or fairness-sensitive (practice only).
- No new dependencies and no new origins (sweep `expectOnlyOrigin`).

## 9. Non-functional
- Each 10,000-deal test runs in a few seconds (the TASK-5.7 equivalents do) in the normal suite, with
  `30_000` ms timeouts.
- Fit: content bottom <= 625 px locally at 375x667 for the chooser's Start, the card and the feedback (SPEC-08).
- Touch targets >= 44x44 (`.focus-start { min-width: 44px; min-height: 44px; padding: 8px 16px; font: inherit; }`).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then Home → Focus drill → pick Late and Level 1 → Start → answer and Continue.
- New tests (path → SPEC ids):
  - `src/core/focus/focus-deal.acceptance.test.ts` → SPEC-02, SPEC-03, SPEC-04.
  - `src/core/focus/focus-filter.test.ts` (extended) → SPEC-06.
  - `src/ui/FocusDrill.drill.acceptance.test.tsx` → SPEC-05, SPEC-07.
  - `e2e/layout-sweep.spec.ts` (three entries) → SPEC-01, SPEC-08.
- Re-pin (Q-5): `src/ui/FocusDrill.acceptance.test.tsx:142`, in the test "the chooser offers seat groups Any to
  Blinds and levels Any unlocked level then 1 to 6" [locked TASK-10.7].
  `expect(el.querySelectorAll('button')).toHaveLength(0);` becomes
  `expect([...el.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['<Q-1 label>']);`. This still
  rules out any other button, and no assertion is dropped. No other locked test reads the chooser's controls. The
  sweep's TASK-10.7 entry measures the last fieldset only, and the Home-list tests do not change.
- Judge end-to-end: `npm run e2e -- layout-sweep -g "Focus drill"`. Then in `npm run dev`, with a fresh profile,
  pick Blinds + Any and Start: every card is SB unopened. Pick Level 2 and see Start disabled.

## 11. Open questions
None — Q-1 to Q-5 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-10.1/qa.md`.
