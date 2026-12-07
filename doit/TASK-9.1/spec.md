# Spec: TASK-9.1 — See my mastery per category on Progress

Status: READY (approved 2026-12-07)
Task: TASK-9.1 · Parent/epic: TASK-9 (Track mastery and rank) · Requirements: REQ-010.1, REQ-030.1, REQ-030.2, REQ-030.3, REQ-030.6, REQ-030.8 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
Adds the Progress screen (`#/progress`, Home position 6, after Chart). It shows mastery for 12 categories: Basic,
Advanced overall, Early, Middle, Late, Blinds and Level 1 to Level 6. Mastery is the accuracy over the category's
last 50 counted answers, with the number of cards it is based on, or "Not enough cards yet" below 10 cards. The
screen also shows which levels are unlocked, plus the two storage notices. The figures come from a new pure module
over the stored answer history.

## 2. Scope
- In scope:
  - Pure module `src/core/mastery/mastery.ts`: category membership, the 50-card window, the 10-card threshold and
    the "based on" text.
  - Screen `src/ui/Progress.tsx`: the mastery table, the levels list and the two notices. It reads
    `StoredAnswersContext`.
  - The `progress` entry in `ROUTES`, the Progress CSS in `app.css`, a README paragraph and one additive
    layout-sweep state with seeded history.
  - Re-pins of the 8 Home-list tests in §10. Each re-pin only appends the Progress entry.
- Not doing (owner in brackets):
  - Rank and best rank [TASK-9.2, TASK-9.8], next-rank conditions [TASK-9.9], missed-card recall [TASK-9.4],
    the last-30-decks chart and totals [TASK-9.5], and reset [TASK-9.12].
  - Counting Focus records as Advanced [TASK-9.11]. Focus records are not counted in this task (D-2).
  - Any change to `countedAnswers`, `accuracy.ts`, `level.ts`, `seat-group.ts`, storage, the record format,
    dependencies, npm scripts or CI.
  - A new e2e spec (Lean CI). The real-browser check is one additive sweep state.
  - Rewriting the locked Home-list tests to derive their expected list from `ROUTES`. That would weaken them:
    removing a route would no longer fail them.
- Scope budget: files=17, lines=850

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | "Last 50" means the last 50 in stored order: `StoredAnswersContext` is oldest first (`src/ui/stored-answers.ts:4`). The store is autoIncrement (`src/storage/progress-store.ts:14`), and the session appends (`src/ui/stored-progress.tsx:55`). The module does not sort by `answeredAt`. | yes | `levelUnlocks` uses the same order (`src/core/level/level.ts:63`). | Sort by `answeredAt`. |
| A-2 | The window is taken after `countedAnswers` and after the category filter, so retries, lesson answers and other categories never take a slot in a category's 50. | yes | AC#7. `levelUnlocks` windows per level the same way (`level.ts:63-65`). | Window the raw history first. |
| A-3 | An `advanced` record with `spot === null` (impossible from `buildAnswerRecord`, `answer-record.ts:117`, but `isAnswerRecord` doesn't check it, A-11 there) is skipped in every Advanced category, as `levelUnlocks` skips it (`level.ts:64`). | yes | Keeps Advanced overall equal to the sum of the seat groups and of the levels. | Count it in Advanced overall only. |
| A-4 | Progress reads the session answers through `StoredAnswersContext`, so answers made this session show without a reload. Outside a StorageGate (no storage) it shows the fresh-install state. | yes | Same source as Home's "Start here" (`src/ui/Home.tsx:13`) and AdvancedDrill's levels (`AdvancedDrill.tsx:210`). | Re-read the store on open. |
| A-5 | One sweep state with seeded history (the AC#5 history) covers the screen. There is no separate fresh-install sweep state. The fresh-install text is tested in happy-dom. | yes | Lean CI. The seeded state renders both row kinds: figures and "Not enough cards yet". | Two sweep states. |

## 3. Current system
- React 19 + Vite + TypeScript. vitest, with happy-dom per file via `// @vitest-environment happy-dom`. The
  Playwright layout sweep. Coverage: `src/core/**` ≥ 90% lines, overall ≥ 70%.
- Routing: `ROUTES` (`src/ui/routes.ts:18-23`) ends with chart at order 5. `ACTIVITIES` puts `progress` at index 5,
  so `order: 6` and label `Progress` (`routes.ts:49`). `routeTableErrors` enforces this (`routes.ts:56`). `App`
  renders "Back to Home" above any route screen (`src/ui/App.tsx:28-37`). Test stubs use path `/progress`
  (`src/ui/stub-routes.tsx:4-10`).
- Answers: `StoredAnswersContext` (`src/ui/stored-answers.ts:5`) holds the launch load plus session answers
  (`stored-progress.tsx:53-61,68`). `countedAnswers` drops retry and lesson records (`src/core/record/counted-answers.ts:16`).
- Accuracy: `accuracyOf` counts `timedOut` as Wrong (`src/core/accuracy/accuracy.ts:28`). `formatAccuracy` →
  "94.0% (2 Acceptable)" (`accuracy.ts:63`). `formatPercent` uses exact half-up tenths (`accuracy.ts:48`).
- Seat groups: `SEAT_GROUPS` order early, middle, late, blinds and `SEAT_GROUP_NAMES` (`src/core/seat/seat-group.ts:7,9`).
  LJ→middle and BB→blinds (`seat-group.ts:20,25`).
- Levels: `LEVEL_SITUATIONS` (`src/core/level/level.ts:10-17`): unopened→1, limpers→2. `levelOf` (`level.ts:25`)
  and `unlockedLevels` (`level.ts:88`), shared with AdvancedDrill (TASK-7.8).
- AC checks: AC#3 (45+2)/50 = 94.0%. AC#4 9/12 = 75.0%. AC#5 LJ unopened → Middle and Level 1, BB limpers →
  Blinds and Level 2, overall 10/20 = 50.0%. Both spots are drillable: neither is in `EXCLUDED`
  (`src/core/deal/advanced-deal.ts:11-17`).
- Layout sweep: `SWEEP_STATES` (`e2e/layout-sweep.spec.ts:527`) and the per-state loop (axe, origin, 44 px
  targets, no horizontal scroll; `layout-sweep.spec.ts:1515-1530`). Raw-IndexedDB seeding pattern:
  `seedUnreadableProgress` (`e2e/support/storage-faults.ts:14`). It needs one launch first, then a reload.
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/record/counted-answers.ts:16` `countedAnswers` → the one counted filter (REQ-023.5, REQ-014.3).
  - `src/core/accuracy/accuracy.ts:23,63` `accuracyOf`/`formatAccuracy` → counts, time-outs and the "94.0% (2 Acceptable)" text.
  - `src/core/seat/seat-group.ts:7,9,29` `SEAT_GROUPS`/`SEAT_GROUP_NAMES`/`seatGroupOf`.
  - `src/core/level/level.ts:7,10,25,35,88` `LEVELS`/`LEVEL_SITUATIONS`/`levelOf`/`LevelAnswer`/`unlockedLevels`.
  - `src/ui/stored-answers.ts:5` `StoredAnswersContext`; `src/ui/stored-progress.tsx:33` `StoredProgressProvider` for tests.
  - `src/storage/memory-store.ts` `createMemoryProgressStore` for acceptance tests.
  - `e2e/support/storage-faults.ts:14` raw-IndexedDB pattern for the seeding helper.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Mastery table layout and text. See Q-1. | see Q-1 | Open: user-visible text | yes | Q-1 auto-accepted (recommended) |
| D-2 | Membership: Basic = counted `mode: 'basic'`. Advanced overall = counted `mode: 'advanced'` with a spot. Early/Middle/Late/Blinds = Advanced records by `seatGroupOf(spot.seat)`. Level n = Advanced records by `levelOf(spot.situation)`. Focus records are counted in no category. | Include focus now, as `levelUnlocks` does (`level.ts:64`) | Task text: "Seat-group and level categories hold Advanced cards only" and "Focus records counting as Advanced is E09-S11". No Focus records exist yet (no Focus drill). | no | n/a (task text) |
| D-3 | Levels-unlocked display. See Q-2. | see Q-2 | Open: user-visible text | yes | Q-2 auto-accepted (recommended) |
| D-4 | Placement of the two notices. See Q-3. | see Q-3 | Open: user-visible layout | yes | Q-3 auto-accepted (recommended) |
| D-5 | Pure logic goes in `src/core/mastery/mastery.ts`. The screen only renders. | Logic in the component | 90% core coverage. TASK-9.2/9.11 reuse it. | no | n/a |
| D-6 | No ROUTES-derived Home-list tests. Re-pin the 8 tests in §10. | Derive the expected list from `ROUTES` | Deriving loses the "route removed" failure, and locked tests can't be loosened. | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/mastery/mastery.ts` — new, pure: constants, `masteryByCategory`, `basedOnText`
- `src/core/mastery/mastery.test.ts` — new unit tests
- `src/ui/Progress.tsx` — new screen
- `src/ui/Progress.acceptance.test.tsx` — new acceptance tests (happy-dom)
- `src/ui/routes.ts` — add `{ id: 'progress', label: 'Progress', path: '/progress', order: 6, Screen: Progress }`
- `src/ui/app.css` — `.mastery-table` and `.level-list` rules (wrapping cells, no fixed widths)
- `e2e/support/seed-answers.ts` — new: `seedAnswers(page, records)`, which adds records to the `answers` store through raw IndexedDB
- `e2e/layout-sweep.spec.ts` — additive: one `SWEEP_STATES` entry, "Progress with seeded history"
- `README.md` — Progress paragraph under "Screens and the layout sweep"
- Re-pins (each appends Progress only, see §10): `e2e/smoke.spec.ts`, `src/ui/App.test.tsx`,
  `src/ui/AdvancedDrill.test.tsx`, `src/ui/BasicDrill.test.tsx`, `src/ui/Learn.test.tsx`,
  `src/ui/deck-drill.test.tsx`, `src/ui/deck-resume.acceptance.test.tsx`, `src/ui/Chart.acceptance.test.tsx`

### Components, interfaces and data
```ts
// src/core/mastery/mastery.ts
export const MASTERY_WINDOW = 50;      // REQ-030.1
export const MASTERY_MIN_CARDS = 10;   // REQ-030.3
export type MasteryCategoryId = 'basic' | 'advanced' | SeatGroup | `level-${Level}`;
export type MasteryAnswer = LevelAnswer; // mode, spot, grade, timedOut?, retry? — an AnswerRecord fits
export interface CategoryMastery {
  readonly id: MasteryCategoryId;
  readonly label: string;      // 'Basic', 'Advanced overall', 'Early', 'Middle', 'Late', 'Blinds', 'Level 1'..'Level 6'
  readonly accuracy: Accuracy; // accuracyOf(last ≤ MASTERY_WINDOW counted cards of the category); .answered = cards based on
  readonly enough: boolean;    // accuracy.answered >= MASTERY_MIN_CARDS
}
/** The 12 categories in display order: basic, advanced, early, middle, late, blinds, level-1..level-6. Pure; input untouched. */
export function masteryByCategory(history: Iterable<MasteryAnswer>): readonly CategoryMastery[];
/** Q-1 text for the "based on" cell: "1 card", "10 cards", "50 cards". */
export function basedOnText(cards: number): string;
```
- `Progress()` reads `answers = useContext(StoredAnswersContext)` and memoizes `masteryByCategory(answers)` and
  `unlockedLevels(answers)`. It renders `<h1>Progress</h1>`, the notices (Q-3), the mastery table (Q-1) and the
  levels list (Q-2). Each mastery row has `data-category={id}`. Each level item has `data-level={n}` and
  `data-unlocked="true|false"`. There are no controls besides App's "Back to Home".

### Rules and algorithms
- `counted = countedAnswers(history)`. For each category, `cards = counted.filter(member)` and
  `accuracy = accuracyOf(cards.slice(-MASTERY_WINDOW))`.
- Worked examples: AC#3 has 60 Basic answers; the window holds the last 50 (45 C, 2 A, 3 W), giving "94.0% (2
  Acceptable)" based on 50 cards. With 9 Basic cards, `enough` is false. AC#7 has 10 C + 2 retry W + 5 lesson W:
  the counted cards are 10 C, giving "100.0%" based on 10. A time-out (`timedOut: true`, any grade) counts as Wrong.

### Error handling and configuration
- Records reaching the screen passed `isAnswerRecord`, so `accuracyOf`'s unknown-grade RangeError and `levelOf`'s
  unknown-situation RangeError cannot fire. No new errors, settings or storage.

## 6. Behaviour specification

### SPEC-01: Progress route and Home entry
- Verifies: AC#1
- Behaviour: Given `ROUTES`, Then it contains `{ id: 'progress', label: 'Progress', path: '/progress', order: 6 }`
  and `routeTableErrors(ROUTES)` is `[]`. Given Home (`<App />`), Then the entries are Learn, Basic drill,
  Advanced drill, Chart, Progress. Given Home with the Focus and Settings stubs added
  (`SEVEN_STUB_ROUTES` focus and settings + `ROUTES`), Then Progress is after Chart and before Settings. When the
  learner clicks "Progress", Then `location.hash` is `#/progress` and the only h1 is "Progress". When they click
  "Back to Home", Then the hash is `#/` and the same five entries show.
- Verification: acceptance `src/ui/Progress.acceptance.test.tsx::Home lists Progress after Chart and before Settings, Progress opens and Back to Home returns`

### SPEC-02: Fresh install
- Verifies: AC#2
- Behaviour: Given no stored answers, When Progress opens, Then the mastery rows' labels are, in order, Basic,
  Advanced overall, Early, Middle, Late, Blinds, Level 1 … Level 6. Every row's figure is "Not enough cards yet".
  The page text contains "Progress is stored on this device only." and "Safari can clear this data when the app
  goes unopened for weeks.".
- Verification: acceptance `src/ui/Progress.acceptance.test.tsx::a fresh install lists the 12 categories with Not enough cards yet and both storage notices`

### SPEC-03: Basic uses the last 50 cards
- Verifies: AC#3
- Behaviour: Given 60 counted Basic answers, the earliest 10 Wrong, then 45 Correct, 2 Acceptable and 3 Wrong
  (one of the 3 a time-out), When Progress opens, Then the Basic row reads "94.0% (2 Acceptable)" and "50 cards".
- Verification: acceptance `src/ui/Progress.acceptance.test.tsx::Basic mastery is over the last 50 of 60 answers`

### SPEC-04: Advanced overall
- Verifies: AC#4
- Behaviour: Given 12 Advanced answers (9 Correct, 3 Wrong) across drillable spots, When Progress opens, Then the
  Advanced overall row reads "75.0% (0 Acceptable)" and "12 cards".
- Verification: acceptance `src/ui/Progress.acceptance.test.tsx::Advanced overall reads 75.0% over 12 answers`

### SPEC-05: Seat-group and level categories
- Verifies: AC#5
- Behaviour: Given 10 Advanced LJ unopened answers, all Correct, then 10 Advanced BB limpers answers, all Wrong,
  When Progress opens, Then Middle and Level 1 read "100.0% (0 Acceptable)" with "10 cards". Blinds and Level 2
  read "0.0% (0 Acceptable)" with "10 cards". Advanced overall reads "50.0% (0 Acceptable)" with "20 cards".
  Early, Late and Levels 3–6 read "Not enough cards yet". Basic reads "Not enough cards yet".
- Verification: acceptance `src/ui/Progress.acceptance.test.tsx::LJ unopened and BB limpers answers fill Middle, Blinds, Level 1 and Level 2 only`

### SPEC-06: 10-card boundary
- Verifies: AC#6
- Behaviour: Given 9 counted Basic answers, When Progress opens, Then Basic reads "Not enough cards yet". Given
  10, Then Basic shows a percentage and "10 cards".
- Verification: acceptance `src/ui/Progress.acceptance.test.tsx::Basic needs 10 answers before it shows a percentage`

### SPEC-07: Retries and lesson answers excluded
- Verifies: AC#7
- Behaviour: Given 10 Basic deck answers, all Correct, plus 2 retry-flagged Basic answers and 5 lesson-mode Basic
  answers, all Wrong, interleaved after the deck answers, When Progress opens, Then Basic reads "100.0% (0
  Acceptable)" with "10 cards".
- Verification: acceptance `src/ui/Progress.acceptance.test.tsx::retry and lesson answers are left out of Basic mastery`

### SPEC-08: Levels unlocked
- Verifies: AC#8
- Behaviour: Given a history in which `unlockedLevels` gives [1, 2, 3]: 50 level-1 answers with 45 Correct, then
  50 level-2 answers with 45 Correct. When Progress opens, Then the level items 1–3 have `data-unlocked="true"`
  and show the Q-2 unlocked text. Items 4–6 have `data-unlocked="false"` and show the locked text. A fresh install
  shows only level 1 unlocked. The test ends with `}, 30_000);`.
- Verification: acceptance `src/ui/Progress.acceptance.test.tsx::levels 1 to 3 show as unlocked and 4 to 6 as locked`

### SPEC-09: Mastery is a pure function, per category
- Verifies: DoD#1, AC#2, AC#5
- Behaviour: Given hand-built histories, When `masteryByCategory` runs, Then:
  - it returns 12 entries in the order of §5 with the §5 labels;
  - for each of the 12 categories, 10 member answers give `enough: true` and `answered: 10`, and only the member
    categories change (e.g. one MP raise answer counts in advanced, middle, level-3);
  - 9 member answers give `enough: false`;
  - 51 give a window of the last 50;
  - a time-out with grade 'correct' and `timedOut: true` counts as Wrong;
  - retry and lesson records are ignored, and so are focus records and advanced records with a null spot (A-3);
  - Basic records never count in Advanced categories;
  - the input array is unchanged.
  - `basedOnText(1)` is "1 card" and `basedOnText(50)` is "50 cards".

  The loop over all categories ends with `}, 30_000);`.
- Verification: unit `src/core/mastery/mastery.test.ts::masteryByCategory counts each category over its last 50 counted answers with a 10-card minimum`

### SPEC-10: Progress screen passes the layout sweep
- Verifies: DoD#5, DoD#6, DoD#7, DoD#9
- Behaviour: Given the built app, When the sweep state "Progress with seeded history" does three things: (1) opens
  `/`; (2) seeds the AC#5 history (valid `AnswerRecord`s; the BB limpers answers are time-outs) with
  `seedAnswers` and reloads; (3) presses Enter on the exact "Progress" link. Then the h1 "Progress" is visible,
  axe reports 0 violations, only the app origin is requested, and "Back to Home" is at least 44×44. Nothing
  scrolls horizontally at 320–1440. The state's `check` confirms the Middle row shows "100.0% (0 Acceptable)" and
  "10 cards" and the Early row shows "Not enough cards yet". Registration is additive.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts -g "Progress with seeded history"`

### SPEC-11: Re-pins and quality gates
- Verifies: DoD#2, DoD#3, DoD#4
- Behaviour: Given the 8 re-pinned tests (§10), When the full suite, lint, typecheck and coverage run, Then all
  pass with 0 warnings, `src/core/**` ≥ 90% lines and overall ≥ 70%.
- Verification: command `npm test && npm run lint && npm run typecheck`

### SPEC-12: README documents Progress
- Verifies: DoD#8
- Behaviour: Given README "Screens and the layout sweep", Then a paragraph describes Home's "Progress" entry
  (`#/progress`). It covers the 12 categories, the last-50 window, the 10-card minimum, what is left out
  (retries, lesson answers, Focus until TASK-9.11), the levels list and the two notices.
- Verification: command `grep -n "#/progress" README.md`

## 7. Edge cases
- Empty history → all "Not enough cards yet" and level 1 unlocked (SPEC-02, SPEC-08). Boundary 9/10 (SPEC-06,
  SPEC-09). More than 50 cards (SPEC-03, SPEC-09). Time-outs (SPEC-03, SPEC-09).
- Retry, lesson and focus records, and advanced records with a null spot (SPEC-07, SPEC-09).
- Corrupt records: N/A. StorageGate rejects any non-`isAnswerRecord` value before the screen.
- Concurrency and interruption: N/A. The screen is read-only and derived on render.

## 8. Security considerations
- No new trust boundary: input is the validated stored history. React escapes all text. No new dependency,
  request (SPEC-10 origin check), storage write or randomness. The e2e seeding helper is test-only.

## 9. Non-functional
- No horizontal scroll at 320–1440 px. Axe 0 violations. Back to Home is at least 44 px (SPEC-10).
- `masteryByCategory` is O(n) over the history. It is memoized on the answers array.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, open Home, pick Progress
- New tests: `src/ui/Progress.acceptance.test.tsx` → SPEC-01–08. `src/core/mastery/mastery.test.ts` → SPEC-09.
  `e2e/layout-sweep.spec.ts` additive state → SPEC-10. e2e interactions use `press('Enter')`.
- Re-pins (lock owner from `doit/*/state.json` `locked_tests`). Each only appends Progress. To confirm the list, I
  added a `progress` route at order 6 in a scratch worktree and ran `vitest run src tests`: there were exactly 7
  failures, all listed here. `e2e/smoke.spec.ts` was found by grep.
  - `e2e/smoke.spec.ts:44,46` [locked TASK-1.1/2.2/3.1/4.1/5.8]: `toHaveCount(4)`→`5` (twice). `:47-52`: append `'Progress'`.
  - `src/ui/Chart.acceptance.test.tsx:289-294` [locked TASK-8.1]: append `['Progress', '#/progress']` to `home`.
  - `src/ui/AdvancedDrill.test.tsx:76-81` [locked TASK-5.8]: append `['Progress', '#/progress']`. `:89`: drop
    `'progress'` from the stub filter (otherwise Progress is listed twice).
  - `src/ui/Learn.test.tsx:68-73,88-93` [locked TASK-3.1]: append `['Progress', '#/progress']` (twice).
  - `src/ui/BasicDrill.test.tsx:155-166` [locked TASK-4.1/TASK-6.1]: append `['Progress', '#/progress']` and
    `{ id: 'progress', path: '/progress', order: 6 }`.
  - `src/ui/deck-resume.acceptance.test.tsx:192` [locked TASK-7.6]: append `'Progress'`.
  - `src/ui/App.test.tsx:5,7` [unlocked]: append `<li><a href="#/progress">Progress</a></li>`. Add "and Progress"
    to the title.
  - `src/ui/deck-drill.test.tsx:924` [unlocked]: `toHaveLength(4)`→`5`.
  - Unchanged and passing: `App.routing.test.tsx`, `Home.activities.test.tsx`, `route-table.test.ts` (stubs or
    generic over `ROUTES`), and the sweep's "Home with seven stub activities".
- End-to-end scenario for the Judge: run `npm run dev`. Home shows Learn, Basic drill, Advanced drill, Chart,
  Progress. Open Progress: all 12 rows say "Not enough cards yet", Level 1 is unlocked and Levels 2–6 are locked,
  and both notices show. Play a Basic deck of 20, then open Progress: Basic shows a percentage with its Acceptable
  count and "20 cards", and Advanced rows stay "Not enough cards yet". Narrow the window to 320 px: no horizontal
  scroll. Back to Home.

## 11. Open questions
None — Q-1..Q-3 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-9.1/qa.md`.
