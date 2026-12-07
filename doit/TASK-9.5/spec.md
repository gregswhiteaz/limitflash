# Spec: TASK-9.5 — See my last 30 decks and my totals on Progress

Status: READY (approved 2026-12-07)
Task: TASK-9.5 · Parent/epic: TASK-9 (Track mastery and rank) · Requirements: REQ-030.4, REQ-030.5, REQ-023.7, REQ-014.3, REQ-028.3, REQ-057 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
Progress gains a "Decks" section. It shows two lifetime totals (cards answered and decks finished) and an inline-SVG
line chart of the accuracy of the last 30 finished decks, oldest to newest. A visually hidden table gives the same
points as text. A new pure module derives everything from the stored deck records and answer records. The session
also keeps the deck records, so a deck finished in this session counts at once.

## 2. Scope
- In scope:
  - New `src/core/deck/deck-history.ts`: `isDeckRecord`, `deckRecordsFrom`, `recentDeckChart`, `deckTotals`,
    `RECENT_DECKS`.
  - Session deck records: `StoredDecksContext` (`src/ui/stored-answers.ts`). `StoredProgressProvider` gets a
    `decks` prop and a `recordDeck` callback. `StorageGate` passes the loaded decks, and `useDeckRun` calls
    `recordDeck` once the finished record is stored.
  - New `src/ui/DeckChart.tsx` (SVG, hidden table, empty text), the Progress "Decks" section and its CSS.
  - Tests: pure acceptance and unit files, a Progress acceptance file and a UI unit file.
  - Sweep: one appended state and a `seedDecks` helper. README: the Progress paragraph.
- Not doing (owner in brackets):
  - Mastery, rank, recall, levels and the deck summary stay unchanged. So do `accuracy.ts`, `counted-answers.ts`,
    `deck-summary.ts`, `resume.ts`, the record formats, storage, dependencies, npm scripts and CI.
  - Session updates for started or discarded decks. They don't change either total or the chart (A-3).
  - Per-deck tooltips or focusable points. Dates on the axis. Focus decks [TASK-7.12 / TASK-9.11].
  - No new e2e file. No edit to the locked Progress acceptance files [TASK-9.1–9.4] (§10).
- Scope budget: files=14, lines=850

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The window is the last 30 finished decks by `startedAt`, with ties broken by `id` ascending. A finished deck with 0 counted answers keeps its slot but gets no point and no table row. The line joins the points on either side of it. | yes | REQ-030.4 says "each of the last 30 decks". The Notes say such a deck "plots no point". | Leave empty decks out of the window, so it always holds 30 plotted decks. |
| A-2 | Stored deck records that fail `isDeckRecord` are skipped silently. Progress still loads (they aren't 'unreadable'). | yes | Decks are loaded unvalidated (`src/storage/app-storage.ts:16-17`), and only resume validates them (`src/core/deck/resume.ts:111-126`). A bad deck shouldn't block the app. | Treat as unreadable progress. |
| A-3 | The session gains a deck only when `finish()` has stored its finished record (`src/ui/deck-run.ts:145-156`). Started and discarded records aren't mirrored into the session. | yes | Only `finished` matters to the chart and totals. Answers follow the same "update after the store write" rule (`deck-run.ts:186-195`). | Mirror every `putDeck` into the session. |
| A-4 | Totals are plain integers with no thousands separator, e.g. "1200". | yes | No locale formatting exists anywhere in the app. | `toLocaleString()`. |
| A-5 | Point x positions spread evenly over the window's slots: x = 40 + slot·272/(slots−1), or x = 176 when there is 1 slot. y = 8 + (1 − ratio)·128, using the raw ratio. Both are rounded to 0.1. | yes | Simple. The chart fills its width whatever the deck count. | Fixed 30 slots with points left-aligned. |

## 3. Current system
- React 19 + Vite + TS, tested with vitest (happy-dom per file). `npm test` = `vitest run --coverage`. Coverage:
  `src/core/**` ≥ 90% lines, overall ≥ 70% (`package.json:9-21`).
- Deck records: `DeckRecord {schemaVersion 1, id, mode, size, startedAt, endedAt, status}`, where status is
  `'in-progress' | 'finished' | 'discarded'` (`src/core/deck/deck-record.ts:12-25`). They are written by `putDeck`
  at start (`deck-run.ts:135-138`), at finish (`:149-154`, which also covers End deck) and at discard
  (`:30-38`). They are loaded once and unvalidated into `LoadedProgress.decks` (`app-storage.ts:16-17,66`), and only
  `resumableDeck` reads them (`StorageGate.tsx:13-16`). They aren't in the session today, so a deck finished in this
  session would be missing from Progress.
- Answers carry `deckId` (`src/core/record/answer-record.ts:33,53`), and a resumed deck keeps its id. The session
  answers come from `StoredAnswersContext`, oldest first (`src/ui/stored-answers.ts:4-5`), refreshed by
  `recordAnswer` (`src/ui/stored-progress.tsx:53-61`).
- The deck summary's accuracy is `accuracyOf(countedAnswers(deckRecords))` (`src/core/deck/deck-summary.ts:94-97`).
  `countedAnswers` drops retry and lesson records (`src/core/record/counted-answers.ts:9-18`). `formatPercent` gives
  "90.0%", or "—" at 0 (`src/core/accuracy/accuracy.ts:47-55`).
- Progress (`src/ui/Progress.tsx:16-79`): h1, notices, Rank, Mastery table, Missed-card recall, Levels.
- Palette: `--tier-strong: #1d4ed8` (`src/ui/app.css:18`), 6.7:1 on white. The rule colour is `#dfe2e6`
  (`app.css:774`). `.visually-hidden` is at `app.css:133-145`. `#app-root` has max-width 640 px (`app.css:29-31`).
- Sweep: "Progress with seeded history" (`e2e/layout-sweep.spec.ts:1522-1555`) has no `drillCard`. So Progress makes
  no 375 × 667 fit claim (`:56-57,143`). `seedAnswers` writes raw IndexedDB (`e2e/support/seed-answers.ts:8-29`).
  The decks store has keyPath `id` (`src/storage/progress-store.ts:15`).
- Locked Progress tests and why none breaks:
  - `Progress.recall.acceptance.test.tsx:91-100` [TASK-9.4] requires `h2, table` order Mastery, table, Missed-card
    recall, Levels. Nothing may go between the Mastery table and Levels.
  - `Progress.rank.acceptance.test.tsx:134-143,202` [TASK-9.2] requires one h1, rank before the Mastery h2, and 12
    `tr[data-category]`.
  - `Progress.acceptance.test.tsx:190-213` [TASK-9.1] reads `tr[data-category]` and uses `toContain`.
  - `Progress.casino-ready.acceptance.test.tsx:94` [TASK-9.3] reads `strong[data-part="rank"]` only.
  - A section after Levels, with no `tr[data-category]`, satisfies all four. So does the alternative placement
    between Rank and Mastery.
- No test provides `StoredProgressContext` directly (grep), so adding fields to it is safe.
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/record/counted-answers.ts` `countedAnswers` / `isCounted` → per-deck answers and cards answered.
  - `src/core/accuracy/accuracy.ts` `accuracyOf`, `formatPercent` → point values and their text.
  - `src/ui/Progress.recall.acceptance.test.tsx:28-76` → copy the `mount`/`cardsOf`/`basic` helpers into the new UI
    test. A locked file can't be imported from.
  - `e2e/support/seed-answers.ts` → copy its raw-IndexedDB pattern for `seedDecks`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Keep deck records in the session (`StoredDecksContext`, `recordDeck`). Don't read them from the store when Progress opens. | Async `store.readDecks()` on mount | Synchronous, like the answers. No race with the queued finish write, and nothing to wait for in tests. | no | n/a |
| D-2 | Chart size, axes, labels and placement (§5). | See Q-1 | User-visible | yes | Q-1 auto-accepted (recommended) |
| D-3 | Empty-state text | See Q-2 | User-visible | yes | Q-2 auto-accepted (recommended) |
| D-4 | Totals wording | See Q-3 | User-visible | yes | Q-3 auto-accepted (recommended) |

## 5. Design

### Files to create / modify
- `src/core/deck/deck-history.ts` — new: validation, chart window, totals
- `src/core/deck/deck-history.acceptance.test.ts` — new: AC#1–AC#6 on the pure functions
- `src/core/deck/deck-history.test.ts` — new: unit edges
- `src/ui/stored-answers.ts` — add `StoredDecksContext` (default `[]`)
- `src/ui/stored-progress.tsx` — `decks?: readonly unknown[]` prop, session decks, `recordDeck`, provide the context
- `src/ui/StorageGate.tsx` — pass `view.progress.decks` in both provider branches (`:67-72,82-87`)
- `src/ui/deck-run.ts` — in `finish()`, `.then(() => store.putDeck(finishedRecord)).then(() => recordDeck(finishedRecord))`
- `src/ui/DeckChart.tsx` — new: the SVG, the hidden table and the empty text
- `src/ui/Progress.tsx` — the "Decks" section after Levels
- `src/ui/app.css` — `.deck-chart` rules
- `src/ui/Progress.decks.acceptance.test.tsx` — new (happy-dom): AC#1–AC#6 on Progress
- `src/ui/Progress.decks.test.tsx` — new (happy-dom): geometry, a deck finished in session, invalid records
- `e2e/support/seed-answers.ts` — add `seedDecks`
- `e2e/layout-sweep.spec.ts` — additive: one new state after "Progress with seeded history"

### Components, interfaces and data
```ts
// src/core/deck/deck-history.ts — REQ-030.4, REQ-030.5, REQ-023.7, REQ-014.3, REQ-028.3
export const RECENT_DECKS = 30;
/** An answer as deck history reads it. An AnswerRecord fits. */
export interface DeckAnswer extends GradedAnswer {
  readonly deckId: string | null; readonly mode: string; readonly retry?: boolean;
}
/** Exact keys of DeckRecord, schemaVersion 1, non-empty string id, mode 'basic'|'advanced', size a positive
 *  safe integer, startedAt a safe integer >= 0, endedAt null or a safe integer >= 0, status one of the three. */
export function isDeckRecord(value: unknown): value is DeckRecord;
/** The valid records, in input order (A-2). */
export function deckRecordsFrom(values: Iterable<unknown>): DeckRecord[];
export interface DeckPoint { readonly slot: number; readonly deckId: string; readonly accuracy: Accuracy } // answered > 0
export interface DeckChart { readonly slots: number; readonly points: readonly DeckPoint[] }
/** Last `limit` finished decks by (startedAt, id) ascending; one point per deck with counted answers (A-1). */
export function recentDeckChart(decks: Iterable<DeckRecord>, answers: Iterable<DeckAnswer>, limit?: number): DeckChart;
export function deckTotals(decks: Iterable<DeckRecord>, answers: Iterable<DeckAnswer>):
  { readonly cardsAnswered: number; readonly decksFinished: number };
```
- Session: `StoredProgressValue.recordDeck(record: DeckRecord): void` replaces any session record with the same id,
  otherwise appends. The default context's version is a no-op. Session decks start as
  `deckRecordsFrom(decks ?? [])`, read once.
- `DeckChart({ chart }: { chart: DeckChart })` (Q-1 and Q-2 recommended):
  - With 0 points: `<p data-part="deck-chart-empty">Finish a deck to see its accuracy here.</p>` and no SVG or table.
  - Otherwise:
    - `<svg className="deck-chart" data-part="deck-chart" viewBox="0 0 320 160" aria-hidden="true" focusable="false">`
      containing:
      - gridlines at 0/50/100% (`stroke #dfe2e6`);
      - y labels "100%", "50%", "0%" (`text-anchor end`, x 34, `font-size 11`, `fill currentColor`);
      - an x caption "Oldest to newest" centred at y 154;
      - one `<polyline>` through the points (`stroke var(--tier-strong)`, width 2, no fill), when there are ≥ 2
        points;
      - one `<circle r="3" fill="var(--tier-strong)">` per point.
    - Then `<table className="visually-hidden" data-part="deck-points">` with the caption "Accuracy of your last
      finished decks, oldest first", the header "Deck" / "Accuracy", and one row per point: `<th scope="row">Deck
      {k}</th><td>{formatPercent}</td>`, where k is 1..points.length.
- Progress markup appended after the Levels `<ul>` (Q-1 and Q-3 recommended):
```tsx
<h2>Decks</h2>
<p>Cards answered: <strong data-part="cards-answered">{totals.cardsAnswered}</strong></p>
<p>Decks finished: <strong data-part="decks-finished">{totals.decksFinished}</strong></p>
<p>Accuracy of each of your last {RECENT_DECKS} finished decks, oldest to newest.</p>
<DeckChart chart={chart} />
```
- CSS: `.deck-chart { display: block; width: 100%; max-width: 480px; height: auto; }`.

### Rules and algorithms
```
finished = decks.filter(status === 'finished').sort by (startedAt, id) asc; window = finished.slice(-limit)
byDeck = Map<deckId, DeckAnswer[]> over countedAnswers(answers) where deckId !== null   // one pass
points = window.flatMap((d, slot) => { acc = accuracyOf(byDeck.get(d.id) ?? []); acc.answered > 0 ? [{slot, deckId: d.id, accuracy: acc}] : [] })
chart = { slots: window.length, points }
totals = { cardsAnswered: countedAnswers(answers).length, decksFinished: finished.length }
```
Worked check of every AC:
- AC#1: 35 decks, startedAt 1..35. The window is decks 6..35, so there are 30 points and point 1 is deck 6. ✓
- AC#2: decks scoring 8/10, 9/10 and 10/10 give 3 points: "80.0%", "90.0%", "100.0%". ✓
- AC#3: the counted answers are 9 C + 1 W. The retry W is dropped, so 9/10 = "90.0%". ✓
- AC#4: the statuses are finished ×2, discarded and in-progress. That gives 2 points and decksFinished 2. ✓
- AC#5: 128 answers minus 3 retry and 5 lesson leaves cardsAnswered 120. Answers of discarded and in-progress decks
  count. ✓
- AC#6: `[]`/`[]` gives `{slots 0, points []}` and both totals 0. Progress shows the empty text. ✓

### Error handling and configuration
- `accuracyOf` throws on an unknown grade. That can't happen, because StorageGate validates answers
  (`app-storage.ts:80-84`). `isDeckRecord` never throws.

## 6. Behaviour specification
The pure tests use hand-built `DeckRecord`s and `DeckAnswer`s. The UI tests mount `StoredProgressProvider` (memory
store) with `answers` built by `buildAnswerRecord` (grade asserted) and `decks`, then read `[data-part="deck-points"]
tbody tr` (row header + cell), `svg[data-part="deck-chart"] circle` and the two totals.

### SPEC-01: The window is the 30 most recently started finished decks
- Verifies: AC#1, DoD#1
- Behaviour: Given 35 finished decks with distinct known accuracies and startedAt in shuffled input order, When
  `recentDeckChart` runs, Then `slots` is 30, there are 30 points ordered by startedAt ascending, and point 1 is the
  6th-started deck's accuracy. When Progress opens with the same data, Then there are 30 circles and 30 table rows,
  "Deck 1" shows the 6th deck's percent and "Deck 30" shows the 35th.
- Verification: acceptance `src/core/deck/deck-history.acceptance.test.ts::the chart holds the 30 most recently started finished decks, oldest first`

### SPEC-02: Point values in order
- Verifies: AC#2, DoD#1
- Behaviour: Given 3 finished decks scoring 8/10, 9/10 and 10/10 in start order, Then the 3 points read "80.0%",
  "90.0%" and "100.0%" in that order.
- Verification: acceptance `src/core/deck/deck-history.acceptance.test.ts::three finished decks give three points in start order`

### SPEC-03: A deck's point equals its summary accuracy
- Verifies: AC#3, DoD#1
- Behaviour: Given a finished 10-card deck with 9 C, 1 W and a retry answer W with the same deckId, Then its point
  is "90.0%", equal to `formatPercent(summarizeDeck(itsRecords).accuracy)`.
- Verification: acceptance `src/core/deck/deck-history.acceptance.test.ts::a retry answer does not change the deck's point`

### SPEC-04: Only finished decks plot and count
- Verifies: AC#4, DoD#1
- Behaviour: Given 2 finished decks, 1 discarded and 1 in-progress deck, each with answers, Then there are 2 points
  and `decksFinished` is 2.
- Verification: acceptance `src/core/deck/deck-history.acceptance.test.ts::discarded and in-progress decks neither plot nor count`

### SPEC-05: Cards answered
- Verifies: AC#5, DoD#1
- Behaviour: Given 120 Basic and Advanced non-retry answers spread over finished, discarded and in-progress decks,
  plus 3 retry answers and 5 lesson answers, Then `cardsAnswered` is 120.
- Verification: acceptance `src/core/deck/deck-history.acceptance.test.ts::cards answered leaves out retry and lesson answers`

### SPEC-06: Fresh install
- Verifies: AC#6, DoD#1
- Behaviour: Given no decks and no answers, Then the chart is `{slots: 0, points: []}` and both totals are 0.
- Verification: acceptance `src/core/deck/deck-history.acceptance.test.ts::a fresh install has no points and zero totals`

### SPEC-07: Progress shows the Decks section
- Verifies: AC#1, AC#2, AC#3, AC#4, AC#5, AC#6, DoD#1
- Behaviour: Given `<Progress />` under `StoredProgressProvider`, Then:
  - AC#1 data: 30 circles; the rows run "Deck 1" … "Deck 30" with the 6th…35th decks' percents.
  - AC#2 data: the rows are `[["Deck 1","80.0%"],["Deck 2","90.0%"],["Deck 3","100.0%"]]` and there are 3 circles.
  - AC#3 data: one row "90.0%".
  - AC#4 data: 2 rows, and `[data-part="decks-finished"]` is "2".
  - AC#5 data: `[data-part="cards-answered"]` is "120".
  - AC#6 (`<App />` at `#/progress`, no provider): 0 circles, no `svg[data-part="deck-chart"]`, both totals "0", and
    `[data-part="deck-chart-empty"]` is "Finish a deck to see its accuracy here.".
  - The h2 "Decks" comes after the h2 "Levels".
- Verification: acceptance `src/ui/Progress.decks.acceptance.test.tsx::Progress shows the last 30 finished decks and the totals`

### SPEC-08: Unit edges of the pure module
- Verifies: DoD#1, DoD#3
- Behaviour: Given hand-built records and answers, When the pure functions run, Then:
  - `isDeckRecord` accepts a `startDeckRecord(...)` value and its finished copy. It rejects each of: missing or extra
    key, schemaVersion 2, mode 'focus', status 'done', negative startedAt, non-object, `null`.
  - `deckRecordsFrom` keeps valid records in order.
  - Equal startedAt is ordered by id.
  - A finished deck with 0 counted answers takes a slot with no point (A-1). The window of 31 decks, 1 of them empty
    and in the last 30, gives `slots 30` and 29 points.
  - Answers with `deckId: null` or an unknown deckId count only in `cardsAnswered`.
  - `limit` defaults to 30. Inputs are not mutated.
- Verification: unit `src/core/deck/deck-history.test.ts::deck history edges`

### SPEC-09: Chart geometry, session refresh and invalid records
- Verifies: DoD#1, DoD#3
- Behaviour: Given `<Progress />` under `StoredProgressProvider`, When each case below renders, Then:
  - Given 1 point at 50% with `slots` 1, Then the circle is at (176, 72) and there is no polyline.
  - Given slots 3 with ratios 1, 0 and 0.5, Then the circles are at (40,8), (176,136) and (312,72), and the
    polyline `points` is "40,8 176,136 312,72".
  - Given a `StoredProgressProvider` with a memory store and `<BasicDrill deckSize={10} />` plus `<Progress />`,
    When one card is answered and End deck is pressed, Then "Decks finished" reads "1" and one row shows that
    deck's percent, without a remount.
  - Given `decks` holding one invalid record and one valid finished record, Then "Decks finished" reads "1".
- Verification: unit `src/ui/Progress.decks.test.tsx::chart geometry, a deck finished in session and invalid deck records`

### SPEC-10: Layout sweep, axe, touch targets, origins
- Verifies: DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Given the built app, When the appended state "Progress with 30 finished decks" runs, Then axe reports 0
  violations, only the app origin is requested, there is no horizontal scroll at 320–1440 px and controls are
  ≥ 44×44 (the section adds none). The state's `open` seeds 30 finished deck records (`deck-<1000+i>-<i>`,
  startedAt 1000+i) with `seedDecks`, and one Basic AA answer per deck (Correct for even i, Wrong for odd i). It
  reloads and opens Progress. It has no `drillCard`, so there is no fit claim. Its `check` expects 30
  `svg[data-part="deck-chart"] circle`, cards answered "30" and decks finished "30". The existing state "Progress
  with seeded history" is unchanged and still passes. It now also shows the empty text, because it seeds no deck
  records.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts -g "Progress with"`

### SPEC-11: Quality gates and locked tests
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: When the suite, lint and typecheck run, Then all pass with 0 warnings and coverage holds. The four
  locked Progress acceptance files and every TASK-7.x deck acceptance file are byte-identical and pass.
- Verification: command `npm test && npm run lint && npm run typecheck`

### SPEC-12: README documents the Decks section
- Verifies: DoD#7
- Behaviour: The README Progress paragraph (`README.md:219-238`) describes the "Decks" section:
  - "Cards answered" (retry and lesson answers left out; answers of discarded decks count);
  - "Decks finished";
  - the chart of the last 30 finished decks, oldest to newest, computed like the deck summary;
  - no point for a deck with 0 answers, and the empty text;
  - the screen-reader table.
- Verification: command `grep -n "Decks finished" README.md`

## 7. Edge cases
- Empty (SPEC-06, SPEC-07). Exactly 30 and more than 30 (SPEC-01). One point with no line (SPEC-09).
- Ties in startedAt (SPEC-08). A finished deck with 0 answers (SPEC-08, A-1). Retry and lesson answers (SPEC-03,
  SPEC-05). Discarded and in-progress decks (SPEC-04).
- Answers without a deck record or with `deckId: null` (SPEC-08). Invalid stored deck records (SPEC-08, SPEC-09).
- A deck finished in this session (SPEC-09). A resumed deck keeps its id, so its answers join one point.
- Concurrency: the session update follows the stored write on the deck's serial chain. Nothing else is needed.

## 8. Security considerations
- Stored deck records are untrusted input from IndexedDB. `isDeckRecord` validates them (exact keys and types)
  before use, and invalid ones are dropped.
- The SVG is built from numbers only. React escapes the text.
- No new request, dependency, secret or randomness.

## 9. Non-functional
`recentDeckChart` and `deckTotals` are O(n + d log d), memoized per (`decks`, `answers`) on Progress. The largest
test input is 35 decks and 128 answers. No heavy loop, so no test needs the `}, 30_000);` timeout. The SVG scales by
viewBox (`width: 100%`), so it can't widen the page at 320 px.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then open Home → Progress (the "Decks" section at the end)
- New tests:
  - `src/core/deck/deck-history.acceptance.test.ts` → SPEC-01–06
  - `src/core/deck/deck-history.test.ts` → SPEC-08
  - `src/ui/Progress.decks.acceptance.test.tsx` → SPEC-07
  - `src/ui/Progress.decks.test.tsx` → SPEC-09
- Re-pins:
  - Locked `Progress.acceptance.test.tsx` [TASK-9.1], `Progress.rank.acceptance.test.tsx` [TASK-9.2],
    `Progress.casino-ready.acceptance.test.tsx` [TASK-9.3] and `Progress.recall.acceptance.test.tsx` [TASK-9.4]:
    none (§3). If one fails, the builder stops and reports it. No assertion is dropped.
  - TASK-7.x deck acceptance files: none. `finish()` only gains a `.then` after the existing write.
  - `e2e/layout-sweep.spec.ts` (shared sweep; the Progress state is owned by TASK-9.1): additive only. One new
    `SWEEP_STATES` entry is inserted after "Progress with seeded history", plus one import line for `seedDecks`. No
    existing line is changed or removed.
- Slow checks: none added. No new e2e file.
- End-to-end scenario for the Judge:
  - Run `npm test -- src/core/deck/deck-history src/ui/Progress.decks`.
  - Run `npm run dev` and open Progress on a fresh install. It shows "Cards answered: 0", "Decks finished: 0" and
    "Finish a deck to see its accuracy here.".
  - Play a Basic deck, answer 2 cards, press End deck, go Back to Home and open Progress. It shows "Cards answered:
    2", "Decks finished: 1" and one point.

## 11. Open questions
None — Q-1..Q-3 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-9.5/qa.md`.
