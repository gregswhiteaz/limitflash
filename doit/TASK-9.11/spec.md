# Spec: TASK-9.11 — Count Focus cards toward my levels, mastery and rank

Status: READY (approved 2026-12-08)
Task: TASK-9.11 · Parent/epic: TASK-9 · Requirements: REQ-020.4 (REQ-020), REQ-014.3, REQ-023.5 · Dream: limit-flash

## 1. Summary
Focus answers (`mode: 'focus'`, always with a spot) must count as Advanced answers everywhere Progress and the rank
read "Advanced cards". Levels, recall and the Decks section already count them. Mastery and rank do not: the one
shared selector `isAdvancedCard` in `src/core/mastery/mastery.ts` accepts only `mode: 'advanced'`. This task widens
that one selector to Advanced-or-Focus and pins all six ACs with acceptance tests. Retry and lesson answers stay
excluded through the unchanged `countedAnswers`.

## 2. Scope
- In scope:
  - Widen the private `advancedSpot` helper behind `isAdvancedCard` (`mastery.ts:32,36`) to `mode` `'advanced'` or
    `'focus'`. It feeds Advanced overall, the four seat-group and six level categories (`mastery.ts:38-56`) and the
    rank's Advanced pool (`rank.ts:61,110`). So it also covers `evaluateRank`, `rankOf`, `rankChanges`, next-rank,
    Home's rank and Best rank.
  - New acceptance tests for AC#1–#6. AC#1, #4 and #5 already pass (§3). Their tests pin the current behaviour.
  - Re-pin 4 unit assertions in other stories' unit tests that expect Focus to be excluded (§5, Q-2).
  - README Progress paragraph: drop "Focus answers count in no category until TASK-9.11" (`README.md:287-288`).
- Not doing:
  - No change to `countedAnswers`/`isCounted` (`src/core/record/counted-answers.ts:9-18`), `levelUnlocks`
    (`src/core/level/level.ts:64`), `missedCardRecall` (`src/core/recall/recall.ts:21-31`) or `deck-history.ts`.
  - No new mastery category, no "Focus" row and no screen, markup or style change.
  - No storage migration and no change to the stored best rank (it already follows `higherRank(best, rank)`).
  - No edit to any locked `*.acceptance.test.*` file of another story.
- Scope budget: files=6, lines=260

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Keep the name `isAdvancedCard` and its location in `mastery.ts`. Change its doc comment to "an advanced or focus record with a spot". | yes | It is the single shared selector that the task note names. Renaming it touches rank.ts and tests for no behaviour gain. | Rename to `isAdvancedOrFocusCard`. |
| A-2 | A Focus answer is in the same seat-group and level categories as an Advanced answer in the same spot. | yes | REQ-020.4: "seat-group and level mastery" count Focus as Advanced. | n/a |
| A-3 | Focus-deck rank-change lines (TASK-7.12 A-2) now fire for Focus answers. This follows from `rankChanges` using the widened pool. No code change is needed. | yes | REQ-020.4 says Focus moves the rank, and the deck summary already shows rank changes for Focus decks. | n/a |

## 3. Current system
- Answer modes: `RecordMode = 'basic' | 'advanced' | 'focus' | 'lesson'` (`src/core/record/answer-record.ts:10`).
  A focus record always has a spot (`answer-record.ts:120`).
- Counted filter: `countedAnswers` drops `retry === true` and `mode === 'lesson'` (`counted-answers.ts:9-18`).
  Every consumer below calls it first, which covers the REQ-014.3 / REQ-023.5 exclusions.
- Already Advanced-or-Focus (`codebase`):
  - Levels: `levelUnlocks` keeps `mode` advanced or focus with a spot (`level.ts:64`). Pinned by
    `src/core/level/level-rules.test.ts:53-59` and `level-unlocks.test.ts:87-88`. → AC#1 is already met.
  - Recall: `missedCardRecall` skips only retry answers. Lesson answers are never reviews. It keys by
    `cardKey(hand, spot)` with no mode check (`recall.ts:24-28`), so a Focus card is the same card as the Advanced
    card in that spot. Pinned by `recall.test.ts:24-29`. → AC#4 is already met.
  - Decks chart and decks finished: `recentDeckChart`/`deckTotals` are mode-agnostic. They read finished deck
    records of any mode and counted answers by `deckId` (`src/core/deck/deck-history.ts:76-111`). The TASK-7.12
    story doc confirms Progress counts Focus decks (`doit/TASK-7.12/story-doc.md:23,59`). → AC#5 is already met.
- Not yet Advanced-or-Focus (the gap):
  - `advancedSpot` returns a spot only for `mode === 'advanced'` (`src/core/mastery/mastery.ts:32`), and
    `isAdvancedCard` wraps it (`mastery.ts:36`). Users: the categories `advanced` (`:40`), seat groups (`:41-48`) and
    levels (`:49-56`). The rank's Advanced pool uses it in `evaluateRank` (`src/core/rank/rank.ts:61`) and in
    `rankChanges` (`rank.ts:110`). The `situations` and `no-major` conditions read the same pool (`rank.ts:35,40`).
    → AC#2, #3 and #6 (mastery/rank part) are not met.
- Progress reads `masteryByCategory`, `missedCardRecall`, `recentDeckChart`, `deckTotals` and the rank
  (`src/ui/Progress.tsx:23-32`). DOM hooks: `tr[data-category=<id>] td` (`Progress.tsx:61-64`), `[data-part="recall"]`,
  `[data-part="recall-reviews"]` (`:72-73`), `[data-part="decks-finished"]` (`:99`) and
  `svg[data-part="deck-chart"] circle` (`src/ui/DeckChart.tsx:58`). Levels are `li[data-level][data-unlocked]`
  (`Progress.tsx:85-88`).
- Tests use Vitest (`npm test` = `vitest run --coverage`) and happy-dom for UI. Pattern to copy:
  `src/ui/Progress.decks.acceptance.test.tsx:1-130` (mount, `StoredProgressProvider` +
  `createMemoryProgressStore`, `buildAnswerRecord`).
- Locked acceptance files of the related stories (TASK-9.1/9.2/9.3/9.4/9.10/7.12/5.6 `state.json`) contain no
  Focus-exclusion assertion (grep "focus": only route labels in `Progress.acceptance.test.tsx:166,177`). None need
  a re-pin.
- Existing code to reuse:
  - `src/core/record/answer-record.ts` → `buildAnswerRecord` for real records in UI tests.
  - `src/ui/Progress.decks.acceptance.test.tsx` → mount/cleanup, `cardsOf`, and the deck-record shape.
  - `src/core/rank/rank.test.ts` → `times`, `adv` and `basic` helper style for rank histories.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Change only `advancedSpot` (`mastery.ts:32`) to `a.mode === 'advanced' \|\| a.mode === 'focus' ? a.spot : null`. | Edit each consumer. | Task note: "Change the shared selector once". One line reaches every mastery and rank consumer. | no | n/a (task text) |
| D-2 | The change applies to existing stored Focus answers on the next load. It has no migration and no notice. Advanced overall, seat-group and level mastery, Next rank and the current/Best rank can change for users who have Focus history. | Count only Focus answers made after the update. | REQ-020.4 says Focus cards count, with no cutoff. Stored records are unchanged. | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-3 | Re-pin, never drop, the unit assertions that expect Focus to be excluded (§5 list). | Delete them. | The brief: never drop an assertion. | yes | Approved by Q-2 (auto-accepted, recommended) |

## 5. Design

### Files to create / modify
- `src/core/mastery/mastery.ts` — D-1, plus comments at `:31` and `:34-35` (≈4 lines).
- `src/core/mastery/mastery.test.ts` — re-pin `:137-152` (TASK-9.1).
- `src/core/rank/rank.test.ts` — re-pin `:141-147`, `:239` and `:280` (TASK-9.2, TASK-9.3).
- `src/core/rank/focus-counted.acceptance.test.ts` — new: SPEC-01, SPEC-03, SPEC-06.
- `src/ui/Progress.focus.acceptance.test.tsx` — new: SPEC-02, SPEC-04, SPEC-05, SPEC-06 (Progress part).
- `README.md` — `:287-288` mastery sentence; one rank sentence saying Advanced cards include Focus cards.

### Components, interfaces and data
- No signature changes. `isAdvancedCard(a)` is true iff `(a.mode === 'advanced' || a.mode === 'focus') && a.spot !== null`.
- Re-pins (Q-2 recommended form). Each keeps its assertion and its "excluded" meaning by making the Focus record
  retry-flagged, which is also AC#6. The `isAdvancedCard` line is flipped:
  - `mastery.test.ts:143` (TASK-9.1): add `retry: true` to the focus record. Test title becomes
    "retry (Focus included), lesson and null-spot advanced records count in no category". Add one new `it` in the same
    file: a non-retry focus UTG unopened Wrong counts 1 in `advanced`, `early` and `level-1`.
  - `rank.test.ts:146` (TASK-9.2): add `retry: true` to the 100 noise focus records. Update the comment at `:141` to
    "…ignores Basic, retry Focus and null-spot advanced records".
  - `rank.test.ts:239` (TASK-9.3): add `retry: true` to the focus Major. Update the comment at `:233`.
  - `rank.test.ts:280` (TASK-9.2): `isAdvancedCard({ mode: 'focus', spot, … })` → `toBe(true)`. Add
    `isAdvancedCard({ mode: 'focus', spot: null, … })` → `false`. The cast is allowed because the type permits it.
  - `rank-changes.test.ts:146` already mixes focus into seeded histories and compares against `rankOf`. It stays
    unchanged and must still pass.

### Rules and algorithms
- Selection = `countedAnswers(history).filter(isAdvancedCard)`. Retry-flagged and lesson records never reach the
  filter. Worked example (AC#2): 6 Advanced CO unopened C + 6 Focus BTN limpers C gives advanced 12/12 = "100.0%"
  based on 12, late 12/12 (CO and BTN are late, `src/core/seat/seat-group.ts:22-23`), level-1 6 and level-2 6, both
  "Not enough cards yet" (< 10, `mastery.ts:10`).
- Worked example (AC#3): B100 Basic C, then 50 Advanced L1 unopened C, then 50 Advanced L2 limpers (45 C followed by
  5 W; the window passes at the 50th: 10·45 ≥ 9·50, so levels 1–3 are unlocked), then 60 Advanced L3 raise (45 C,
  15 W), then 40 Focus L3 raise C. Last 100 Advanced-or-Focus = 85 C → 85.0% → Regular. Before the change the last
  100 Advanced = 40 L2 (35 C) + 60 L3 (45 C) = 80 → Apprentice, so the test fails on the old code.

### Error handling and configuration
- None. No new errors, settings or stored fields.

## 6. Behaviour specification

### SPEC-01: Focus answers unlock levels
- Verifies: AC#1, DoD#1
- Behaviour: Given 45 Focus Correct and 5 Focus Wrong answers in level-1 spots (`unopened`), and no other answers,
  When `newestUnlockedLevel` / `unlockedLevels` run, Then the result is 2 / `[1, 2]`. Given the same 50 records with
  `retry: true`, Then it is 1.
- Verification: acceptance `src/core/rank/focus-counted.acceptance.test.ts::Focus answers unlock the next level`

### SPEC-02: Progress mastery counts Focus as Advanced
- Verifies: AC#2, DoD#1
- Behaviour: Given stored records (built with `buildAnswerRecord`): 6 Advanced CO unopened Correct and 6 Focus BTN
  limpers Correct, When Progress opens, Then `tr[data-category="advanced"]` and `tr[data-category="late"]` read
  "100.0% (0 Acceptable)" and "12 cards", `tr[data-category="level-2"]` reads "Not enough cards yet" and "6 cards",
  and `tr[data-category="level-1"]` reads "Not enough cards yet" and "6 cards".
- Verification: acceptance `src/ui/Progress.focus.acceptance.test.tsx::Advanced overall and Late count Focus answers`

### SPEC-03: Focus answers count toward Regular
- Verifies: AC#3, DoD#1
- Behaviour: Given the §5 AC#3 history, When `evaluateRank` runs, Then `newestUnlockedLevel` is 3, Regular's accuracy
  condition value is `{ answered: 100, correct: 85 }` and is met, and `rankOf` is "regular". Given the same history
  with the 40 Focus answers flagged `retry: true`, Then `rankOf` is "apprentice".
- Verification: acceptance `src/core/rank/focus-counted.acceptance.test.ts::60 Advanced and 40 Focus cards at 85% reach Regular`

### SPEC-04: Recall treats a Focus miss and an Advanced review as one card
- Verifies: AC#4, DoD#1
- Behaviour: Given KQo LJ unopened answered Wrong with `mode: 'focus'` (deck f1) and later Correct with
  `mode: 'advanced'` (deck a1), When Progress opens, Then `[data-part="recall"]` reads "100.0% (0 Acceptable)" and
  `[data-part="recall-reviews"]` reads "1 review".
- Verification: acceptance `src/ui/Progress.focus.acceptance.test.tsx::a Focus miss reviewed in an Advanced deck counts for recall`

### SPEC-05: Focus decks are plotted and counted as finished
- Verifies: AC#5, DoD#1
- Behaviour: Given 2 finished deck records with mode `advanced` and 1 with mode `focus` (filter `{group:'any',
  level:'any'}`), each with one counted answer, When Progress opens, Then `svg[data-part="deck-chart"] circle` has 3
  elements and `[data-part="decks-finished"]` reads "3".
- Verification: acceptance `src/ui/Progress.focus.acceptance.test.tsx::finished Focus decks join the chart and the total`

### SPEC-06: A retry Focus answer counts nowhere
- Verifies: AC#6, DoD#1
- Behaviour: Given 10 Advanced UTG unopened Correct, then one Focus UTG unopened Wrong with `retry: true` in a Focus
  deck, When levels, mastery and rank are computed, Then `masteryByCategory` gives `advanced`, `early` and `level-1`
  `answered 10, correct 10`, `evaluateRank` gives the same result as without the retry record, and `levelUnlocks`
  equals the result without it. On Progress, `tr[data-category="advanced"]` reads "100.0% (0 Acceptable)" and
  "10 cards". A lesson record in the same spot gives the same result.
- Verification: acceptance `src/core/rank/focus-counted.acceptance.test.ts::retry and lesson answers in Focus stay uncounted`; acceptance `src/ui/Progress.focus.acceptance.test.tsx::a retry Focus Wrong leaves Advanced overall unchanged`

### SPEC-07: Selector unit edges and re-pins
- Verifies: DoD#1, DoD#3
- Behaviour: `isAdvancedCard` is true for advanced+spot and focus+spot, and false for basic, lesson, advanced/focus with
  a null spot. The re-pinned assertions in §5 pass and none is removed. `rank-changes.test.ts` passes unchanged.
- Verification: unit `src/core/rank/rank.test.ts::isAdvancedCard selects counted Advanced cards with a spot`; unit `src/core/mastery/mastery.test.ts::a Focus answer counts in Advanced overall, its seat group and its level`

### SPEC-08: Quality gates and locked tests
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: When the suite, lint and typecheck run, Then all pass with 0 warnings and coverage holds (pure ≥ 90%,
  overall ≥ 70%). Every other story's locked acceptance file is byte-identical and passes.
- Verification: command `npm test && npm run lint && npm run typecheck`

### SPEC-09: No screen, control or origin change
- Verifies: DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: No `.tsx` screen, CSS or route is changed (`git diff main --stat -- src/ui ':!*.test.tsx'` is empty), so
  the existing layout sweep (axe, widths, 44 × 44, app origin only) is the check and passes unchanged.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts -g "Progress"`

### SPEC-10: README says Focus counts as Advanced
- Verifies: DoD#7
- Behaviour: The README Progress paragraph no longer says "until TASK-9.11". It says that Focus answers count as
  Advanced cards in Advanced overall, seat-group and level mastery and in the rank, and that retry and lesson
  answers are left out.
- Verification: command `! grep -n "until TASK-9.11" README.md && grep -n "Focus answers count as Advanced" README.md`

## 7. Edge cases
- Retry-flagged Focus and lesson answers: SPEC-06.
- Focus record with a null spot: it can't be stored (`answer-record.ts:120`), but the selector rejects it (SPEC-07).
- Focus mixed with Advanced in one window: SPEC-02, SPEC-03.
- Existing users with Focus history whose numbers or rank change: D-2 / Q-1.
- Empty history: unchanged (existing tests).
- Concurrency, permissions and dependency failure: N/A. The change is pure computation over the stored history.

## 8. Security considerations
- No new input, storage, network or dependency. Stored records already pass `isAnswerRecord` before they are read.
  Randomness: N/A.

## 9. Non-functional
- Same complexity: one extra comparison per record. No performance target changes.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, play a Focus deck, then open Progress (Mastery "Advanced overall", Late/level rows, rank)
- New tests:
  - `src/core/rank/focus-counted.acceptance.test.ts` → SPEC-01, SPEC-03, SPEC-06
  - `src/ui/Progress.focus.acceptance.test.tsx` → SPEC-02, SPEC-04, SPEC-05, SPEC-06
  - `src/core/mastery/mastery.test.ts`, `src/core/rank/rank.test.ts` → SPEC-07 (re-pins per §5; no assertion removed)
- Re-pins of locked files: none (§3). If a locked file fails, the builder stops and reports it.
- Slow checks: none. No new e2e.
- End-to-end scenario for the Judge: run `npm test -- focus-counted Progress.focus mastery rank`. Then run
  `npm run dev` and on a fresh install play one Focus deck (Any + Any, 10+ cards). Progress then shows Advanced overall
  and Level 1 based on the Focus cards answered, and "Decks finished: 1".

## 11. Open questions
None — Q-1, Q-2 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-9.11/qa.md`.
