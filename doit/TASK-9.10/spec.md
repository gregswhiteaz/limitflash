# Spec: TASK-9.10 — See a rank change in the deck summary

Status: READY (approved 2026-12-07)
Task: TASK-9.10 · Parent/epic: TASK-9 (Track mastery and rank) · Requirements: REQ-027.3 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
The deck summary names every change of the current rank caused by a counted answer of the deck, in order, as
from-rank and to-rank (for example "Rank: Novice → Apprentice", wording per Q-1). It works like the TASK-7.8 level
notice. The changes are replayed from the stored session history and filtered by the deck's id, so a resumed deck
and a deck ended early both name changes made by any of the deck's answers. One new pure function in `rank.ts`
finds the changes in a single pass. Retry and lesson answers never change the rank.

## 2. Scope
- In scope:
  - `src/core/rank/rank.ts`: `rankChanges(history, deckId)` (one pass, sharing the rule evaluation with
    `evaluateRank`) and `rankChangeText(from, to)`.
  - `useDeckRun` returns `rankChanges`, computed only once the deck has ended. `DeckSummary` gets an optional
    `rankChanges` prop. `BasicDeck` and `AdvancedDeck` pass it through.
  - One CSS selector, a README sentence, and tests: one acceptance file, one core unit file, one UI unit file, and
    one additive layout-sweep state.
- Not doing (owner in brackets):
  - A rank notice in the answer's feedback. The task asks only for the summary.
  - Focus decks [TASK-7.12]. They will reuse `useDeckRun` and `DeckSummary` and get this for free.
  - Next-rank conditions [TASK-9.9]. Best rank [TASK-9.8, done]. No change to `RANK_RULES`, `rankOf` results,
    `bestAfter`, or any persisted format.
  - No new dependency, npm script, CI job, `*.slow.*` test or e2e file (Lean CI).
- Scope budget: files=11, lines=800   (src ~75: rank.ts +45, deck-run.ts +10, deck-view.tsx +12, BasicDrill.tsx +1,
  AdvancedDrill.tsx +1, app.css +1, README +4; tests ~720: acceptance 330, core unit 170, UI unit 170, sweep +50)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Only answers that were stored count: the replay reads the session history (`StoredAnswersContext`). An answer whose write failed names no change, and outside a StorageGate nothing is named | yes | Same as TASK-7.8 A-1 and TASK-9.8 A-3: the rank shown on Home and Progress is computed from stored answers, so a change named for an unsaved answer would be false | Compute from the in-memory `run.answers` |
| A-2 | A change is named when it is caused by a counted answer whose `deckId` is this deck's id. This includes answers stored before a relaunch of a resumed deck (TASK-7.6) and the answer whose feedback End deck skipped (TASK-7.7 A-3). A counted answer from somewhere else between two deck answers (another tab) moves the "from" rank but is not named | yes | "Caused by an answer in the deck" (REQ-027.3). Matches TASK-7.8 A-2 | Name every change in the deck's time span |
| A-3 | No heading and no live region. One plain bold paragraph per change, `data-part="rank-change"`, styled like `.level-unlocked` | yes | Same as the level notice (TASK-7.8 A-4). The summary heading takes focus and the lines are read in order after it | An "Rank" h2; `role="status"` |
| A-4 | The changes are computed only when the deck has ended (`ended === true`), and again if the session changes after that (a held write landing after End deck) | yes | Keeps every answer's feedback path free of extra work (REQ-044.2). The summary needs one pass only (§9) | Track before/after on each answer |

## 3. Current system
- Rank: `RANKS`, `RANK_NAMES` (`src/core/rank/rank.ts:11-24`). `evaluateRank` (`:163-208`) builds the counted
  pools once (`basic`: mode basic; `advanced`: `isAdvancedCard`), takes `newest = newestUnlockedLevel(all)`, then
  evaluates `RANK_RULES` in order with window slices of the pools. `rankOf` = `evaluateRank(h).rank` (`:211-213`).
  Counted = not retry-flagged and not `lesson` (`src/core/record/counted-answers.ts:9-11`). So a retry or lesson
  answer never changes the rank: it is in no pool, and `levelUnlocks` skips it.
- Levels: `levelUnlocks(history)` (`src/core/level/level.ts:57-75`) returns each counted answer that raised the
  newest level, by identity, with the levels it unlocked. `newestUnlockedLevel` is derived from it (`:78-80`).
- Deck summary: `DeckSummary` (`src/ui/deck-view.tsx:54-174`) renders `DeckComplete`, `dl.deck-summary`, one
  `p.level-unlocked[data-part="level-unlocked"]` per unlocked level (`:93-97`), `.deck-actions` (Another deck,
  Home), then the Wrong list and the Retry list. `.level-unlocked` is `margin: 8px 0 0; font-weight: bold`
  (`src/ui/app.css:364-367`).
- Decks: `AdvancedDeck` passes `unlocked` from `levelUnlocks(answers)` filtered by `run.record.id`
  (`src/ui/AdvancedDrill.tsx:238,262-270`). `BasicDeck` passes no `unlocked` (`src/ui/BasicDrill.tsx:124-132`) and
  does not read `StoredAnswersContext`.
- `useDeckRun` (`src/ui/deck-run.ts:49-262`) already reads the session (`:87`), holds `deck.record.id` and
  `ended` (`:112`). A resumed deck keeps its record id (`:98-107`). The stored answer is added to the session by
  `recordAnswer` before `show()` or `endAfter()` in the same callback (`:196-206`), and not on a failed write
  (`:210-219`).
- Tests: Vitest + happy-dom + fake-indexeddb. The helpers `mount`, `settle`, `seedsOf`, `inProvider`, `Probe`,
  `correctAnswer`, `wrongAnswer`, `record`, `playAdvanced`, `playBasic` are in the locked
  `src/ui/level-unlocked.acceptance.test.tsx:40-200`, so they are copied, not imported. The resumed-deck pattern
  (a `StoredProgressProvider` with earlier records plus `resumableOf(...)`) is at `src/ui/deck-drill.test.tsx:1029-1065`.
- Layout sweep: `expectActionsInFirstScreen` checks that Another deck and Home end within 667 px at 375 wide
  (`e2e/layout-sweep.spec.ts:123-139`). The Wrong and Retry lists come after the actions, so only the content
  above the actions counts. TASK-7.8's "Deck summary with level 5 unlocked" state (`:1416-1450`) is the template.
- Existing code to reuse:
  - `src/core/rank/rank.ts` → the rule evaluation inside `evaluateRank`, moved into one internal helper.
  - `src/core/level/level.ts` → `levelUnlocks` for the newest level at each answer.
  - `src/core/record/counted-answers.ts` → `isCounted`.
  - `src/ui/deck-view.tsx` → the `unlocked` notice pattern; `app.css` `.level-unlocked` rule.
  - `src/ui/best-rank.acceptance.test.tsx:61-135` → `record`, `basicCorrect`, `basicWrong`, `advanced`, `times`
    history builders (copy).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Wording of a rank change | see Q-1 | User-visible text | yes | Q-1 auto-accepted (recommended) |
| D-2 | Placement of the rank-change lines | see Q-2 | User-visible layout | yes | Q-2 auto-accepted (recommended) |
| D-3 | One pass: `rankChanges` walks the history once. It grows the two counted pools and tracks the newest level from one `levelUnlocks` call. It evaluates the rules (the same internal helper as `evaluateRank`) once before the deck's first counted answer, then after each counted answer from there on | `rankOf` on each prefix (25 full calls) | Measured on a Mac over 20 000 answers: one `rankOf` 0.9–4.5 ms, 25 prefix calls 24 ms. The one-pass costs about one `rankOf` (§9). The rules live in one place, so the result cannot drift from `rankOf` (SPEC-06 property test) | no | n/a |
| D-4 | Compute in `useDeckRun` with `useMemo(() => ended ? rankChanges(session, deck.record.id) : NONE, [ended, session, deck.record.id])`, and return it as `run.rankChanges` | Compute in each deck component; read context inside `DeckSummary` | One place serves both decks and future Focus decks. `DeckSummary` stays a plain props component, as the sweep renders it on the server | no | n/a |
| D-5 | No new e2e. jsdom acceptance tests seed the history directly, plus one additive sweep state | An e2e journey to a rank change | Lean CI. A change needs 95+ seeded answers | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/rank/rank.ts` — internal `evaluateRules(pools, newest)`; `evaluateRank` uses it; `RankStep`, `RankChange`, `rankChanges`, `rankChangeText`.
- `src/ui/deck-run.ts` — returns `rankChanges`.
- `src/ui/deck-view.tsx` — `DeckSummary` optional `rankChanges` prop.
- `src/ui/BasicDrill.tsx`, `src/ui/AdvancedDrill.tsx` — pass `rankChanges={run.rankChanges}`.
- `src/ui/app.css` — `.level-unlocked, .rank-change` share the rule.
- `README.md` — one sentence in the deck summary paragraph.
- `src/core/rank/rank-changes.test.ts` — new, SPEC-06.
- `src/ui/rank-change.acceptance.test.tsx` — new, SPEC-01..05.
- `src/ui/rank-change.test.tsx` — new, SPEC-07.
- `e2e/layout-sweep.spec.ts` — one appended `SWEEP_STATES` entry (SPEC-08).

### Components, interfaces and data
- `export interface RankStep { readonly from: RankId; readonly to: RankId }`
- `export interface RankChange<T> extends RankStep { readonly answer: T }`
- `export function rankChanges<T extends RankAnswer & { readonly deckId?: string | null }>(history: Iterable<T>,
  deckId: string): readonly RankChange<T>[]`: in history order, one entry per counted answer with
  `answer.deckId === deckId` after which the rank differs from the rank just before it. Pure; does not mutate the
  input; throws as `levelOf` does for an unknown situation.
- `export function rankChangeText(step: RankStep): string` — Q-1 recommended:
  `` `Rank: ${RANK_NAMES[from]} → ${RANK_NAMES[to]}` ``.
- `evaluateRank(history)` returns the same `RankEvaluation` as today (locked `rank.acceptance.test.ts`,
  `rank-casino-ready.acceptance.test.ts` and unlocked `rank.test.ts` pass unedited).
- `useDeckRun(...)` result gains `readonly rankChanges: readonly RankStep[]` (`[]` until `ended`).
- `DeckSummaryProps.rankChanges?: readonly RankStep[]`: each renders, in order,
  `<p className="rank-change" data-part="rank-change">{rankChangeText(step)}</p>` after the level-unlocked lines
  and before `.deck-actions` (Q-2 recommended). Absent or empty: the markup is unchanged. Key: index.

### Rules and algorithms
- R1 Replay: `prev` = the rank before the deck's first counted answer. For each counted answer from there on,
  push it into its pool, set `newest` from the `levelUnlocks` entry for that answer, and evaluate. If the answer is
  the deck's and `rank !== prev`, add `{answer, from: prev, to: rank}`. Then set `prev = rank`. Retry and lesson
  answers are skipped (they change nothing).
- Worked examples (records as in `best-rank.acceptance.test.tsx`: Basic Correct = AA `premium`, Basic Wrong = AA
  `trash`):
  - AC#1: 95 Basic Correct, then the deck's answers all Correct. Answers 1–4 give 96–99 Basic (Novice; fewer than
    100). Answer 5 gives 100/100 → `[{from: novice, to: apprentice}]` on answer 5. Answers 6–20 keep Apprentice.
  - AC#2: R2 = 100 Basic Correct, 50 UTG unopened Correct, 50 CO limpers Correct, 85 BTN raise Correct, then
    15 BTN raise Wrong. `rankOf(R2) = regular` (last 100 Advanced = 85/100 = 85.0%; levels 1–4 unlocked). A Wrong
    Advanced answer drops the oldest raise Correct: 84/100 → `apprentice`. Each later Correct answer drops another
    raise Correct and adds one: still 84/100, through answer 20. One change: Regular → Apprentice.
  - AC#3: H3 = 19 Basic Correct, 15 Basic Wrong, 65 Basic Correct (99 cards, 84 Correct: Novice). Answer 1
    Correct: 100 cards, 85 Correct → Apprentice. Answer 2 Wrong: the oldest Correct leaves, 84 → Novice. Answer
    k = 3…20 Correct: drops `H3[k-2]`, a Correct, so it stays at 84. Its retry is not counted. Two changes:
    Novice → Apprentice, then Apprentice → Novice.
  - Retry at the threshold: 95 Basic Correct; deck answer 1 Wrong, answers 2–4 Correct (99 counted, 98 Correct).
    The retry of card 1 answered Correct names nothing. The next counted Correct makes 100 cards with 99 Correct →
    Apprentice, named on that answer.
- R2 Two changes in a row are both named, even if the second undoes the first (AC#3). A jump of more than one rank
  is one change (`from` and `to` are not adjacent).

### Error handling and configuration
- A failed answer write: no change named for it (A-1). The existing "Answer could not be saved" log is unchanged.
- An unknown situation: `levelOf` throws, as for `rankOf` today (history is validated at load).
- No configuration.

## 6. Behaviour specification

### SPEC-01: A Basic deck that reaches Apprentice names Novice → Apprentice
- Verifies: AC#1, DoD#1
- Behaviour: Given `inProvider(createMemoryProgressStore(), <BasicDrill seeds={seedsOf(S)} />, H95)`, where H95 is
  95 Basic Correct records with deckId 'old' (the test asserts `rankOf(H95) === 'novice'`). When all 20 cards are
  answered with their tier and Continue is pressed after each, Then the summary shows exactly one
  `[data-part="rank-change"]`, text `Rank: Novice → Apprentice` (per Q-1). It comes after `dl.deck-summary` and
  before the "Another deck" button in document order. The test ends `}, 30_000);`.
- Verification: acceptance `src/ui/rank-change.acceptance.test.tsx::after 95 Correct Basic answers a 20-card all-Correct Basic deck names the rank change from Novice to Apprentice`

### SPEC-02: An Advanced deck that drops Regular to Apprentice names it
- Verifies: AC#2, DoD#1
- Behaviour: Given `inProvider` with R2 (§5 R1; the test asserts `rankOf(R2) === 'regular'`) and an
  `<AdvancedDrill seeds={seedsOf(S)} />`, where S is the first seed ≥ 0 whose card 1 (from `buildAdvancedDeck` with
  `unlocked: unlockedLevels(R2)`) has a legal answer graded `wrong`. When card 1 is answered with that Wrong answer
  and every other card and the retry with their chart answers, Then the summary shows exactly one
  `[data-part="rank-change"]`, text `Rank: Regular → Apprentice`. The test ends `}, 30_000);`.
- Verification: acceptance `src/ui/rank-change.acceptance.test.tsx::an Advanced deck that brings the last 100 Advanced cards below 85.0% names the rank change from Regular to Apprentice`

### SPEC-03: A rise and a fall in one deck are both named, in order
- Verifies: AC#3, DoD#1
- Behaviour: Given `inProvider` with H3 (§5 R1) and a Basic deck (seed S). When card 1 is answered with its tier,
  card 2 with a tier graded `wrong` by `gradeBasic`, and every other card and the retry with their tier, Then the
  summary's `[data-part="rank-change"]` texts are exactly `['Rank: Novice → Apprentice', 'Rank: Apprentice → Novice']`.
  The test ends `}, 30_000);`.
- Verification: acceptance `src/ui/rank-change.acceptance.test.tsx::a deck that raises the rank from Novice to Apprentice and then drops it back names both changes in order`

### SPEC-04: No change, no line
- Verifies: AC#4, DoD#1
- Behaviour: Given `inProvider` with an empty history, When a 20-card Basic deck and then a 20-card Advanced deck
  are played with every answer correct, Then neither summary has a `[data-part="rank-change"]` or text containing
  `Rank:`. Given H99R = 15 Basic Wrong then 84 Basic Correct (99 cards: Novice) and a Basic deck (seed S), When every
  base card is answered with a tier graded `wrong` and every retry with its tier, until card 1's retry has been
  answered Correct, and End deck is pressed right after that retry's feedback, Then the session holds that retry
  record with `retry: true` and the summary has no `[data-part="rank-change"]`. (Each base Wrong drops a Wrong and
  adds one, so the window stays at 84/100; a counted retry Correct would make 85/100 and Apprentice.) The test ends
  `}, 30_000);`.
- Verification: acceptance `src/ui/rank-change.acceptance.test.tsx::a deck in which the rank does not change, or only a retry answer reaches the threshold, names no rank change`

### SPEC-05: End deck after the change still names it
- Verifies: AC#5, DoD#1
- Behaviour: Given `inProvider` with H95 and a Basic deck, When cards 1–5 are answered with their tier (Continue
  after cards 1–4) and End deck is pressed while card 5's feedback shows, Then the summary reads `5 / 20` and shows
  exactly `Rank: Novice → Apprentice`. Given the same setup with End deck after card 4's feedback, Then the summary
  shows no rank change.
- Verification: acceptance `src/ui/rank-change.acceptance.test.tsx::End deck after the answer that raises the rank from Novice to Apprentice names that change`

### SPEC-06: rankChanges and rankChangeText
- Verifies: AC#1, AC#2, AC#3, AC#4, DoD#3
- Behaviour: In `src/core/rank/rank-changes.test.ts`:
  - (a) The four worked examples of §5 R1 give exactly the stated entries (answer identity, `from`, `to`).
  - (b) Retry-flagged and `lesson` answers with the deck id give no entry, even at the threshold.
  - (c) A change caused by an answer of another deck id is not returned. A non-deck counted answer between two
    deck answers sets the next entry's `from`.
  - (d) A deck answer that jumps two ranks (a synthetic history where one Advanced answer completes both the
    Regular and the Solid rules) gives one entry with `from` and `to` two ranks apart.
  - (e) Property: for 200 seeded histories (`createRandom(seed)`: 0–250 earlier records, then up to 30 records of
    which most carry deckId 'd', over all modes, grades, retry flags and spots), `rankChanges(h, 'd')` equals the
    naive list built from `rankOf(h.slice(0, i))` and `rankOf(h.slice(0, i + 1))` for each counted 'd' record at
    index i whose two ranks differ. The test ends `}, 30_000);`.
  - (f) `rankChangeText` gives `Rank: Novice → Apprentice` and `Rank: Casino-ready → Solid`.
  - (g) The input array is not mutated; an empty history gives `[]`.
- Verification: unit `src/core/rank/rank-changes.test.ts::rankChanges`

### SPEC-07: Rendering and session edge cases
- Verifies: AC#1, AC#4, AC#5, DoD#3
- Behaviour: In `src/ui/rank-change.test.tsx`:
  - (a) `DeckSummary` with `rankChanges: [{novice→apprentice}, {apprentice→novice}]` and `unlocked: [2]` renders
    `p.level-unlocked`, then the two `p.rank-change` in order, then `.deck-actions`. With `rankChanges` absent or
    `[]` the markup equals the markup without the prop.
  - (b) Resumed deck: a provider with H95 plus 5 Correct Basic records of a stored deck record (as at
    `deck-drill.test.tsx:1029-1065`) and `resume = resumableOf(record, seed, cards, [], 5)`. When End deck is
    pressed at once, Then the summary shows `Rank: Novice → Apprentice` (the change came from an answer stored
    before the relaunch, A-2).
  - (c) A store whose `addAnswer` rejects for card 5 (SPEC-05 setup): no rank change in the summary after End deck
    (A-1).
  - (d) A held `addAnswer` for card 5, then End deck before release: after release the summary shows
    `Rank: Novice → Apprentice`.
  - (e) Outside any provider (`StoredAnswersContext` only, H95): the summary names no change (A-1).
- Verification: unit `src/ui/rank-change.test.tsx::rank-change lines`

### SPEC-08: Layout sweep: the tallest summary
- Verifies: DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: One entry appended to `SWEEP_STATES`: "Deck summary with level 6 unlocked, two rank changes and 5
  retry cards". It renders the back link and `DeckSummary` (`answered: 25, total: 25`, 20 Correct Advanced records
  at UTG unopened AA plus 5 retry-flagged Wrong records, `unlocked: [6]`, `rankChanges:
  [{casino-ready→apprentice}, {apprentice→casino-ready}]`, the two longest texts). Check: two
  `[data-part="rank-change"]` with those texts are visible, the level notice is visible, `ul.retry-cards li` has 5
  items, and `expectActionsInFirstScreen(page, name)`. Shared checks: zero axe violations, no horizontal scroll at
  320–1440, controls ≥ 44 × 44, one origin. Measured (§9): actions end at 413 px of 667.
- Verification: integration `e2e/layout-sweep.spec.ts::Deck summary with level 6 unlocked, two rank changes and 5 retry cards passes the layout sweep`

### SPEC-09: No locked test edited except the additive sweep entry
- Verifies: DoD#1
- Behaviour: Every locked test passes unedited. No re-pin is needed:
  - Summary tests whose histories never reach a rank change (empty or level-only histories, fewer than 100 Basic):
    `src/ui/deck-summary.acceptance.test.tsx` [TASK-7.4], `src/ui/deck-retry.acceptance.test.tsx` [TASK-7.5],
    `src/ui/deck-end-early.acceptance.test.tsx` [TASK-7.7], `src/ui/level-unlocked.acceptance.test.tsx` [TASK-7.8]
    (its order check covers only level lines), `src/ui/deck-progress.acceptance.test.tsx` [TASK-7.3] (innerHTML
    compare within one mount), `src/ui/deck-drill.acceptance.test.tsx` [TASK-7.15],
    `src/ui/deck-resume.acceptance.test.tsx` [TASK-7.6], `src/ui/deck-discard.acceptance.test.tsx` [TASK-7.9].
  - Deck history and ranks: `src/ui/Progress.decks.acceptance.test.tsx`, `src/core/deck/deck-history.acceptance.test.ts`
    [TASK-9.5]; `src/core/rank/rank.acceptance.test.ts`, `src/ui/Progress.rank.acceptance.test.tsx` [TASK-9.2];
    `src/core/rank/rank-casino-ready.acceptance.test.ts` [TASK-9.3]; `src/ui/best-rank.acceptance.test.tsx`
    [TASK-9.8] (it answers one card and never reaches a summary); `src/ui/Home.rank.acceptance.test.tsx` [TASK-9.7].
  - `e2e/layout-sweep.spec.ts` [TASK-2.1 … 9.8 owners] changes only by the SPEC-08 entry; no existing line is edited.
- Verification: command `git diff --stat $(jq -r .base_commit doit/TASK-9.10/state.json) -- 'src/*.acceptance.test.ts' 'src/*.acceptance.test.tsx' e2e/ ':!e2e/layout-sweep.spec.ts' ':!src/ui/rank-change.acceptance.test.tsx'`

### SPEC-10: Full suites, lint, typecheck, Prettier, coverage, README
- Verifies: DoD#1, DoD#2, DoD#3, DoD#7
- Behaviour: Every unit, acceptance and e2e test passes. Lint, type and format warnings are zero. `src/core/**` ≥ 90%
  lines, overall ≥ 70%. The README deck-summary text says the summary names each rank change during the deck, e.g.
  "Rank: Novice → Apprentice", and that retry and lesson answers never change the rank; `tests/readme.test.ts` passes.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e && grep -n "Rank: Novice → Apprentice" README.md`

## 7. Edge cases
- Exact threshold (99 → 100 Basic, 85.0% vs 84.0%): SPEC-01, SPEC-02, SPEC-06a. Boundary one answer short: SPEC-05.
- Rise then fall: SPEC-03. Multi-rank jump: SPEC-06d.
- Retry at the threshold and lesson answers: SPEC-04, SPEC-06b.
- Resumed deck: SPEC-07b. End deck while saving: SPEC-07d. Failed write and no provider: SPEC-07c, SPEC-07e.
- Answers of other decks or tabs: SPEC-06c (A-2).
- End deck with 0 answers: no counted deck answer, so `[]` (SPEC-06g covers the empty case).
- Longest content at 375 × 667: SPEC-08.

## 8. Security considerations
- No new input or trust boundary: the text comes from the fixed `RANK_NAMES` table and renders as a text node. No
  new origin (SPEC-08), dependency, randomness, storage format or log. Authn/authz and secrets: N/A. A pure-logic
  story, so no security review is needed.

## 9. Non-functional
- Cost (measured on the developer's Mac, Vitest, a synthetic 20 000-answer history): one `rankOf` 0.9–4.5 ms;
  25 prefix `rankOf` calls 24 ms. `rankChanges` is one pass, about one `rankOf`, and runs only once the deck has
  ended (A-4). Nothing is added to the answer-to-feedback or Continue-to-card paths (REQ-044.1/.2). No slow-tagged
  test; heavy loops end with `}, 30_000);`.
- Vertical fit (measured in Chromium and WebKit at 375 × 667 with the app CSS): back link, heading, `25 / 25`,
  figures, the 2-line level 6 notice, and two rank lines put the actions' bottom at 413 px (361 px without the rank
  lines). That leaves 254 px, well above the 30 px allowed for CI's taller Linux fonts. The retry list sits below the
  actions and does not affect the check.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, open http://localhost:5173/limitflash/ → Basic drill (a change needs 95 stored Basic
  answers; the Judge seeds them as below)
- E2E command: `npm run e2e`
- New tests: `src/ui/rank-change.acceptance.test.tsx` → SPEC-01..05; `src/core/rank/rank-changes.test.ts` →
  SPEC-06; `src/ui/rank-change.test.tsx` → SPEC-07; `e2e/layout-sweep.spec.ts` → SPEC-08 (additive).
- Locked re-pins: none (SPEC-09 lists the locked files checked, with owners).
- Judge scenario: `npm run build && npm run preview -- --port 4173`, open http://localhost:4173/limitflash/ →
  Basic drill, answer 1 card, then in DevTools add 94 more Basic Correct `answers` records (AA, `premium`) to
  IndexedDB `limitflash` and reload. Start a Basic drill, answer 4 cards with the right tier, then End deck: no
  rank line. Start another deck, answer 1 card right and press End deck: the summary shows
  "Rank: Novice → Apprentice" under the figures, above "Another deck". Home now reads Apprentice. Or run
  `npx vitest run src/ui/rank-change.acceptance.test.tsx`.

## 11. Open questions
None — Q-1..Q-2 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-9.10/qa.md`.
