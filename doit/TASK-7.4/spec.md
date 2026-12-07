# Spec: TASK-7.4 — See a summary of my deck when it ends

Status: READY (approved 2026-12-07)
Task: TASK-7.4 · Parent/epic: TASK-7 (Review the deck) · Requirements: REQ-027.1, REQ-027.2, REQ-027.4, REQ-057.2, REQ-057.3 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
TASK-7.3 ends each 20-card deck on a minimal "Deck complete" screen: the h1 and "20 / 20". This story adds the
deck summary under that heading:
- accuracy with its Acceptable count, the Correct, Acceptable, Wrong and Major counts, and the median answer time;
- a list of every Wrong card (hand, spot for Advanced, the learner's answer, the chart answer);
- "Another deck" (same mode) and "Home".
Continuing the last card also stores the deck record as `finished` with its end time (REQ-057.2). The summary is
computed from the session's stored answer records with the deck's id, so a deck resumed later (TASK-7.6) also
covers its answers from before the restart.

## 2. Scope
- In scope:
  - A pure `src/core/deck/deck-summary.ts`: the figures, the median, the seconds formatter and the Wrong rows.
  - `useDeckRun` gains `answers` (the deck's answer records) and writes the finished record at the end. Consecutive
    decks of one drill screen share one write chain (D-4).
  - `DeckSummary` in `src/ui/deck-view.tsx`, rendered by both drills when the deck ends. "Another deck" remounts the
    drill's deck with the next seed (D-3).
  - Acceptance tests for AC#1–AC#8, unit tests, one new e2e journey, two additive layout-sweep states, README.
  - Re-pinning one locked assertion in `e2e/deck-end.spec.ts` [TASK-7.3] and updating unlocked
    `src/ui/deck-drill.test.tsx` expectations (§10). No assertion is dropped.
- Not doing (owner in brackets):
  - The level-unlock notice in the summary, "Level <n> unlocked: <situations>" [TASK-7.8 / E07-S07, its AC#2].
  - The rank change in the summary [TASK-9.10 / E09-S09].
  - Retry cards, the "Retry" marker and their exclusion from the figures [TASK-7.5 / E07-S06].
  - End deck early and the summary over the answered cards only [TASK-7.7 / E07-S05]. `DeckSummary` already
    formats 0 answers as "—" (SPEC-10) so 7.7 can reuse it.
  - Resume, reading or validating the slot, and the resumed deck's summary [TASK-7.6, its AC#5].
  - The discard prompt and the `discarded` status [TASK-7.9]. Focus decks and their filter for "Another deck"
    [TASK-7.12, its AC#4]. Deck size from Settings [TASK-7.13]. The answer timer [TASK-7.16].
  - The last-30-decks chart and decks-finished total that read finished records [TASK-9.5].
  - Clearing or rewriting the unfinished-deck slot at the deck end (Q-2 Recommended: leave it).
  - The 320 × 667 note from TASK-7.3 (the tallest Advanced card scrolls 24 px at 320 × 667 with the storage notice).
    It concerns drill cards, not the summary. REQ-047.3 sets the fit at 375 × 667, and the sweep checks only that
    size. See scope concern SC-1.
  - A Major marker on Wrong rows, the cards' suits in the rows, any change to a persisted format or the schema
    version, a new dependency, npm script or CI job, or a `*.slow.*` test.
- Scope budget: files=13, lines=1150   (src ~260: deck-summary 90, deck-run +35, deck-view +90, BasicDrill +10,
  AdvancedDrill +10, app.css +40; tests ~870: core unit 150, acceptance 420, deck-drill unit +90, e2e journey 110,
  deck-end re-pin 2, layout-sweep +100; README ~+20)

- Scope concerns (reported, not built here):
  - SC-1: At 320 × 667 the tallest Advanced card with the "won't be saved" notice scrolls 24 px (from 7.3). No
    requirement covers fit at 320 (REQ-047.3 is 375 × 667), so no AC is added and no task is needed.
  - SC-2 (for TASK-7.6): Back to Home → drill straight after a deck end mounts a new chain, so the old deck's last
    slot write could in theory land after the new deck's first. TASK-7.6 should resume only when the slot's deck
    record is `in-progress` and position < total (Q-2). This story fixes the "Another deck" path with D-4.

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The summary's records are the deck's earlier stored answers from the session (`StoredAnswersContext` records with `deckId === record.id` that this mount did not add), then every answer this mount accepted, in answer order, whether its write succeeded or not | yes | The session is the in-memory copy of the store: the launch load plus each stored answer (`src/ui/stored-progress.tsx:23-47`). That meets the task note "from the deck's stored answer records (by deck id)" and needs no async read at the end. Answers whose write failed still count (7.3 A-2, 7.15 A-2), and so do answers outside a StorageGate, where nothing is stored (7.15 A-7) | Read `store.readAnswers()` at the end (async, loads every record, and drops answers whose write failed) |
| A-2 | Ordering: an earlier session record is told apart from this mount's own by object identity. `recordAnswer` stores the same object the run built (`src/ui/deck-run.ts:103`, `src/ui/stored-progress.tsx:44`) | yes | No new field on the record. Under 7.4 the "earlier" part is always empty (a new deck id). It is the hook 7.6 needs | Add a sequence number to records (persisted format change) |
| A-3 | `endedAt` = `Date.now()` read in `next()` on the last card's Continue. The finished record is `{...record, status: 'finished', endedAt}`, put once on the deck's write chain after the last answer's writes | yes | AC#7 "the last card is answered and continued". The chain keeps record → answers → slot → finished in order (7.15 integrity rule) | Use the last answer's `answeredAt` |
| A-4 | A failed finished-record write logs `console.error('Deck progress could not be saved', error)` (the existing `logDeckError`) and the summary still shows | yes | Same as every other deck write (7.15 A-2) | Show an error on the summary (new user-visible text) |
| A-5 | The summary's "Home" is a link with `href="#/"` written as a literal | yes | Navigation, like "Back to Home" (`src/ui/App.tsx:24-26`). Importing `HOME_HREF` from `src/ui/routes.ts` would make an import cycle deck-view → routes → BasicDrill → deck-view | Import `HOME_HREF`; a button that sets `location.hash` |
| A-6 | "Another deck" and "Home" sit in one `.deck-actions` container guarded by `useTapGuard(ref, true)` for `TAP_GUARD_MS` (500 ms) after the summary mounts. Pointer clicks during the guard are ignored; keyboard activation always works | yes | A double tap on the last Continue must not skip the summary by landing on "Another deck". Same guard as Continue → answers (`src/ui/tap-guard.ts:8-35`, TASK-6.11) | No guard |
| A-7 | After "Another deck" no element is focused programmatically; the new deck's screen renders as when it is opened from Home | yes | Opening a drill from Home does not move focus either. 7.3 focuses only the end heading | Focus the new deck's h1 |
| A-8 | The summary may scroll vertically. It is not a drill card (REQ-047.3). The figures and both actions fit in the first 667 px at 375 px wide, which the sweep checks (SPEC-16) | yes | 20 Wrong rows can't fit 667 px. The actions above the list stay reachable without scrolling (Q-1) | Make the Wrong list a collapsed disclosure |
| A-9 | Median answer time uses `answerMs` of every record in the summary, time-outs included | yes | REQ-027.1 "the median answer time"; time-outs are answered cards (REQ-009.2). TASK-7.5 removes retries later | Leave time-outs out |

## 3. Current system
- Deck loop: `useDeckRun` (`src/ui/deck-run.ts:33-142`) holds `deck` (record + cards), `index`, `ended`, `pick`, a
  `saving` ref and the serial write chain `chain` (`:67`). At mount it puts the record and writes the slot at
  position 0 (`:75-82`). `answer()` adds the record, then calls `recordAnswer` and shows the feedback, then writes
  the schedule and the slot at `position` (`:84-115`). A failed add logs `'Answer could not be saved'` and still
  shows the feedback (`:108-112`). With `store === null` it shows at once and writes nothing (`:90-93`). `next()`
  on the last card sets `ended` (`:117-124`).
- End screen: `DeckComplete` = focused h1 "Deck complete" + `DeckProgress` "20 / 20" (`src/ui/deck-view.tsx:13-27`).
  `BasicDeck` and `AdvancedDeck` render it when `run.ended` (`src/ui/BasicDrill.tsx:61`,
  `src/ui/AdvancedDrill.tsx:191`). A new deck starts only when a deck component mounts: the record and cards are
  made in `useState(start)` and `start()` calls `seeds()` (`src/ui/deck-run.ts:57-62`). The route's `seeds` is
  `nextAppSeed` (`src/ui/BasicDrill.tsx:29`, `src/ui/AdvancedDrill.tsx:135`). Under a fixed clock T it gives
  `clockSeed(T)` and then `clockSeed(T + 1)` (`src/core/random/random.ts:101-111`).
- Deck record: `DeckRecord {schemaVersion 1, id, mode, size, startedAt, endedAt: number | null, status}` with
  `DeckStatus = 'in-progress' | 'finished' | 'discarded'` (`src/core/deck/deck-record.ts:12-24`). `endedAt` is
  documented as "null until the deck ends (TASK-7.4)". `putDeck` replaces by id (`src/storage/progress-store.ts:39-40`,
  keyPath `id` `:94`). The memory store copies records the same way (`src/storage/memory-store.ts:25-31`).
- Session: `StoredProgressProvider` holds the answers loaded at launch plus each stored answer (`recordAnswer`,
  `src/ui/stored-progress.tsx:38-47`), and provides them through `StoredAnswersContext` (`:53`,
  `src/ui/stored-answers.ts:5`). StorageGate loads and validates every stored answer with `isAnswerRecord`
  (`src/storage/app-storage.ts:60-64`). When IndexedDB is unavailable the in-memory store is used and the same
  provider wraps the app (`src/ui/StorageGate.tsx:63-76`, `src/storage/app-storage.ts:118-126`).
- Answer record: `hand`, `spot: SpotId | null`, `answer: Tier | Answer | 'Time-out'`, `grade`, `major`, `answerMs`
  (rounded integer ms), `timedOut`, `deckId` (`src/core/record/answer-record.ts:38-53,135-150`).
- Formatters to reuse:
  - `accuracyOf`, `formatAccuracy` → "85.0% (2 Acceptable)"; time-outs count as Wrong
    (`src/core/accuracy/accuracy.ts:23-65`).
  - `seatLabel(seat)` → "LJ (Middle)" (`src/core/seat/seat-group.ts:34-36`).
  - `chartAnswerText(spot, cell)` → "Raise", "Raise (Call also OK)", BB limpers → "Check"
    (`src/core/answer/answer.ts:55-59`). `readCell` (`src/core/chart/full-ring.ts:20`).
  - `ANSWER_NAMES` (`src/core/answer/answer.ts:10`), `TIER_NAMES` and `tierOf` (`src/core/tier/tier.ts:10`).
  - `TIME_OUT_ANSWER` (`src/core/record/answer-record.ts:14`).
  - Feedback labels: Basic "Your pick" / "Hand's tier" (`src/ui/BasicDrill.tsx:134-135`). Advanced "Your answer" /
    "Chart" (`src/ui/AdvancedDrill.tsx:110-111`).
- Chart facts the ACs use: LJ unopened KQo is **Raise** (`src/core/chart/full-ring.expected.tsv`, row
  `LJ unopened KQo raise false none`), which contradicts AC#3's "chart Fold" (Q-3). LJ unopened KTo, QTo, JTo and QJo
  are Fold. AA's tier is Premium (`src/core/tier/full-ring.tiers.tsv`). Major = Wrong and (fold where the chart
  raises, or call/raise with a Trash hand) (`src/core/grade/grade.ts:70-74`).
- Tap guard: `useTapGuard(ref, armed, key)` sets `data-tap-guard` for `TAP_GUARD_MS` = 500; `isGuardedTap(event)`
  is true for pointer clicks (detail ≥ 1) inside it (`src/ui/tap-guard.ts:8-35`, `src/ui/Feedback.tsx:34`). app.css
  sets `pointer-events: none` per guarded container (`src/ui/app.css:121-124`).
- Layout sweep: `SWEEP_STATES` entries; fixtures server-render exported components with the real app.css
  (`e2e/layout-sweep.spec.ts:46-51,443`, `e2e/support/home-fixture.ts:9-17`). The 7.3 "Deck complete" state renders
  `DeckComplete` alone and asserts no buttons (`e2e/layout-sweep.spec.ts:1031-1052`). So `DeckComplete` stays
  as it is, and the summary is a new component that renders it.
- Tests: Vitest + happy-dom + fake-indexeddb (`npm test`, coverage thresholds 90% `src/core/**`, 70% overall).
  Playwright ordinary specs run at 375 × 667 in Chromium and WebKit. The sweep and smoke run at every viewport. e2e
  answers use `press('Enter')`.
- Existing code to reuse:
  - `src/ui/deck-run.ts` → extended. `src/ui/deck-view.tsx` → `DeckComplete` is reused unchanged inside `DeckSummary`
  - `src/core/accuracy/accuracy.ts` → `accuracyOf`, `formatAccuracy` (the E01-S09 formatter)
  - `src/core/seat/seat-group.ts` → `seatLabel`. `src/core/answer/answer.ts` → `chartAnswerText`, `ANSWER_NAMES`
  - `src/core/tier/tier.ts` → `TIER_NAMES`, `tierOf`. `src/core/chart/full-ring.ts` → `readCell`
  - `src/ui/tap-guard.ts` → `useTapGuard`, `isGuardedTap`
  - `src/ui/deck-progress.acceptance.test.tsx:31-124` → `mount`, `settle`, `seedsOf`, `Probe`, `inProvider` (copy;
    locked files are not edited)
  - `e2e/deck-end.spec.ts:11-33` → raw IndexedDB `readStore` (copy)
  - `src/core/deck/deck.ts` → `buildBasicDeck` / `buildAdvancedDeck` as test oracles and for seed searches
  - `src/core/record/answer-record.ts` → `buildAnswerRecord` for summary fixtures

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Summary layout, headings, labels, Wrong-row format, button names | see Q-1 | User-visible text and UX | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-2 | The unfinished-deck slot at the deck end is left as written (position 20). Only the deck record changes | see Q-2 | Persisted data read by TASK-7.6/7.9; owner boundary from 7.15 A-10 | yes | Approved by Q-2 (auto-accepted, recommended) |
| D-3 | "Another deck" remounts the deck component through a `key` counter in `BasicDrill` / `AdvancedDrill`. Same props, so the same mode (and, later, the same Focus filter for TASK-7.12). `seeds()` is called once for the new deck, and the deck is built from the refreshed session schedules and levels | Reset state inside `useDeckRun` | Reuses the one mount path that builds decks (`src/ui/deck-run.ts:57-62`). Nothing in the hook needs a reset branch | no | n/a |
| D-4 | The write chain moves up to the drill. `BasicDrill` / `AdvancedDrill` hold one `useRef<Promise<void>>` and pass it to `useDeckRun({chain})`, so the next deck's record and slot writes queue behind the finished deck's last writes. Without `chain` the hook keeps its own (unchanged behaviour) | Per-deck chains (today) | Otherwise "Another deck" could write the new slot before the old deck's last slot write (`src/ui/deck-run.ts:106`) and leave the old deck in the slot | no | n/a |
| D-5 | The summary is computed in a pure core module and rendered by a presentational `DeckSummary` that takes the records as props (no context) | Compute in the hook | Pure-module coverage and testing (REQ-048), and the layout sweep can server-render it with fixture records | no | n/a |
| D-6 | AC#3's chart answer for KQo in LJ unopened | see Q-3 | The story contradicts the bundled chart | yes | Approved by Q-3 (auto-accepted, recommended) |
| D-7 | The heading stays "Deck complete" with "20 / 20" under it (from 7.3). The summary follows | Rename to "Deck summary" | 7.3's locked `deck-progress.acceptance` and 4.2's `basic-drill-seed` keep passing unedited. Part of Q-1 | yes | Approved by Q-1 (auto-accepted, recommended) |

## 5. Design

### Files to create / modify
- `src/core/deck/deck-summary.ts` — new: `summarizeDeck`, `medianOf`, `formatSeconds`, `spotText`, `wrongRow`
- `src/core/deck/deck-summary.test.ts` — new, unit
- `src/ui/deck-run.ts` — `answers`, finished-record write, optional shared `chain`
- `src/ui/deck-view.tsx` — new `DeckSummary` (renders `DeckComplete`, figures, actions, Wrong list)
- `src/ui/BasicDrill.tsx` — key counter + chain ref; renders `DeckSummary` when ended
- `src/ui/AdvancedDrill.tsx` — same
- `src/ui/app.css` — `.deck-summary`, `.deck-actions`, `.wrong-cards` styles and the actions' tap guard
- `src/ui/deck-summary.acceptance.test.tsx` — new, acceptance (AC#1–AC#8)
- `src/ui/deck-drill.test.tsx` — unlocked: updated expectations (§10) + new unit cases (SPEC-11)
- `e2e/deck-summary.spec.ts` — new, the one e2e journey
- `e2e/deck-end.spec.ts` — re-pin one assertion (locked, owner TASK-7.3)
- `e2e/layout-sweep.spec.ts` — two additive states (locked, owners in §10)
- `README.md` — drill paragraphs and the deck-record paragraph

### Components, interfaces and data
- `src/core/deck/deck-summary.ts` (pure, no React or storage):
  ```ts
  export interface WrongRow {
    readonly hand: HandClass;
    readonly spot: string | null;   // spotText(spot); null for Basic
    readonly answer: string;        // display name of the learner's answer
    readonly chart: string;         // Basic: TIER_NAMES[tierOf(hand)]; Advanced: chartAnswerText(spot, readCell(...))
  }
  export interface DeckSummaryData {
    readonly accuracy: Accuracy;        // accuracyOf(records)
    readonly major: number;             // records with major === true
    readonly medianMs: number | null;   // medianOf(records.map(r => r.answerMs)); null when none
    readonly wrong: readonly WrongRow[]; // records with grade 'wrong' or timedOut, in record order
  }
  export function summarizeDeck(records: readonly AnswerRecord[]): DeckSummaryData;
  export function medianOf(values: readonly number[]): number | null;
  export function formatSeconds(ms: number | null): string;   // "1.8 s"; "—" for null
  export function spotText(spot: SpotId): string;              // `${seatLabel(seat)} ${situation}`
  export function wrongRow(record: AnswerRecord): WrongRow;
  ```
  `summarizeDeck` never mutates its input. `wrongRow` answer text: a Tier → `TIER_NAMES`, an Answer →
  `ANSWER_NAMES`, `'Time-out'` → `"Time-out"`.
- `useDeckRun` options gain `readonly chain?: MutableRefObject<Promise<void>>` (D-4). The return gains
  `readonly answers: readonly AnswerRecord[]` (A-1). The run keeps its accepted records in state (`own`), appended
  where the feedback is shown on every path (stored, failed, no store) with `setOwn((list) => [...list, answered])`.
  `answers = [...session.filter((r) => r.deckId === record.id && !own.includes(r)), ...own]`, where `session` is
  `useContext(StoredAnswersContext)`.
- `next()` on the last card: `setEnded(true)`, `setPick(undefined)` as today, and, once per deck (guarded by a ref),
  when `store !== null`:
  `chain.current = chain.current.then(() => store.putDeck({ ...record, status: 'finished', endedAt: Date.now() })).catch(logDeckError)`.
  `Date.now()` is read in `next()`, not inside the `.then` (A-3).
- `src/ui/deck-view.tsx`:
  ```ts
  export interface DeckSummaryProps extends DeckCountProps {
    readonly records: readonly AnswerRecord[];
    readonly onAnother: () => void;
  }
  export function DeckSummary(props: DeckSummaryProps): JSX.Element;
  ```
  `DeckComplete` is unchanged.
- Drills: `BasicDrill` / `AdvancedDrill` hold `const [deckNo, setDeckNo] = useState(0)` and
  `const chain = useRef(Promise.resolve())`, and render `<BasicDeck key={deckNo} seeds={seeds} chain={chain}
  onAnother={() => setDeckNo((n) => n + 1)} />` (Advanced also passes `onAnswered`). When `run.ended`, the deck
  renders `<DeckSummary answered={run.answered} total={run.total} records={run.answers} onAnother={onAnother} />`.
  Stream (test-hook) mode is unchanged.

### Rules and algorithms
- R1 Figures: `accuracy = accuracyOf(records)`. The Accuracy line is `formatAccuracy(accuracy)`. Correct, Acceptable
  and Wrong are `accuracy.correct`, `.acceptable` and `.wrong`. Major = `records.filter(r => r.major).length`.
  Example (AC#1): 15 correct, 2 acceptable, 3 wrong (1 major) → "85.0% (2 Acceptable)", 15, 2, 3, 1.
- R2 Median: sort a copy ascending. Odd n → the middle value. Even n → the mean of the two middle values. Empty →
  null. `formatSeconds(ms)`: null → "—". Otherwise `m2 = Math.round(2 * ms)`,
  `tenths = Math.floor((m2 + 100) / 200)` (round half up to 0.1 s in integer arithmetic), text
  `` `${Math.trunc(tenths / 10)}.${tenths % 10} s` ``. Examples: [1000, 1200, 1400, 1500, 1600, 2000, 2200, 2900,
  3100, 4000] → 1800 → "1.8 s" (AC#2). [1849, 1850] → 1849.5 → "1.8 s". [1850] → "1.9 s". [40] → "0.0 s".
  [12345] → "12.3 s".
- R3 Wrong rows: every record with `grade === 'wrong' || timedOut`, in record order (A-1). Examples: Advanced KQo,
  {LJ, unopened}, Call → `{hand: 'KQo', spot: 'LJ (Middle) unopened', answer: 'Call', chart: 'Raise'}` (Q-3).
  Basic AA, Playable → `{hand: 'AA', spot: null, answer: 'Playable', chart: 'Premium'}`. Advanced time-out in
  BB limpers with chart call → `{…, answer: 'Time-out', chart: 'Check'}`.
- R4 Summary screen (Q-1 Recommended), in DOM order:
  1. `DeckComplete`: h1 "Deck complete" (focused) and `<p class="deck-progress">20 / 20</p>` directly after it.
  2. `<dl class="deck-summary">`, one `<div><dt>…</dt><dd>…</dd></div>` per figure, in this order:
     "Accuracy" → "85.0% (2 Acceptable)", "Correct" → "15", "Acceptable" → "2", "Wrong" → "3", "Major" → "1",
     "Median answer time" → "1.8 s".
  3. `<div class="deck-actions">`: `<button type="button">Another deck</button>` and `<a href="#/">Home</a>`.
  4. Only when at least one row exists: `<h2 id="wrong-cards">Wrong cards</h2>` and
     `<ul class="wrong-cards" aria-labelledby="wrong-cards">`, one `<li>` per row:
     `<span class="wrong-card"><span data-part="hand">KQo</span> · <span data-part="spot">LJ (Middle) unopened</span></span>`
     and `<span class="wrong-answers">Your answer: <span data-part="answer">Call</span> · Chart: <span data-part="chart">Raise</span></span>`.
     For Basic rows the spot span and its " · " are absent, and the labels are "Your pick:" and "Hand's tier:".
  The summary has no `role="status"`, no `aria-live`, no `role="group"`, no `ul[aria-label="Hole cards"]` and no
  document key listener, so the locked 7.3 end-screen checks keep holding (§10).
- R5 Actions: "Another deck" calls `onAnother` unless `isGuardedTap(event)`. "Home" navigates to `#/`. On a guarded
  tap its click calls `event.preventDefault()`. `.deck-actions[data-tap-guard] { pointer-events: none; }` (A-6).
- R6 Deck end write order on one chain (D-4): … last `addAnswer` → schedule → slot position 20 → `putDeck(finished)`
  → (after "Another deck") the new record → the new slot at position 0.

### Error handling and configuration
- Failed answer write: the answer still counts in the summary (A-1). Failed finished-record write: logged with
  `'Deck progress could not be saved'`, and the summary still shows (A-4).
- Storage unavailable: the in-memory store behaves the same (the record is finished in memory for the session).
- No provider (unit tests of the routes): the summary is computed from the run's own records. Nothing is written.
- No new error text, setting, flag or env var.

## 6. Behaviour specification

### SPEC-01: Accuracy and counts of an Advanced deck with 15 Correct, 2 Acceptable, 3 Wrong (1 Major)
- Verifies: AC#1
- Behaviour: Given a provider over a memory store and `<AdvancedDrill seeds={seedsOf(S)}/>`, where S is the smallest
  seed ≥ 0 whose `buildAdvancedDeck({size: 20, schedules: new Map(), unlocked: [1], now: T, seed: S})` has 2 cards
  with a legal answer graded `acceptable`, 1 other card with a legal answer graded Wrong + Major, and 2 other cards
  with a legal answer graded Wrong, not Major (the test asserts S < 10 000). When those 5 cards are answered that
  way and the other 15 with their chart answer (Correct), and the 20th is continued, Then the summary's `dd` under
  "Accuracy" reads exactly "85.0% (2 Acceptable)". "Correct" reads "15", "Acceptable" "2", "Wrong" "3" and
  "Major" "1". The Wrong list has exactly 3 rows. Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-summary.acceptance.test.tsx::an Advanced deck with 15 Correct 2 Acceptable and 3 Wrong of which 1 Major reads 85.0% with 2 Acceptable and those counts`

### SPEC-02: The median of an even count is the mean of the two middle times
- Verifies: AC#2
- Behaviour: Given 10 Basic answer records (`buildAnswerRecord`, one deck id) with `answerMs` 1000, 1200, 1400, 1500,
  1600, 2000, 2200, 2900, 3100 and 4000, given in a shuffled order, When `<DeckSummary answered={10} total={10}
  records={…}/>` renders, Then "Median answer time" reads exactly "1.8 s". Deck size is fixed at 20 until TASK-7.13,
  so the 10-card deck is rendered from its records.
- Verification: acceptance `src/ui/deck-summary.acceptance.test.tsx::a 10-card deck with those answer times reads a median of 1.8 s`

### SPEC-03: An Advanced Wrong card lists hand, spot, answer and chart answer
- Verifies: AC#3
- Behaviour: Given S = the smallest seed ≥ 0 whose level-1 Advanced deck (as SPEC-01) holds a card with hand KQo
  in {LJ, unopened} (asserted S < 20 000), When that card is answered Call and every other card with its chart answer,
  and the 20th is continued, Then the Wrong list has exactly one row. Its `[data-part]` texts are hand "KQo",
  spot "LJ (Middle) unopened", answer "Call" and chart "Raise" (Q-3; the test also asserts
  `chartAnswerText({seat: 'LJ', situation: 'unopened'}, readCell('LJ', 'unopened', 'KQo'))` equals the shown chart
  text). Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-summary.acceptance.test.tsx::an Advanced deck lists KQo in LJ unopened answered Call with its spot and chart answer`

### SPEC-04: A Basic Wrong card lists hand, answer and tier, with no spot
- Verifies: AC#4
- Behaviour: Given S = the smallest seed ≥ 0 whose `buildBasicDeck({size: 20, schedules: new Map(), now: T, seed: S})`
  holds AA, When AA is answered Playable and every other card with its own tier, and the 20th is continued, Then
  the Wrong list has exactly one row. Its texts are hand "AA", answer "Playable" and chart "Premium". It has no
  `[data-part="spot"]`, and its text contains "Your pick:" and "Hand's tier:". Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-summary.acceptance.test.tsx::a Basic deck lists AA answered Playable with chart answer Premium and no spot`

### SPEC-05: No Wrong answers: no Wrong list, Wrong 0 and Major 0
- Verifies: AC#5
- Behaviour: Given a Basic deck (seed 31) in a provider, When all 20 cards are answered with their own tier and the
  20th is continued, Then there is no `ul.wrong-cards`, no h2 "Wrong cards" and no `[data-part="hand"]`. "Wrong"
  reads "0", "Major" "0", "Correct" "20" and "Accuracy" "100.0% (0 Acceptable)". Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-summary.acceptance.test.tsx::a deck with no Wrong answers lists no Wrong card and reads Wrong 0 and Major 0`

### SPEC-06: "Another deck" starts a new Advanced deck at 0 / 20; "Home" shows Home
- Verifies: AC#6
- Behaviour: The following hold:
  - (a) Given `<AdvancedDrill seeds={seedsOf(41, 42)}/>` in a provider over a memory store, When 20 cards are
    answered (first legal answer) and continued and "Another deck" is clicked, Then the h1 is "Advanced drill" and
    the progress reads "0 / 20". The hole cards equal card 0 of `buildAdvancedDeck({size: 20, schedules:
    <session schedules>, unlocked: unlockedLevels(<session answers>), now: T, seed: 42})`. `store.readDecks()` holds 2
    records: deck 41 `finished`, deck 42 `in-progress`. No summary is shown.
  - (b) Given `<App routes={[advanced route whose Screen is <AdvancedDrill seeds={seedsOf(43)}/>]}/>` in a provider
    with `location.hash = '#/advanced'`, When the deck is played to its summary and the "Home" link (exact text
    "Home") is clicked, Then `location.hash` is "#/" and Home's h1 "LimitFlash" is shown.
  Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-summary.acceptance.test.tsx::from an Advanced summary Another deck starts a new Advanced deck at 0 / 20 and Home shows Home`

### SPEC-07: Continuing the last card stores the deck record as finished with its end time
- Verifies: AC#7
- Behaviour: Given `StorageGate` over a fake-indexeddb factory, `Date.now` = T and `<BasicDrill seeds={seedsOf(51)}/>`,
  When 20 cards are answered, `Date.now` is set to T + 60 000 and the 20th card is continued and the queue settles,
  Then a store reopened on the same factory reads exactly one deck record equal to
  `{...startDeckRecord('basic', 20, T, 51), status: 'finished', endedAt: T + 60_000}`. Before that Continue it read
  `status: 'in-progress'`, `endedAt: null`. The slot still equals `unfinishedDeckOf(record, deck, 20)` (Q-2).
  Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-summary.acceptance.test.tsx::continuing the last card sets the deck record to finished with its end time`

### SPEC-08: 40 finished deck records survive a relaunch and 3 more decks
- Verifies: AC#8
- Behaviour: Given a fake-indexeddb factory holding 40 finished deck records R1..R40 (written with `putDeck`, distinct
  ids `deck-<T - k·3 600 000>-<k>`, mixed modes, `endedAt` set), When StorageGate mounts over it, unmounts, the
  store closes, and StorageGate mounts again over a new store on the same factory (the relaunch), and 3 Basic decks
  (seeds 61, 62, 63) are played to their summaries, each next one through "Another deck", Then a store reopened on
  the factory reads 43 deck records. R1..R40 are deep-equal to what was written. The 3 new records are `finished`
  with `endedAt` set. `readAnswers()` holds 60 records. Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-summary.acceptance.test.tsx::40 finished deck records are kept unchanged across a relaunch and 3 more decks`

### SPEC-09: e2e journey: an Advanced deck to its summary, then Another deck
- Verifies: AC#1, AC#3, AC#6, AC#7, DoD#6
- Behaviour: Given the page clock fixed at `Date.UTC(2026, 0, 1)` (fresh install), the expected deck =
  `buildAdvancedDeck({size: 20, schedules: new Map(), unlocked: [1], now: FIXED, seed: clockSeed(FIXED)})`. When the
  learner opens Home → Advanced drill and answers each card with `press('Enter')` on its button and Continues with
  `press('Enter')`, where cards 0–2 get the first legal answer graded Wrong and the rest their chart answer, Then
  each shown card's codes equal the expected deck's. After the 20th Continue:
  - The heading "Deck complete" is focused, and "20 / 20" shows.
  - Accuracy reads "85.0% (0 Acceptable)", Correct "17", Acceptable "0", Wrong "3". Major is the count of those 3
    graded Major by `gradeAdvanced`.
  - Median answer time matches `/^\d+\.\d s$/`.
  - The Wrong list has 3 rows equal to `wrongRow` of cards 0–2 (hand, spot, answer, chart).
  - The raw `decks` store holds 1 record with `status: 'finished'` and `endedAt: FIXED`.
  Then `press('Enter')` on "Another deck" shows the h1 "Advanced drill", "0 / 20" and 2 hole cards. The raw decks
  store reaches 2 records (poll), and the new one is `in-progress`. Every request went to `http://localhost:4173`.
  Runs in the 375 × 667 projects only.
- Verification: acceptance `e2e/deck-summary.spec.ts::an Advanced deck ends with its summary and Another deck starts the next deck`

### SPEC-10: Summary rules in the core module
- Verifies: AC#1, AC#2, AC#3, AC#4, AC#5
- Behaviour: The following hold:
  - `medianOf([])` = null, `[5]` = 5, `[3, 1, 2]` = 2, `[4, 1, 3, 2]` = 2.5. The input is not mutated.
  - `formatSeconds` follows the R2 examples, and null → "—".
  - `spotText({seat: 'UTG+1', situation: 'raise'})` = "UTG+1 (Early) raise".
  - `wrongRow` follows the R3 examples, including the BB limpers time-out → "Time-out" / "Check" and a borderline cell
    → "Raise (Call also OK)" style chart text.
  - `summarizeDeck([])` → accuracy answered 0, major 0, medianMs null, wrong []. `formatAccuracy` of it = "— (0
    Acceptable)".
  - Rows come in record order. A time-out graded with a credited grade is still a Wrong row (accuracyOf rule).
  - Major counts only `major === true`.
- Verification: unit `src/core/deck/deck-summary.test.ts`

### SPEC-11: Data source, end write and actions edge cases
- Verifies: AC#5, AC#6, AC#7
- Behaviour: The following hold:
  - With `addAnswer` rejecting for card 3 only, the summary still counts 20 answers, and card 3's record (as built)
    is in the run's `answers` at index 3 (A-1). The session holds 19.
  - Outside a provider, a played deck's summary counts 20 answers and nothing is written.
  - A provider whose session already holds 2 records with the deck's id (a probe-injected initial `answers` built
    for `startDeckRecord('basic', 20, T, seed).id`) → the summary covers 22 records, those 2 first (resume-ready,
    A-2).
  - A double click on the 20th Continue (detail 1 then 2, after `TAP_GUARD_MS`) puts the finished record exactly
    once (spy on `putDeck`: 2 calls in total, start + finish).
  - With `putDeck` rejecting on the finished write, `console.error('Deck progress could not be saved', error)` is
    logged and the summary shows.
  - Within `TAP_GUARD_MS` of the summary mounting, a pointer click (detail 1) on "Another deck" does nothing. A
    keyboard-style click (detail 0) starts the next deck.
  - With `putDeck` / `writeSlot` held on deferred promises, "Another deck" queues the new record and slot writes
    after the old deck's finished write (D-4: call order old slot 20 → old finished → new record → new slot 0).
  Ends with `}, 30_000);` where 20 cards are played.
- Verification: unit `src/ui/deck-drill.test.tsx::the summary counts every answer of the deck and the deck end is written once in order`

### SPEC-12: Re-pinned and updated tests keep every assertion
- Verifies: DoD#1, AC#6, AC#7
- Behaviour: `e2e/deck-end.spec.ts` passes with the single re-pin in §10. `src/ui/deck-progress.acceptance.test.tsx`
  [TASK-7.3] and `e2e/basic-drill-seed.spec.ts` [TASK-4.2] pass unedited (D-7). `src/ui/deck-drill.test.tsx` passes
  with the §10 updates.
- Verification: command `npx playwright test e2e/deck-end.spec.ts e2e/basic-drill-seed.spec.ts && npx vitest run src/ui/deck-progress.acceptance.test.tsx src/ui/deck-drill.test.tsx`

### SPEC-13: Full suites pass
- Verifies: DoD#1
- Behaviour: Every unit, acceptance and e2e test passes. No locked file changes except the §10 re-pins.
- Verification: command `npm test && npm run e2e`

### SPEC-14: Lint, typecheck and Prettier clean
- Verifies: DoD#2
- Behaviour: Zero errors or warnings.
- Verification: command `npm run lint && npm run typecheck`

### SPEC-15: Coverage thresholds hold
- Verifies: DoD#3
- Behaviour: `src/core/**` ≥ 90% lines (the new module is fully unit-tested), overall ≥ 70%.
- Verification: command `npm test`

### SPEC-16: The summary states pass the shared layout sweep
- Verifies: DoD#4, DoD#5, DoD#8
- Behaviour: Two states are appended to `SWEEP_STATES` (not `drillCard`, A-8). No existing entry, helper or probe
  changes:
  - "Deck summary, 20 Wrong Advanced cards, longest rows": back link + `DeckSummary` 20 / 20 with 20 Wrong Advanced
    records. Each is in the drillable spot with the longest `spotText` (over `dealableSpots([1, 2, 3, 4, 5, 6])`),
    with the hand and Wrong legal answer that give the longest `chartAnswerText` there. Its check asserts the
    following at the project viewport: 20 `ul.wrong-cards li`; the "Another deck" button and the "Home" link each
    within the first 667 px of the page at 375 wide (bounding box bottom ≤ 667 after `setViewportSize(375 × 667)`,
    restored after); `expectInView(page, 'ul.wrong-cards li', …)` at 320 px.
  - "Deck summary, Basic, no Wrong cards": back link + `DeckSummary` with 20 Correct Basic records. Its check: no
    h2 "Wrong cards", "Wrong" reads "0".
  Each state has zero axe violations, no horizontal scroll at 320–1440 px and controls ≥ 44 × 44. The 7.3
  "Deck complete" state is unchanged and still passes (`DeckComplete` unchanged).
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts`

### SPEC-17: README describes the summary and the finished record
- Verifies: DoD#7
- Behaviour: README's Basic and Advanced drill paragraphs say the deck ends with "Deck complete" and a summary:
  accuracy with the Acceptable count, Correct/Acceptable/Wrong/Major, the median answer time, the Wrong cards with
  the learner's and the chart's answer, and "Another deck" / "Home". The deck-record paragraph says the record is
  set to `finished` with its end time when the last card is continued, and that records are kept until a progress
  reset. It names `e2e/deck-summary.spec.ts`. `tests/readme.test.ts` passes.
- Verification: command `grep -n "Another deck" README.md && grep -n "finished" README.md && npx vitest run tests/readme.test.ts`

## 7. Edge cases
- No Wrong answers: SPEC-05. All Wrong (20 rows): SPEC-16 (layout), SPEC-01/03 (rows).
- Zero answers: not reachable by the last card. `formatSeconds(null)` / "—" are ready for TASK-7.7 (SPEC-10).
- Time-out records (no timer ships yet, but the record format has them): SPEC-10.
- Failed answer write: still in the summary (SPEC-11). Failed finished write: logged, summary shows (SPEC-11).
- Storage unavailable (in-memory store): same code path as a memory store, which all acceptance tests use.
- Double tap on the last Continue: written once, and the actions are guarded (SPEC-11, A-6).
- "Another deck" before the old deck's writes finish: one chain (D-4, SPEC-11).
- Back to Home → drill straight after the end: as in 7.3, a new mount with its own chain. The old deck's last slot
  write may land after the new deck's first slot write only if IndexedDB takes longer than the navigation. This
  race predates this story and is noted for TASK-7.6 (SC-2).
- Reload on the summary: StorageGate reloads and `#/basic` starts a new deck. The ended deck stays `finished`.
- Duplicate deck ids: N/A. Ids are `deck-<startedAt>-<seed>` and each new deck draws a new seed.
- Concurrency across tabs: N/A (each tab has its own session, as in 7.15).

## 8. Security considerations
- Trust boundaries: the summary reads only session records, which StorageGate validated with `isAnswerRecord` at
  load (`src/storage/app-storage.ts:60-64`), or records this run built with `buildAnswerRecord`. It uses only those
  with this deck's id, which is new at mount. So under this story every summary record was built by this run.
  TASK-7.6 must validate the slot and records before resuming (7.15 already notes this).
- Writes: one added `putDeck` per deck, of the run's own record with `status: 'finished'` and a numeric `endedAt`.
  It is the existing 7.15 Q-1 format and schema version 1. No user input reaches storage.
- Injection: every summary string is rendered as a React text node. No HTML is built and nothing goes into
  `innerHTML`. The Home `href` is the constant "#/".
- Data leaving the device: none. No network call is added (REQ-049.1). The e2e journey asserts the single origin.
- Logs: the existing fixed messages with the error object, never records.
- Randomness: deck seeds unchanged (seeded, not security-relevant). No `Math.random` or `crypto`.
- Storage growth: one record of about 150 B per deck, kept until reset (REQ-057.3). This was accepted in 7.15.
- Authn/authz, secrets, new dependencies: N/A.

## 9. Non-functional
- The summary is computed once per render of the ended screen: O(n log n) over ≤ 20 records (plus a session filter
  over the loaded answers, O(total answers)). Not measurable.
- Layout: the figures and actions fit the first 667 px at 375 wide (SPEC-16). The Wrong list may scroll (A-8).
- Tests that play 20+ cards end with `}, 30_000);`. No slow-tagged tests. AC#8 plays 60 Basic cards in happy-dom.
  It is a correctness check, not a speed check, so it stays in `npm test`.
- One new e2e journey (20 Advanced cards, keyboard), in the 375 × 667 projects only (Lean CI): about 12 s per
  browser.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then open http://localhost:5173/limitflash/ → Advanced drill. Play 20 cards, getting a
  few wrong, and check the summary under "Deck complete". Then use "Another deck" and "Home".
- E2E command: `npm run e2e`
- New tests (path → SPEC ids):
  - `src/ui/deck-summary.acceptance.test.tsx` → SPEC-01..08 (acceptance, locked after first green)
  - `e2e/deck-summary.spec.ts` → SPEC-09 (acceptance, the one new e2e journey; answers, Continue and Another deck
    use `press('Enter')`)
  - `src/core/deck/deck-summary.test.ts` → SPEC-10 (unit)
  - `src/ui/deck-drill.test.tsx` → SPEC-11 (unit, not locked)
- Locked tests re-pinned (owners from `doit/*/state.json` `locked_tests`). No assertion is removed or weakened:
  - `e2e/deck-end.spec.ts` [TASK-7.3], line 73 inside `expectEnded`:
    `await expect(page.getByRole('button')).toHaveCount(0);` →
    `await expect(page.getByRole('button')).toHaveText(['Another deck']);`. This still fails on any answer or
    Continue button, and now also pins the one summary button. Header comment (lines 5–6): add "…, now followed by
    the deck summary (TASK-7.4)". Every other line is unchanged.
  - `e2e/layout-sweep.spec.ts` [TASK-2.1, 2.7, 2.9, 3.1, 3.3, 3.5, 3.6, 3.7, 3.8, 4.1, 5.8, 6.1, 6.2, 6.3, 6.5,
    6.6]: additive only. Two `SWEEP_STATES` entries (SPEC-16), the imports they need (`DeckSummary`,
    `buildAnswerRecord`, `dealableSpots`, `spotText`, `chartAnswerText`, `readCell`, `legalAnswers`, `gradeAdvanced`)
    and one local fixture helper. No existing entry, helper or probe changes.
- Checked and not edited:
  - `src/ui/deck-progress.acceptance.test.tsx` [TASK-7.3]: its end checks are the h1 "Deck complete", focus, "20 / 20"
    right after the h1, no hole cards, no `[role="group"]`, no Continue, no status, unchanged `innerHTML` after
    Enter/Space and a heading click, 1 deck record and 20 answers. All hold under R4 (`putDeck` replaces by id).
    No re-pin is needed, contrary to the 7.3 handoff note, because the heading is kept (D-7).
  - `e2e/basic-drill-seed.spec.ts` [TASK-4.2]: it checks the h1 "Deck complete" and then clicks "Back to Home"
    (lines 66–70). Both still hold. "Home" does not match the locator `{ name: 'Back to Home' }`.
  - `e2e/deck-storage.spec.ts`, `src/ui/deck-drill.acceptance.test.tsx` [TASK-7.15]: ≤ 3 cards per deck, no deck end.
  - Every other drill test plays fewer than 20 cards in deck mode or uses stream mode.
- Not locked but changed: `src/ui/deck-drill.test.tsx` (7.15/7.3 unit file), expected values only:
  - "after the deck ends the next deck opened…" (line ~185): the first `readDecks()` entry becomes
    `{...startDeckRecord('basic', 20, T, 11), status: 'finished', endedAt: T}`.
  - "the progress counts a card…" (line ~268): `expect(el.querySelectorAll('button')).toHaveLength(0)` →
    the buttons' texts equal `['Another deck']`.
  - "outside a StorageGate…" (line ~470): unchanged, still passes.
- End-to-end scenario for the Judge: `npm run build && npm run preview -- --port 4173`, open
  http://localhost:4173/limitflash/ → Advanced drill. Answer 3 cards wrong and the rest right. On the summary check
  the accuracy with its Acceptable count, the four counts, the median time ("x.y s") and the 3 Wrong rows with seat
  (group), situation, your answer and the chart answer. Pick "Another deck": "0 / 20" and a new card. Play a Basic
  deck with one card wrong and check its row shows "Your pick" / "Hand's tier" and no spot, then pick "Home". In
  DevTools → IndexedDB `limitflash/decks`, the finished decks have `status: "finished"` and an `endedAt`.

## 11. Open questions
- None. Q-1..Q-3 auto-accepted (recommended) — see qa.md. AC#3 reworded under Q-3.
  "Deck complete" (focused) with "20 / 20" under it. Then a definition list, one line each: "Accuracy" "85.0%
  (2 Acceptable)", "Correct" "15", "Acceptable" "2", "Wrong" "3", "Major" "1", "Median answer time" "1.8 s". Then two
  actions side by side, a button "Another deck" and a link "Home", above the list so they need no scrolling. Then, only
  if any, an h2 "Wrong cards" and one row per Wrong card in answer order. Advanced row: "KQo · LJ (Middle) unopened"
  over "Your answer: Call · Chart: Raise". Basic row: "AA" over "Your pick: Playable · Hand's tier: Premium" (the
  same labels as each mode's feedback). With no Wrong cards the list and its heading are left out. Alternatives:
  (b) a new heading "Deck summary" (the locked 7.3 deck-progress acceptance test and 4.2 basic-drill-seed then need
  re-pins); (c) actions at the bottom after the list (scrolling needed with many Wrong cards); (d) the same labels
  for both modes, "Your answer" / "Chart"; (e) a "Major" tag on Major rows; (f) a line "No Wrong cards" when there
  are none; (g) "Home" as a button.]
  read). Recommended (a): leave it as written (position 20 of 20). Only the deck record changes to `finished` +
  `endedAt`. TASK-7.6 shows "Resume deck" only when the slot's deck record is `in-progress`, as its description
  already says ("deck record status in progress, stored in … the unfinished-deck slot"), and it should also treat
  position ≥ total as nothing to resume. This adds no new persisted value and no clear-vs-new-deck race.
  Alternatives: (b) write `null` to the slot after the finished record (a new persisted value 7.6 must handle, and a
  late clear can wipe the next deck's slot unless the chain is shared, D-4); (c) add a `deleteSlot` to
  `ProgressStore` (interface change).]
  (`src/core/chart/full-ring.expected.tsv`). Recommended (a): keep the hand and the answer and change the expected
  chart answer to "Raise": "…its Wrong list holds KQo, "LJ (Middle)" unopened, answer Call and chart answer Raise".
  Alternatives: (b) keep "chart Fold" and change the hand to KTo (LJ unopened = Fold; Call is Wrong, not Major);
  (c) QJo (also Fold).]

## 12. Clarifications log
See `doit/TASK-7.4/qa.md`.
