# Spec: TASK-7.8 — Hear when a new situation level unlocks

Status: READY (approved 2026-12-07)
Task: TASK-7.8 · Parent/epic: TASK-7 (Review the deck) · Requirements: REQ-019.6, REQ-027.3 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
When a counted answer in an Advanced deck makes the next situation level unlock, that answer's feedback shows
"Level <n> unlocked: <situations>", for example "Level 2 unlocked: limpers". The deck summary names each level
unlocked during the deck in the same words. The rule stays the TASK-5.6 replay (`src/core/level/level.ts`). One new
pure function reports which answer unlocked which level, and one formatter builds the text. Retry, lesson and Basic
answers never unlock, so they never show the notice.

## 2. Scope
- In scope:
  - `src/core/level/level.ts`: `levelUnlocks(history)` (which counted answer unlocked which levels, one replay
    shared with `newestUnlockedLevel`) and `levelUnlockedText(level)`, the one formatter.
  - `Feedback` gains an optional `notices` prop. `AdvancedFeedback` gains `unlocked`. `DeckSummary` gains `unlocked`.
    `AdvancedDeck` computes both from the session's stored answers.
  - CSS for the two notice styles. README sentence.
  - Tests: one new acceptance file, one core unit file, one UI unit file, two additive layout-sweep states.
- Not doing (owner in brackets):
  - Focus drill notices [TASK-7.12: Focus decks reuse `levelUnlocks`/`AdvancedFeedback`/`DeckSummary` as built here].
    Rank change in the summary [TASK-9.10].
  - Basic drill, lesson practice and the test-hook stream drills (`seed`/`card` props): they never unlock or are
    not decks (A-5).
  - Changing the unlock rule, the deck's cards after an unlock (they never change, `README.md:128-129`), or any
    persisted format. No new dependency, npm script, CI job, `*.slow.*` test or e2e journey (Lean CI).
  - Friendlier situation names (`limpers` stays `limpers`): the UI shows raw situation ids everywhere (D-4).
- Scope budget: files=10, lines=820   (src ~90: level.ts +35, Feedback.tsx +15, AdvancedDrill.tsx +20,
  deck-view.tsx +12, app.css +10; tests ~720: acceptance 380, level-unlocks unit 140, UI unit 130, sweep +70;
  README +6)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The notice shows only for an answer that was stored, so it is in the session history (`StoredAnswersContext`). If the answer write fails, or there is no StorageGate, no notice shows | yes | Levels are replayed from stored answers (`README.md:135-136`, `AdvancedDrill.tsx:205`). An unsaved answer unlocks nothing in this or the next deck, so a notice would be false | Compute from the in-memory record whether or not it was stored |
| A-2 | The summary lists one line per level unlocked by any of this deck's answers (matched by `deckId`), ascending. This includes answers stored before a relaunch of a resumed deck and an answer whose feedback End deck skipped (TASK-7.7 A-3) | yes | "Unlocked during the deck" = unlocked by the deck's answers. In real play a deck unlocks at most one level (R4), so this is one line | Only answers given in this mount |
| A-3 | Screen readers get the notice through Continue's `aria-describedby` (Continue takes focus when the feedback shows). The notice gets no `role="status"`. The grade stays the feedback's only status | yes | The grade, lines and reason already reach users this way (`Feedback.tsx:76-78,144-149`). Locked tests find the grade with `querySelector('[role="status"]')` (`deck-drill.acceptance.test.tsx:79`) | A second live region |
| A-4 | In the summary the notice has no heading. It is a plain paragraph per level | yes | One short line; matches the figures block above it | An "Unlocked" h2 |
| A-5 | The stream test hook (`AdvancedStream`, only used by tests with `seed`/`card`) shows no notice | yes | It stores nothing and is not a deck (`AdvancedDrill.tsx:138-139`) | Add it there too |

## 3. Current system
- Level rule (`src/core/level/level.ts:51-60`): `newestUnlockedLevel` replays `countedAnswers(history)` oldest
  first. It skips answers whose mode is not `advanced`/`focus` or whose spot is null. It pushes each one into its
  level's list and then, in a `while`, unlocks `newest + 1` as long as the newest level's last 50 cards satisfy
  `10·(correct+acceptable) ≥ 9·50` (`:41-46`). `LEVEL_SITUATIONS` (`:10-17`) maps levels to situation ids.
  `UNLOCK_WINDOW = 50` (`:20`).
- Counted answers (`src/core/record/counted-answers.ts:9-17`): retry-flagged and `lesson` records are dropped.
- AC#1 arithmetic checked against this rule: 49 counted level-1 cards (44 Correct, 5 Wrong) give fewer than 50, so
  level 1 is newest. One more Correct makes 50 cards with 45 credited: 450 ≥ 450, so level 2 unlocks. With 44 Correct
  in the window: 440 < 450, so it stays locked. No rewording needed. The locked TASK-7.15 test reaches the same unlock
  with 50 cards whose oldest 6 are Wrong (window slides) (`src/ui/deck-drill.acceptance.test.tsx:201-263`).
- Session history: `StoredProgressProvider` holds every stored answer and appends each one after `store.addAnswer`
  resolves (`src/ui/stored-progress.tsx:53-61`). `useDeckRun` calls `recordAnswer` and then `show()` in the same
  callback, so the render that first shows the feedback already has the answer in the session
  (`src/ui/deck-run.ts:177-190`). On a failed write `recordAnswer` is not called (`:194-202`). Outside a provider the
  session is `[]` (`src/ui/stored-answers.ts:5`). `run.answers` ends with the answer just shown, the same object as
  in the session (`deck-run.ts:231-235`).
- `AdvancedDeck` (`src/ui/AdvancedDrill.tsx:182-272`) reads `StoredAnswersContext` and builds the deck from
  `unlockedLevels(answers)`. It renders `AdvancedFeedback` (`:99-119`, row layout: grade + Continue, then lines, then
  reason) and `DeckSummary` on end (`:240-249`). `BasicDeck` shares `DeckSummary` (`src/ui/deck-view.tsx:51-165`).
- Situation names in the UI are the raw ids: `spotText` = `"<seat> (<group>) <situation>"`
  (`src/core/deck/deck-summary.ts:60-63`), shown in summary rows and the sweep. No other situation formatter exists
  (grep for `situationName|SITUATION_NAMES|formatSituation`: none). TASK-8.1 (chart grid, not built) also names
  situations by id ("situation limpers", task-8.1 AC#1).
- Feedback (`src/ui/Feedback.tsx:63-154`): `<section class="feedback">` with grade `p[role=status]`, optional
  `dl.feedback-lines`, optional `p.feedback-reason`, Continue whose `aria-describedby` lists grade, reason, lines ids.
  Row layout CSS orders lines (order 1) and reason (order 2) on full-width lines (`src/ui/app.css:216-243`).
- Fit at 375 × 667 (measured in Chromium and WebKit with the sweep's tallest Advanced feedback fixture,
  `e2e/layout-sweep.spec.ts:1253-1289`: BB re-raise three limpers, End deck, longest chart text and reason): content
  bottom is 569 px. Adding a `p` with "Level 6 unlocked: blind-defence-early, blind-defence" as a full-width row line
  wraps to 2 lines (36 px) and moves the bottom to 613 px, so it fits. At 320 px it would be 688 px, but the drill-card
  fit check only runs at 375 × 667 and the project viewport (`e2e/support/layout.ts:94-119`, `playwright.config.ts:13-17`).
- Tests: Vitest + happy-dom + fake-indexeddb. `mount`/`settle`/`seedsOf`/`inProvider`/`Probe`/`playAdvanced`/
  `correctAnswer`/`levelOneDeck` helpers live in locked files (`src/ui/deck-summary.acceptance.test.tsx:47-200`), so
  they are copied, not imported. `createMemoryProgressStore` (`src/storage/memory-store.ts`).
- Existing code to reuse:
  - `src/core/level/level.ts` → the replay and `windowPasses`; `LEVEL_SITUATIONS` for the text
  - `src/core/record/counted-answers.ts` → `countedAnswers` (retry/lesson exclusion; no new filter)
  - `src/ui/Feedback.tsx` → the describedBy pattern for the notice
  - `src/core/deal/level-deal.ts` → `dealableSpots([4])` for level-4 test records; `src/core/answer/answer.ts`
    `chartAnswer`/`legalAnswers` and `gradeAdvanced` for Correct/Wrong records
  - `e2e/layout-sweep.spec.ts` → the TASK-7.7 End deck feedback fixture and `expectActionsInFirstScreen`

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Notice placement and look in the feedback and the summary | see Q-1 | User-visible UX | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-2 | One replay: `levelUnlocks(history)` returns each unlocking answer with its levels. `newestUnlockedLevel` is derived from it (last level, else 1) | A second "before/after" replay per answer | The rule lives once. One O(n) pass per stored answer gives both the feedback and the summary, and they cannot disagree | no | n/a |
| D-3 | `AdvancedDeck` computes `useMemo(() => levelUnlocks(answers), [answers])` over the session history. The feedback finds the entry whose `answer` is the shown record (identity). The summary takes entries whose `answer.deckId === run.record.id` | Compute in the answer handler before storing | Before/after the stored history is exact (A-1). No change to `useDeckRun` | no | n/a |
| D-4 | `levelUnlockedText(level)` = `` `Level ${level} unlocked: ${LEVEL_SITUATIONS[level].join(', ')}` ``, raw situation ids | Display names ("re-raise not mine") | AC#3 fixes the raw ids. Summary rows already show raw ids (`deck-summary.ts:61-63`). It is the one formatter the task notes ask for | no | n/a |
| D-5 | No new e2e. jsdom acceptance tests plus two additive sweep states | One e2e journey to an unlock | Lean CI. An unlock needs 49 seeded answers, which jsdom seeds directly | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/level/level.ts` — `LevelUnlock`, `levelUnlocks`, `levelUnlockedText`; `newestUnlockedLevel` via the shared replay.
- `src/ui/Feedback.tsx` — optional `notices` prop.
- `src/ui/AdvancedDrill.tsx` — `AdvancedFeedback` `unlocked` prop; `AdvancedDeck` computes and passes unlocks.
- `src/ui/deck-view.tsx` — `DeckSummary` optional `unlocked` prop.
- `src/ui/app.css` — `.feedback-notice`, `.feedback-row .feedback-notice`, `.level-unlocked`.
- `README.md` — notice sentence in the Advanced drill paragraph.
- `src/core/level/level-unlocks.test.ts` — new, SPEC-06.
- `src/ui/level-unlocked.acceptance.test.tsx` — new, SPEC-01..05.
- `src/ui/level-unlocked.test.tsx` — new, SPEC-07.
- `e2e/layout-sweep.spec.ts` — 2 appended `SWEEP_STATES` entries and the `levelUnlockedText` import (SPEC-08).

### Components, interfaces and data
- `export interface LevelUnlock<T extends LevelAnswer = LevelAnswer> { readonly answer: T; readonly levels: readonly Level[] }`
- `export function levelUnlocks<T extends LevelAnswer>(history: Iterable<T>): readonly LevelUnlock<T>[]`: oldest
  first, one entry per counted answer after which `newest` rose, `levels` = the levels it unlocked, ascending
  (usually one). Pure; does not mutate input; throws as `levelOf` does for an unknown situation.
- `newestUnlockedLevel(history)` = last level of the last entry, else 1. Same results as before (locked
  `level.test.ts`, `level-counted.test.ts` pass unedited).
- `export function levelUnlockedText(level: Level): string` (D-4).
- `FeedbackProps.notices?: readonly string[]`: each renders, in order, after the reason and before Continue, as
  `<p className="feedback-notice" id={…} data-part="level-unlocked">{text}</p>`. Each id is appended to Continue's
  `aria-describedby` after the existing ids. Absent or empty: markup and describedBy are unchanged.
- `AdvancedFeedbackProps.unlocked?: readonly Level[]` → `notices={unlocked?.map(levelUnlockedText)}`.
- `DeckSummaryProps.unlocked?: readonly Level[]`: each renders `<p className="level-unlocked"
  data-part="level-unlocked">{levelUnlockedText(l)}</p>` after `dl.deck-summary` and before `.deck-actions`
  (Q-1 recommended). Absent or empty: markup unchanged.
- `AdvancedDeck`: `const unlocks = useMemo(() => levelUnlocks(answers), [answers])`. Feedback:
  `unlocks.find(u => u.answer === run.answers.at(-1))?.levels` when `pick !== undefined`. Summary:
  `unlocks.filter(u => u.answer.deckId === run.record.id).flatMap(u => u.levels)`.
- CSS (Q-1 recommended): `.feedback-notice { margin: 0; font-weight: bold; }`;
  `.feedback-row .feedback-notice { order: 3; flex-basis: 100%; }`; `.level-unlocked { margin: 8px 0 0; font-weight: bold; }`.

### Rules and algorithms
- R1 An answer unlocks level n+1 when, after it is added to the replay, the newest level's last 50 counted cards
  have `10·(correct+acceptable) ≥ 9·50` (unchanged TASK-5.6 rule). Only `advanced`/`focus` records with a spot count,
  minus retries and lessons.
  - AC#1: 49 level-1 (44 Correct, 5 Wrong) + 1 Correct → 45/50 → `[{answer: that one, levels: [2]}]`.
  - Same history + 1 Wrong → 44/50 → `[]`. Same history + 1 Acceptable → 45 credited → `[2]`.
  - 50 level-1 (oldest 6 Wrong, 44 Correct) + 1 Correct → window = 5 Wrong + 45 Correct → `[2]`.
- R2 Text: level 1 is never unlocked by an answer. Levels 2–6 read "Level 2 unlocked: limpers", "Level 3 unlocked:
  raise", "Level 4 unlocked: raise-and-calls", "Level 5 unlocked: re-raise, re-raise-not-mine", "Level 6 unlocked:
  blind-defence-early, blind-defence".
- R3 The feedback shows the notices of the shown answer only. The next card's feedback shows none unless it unlocks too.
- R4 In real play one answer unlocks at most one level and one deck at most one level. Cards of level n+1 are
  only dealt from the next deck after level n+1 unlocks (`deck.ts:118-131`). Lesson answers don't count. So
  the `while` jump and two-line summaries arise only from synthetic histories. They still render one line per
  level (SPEC-06, SPEC-07).

### Error handling and configuration
- A failed answer write: no notice (A-1); the existing "Answer could not be saved" log is unchanged.
- An unknown situation in history: `levelOf` throws as today (history is validated at load, TASK-2.5/7.5).
- No configuration.

## 6. Behaviour specification

### SPEC-01: The answer that unlocks level 2 shows the notice in its feedback
- Verifies: AC#1, DoD#1
- Behaviour: Given `inProvider(createMemoryProgressStore(), answers = H49)`, where H49 is 49 Advanced records at
  UTG unopened with hand AA (5 answered Fold = Wrong, then 44 Raise = Correct, `answeredAt` < T, deckId 'old'), and
  `<AdvancedDrill seeds={seedsOf(S)} />` whose deck equals `buildAdvancedDeck({size: 20, schedules: new Map(),
  unlocked: [1], now: T, seed: S})`. When card 1 is answered with its chart answer (Correct), Then after `settle()`
  the feedback contains exactly one `[data-part="level-unlocked"]` with text "Level 2 unlocked: limpers". It sits
  inside `section[aria-label="Feedback"]`, and its id is in Continue's `aria-describedby`. When Continue is pressed
  and card 2 is answered Correct, Then card 2's feedback has no `[data-part="level-unlocked"]`.
- Verification: acceptance `src/ui/level-unlocked.acceptance.test.tsx::with 44 of 49 level-1 answers Correct the next Correct level-1 answer shows "Level 2 unlocked: limpers" in its feedback and the next card does not`

### SPEC-02: The summary of that deck names the level
- Verifies: AC#2, DoD#1
- Behaviour: Given SPEC-01's setup, When all 20 cards are played with their chart answers (Continue after each) and
  the deck ends, Then the summary has exactly one `[data-part="level-unlocked"]`, text "Level 2 unlocked: limpers".
  It comes after `dl.deck-summary` and before the "Another deck" button in document order. Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/level-unlocked.acceptance.test.tsx::the summary of the deck in which level 2 unlocked shows "Level 2 unlocked: limpers" once`

### SPEC-03: Level 5's notice lists both situations
- Verifies: AC#3, DoD#1
- Behaviour: Given a session history of 50 Correct records each at one drillable spot of levels 1, 2 and 3 (in that
  order), then 49 level-4 records at `dealableSpots([4])[0]` (5 Wrong, then 44 Correct, graded by `gradeAdvanced`), so
  `unlockedLevels(history)` is `[1, 2, 3, 4]`. Take the first seed S ≥ 0 whose `buildAdvancedDeck({size: 20,
  schedules: new Map(), unlocked: [1, 2, 3, 4], now: T, seed: S})[0]` is a raise-and-calls card. When that card is
  answered with its chart answer, Then its feedback reads "Level 5 unlocked: re-raise, re-raise-not-mine". Ends with
  `}, 30_000);`.
- Verification: acceptance `src/ui/level-unlocked.acceptance.test.tsx::an answer that unlocks level 5 shows "Level 5 unlocked: re-raise, re-raise-not-mine"`

### SPEC-04: No notice when nothing unlocks
- Verifies: AC#4, DoD#1
- Behaviour: Given `inProvider` with an empty history and an Advanced deck (seed S), When all 20 cards are answered
  with their chart answers, Then no feedback has `[data-part="level-unlocked"]` or text containing "unlocked", and
  the summary has none either. The same holds for a Basic deck answered by tier. Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/level-unlocked.acceptance.test.tsx::a deck whose answers unlock nothing shows no level-unlocked notice in any feedback or its summary`

### SPEC-05: A retry answer never unlocks
- Verifies: AC#4, DoD#1
- Behaviour: Given a history of 45 Correct level-1 records and an Advanced 10-card deck (`deckSize={10}`) whose card 1
  is answered Wrong, cards 2–4 Correct (49 counted, 48 credited), When card 1's retry (played 5th) is answered
  Correct, Then its feedback has no notice. When the next base card is answered Correct (50 counted, 49 credited),
  Then its feedback shows "Level 2 unlocked: limpers". The summary shows that line once. Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/level-unlocked.acceptance.test.tsx::a Correct retry at the threshold shows no notice and the next counted Correct answer shows "Level 2 unlocked: limpers"`

### SPEC-06: levelUnlocks and levelUnlockedText
- Verifies: AC#1, AC#3, AC#4, DoD#3
- Behaviour: In `src/core/level/level-unlocks.test.ts`:
  - (a) R1's four examples give exactly the stated entries (answer identity and levels).
  - (b) A retry-flagged, `lesson`, `basic` or spot-null answer at the threshold gives no entry.
  - (c) A synthetic history with 50 Correct level-2 records before the 50th Correct level-1 record gives one entry
    with `levels: [2, 3]` (the `while` jump).
  - (d) Each level 2–6 unlocked in turn from 50-Correct windows gives entries `[2]`,`[3]`,`[4]`,`[5]`,`[6]` in
    order; nothing after level 6.
  - (e) For 200 seeded random histories (`createRandom(seed)`, 0–300 records over all levels, modes, grades and
    retry flags): `newestUnlockedLevel(h)` equals the last entry's last level or 1, and the entries' levels
    concatenated equal `[2..newest]`. Ends with `}, 30_000);`.
  - (f) `levelUnlockedText` gives R2's five strings exactly, and `levelUnlockedText(1)` = "Level 1 unlocked: unopened".
  - (g) The input array is not mutated.
- Verification: unit `src/core/level/level-unlocks.test.ts::levelUnlocks`

### SPEC-07: Notice rendering and session edge cases
- Verifies: AC#1, AC#2, AC#4, DoD#3
- Behaviour: In `src/ui/level-unlocked.test.tsx`:
  - (a) `Feedback` with `notices: ['A', 'B']` renders two `p.feedback-notice` after the reason in order. Continue's
    `aria-describedby` is grade, reason, lines, then the two notice ids. With `notices` absent or `[]` the markup
    equals the markup without the prop.
  - (b) `DeckSummary` with `unlocked: [2, 3]` renders "Level 2 unlocked: limpers" then "Level 3 unlocked: raise"
    between `dl.deck-summary` and `.deck-actions`. Without `unlocked` its markup is unchanged.
  - (c) SPEC-01's setup with a store whose `addAnswer` rejects for card 1: no notice in its feedback, and none in
    the summary after End deck.
  - (d) SPEC-01's setup with a held `addAnswer` for card 1, then "End deck" before release: after release the summary
    shows "Level 2 unlocked: limpers" (A-2).
  - (e) SPEC-01's history outside any provider (`StoredAnswersContext` only): card 1 Correct shows no notice (A-1).
- Verification: unit `src/ui/level-unlocked.test.tsx::level-unlocked notices`

### SPEC-08: Layout sweep: the tallest feedback and a summary with the notice
- Verifies: DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Two entries appended to `SWEEP_STATES`:
  - "Advanced drill feedback with answer lines, deck progress, End deck and level 6 unlocked, longest line"
    (`drillCard: true`): the TASK-7.7 fixture (`:1253-1289`) with `notices: [levelUnlockedText(6)]` on `Feedback`.
    Check: `[data-part="level-unlocked"]` has text "Level 6 unlocked: blind-defence-early, blind-defence" and is
    visible; `expectInView(page, '.feedback-continue', name)`.
  - "Deck summary with level 5 unlocked": back link + `DeckSummary` (`answered: 20, total: 20`, 20 Correct Advanced
    records at UTG unopened AA, `unlocked: [5]`). Check: the notice text "Level 5 unlocked: re-raise,
    re-raise-not-mine" is visible; `expectActionsInFirstScreen(page, name)`.
  Shared checks: zero axe violations, no horizontal scroll at 320–1440, controls ≥ 44 × 44, one origin, drill-card
  fit (measured 613 of 667 px, §3).
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts`

### SPEC-09: No locked test edited except additive sweep entries
- Verifies: DoD#1
- Behaviour: Every locked test passes unedited. `e2e/layout-sweep.spec.ts` [TASK-2.1, 2.7, 2.9, 3.1, 3.3, 3.5, 3.6,
  3.7, 3.8, 4.1, 5.8, 6.1, 6.2, 6.3, 6.5, 6.6] changes only by the SPEC-08 entries and one import. Checked, no
  re-pin needed: `src/ui/deck-drill.acceptance.test.tsx` [TASK-7.15] (its unlocking answer now shows a notice; it
  asserts only `[role="status"]` exists, A-3), `src/ui/Feedback.test.tsx`, `src/ui/Feedback.grades.test.tsx` [TASK-6.2]
  and `src/ui/AdvancedDrill.reason.test.tsx` [TASK-6.3] (describedBy unchanged without notices),
  `src/ui/deck-progress.acceptance.test.tsx` [TASK-7.3] (innerHTML at end: no unlock from an empty history),
  `src/ui/deck-retry.acceptance.test.tsx` [TASK-7.5], `src/core/level/level.test.ts` [TASK-5.6],
  `src/core/level/level-counted.test.ts` [TASK-7.5].
- Verification: command `git diff --stat $(jq -r .base_commit doit/TASK-7.8/state.json) -- src/ui/*.acceptance.test.tsx src/ui/Feedback*.test.tsx src/ui/AdvancedDrill*.test.tsx src/core/level/level.test.ts src/core/level/level-counted.test.ts e2e/*.spec.ts ':!e2e/layout-sweep.spec.ts' ':!src/ui/level-unlocked.acceptance.test.tsx'`

### SPEC-10: Full suites, lint, typecheck, Prettier, coverage
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Every unit, acceptance and e2e test passes. Lint, type and format warnings are zero. `src/core/**` ≥ 90%
  lines, overall ≥ 70%.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e`

### SPEC-11: README describes the notice
- Verifies: DoD#7
- Behaviour: The Advanced drill paragraph (`README.md:128-136`) says that when an answer unlocks the next level its
  feedback shows "Level 2 unlocked: limpers" (for example). It also says the deck summary names it the same way, and
  retry and lesson answers never unlock. `tests/readme.test.ts` passes.
- Verification: command `grep -n "Level 2 unlocked: limpers" README.md && npx vitest run tests/readme.test.ts`

## 7. Edge cases
- Exact threshold 45/50 and 44/50, window sliding past old Wrong cards, Acceptable counting: SPEC-06a.
- Retry at the threshold: SPEC-05, SPEC-06b. Lesson/Basic answers: SPEC-06b, SPEC-04 (Basic deck).
- Two levels from one answer or one deck: unreachable in play (R4); rendering covered by SPEC-06c, SPEC-07b.
- Level 6 (no level 7): SPEC-06d. Longest text fits 375 × 667: SPEC-08.
- Failed answer write, no StorageGate: SPEC-07c, SPEC-07e. End deck while the unlocking answer is saving: SPEC-07d.
- Resumed deck whose unlock came before the relaunch: A-2. It reads the same session filter; covered by the deckId
  filter in SPEC-07d's path. No extra test.
- Concurrency across tabs: N/A beyond TASK-7.15 (each tab replays its own session).

## 8. Security considerations
- No new input or trust boundary: the text comes from fixed level data and renders as a text node. No new origin
  (SPEC-08), dependency, randomness, storage format or log. Authn/authz and secrets: N/A.

## 9. Non-functional
- `levelUnlocks` runs once per stored answer (useMemo on the session array): O(n·50) for n stored answers. That is
  about 1 M simple steps at 20 000 answers, the same cost as today's `unlockedLevels` at deck build. No slow-tagged
  test; heavy loops end with `}, 30_000);`.
- Tallest Advanced feedback with the longest notice: 613 px ≤ 667 px at 375 wide (§3, SPEC-08).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, open http://localhost:5173/limitflash/ → Advanced drill (an unlock needs 49 stored
  level-1 answers; the Judge seeds them as below)
- E2E command: `npm run e2e`
- New tests: `src/ui/level-unlocked.acceptance.test.tsx` → SPEC-01..05; `src/core/level/level-unlocks.test.ts` →
  SPEC-06; `src/ui/level-unlocked.test.tsx` → SPEC-07; `e2e/layout-sweep.spec.ts` → SPEC-08 (additive).
- Locked re-pins: none (SPEC-09 lists the locked files checked, with owners).
- Judge scenario: `npm run build && npm run preview -- --port 4173`, open http://localhost:4173/limitflash/ →
  Advanced drill, answer 1 card, then in DevTools add 48 more level-1 `answers` records (UTG unopened AA: 4 Fold,
  44 Raise) to IndexedDB `limitflash` and reload. Open Advanced drill, answer an unopened card with its chart
  answer: the feedback shows "Level 2 unlocked: limpers" under the reason, and the next card's feedback does not.
  Press End deck: the summary shows "Level 2 unlocked: limpers" under the figures. "Another deck" can deal
  limpers cards. Or run SPEC-01..05 (`npx vitest run src/ui/level-unlocked.acceptance.test.tsx`).

## 11. Open questions
None — Q-1 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-7.8/qa.md`.
