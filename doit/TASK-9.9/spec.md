# Spec: TASK-9.9 — See what I need for the next rank

Status: READY (approved 2026-12-07)
Task: TASK-9.9 · Parent/epic: TASK-9 (Track mastery and rank) · Requirements: REQ-031.7 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
Progress shows, under the current and best rank, the rank above the current rank and one row per condition of its
rule, each with the learner's current value, the threshold and a met / not-met mark. At Casino-ready it shows "Top
rank reached" instead. All values come from the existing `evaluateRank` (no new rank logic); a new pure module turns
each `ConditionResult` into its row text.

## 2. Scope
- In scope:
  - `src/core/rank/next-rank.ts` (pure): `nextRankRule`, `conditionText`, `TOP_RANK_TEXT`.
  - `src/ui/NextRank.tsx`: presentational component. `Progress.tsx` renders it in the Rank section.
  - Unit and acceptance tests, additive sweep lines plus one fixture sweep state, README.
- Not doing:
  - No change to `RANK_RULES`, `evaluateRank`, `rankOf`, thresholds, windows or the stored best (TASK-9.8).
  - Nothing on Home or the deck summary. No progress bars, no "cards to go" estimates.
  - No new e2e file (Lean CI). No edit to any locked file except additive sweep lines.
- Scope budget: files=8, lines=650

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The levels row shows `min(newest, through) of through`, so a learner with level 5 unlocked reads "Levels 1 to 3 unlocked: yes (3 of 3)". | yes | "4 of 3" would be nonsense; the met flag already uses `newest >= through` (`rank.ts:181`). | Show the raw newest level. |
| A-2 | Thresholds print with one decimal (`85.0%`, from `percent.toFixed(1)`); counts print as integers. | yes | Matches the AC text and formatPercent's one decimal (`accuracy.ts:47-55`). | `85%`. |
| A-3 | Progress calls `evaluateRank(answers)` once and takes `.rank` from it, replacing its `rankOf` memo. | yes | `rankOf` is exactly `evaluateRank(...).rank` (`rank.ts:211-213`); one pass instead of two. | Call both. |
| A-4 | The "Top rank reached" and widest (Casino-ready) row states are registered in the sweep as one fixture page that renders `NextRank` through `screenFixtureHtml`, not by seeding a 600-answer history. | yes | Same pattern as the deck-summary fixture states (`e2e/layout-sweep.spec.ts:2019-2050`); cheap and Lean-CI. The real Progress page is covered by additive lines in two existing seeded states. | A seeded Casino-ready state. |

## 3. Current system
- Stack: React 19, Vite, TypeScript; Vitest (happy-dom per file) with `--coverage`; Playwright sweep in chromium and
  webkit at 5 widths (`package.json:10-20`).
- `RANK_RULES` data and `evaluateRank` (`src/core/rank/rank.ts:61-111,199-208`). Each `RuleResult` holds per-condition
  `{condition, met, value}` (`:113-150`): rule → boolean; answered → count; accuracy → `Accuracy` over the window;
  levels → newest unlocked `Level`; situations → present situations in list order; no-major → Major count.
  `met` for accuracy uses `meetsPercent` on the raw ratio (`:160-162`), never the rounded figure.
- `rank` is the last met rule (`:194`) and every rule above Apprentice requires the one below (`rule` conditions,
  `:73,81,89`). Hence the next rank's `rule` condition always names the current rank and is always met ("yes").
- `RANKS`, `RANK_NAMES` (`:9-24`). `formatPercent` gives "—" for 0 answered (`src/core/accuracy/accuracy.ts:47-49`).
  `LEVELS` (`src/core/level/level.ts:7`).
- Progress Rank section: `<h2>Rank</h2>` then the "Current rank: X · Best: Y" `<p>` (`src/ui/Progress.tsx:35-44`),
  then `<h2>Mastery</h2>`. The recall-target line already uses ". <strong>mark</strong>" (`:69-76`).
- `.visually-hidden` exists (`src/ui/app.css:133-145`).
- Locked tests that read Progress and constrain the markup:
  - `Progress.rank.acceptance.test.tsx:137` [TASK-9.2]: `rank.parentElement.textContent === 'Current rank: Novice'` —
    the rank `<span>` is untouched.
  - `Progress.recall.acceptance.test.tsx:91-99` [TASK-9.4]: `h2, table` sequence from Mastery to Levels — so no
    new `h2` or `table` may go between Mastery and Levels (ours goes before Mastery and uses neither).
  - `Progress.acceptance.test.tsx:278` [TASK-9.1] reads `li[data-level]` — our `li`s carry no `data-level`.
  - `Progress.decks.acceptance.test.tsx:169` [TASK-9.5] uses `indexOf` on h2s only.
  - `best-rank.acceptance.test.tsx:143` [TASK-9.8] reads `strong[data-part="rank"].closest('p')` — our rows are
    in their own elements.
  - `Progress.casino-ready.acceptance.test.tsx` [TASK-9.3] reads `strong[data-part="rank"]` only.
- Existing code to reuse:
  - `src/core/rank/rank.ts` → `evaluateRank`, `RANKS`, `RANK_NAMES`, `RANK_RULES`, `ConditionResult`, `RuleResult`.
  - `src/core/accuracy/accuracy.ts` → `formatPercent`, `accuracyOf`.
  - `src/ui/Progress.casino-ready.acceptance.test.tsx:56-115` → `cardsOf`, `record`, `basicCorrect`,
    `advancedCorrect`, `times`, `SPOTS`, `showProgress` (copy: the file is locked). Its Casino-ready history
    (`:121-130`) is AC#6's fixture.
  - `e2e/support/home-fixture.ts:10` → `screenFixtureHtml` for the fixture sweep state.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Row wording and met mark | See Q-1 | User-visible text | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-2 | Placement on Progress | See Q-2 | User-visible layout | yes | Approved by Q-2 (auto-accepted, recommended) |
| D-3 | Rule rows ("<Rank> met: yes") shown for every rank that has one | See Q-3 | AC#2 vs AC#3/#4 disagree | yes | Approved by Q-3 (auto-accepted, recommended) |
| D-4 | Row text is built in a pure core module from `ConditionResult`, driven by the condition data (pool, window, percent, through, situations.length), never hard-coded per rank. | Strings per rank in the component. | Stays correct if `RANK_RULES` changes; keeps it in the ≥ 90% pure-coverage set. | no | n/a |
| D-5 | `NextRank` takes `{ next: RuleResult \| null }`, not the whole evaluation. | Pass the evaluation. | Lets the sweep fixture render the widest rows without building a history (A-4). | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/rank/next-rank.ts` — new: `nextRankRule`, `conditionText`, `TOP_RANK_TEXT`.
- `src/core/rank/next-rank.test.ts` — new: SPEC-07, SPEC-08.
- `src/ui/NextRank.tsx` — new: the next-rank block.
- `src/ui/Progress.tsx` — `evaluateRank` memo (A-3); renders `<NextRank next={nextRankRule(evaluation)} />` per Q-2.
- `src/ui/next-rank.acceptance.test.tsx` — new: SPEC-01 to SPEC-06.
- `e2e/layout-sweep.spec.ts` — additive lines in two states, one new fixture state (SPEC-09).
- `README.md` — Progress paragraph.
- `src/ui/app.css` — only if the sweep needs it (e.g. list spacing); otherwise untouched.

### Components, interfaces and data
- `nextRankRule(evaluation: RankEvaluation): RuleResult | null` — the `RuleResult` in `evaluation.rules` whose rank
  is `RANKS[RANKS.indexOf(evaluation.rank) + 1]`; `null` when the rank is `casino-ready`.
- `conditionText(result: ConditionResult): string` — the row text (table below, per Q-1).
- `TOP_RANK_TEXT = 'Top rank reached'`.
- `NextRank({ next })` (markup per Q-1/Q-2 recommendation):
  - `next === null`: `<p data-part="next-rank-top">Top rank reached</p>`.
  - else: `<p>Next rank: <strong data-part="next-rank">Regular</strong></p>` then
    `<ul className="next-rank-conditions" aria-label="Conditions for Regular">`, one
    `<li data-condition={kind} data-met={met}>` per condition in `RANK_RULES` order containing
    `<span className="condition-mark" aria-hidden="true">✓|✗</span> <span className="visually-hidden">Met: |Not met: </span><span data-part="condition-text">{conditionText}</span>`.

### Rules and algorithms
Row text (Q-1 recommendation). `P` = "Basic" / "Advanced" from the pool; `pct(x)` = `x.toFixed(1)+'%'`.

| kind | Text | Example |
|---|---|---|
| rule | `<RANK_NAMES[rank]> met: yes\|no` | `Apprentice met: yes` |
| levels (through < 6) | `Levels 1 to <through> unlocked: yes\|no (<min(newest,through)> of <through>)` | `Levels 1 to 3 unlocked: no (2 of 3)` |
| levels (through = 6) | `All 6 levels unlocked: yes\|no (<min> of 6)` | `All 6 levels unlocked: no (5 of 6)` |
| accuracy | `<P> accuracy over the last <window> cards: <formatPercent(value)> (needs <pct(percent)>)` | `Basic accuracy over the last 100 cards: — (needs 85.0%)` |
| answered | `<P> cards answered: <value> (needs <min>)` | `Basic cards answered: 0 (needs 100)` |
| situations | `Situations in the last <window> cards: <value.length> of <n> (needs <n>)` | `Situations in the last 200 cards: 7 of 8 (needs 8)` |
| no-major | `Major errors in the last <window> cards: <value> (needs 0)` | `Major errors in the last 100 cards: 1 (needs 0)` |

- yes/no and the mark come from `met` only (raw ratio). Worked example: 189 of 199 Advanced = 0.94975 shows
  `95.0% (needs 95.0%)` with mark ✗ / "Not met".
- Next rank = rank above the **current** rank, never the best (AC#5).

### Error handling and configuration
- `nextRankRule` cannot miss a rule for a non-top rank (`RANK_RULES` covers every rank above novice); if it ever
  did, it throws `Error('No rule for rank <id>')` (unreachable; kept for type narrowing).

## 6. Behaviour specification
Acceptance tests mount `<App />` at `#/progress` in `StoredProgressProvider` (memory store) with the history given,
and read `[data-part="next-rank"]`, `[data-part="next-rank-top"]` and each `li`'s `[data-part="condition-text"]`
and `data-met`. Histories that build ≥ 300 records end with `}, 30_000);`.

### SPEC-01: Fresh install — next rank Apprentice
- Verifies: AC#1, DoD#1
- Behaviour: Given no answers, When Progress opens, Then next rank reads `Apprentice` and the rows are
  [`Basic accuracy over the last 100 cards: — (needs 85.0%)`, `Basic cards answered: 0 (needs 100)`], both
  `data-met="false"`.
- Verification: acceptance `src/ui/next-rank.acceptance.test.tsx::a fresh install shows the Apprentice conditions`

### SPEC-02: Apprentice — next rank Regular
- Verifies: AC#2, DoD#1
- Behaviour: Given 100 Basic Correct AA, 50 UTG unopened Correct (unlocks level 2), 20 CO limpers Wrong then 30 CO
  limpers Correct (level-2 window 60%, no unlock) — test asserts `rankOf = apprentice` — When Progress opens, Then
  next rank `Regular` with rows [`Apprentice met: yes` (met), `Levels 1 to 3 unlocked: no (2 of 3)` (not met),
  `Advanced accuracy over the last 100 cards: 80.0% (needs 85.0%)` (not met)].
- Verification: acceptance `src/ui/next-rank.acceptance.test.tsx::an Apprentice with levels 1 and 2 at 80.0% sees the Regular conditions`

### SPEC-03: Regular — next rank Solid
- Verifies: AC#3, DoD#1
- Behaviour: Given 100 Basic Correct; 50 Correct each of UTG unopened, CO limpers, BTN raise; 9 BTN raise-and-calls
  Wrong then 50 Correct (unlocks 5); 100 BTN re-raise with a Wrong at every i % 7 === 0 (15 Wrong, every 50-window
  < 90%, so level 6 stays locked) — test asserts `rankOf = regular`, last 100 = 85.0%, last 200 = 176/200 — When
  Progress opens, Then next rank `Solid` with rows [`Regular met: yes` (per Q-3), `All 6 levels unlocked: no (5 of 6)`,
  `Advanced accuracy over the last 200 cards: 88.0% (needs 90.0%)`].
- Verification: acceptance `src/ui/next-rank.acceptance.test.tsx::a Regular with 5 levels at 88.0% sees the Solid conditions`

### SPEC-04: Solid — next rank Casino-ready
- Verifies: AC#4, DoD#1
- Behaviour: Given 100 Basic Correct; 50 Correct each in the first five `SPOTS` (unlocks 6); then 200 Advanced
  cycling the 7 situations other than `blind-defence`, of which 12 are time-outs (Wrong, never Major) in the older
  100 or newer 100 and exactly 1 is a Major Wrong in the last 100 — test asserts `rankOf = solid` and the Major
  flag — When Progress opens, Then next rank `Casino-ready` with rows [`Solid met: yes` (per Q-3),
  `Advanced accuracy over the last 200 cards: 93.5% (needs 95.0%)`, `Situations in the last 200 cards: 7 of 8 (needs 8)`,
  `Major errors in the last 100 cards: 1 (needs 0)`], the last three not met.
- Verification: acceptance `src/ui/next-rank.acceptance.test.tsx::a Solid at 93.5% with 7 situations and 1 Major sees the Casino-ready conditions`

### SPEC-05: Next rank follows the current rank, not the best
- Verifies: AC#5, DoD#1
- Behaviour: Given SPEC-02's history and `highestRank="solid"`, When Progress opens, Then the best reads `Solid`, next
  rank reads `Regular` and the rows equal SPEC-02's.
- Verification: acceptance `src/ui/next-rank.acceptance.test.tsx::an Apprentice with best Solid sees the Regular conditions`

### SPEC-06: Casino-ready — Top rank reached
- Verifies: AC#6, DoD#1
- Behaviour: Given the TASK-9.3 Casino-ready history (`Progress.casino-ready.acceptance.test.tsx:121-130`), When
  Progress opens, Then `[data-part="next-rank-top"]` reads `Top rank reached` and there is no
  `[data-part="next-rank"]` and no `ul.next-rank-conditions`.
- Verification: acceptance `src/ui/next-rank.acceptance.test.tsx::Casino-ready shows Top rank reached instead of conditions`

### SPEC-07: Row text for every condition kind and the raw-ratio rule
- Verifies: AC#1, AC#2, AC#3, AC#4, DoD#3
- Behaviour: `conditionText` returns the §5 table text for each kind, met and not met: rule yes/no; levels
  "Levels 1 to 3 unlocked: yes (3 of 3)" for newest 5 (A-1) and "All 6 levels unlocked: yes (6 of 6)"; accuracy with
  "—", "80.0%", and 189/199 → "95.0% (needs 95.0%)" with `met` false from `evaluateRank`'s raw-ratio result;
  answered; situations 8 of 8; no-major 0.
- Verification: unit `src/core/rank/next-rank.test.ts::conditionText`

### SPEC-08: nextRankRule
- Verifies: AC#5, AC#6, DoD#3
- Behaviour: For evaluations at novice, apprentice, regular, solid it returns the apprentice, regular, solid,
  casino-ready rule results (same object as in `rules`); at casino-ready it returns `null`.
- Verification: unit `src/core/rank/next-rank.test.ts::nextRankRule`

### SPEC-09: Layout sweep, axe and touch targets
- Verifies: DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Shared sweep checks (axe, no horizontal scroll 320…1440, 44×44 targets — the block has no controls —,
  same origin) pass on:
  - Additive lines in "Progress with seeded history": next rank `Apprentice`, rows as SPEC-01, `expectInView`.
  - Additive lines in "Home with best rank Regular above current rank Apprentice", after its Progress navigation:
    next rank `Regular`, rows [`Apprentice met: yes`, `Levels 1 to 3 unlocked: no (1 of 3)`,
    `Advanced accuracy over the last 100 cards: — (needs 85.0%)`].
  - New fixture state "Progress next-rank block with the Casino-ready conditions and Top rank reached": renders
    `<h2>Rank</h2>`, `NextRank` with a hand-built Casino-ready `RuleResult` (93.5%, 7 of 8, 1 Major) and
    `NextRank` with `null`; `check` asserts both texts are visible.
- Verification: integration `e2e/layout-sweep.spec.ts::Progress next-rank block with the Casino-ready conditions and Top rank reached passes the layout sweep`

### SPEC-10: Quality gates and README
- Verifies: DoD#2, DoD#3, DoD#7
- Behaviour: Suite, lint (eslint + prettier) and typecheck pass with zero warnings; pure coverage ≥ 90% lines,
  overall ≥ 70%. README's Progress paragraph states the next-rank conditions and "Top rank reached".
- Verification: command `npm test && npm run lint && npm run typecheck`

## 7. Edge cases
- No cards in a pool: "—" (SPEC-01, SPEC-09). Partial window (< 100 / < 200 cards): accuracy over what exists, as
  `evaluateRank` already does (SPEC-09 seeded state).
- Rounded figure equal to threshold but raw ratio below: not met (SPEC-07).
- Levels above the target: capped (A-1, SPEC-07).
- Best above current: ignored for the next rank (SPEC-05). Top rank: SPEC-06.
- Retry / lesson answers: already excluded by `evaluateRank` (`countedAnswers`); nothing new.
- 320 px longest row ("Advanced accuracy over the last 200 cards: 93.5% (needs 95.0%)"): wraps; SPEC-09.

## 8. Security considerations
- No new input, storage, request, origin, dependency or randomness. Text comes from fixed templates and numbers.
  Pure display story: no security review needed.

## 9. Non-functional
- One `evaluateRank` per answers change on Progress (A-3), replacing `rankOf` — no added cost.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, open `/#/progress` on a fresh profile: "Next rank: Apprentice" with the two Basic rows
  not met. Answer Basic cards and watch "Basic cards answered" rise.
- New tests:
  - `src/ui/next-rank.acceptance.test.tsx` → SPEC-01..06.
  - `src/core/rank/next-rank.test.ts` → SPEC-07, SPEC-08.
  - Sweep → SPEC-09: `npm run e2e -- e2e/layout-sweep.spec.ts -g "Progress"`.
- Locked tests (owners from `doit/*/state.json` `locked_tests`):
  - `e2e/layout-sweep.spec.ts` [TASK-2.1…9.10]: additive only — appended lines at the end of the `check` bodies of
    "Progress with seeded history" (TASK-9.1/9.8) and "Home with best rank Regular above current rank Apprentice"
    (TASK-9.8), and one new `SWEEP_STATES` entry; any new import via dynamic `import()` inside `open`/`check`
    (as at `:1629`). No existing line edited or removed.
  - No re-pins. These stay unchanged and must pass: `Progress.acceptance.test.tsx` [TASK-9.1],
    `Progress.rank.acceptance.test.tsx` and `rank.acceptance.test.ts` [TASK-9.2],
    `Progress.casino-ready.acceptance.test.tsx` and `rank-casino-ready.acceptance.test.ts` [TASK-9.3],
    `Progress.recall.acceptance.test.tsx` [TASK-9.4], `Progress.decks.acceptance.test.tsx` [TASK-9.5],
    `best-rank.acceptance.test.tsx` [TASK-9.8], `tests/readme.test.ts` [TASK-2.2].
- End-to-end scenario for the Judge: run the sweep `-g "Progress"` in chromium and webkit; then `npm run dev`, open
  Progress at 320 px, confirm the rows wrap with no horizontal scroll and that a screen reader reads "Not met:"
  before each unmet row.

## 11. Open questions
None — Q-1..Q-3 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-9.9/qa.md`.
