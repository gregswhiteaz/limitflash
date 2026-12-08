# Spec: TASK-7.12 — Play Focus drills as decks

Status: READY (approved 2026-12-07)
Task: TASK-7.12 · Parent/epic: TASK-7 · Requirements: REQ-010, REQ-025, REQ-027, REQ-057 · Dream: limit-flash

## 1. Summary
Start on the Focus chooser now starts a real deck instead of the endless stream from TASK-10.1. The deck has the
Settings size, progress, retries, End deck, the summary, resume and the discard prompt. It is built like an
Advanced deck, but due cards and new cards must pass the Focus filter. The deck record gets mode `focus` and the
filter. "Another deck" keeps the filter. A stored filter is validated when it is read back, so a bad seat group
such as `'__proto__'` becomes "no seat-group filter" and the app does not crash.

## 2. Scope
- In scope:
  - `buildFocusDeck`: the Advanced deck rules with the Focus filter applied to due cards, new cards and the
    soonest-due fill.
  - Deck record and unfinished-deck slot with mode `focus`. The record carries `filter` (Q-1).
  - Reading back: `focusFilterFrom` validates a stored filter. The resume and deck-history readers accept Focus
    records.
  - The Focus screen: Start mounts the shared Advanced deck screen in Focus mode behind the discard gate. Resume
    deck reopens a Focus deck. "Another deck" keeps the filter.
  - The Resume deck and discard texts for Focus (Q-3). Re-pinning one locked test (Q-8).
  - One additive sweep entry (the Focus summary, then Another deck). `readStoredDecks` e2e helper. README.
- Not doing:
  - Any IndexedDB schema version, store, index or migration change. Existing deck records, slots and answers are
    not rewritten. Old Focus answers keep their `focus-<startedAt>-<seed>` deck ids (Q-1, Q-2).
  - Showing the filter on the drill screen or the summary (Q-4, Q-5).
  - Changing how Focus answers count toward accuracy, levels, mastery or rank [TASK-9.11].
  - Disabled locked levels and reason text on the chooser [TASK-10.6].
  - Checking that a resumed slot's cards pass the stored filter (A-3).
  - A new e2e spec file. Changing any existing sweep entry.
- Scope budget: files=17, lines=800

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | `focusFilterFrom` also validates `level` (one of `FOCUS_LEVELS`, else `'any'`). A filter value that is not a plain object reads as `DEFAULT_FOCUS_FILTER`. Nothing is logged and the record stays valid. | yes | AC#6 asks for "no seat-group filter", not a rejected deck. The same rule for level costs one line. | Reject the whole record, or log once. |
| A-2 | Focus deck feedback and summary show the level-unlocked notices and rank-change lines exactly as Advanced decks do. This replaces TASK-10.1 A-2. | yes | It reuses the Advanced deck screen unchanged. `level.ts:64` already counts Focus answers. | Hide notices for Focus until TASK-9.11. |
| A-3 | A resumed Focus slot is validated like an Advanced slot. Its cards are not re-checked against the filter. | yes | The slot is written by the app from cards that passed. A tampered slot still has only valid drillable cards. | Reject slot cards that fail the filter. |
| A-4 | If a new Focus deck (Start or Another deck) would have no dealable spot, it uses Any + Any unlocked level instead (`focusDeckFilter`). This can only happen with a tampered record, because levels never re-lock (`level.ts:56-79`). | yes | It avoids an empty deck (`deck-run.ts:266` would read card `undefined`). | Show the chooser again. |
| A-5 | Each Focus deck is seeded by `nextAppSeed` (`random.ts:111`), as Advanced decks are. TASK-10.1's `clockSeed` call goes. | yes | Same deck machinery. `seeds` is the test hook. | Keep `clockSeed`. |

## 3. Current system
- Stack: Vite + React 19 + TypeScript. vitest (happy-dom for UI, fake-indexeddb) and Playwright
  (`package.json:9-22`).
- The deck record is plain JSON, `DECK_RECORD_VERSION = 1`. `DeckMode = 'basic' | 'advanced'`, with a comment
  saying "'focus' is added by TASK-7.12" (`src/core/deck/deck-record.ts:9-25`). There is no filter field.
- Storage: the `decks` store has `keyPath 'id'` and no index (`src/storage/progress-store.ts:16`, `:97`).
  `putDeck` writes any value (`:256`), `readDecks` is unvalidated (`:44`, `:257`). **Adding mode `focus` and a
  `filter` key changes no IndexedDB schema and needs no migration step.** Only the TypeScript type and the two
  readers change.
- Readers that reject Focus records today:
  - `isDeckRecord` needs the 7 exact keys and `mode` basic or advanced (`src/core/deck/deck-history.ts:28-51`).
    `deckRecordsFrom` feeds the session decks at launch (`src/ui/stored-progress.tsx:109-111`). In-session
    `recordDeck` adds records without validation (`:112-118`), so a Focus deck would show on Progress until
    the next launch. The readers must accept Focus records to keep that consistent (Q-7).
  - `resumableDeck` allows slot mode basic or advanced only (`src/core/deck/resume.ts:106`), checks the record
    keys exactly (`:93`, `:115`), and requires deck id `deck-<startedAt>-<seed>` (`:29`, `:107-121`).
    `MODE_WORDS` has Basic and Advanced (`:193`).
- Deck building: `buildAdvancedDeck` takes unlocked-level due cards (`src/core/deck/deck.ts:126-129`) and new
  cards from `dealableSpots(unlocked)` pools, choosing a spot uniformly with `random.pick(open)` (`:122-135`).
  `dealableSpots(unlocked, filter)` already narrows by group and level (`src/core/deal/level-deal.ts:15-24`).
- Deck run: `useDeckRun` builds the record with `startDeckRecord(mode, size, now, seed)` (`src/ui/deck-run.ts:95-104`).
  The size comes from Settings (`:90-91`). It saves each answer before its feedback.
- The Advanced deck screen: `AdvancedDecks` (discard gate + "Another deck" remount) and `AdvancedDeck` (run,
  progress, End deck, card, feedback, summary) (`src/ui/AdvancedDrill.tsx:166-297`). The answer record mode is
  hard-coded `'advanced'` (`:241-242`) and the heading is "Advanced drill" (`:276`).
- `DiscardGate` reads `unfinished` once when it mounts (`src/ui/DiscardDeck.tsx:33-34`). Mounting it at Start
  therefore asks before any card is dealt.
- `ResumeDeck` picks Basic or else Advanced (`src/ui/ResumeDeck.tsx:19`).
- Today's Focus run: `FocusRun` stores answers in the background with deckId `focus-<startedAt>-<seed>` and has no
  deck record (`src/ui/FocusDrill.tsx:79-145`).
- `seatGroupOf` is a plain object lookup (`src/core/seat/seat-group.ts:16-31`), so `'__proto__'` must never reach it
  or `SEAT_GROUP_NAMES`. `dealableSpots` compares `seatGroupOf(spot.seat) === filter.group`. An unvalidated group
  matches no spot, so the deck would be empty (AC#6).
- Levels: 1 unopened, 2 limpers, 3 raise (`src/core/level/level.ts:10-17`). UTG+1 raise is drillable and UTG
  raise is not (`src/core/deal/advanced-deal.ts:11-17`). Late = CO, BTN.
- Locked tests touched: `src/ui/FocusDrill.drill.acceptance.test.tsx` [TASK-10.1] line 89 asserts the old deck id
  (Q-8). `e2e/layout-sweep.spec.ts` [23 owners incl. TASK-10.1] is additive only. Its TASK-10.1 entries (from
  `:2591`) still hold with a 20-card deck: 8 answers, 58 records, every bottom ≤ 625. The card now adds the
  progress line (~24 px). TASK-10.1 measured 577/595, so it should stay ≤ 625.
- Unlocked unit tests that stay valid: `deck-history.test.ts:38,51` reject `{...done, mode: 'focus'}` (no
  `filter` key, so still invalid). `resume.test.ts:143` "unknown mode" sets slot mode `focus` against a basic
  record (mode mismatch, so still null). The builder may rename that case to "mode of another record".
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/ui/deck-run.ts` → `useDeckRun`, `discardDeck`. Nothing deck-specific is rewritten.
  - `src/ui/AdvancedDrill.tsx` → `AdvancedDecks`/`AdvancedDeck`, given a Focus filter (D-1).
  - `src/ui/DiscardDeck.tsx` → `DiscardGate`. `src/ui/deck-view.tsx` → `DeckSummary`, `DeckProgress`, `EndDeck`.
  - `src/core/deal/level-deal.ts` → `dealableSpots(unlocked, filter)`. `src/core/focus/focus-filter.ts` →
    `spotFilterOf`, `hasFocusSpots`, `FOCUS_GROUPS`, `FOCUS_LEVELS`, `DEFAULT_FOCUS_FILTER`.
  - `src/core/deck/deck.ts` → `planDeck` via `buildAdvancedDeck`.
  - `e2e/support/seed-answers.ts` → `seedAnswers`. `readStoredAnswers` is the pattern for `readStoredDecks`.
  - `src/ui/deck-resume.acceptance.test.tsx:78-170` → the `launch`/`seedsOf`/`readStored` test pattern.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | `AdvancedDecks` and `AdvancedDeck` take an optional `filter?: FocusFilter`. With a filter, the mode is `'focus'`, the build is `buildFocusDeck`, the heading is "Focus drill", and records use mode `focus`. `AdvancedDecks` is exported for `FocusDrill`. `FocusRun` is deleted. | A separate `FocusDeck` copying ~80 lines | Everything else is the same machinery. A filter of `undefined` leaves Advanced exactly as it is, and its locked tests do not change. | no | n/a |
| D-2 | `buildFocusDeck(options, filter)` = `buildAdvancedDeck({ ...options, filter: spotFilterOf(filter) })`. `buildAdvancedDeck` gains optional `filter?: SpotFilter`, applied to the new-card pools (`dealableSpots(unlocked, filter)`) and to due/soonest eligibility (`inSpotFilter`). | A second builder | One copy of the REQ-025 rules. With no filter, the random draws are unchanged. | no | n/a |
| D-3 | `inSpotFilter(spot, filter)` is exported from `level-deal.ts` and used by `dealableSpots`. | Inline the check twice | One rule for "passes the Focus filter". | no | n/a |
| D-4 | Persisted format of the Focus deck record and slot. See Q-1. | see Q-1 | Persisted data | yes | Q-1 auto-accepted (recommended) |
| D-5 | Focus deck ids. See Q-2. | see Q-2 | Persisted value | yes | Q-2 auto-accepted (recommended) |
| D-6 | Resume / discard text, summary, filter display, discard timing, Progress counting. See Q-3 to Q-7. | see Q-3..Q-7 | User-visible | yes | Q-3..Q-7 auto-accepted (recommended) |
| D-7 | Re-pin of a locked TASK-10.1 assertion. See Q-8. | see Q-8 | Locked test | yes | Q-8 auto-accepted (recommended) |
| D-8 | The one e2e journey is AC#4 in one new sweep entry, which reuses the TASK-10.1 card state's `open`. | Resume or discard in e2e | AC#3, AC#5, AC#7 are covered fully in happy-dom with fake-indexeddb. AC#4 also gives the summary state its sweep checks. | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/deal/level-deal.ts` — export `inSpotFilter`. `dealableSpots` uses it.
- `src/core/deck/deck.ts` — `filter?` on `AdvancedDeckOptions`, and `buildFocusDeck`.
- `src/core/focus/focus-filter.ts` — `focusFilterFrom`, `focusDeckFilter`.
- `src/core/deck/deck-record.ts` — `DeckMode` adds `'focus'`, `filter` on Focus records, `startDeckRecord` filter
  argument.
- `src/core/deck/resume.ts` — Focus slots and records, `MODE_WORDS.focus = 'Focus'`.
- `src/core/deck/deck-history.ts` — `isDeckRecord` / `deckRecordsFrom` accept Focus records (normalised filter).
- `src/ui/deck-run.ts` — `filter?` option passed to `startDeckRecord`.
- `src/ui/AdvancedDrill.tsx` — `filter?` on `AdvancedDecks`/`AdvancedDeck` (D-1). Export `AdvancedDecks`.
- `src/ui/FocusDrill.tsx` — props `seeds?`, `deckSize?`, `resume?`. Start mounts `AdvancedDecks` with the filter.
  `FocusRun` is removed.
- `src/ui/ResumeDeck.tsx` — `mode === 'focus'` → `<FocusDrill resume={deck} />`.
- `src/core/deck/focus-deck.acceptance.test.ts` — new (SPEC-01, SPEC-02, SPEC-06).
- `src/ui/focus-deck.acceptance.test.tsx` — new, happy-dom (SPEC-03, SPEC-04, SPEC-05, SPEC-07).
- `src/core/focus/focus-filter.test.ts` — extended (SPEC-08).
- `src/core/deck/resume.test.ts` — extended: a Focus slot round trip and its text (SPEC-08).
- `src/ui/FocusDrill.drill.acceptance.test.tsx` [locked TASK-10.1] — one-line re-pin (Q-8).
- `e2e/layout-sweep.spec.ts` [locked, additive] — one entry before the closing `];` (SPEC-09).
- `e2e/support/seed-answers.ts` — `readStoredDecks(page)`.
- `README.md` — the Focus drill paragraph (`README.md:191-200`) and the Resume/discard paragraph (`:379-388`)
  (SPEC-10).

### Components, interfaces and data
```ts
// level-deal.ts
export function inSpotFilter(spot: SpotId, filter: SpotFilter): boolean; // level and group checks of dealableSpots
// deck.ts
export interface AdvancedDeckOptions extends BasicDeckOptions { readonly unlocked: readonly Level[]; readonly filter?: SpotFilter }
export function buildFocusDeck(options: AdvancedDeckOptions, filter: FocusFilter): AdvancedDeckCard[];
// focus-filter.ts (pure; never indexes an object by a stored string)
export function focusFilterFrom(value: unknown): FocusFilter;   // A-1
export function focusDeckFilter(unlocked: readonly Level[], filter: FocusFilter): FocusFilter; // A-4
// deck-record.ts
export type DeckMode = 'basic' | 'advanced' | 'focus';
export interface DeckRecord { /* existing 7 keys */ readonly filter?: FocusFilter } // present iff mode === 'focus'
export function startDeckRecord(mode, size, startedAt, seed, filter?: FocusFilter): DeckRecord;
//   RangeError('focus deck needs a filter') for focus without one; RangeError('only a focus deck has a filter')
//   for basic/advanced with one. Basic/Advanced output is unchanged (7 keys).
// resume.ts
export type ResumableDeck = Resumable<'basic', BasicDeckCard> | Resumable<'advanced', AdvancedDeckCard>
  | Resumable<'focus', AdvancedDeckCard>;   // focus record.filter is focusFilterFrom(stored filter)
```
- Stored Focus record (Q-1): `{ schemaVersion: 1, id: 'deck-<startedAt>-<seed>', mode: 'focus', filter: { group:
  'late', level: 2 }, size: 20, startedAt, endedAt: null, status: 'in-progress' }`. `'any'` is stored as `'any'`.
  The slot is unchanged except `mode: 'focus'`. Its cards are Advanced slot cards.
- `useDeckRun({ mode: 'focus', filter, ... })` passes `filter` to `startDeckRecord`.
- `FocusDrill({ seeds = nextAppSeed, deckSize, resume }: FocusDrillProps = {})`:
  - With `resume`: renders `<AdvancedDecks filter={resume.record.filter} resume={resume} seeds deckSize />`. There
    is no chooser. `DiscardGate` gets `resumed`, so it does not ask.
  - Otherwise: the chooser, unchanged. Start sets `chosen = focusDeckFilter(unlockedLevels(answers), filter)` and
    renders `<AdvancedDecks filter={chosen} seeds deckSize />`. Its `DiscardGate` mounts now and asks if a deck is
    unfinished (Q-6).
- `AdvancedDecks` "Another deck" remounts `AdvancedDeck` with the same `filter` prop (AC#4).

### Rules and algorithms
- `buildAdvancedDeck` with `filter`: pools are `dealableSpots(unlocked, filter)`. Eligible keys are
  `spot !== null && unlocked.includes(levelOf(spot.situation)) && inSpotFilter(spot, filter ?? {})`. Everything
  else is unchanged (due share 60%, new cards, soonest fill).
- Example (AC#1): unlocked [1,2,3], due BTN raise, CO limpers, UTG+1 raise. Late + 3 → filter
  `{ group: 'late', level: 3 }`. Only the BTN raise keys are eligible. New cards come from CO raise and BTN raise.
- `focusFilterFrom(v)`: not a plain object → `DEFAULT_FOCUS_FILTER`. Otherwise `group = FOCUS_GROUPS.find(g => g
  === own(v, 'group')) ?? 'any'` and `level = FOCUS_LEVELS.find(l => l === own(v, 'level')) ?? 'any'`, where
  `own` reads only own properties. So `{ group: '__proto__', level: 2 }` → `{ group: 'any', level: 2 }`,
  `{ group: 'Early', level: 3 }` → `{ group: 'any', level: 3 }`, `{ group: 'late', level: '2' }` →
  `{ group: 'late', level: 'any' }`, `null` → Any/Any.
- `focusDeckFilter(unlocked, f)` = `hasFocusSpots(unlocked, f) ? f : DEFAULT_FOCUS_FILTER`.
- Readers: a Focus record is valid with exactly the 7 keys plus `filter` and `mode === 'focus'`. The other field
  rules are unchanged. `deckRecordsFrom` and `resumableDeck` return it with `filter` replaced by
  `focusFilterFrom(filter)`. Basic/Advanced records with a `filter` key stay invalid. A Focus record without one
  also stays invalid.
- `unfinishedDeckText` for Focus: `Focus · 17 cards left` (Q-3).

### Error handling and configuration
- Invalid stored filter parts → `'any'` with no error (A-1). An invalid record or slot keeps the existing
  behaviour: it is dropped, or logs `Unfinished deck could not be resumed` (`resume.ts:172`).
- Deck size: the Settings value, read once at deck start (`deck-run.ts:90-91`).

## 6. Behaviour specification

### SPEC-01: Focus deck due cards pass the filter
- Verifies: AC#1, DoD#1
- Behaviour: Given unlocked `[1, 2, 3]`, `now = T` and schedules due at `T - 1` (box 1) for hands AA, KK and QQ in
  each of BTN raise, CO limpers and UTG+1 raise, When `buildFocusDeck({ size: 20, schedules, unlocked, now: T,
  seed: 5 }, { group: 'late', level: 3 })` runs, Then the cards with origin `due` are exactly the 3 BTN raise
  keys. No card in the deck has a CO limpers or UTG+1 raise key. Every card's spot is CO raise or BTN raise.
- Verification: acceptance `src/core/deck/focus-deck.acceptance.test.ts::a Late level 3 Focus deck includes the due BTN raise cards and no due CO limpers or UTG+1 raise cards`

### SPEC-02: New Focus cards pick the filtered spots uniformly
- Verifies: AC#2, DoD#1
- Behaviour: Given unlocked `[1, 2]` and empty schedules, When 1,000 decks are built with
  `buildFocusDeck({ size: 20, schedules: new Map(), unlocked: [1, 2], now: T, seed: i }, { group: 'late', level:
  'any' })` for i = 0..999, Then all 20,000 cards have origin `new`. Every spot is in {CO unopened, BTN unopened,
  CO limpers, BTN limpers}. Each of the 4 spots' counts is within 20% of 5,000 (4,000..6,000). The test ends with
  `}, 30_000);`.
- Verification: acceptance `src/core/deck/focus-deck.acceptance.test.ts::1,000 Late Any-level Focus decks deal new cards only in CO or BTN unopened or limpers, each within 20% of the uniform share`

### SPEC-03: Starting a Focus deck stores its record with mode and filter
- Verifies: AC#3, DoD#1
- Behaviour: Given `Date.now` mocked to T, a memory store, `StoredProgressProvider` answers = 50 Correct level-1
  Advanced records (MP unopened, AA, raise), so levels 1 and 2 are unlocked, and `<FocusDrill seeds={() => 4242} />`,
  When the learner checks Late and Level 2 and clicks Start, Then after settling `store.readDecks()` equals
  `[{ schemaVersion: 1, id: 'deck-<T>-4242', mode: 'focus', filter: { group: 'late', level: 2 }, size: 20,
  startedAt: T, endedAt: null, status: 'in-progress' }]`. `deckRecordsFrom` of that read returns it unchanged. The
  shown card's seat is "CO (Late)" or "BTN (Late)". The h1 is "Focus drill" and the progress reads "0 / 20".
- Verification: acceptance `src/ui/focus-deck.acceptance.test.tsx::starting a Late level 2 Focus deck stores a deck record with mode focus, the filter and status in progress`

### SPEC-04: Another deck keeps the filter
- Verifies: AC#4, DoD#1
- Behaviour: Given the SPEC-03 setup with `seeds` returning 11 then 12, and a started Late + Level 2 deck, When the
  learner answers card 1 with the first answer, clicks End deck, sees "Deck complete", and clicks "Another deck",
  Then:
  - the h1 is "Focus drill", the progress reads "0 / 20", and the seat is CO or BTN with an action line
    containing "limps";
  - after settling, `readDecks()` has 2 records. `deck-<T>-11` is `finished` and `deck-<T>-12` is `in-progress`.
    Both have mode `focus` and filter `{ group: 'late', level: 2 }`.
- Verification: acceptance `src/ui/focus-deck.acceptance.test.tsx::Another deck on a Late level 2 Focus summary starts a new Late level 2 Focus deck`

### SPEC-05: Resume deck offers and continues a Focus deck
- Verifies: AC#5, DoD#1
- Behaviour: Given fake-indexeddb, StorageGate + App with the focus route's Screen `<FocusDrill seeds={seedsOf(S)} />`,
  When the learner opens Focus drill, starts Late + Any unlocked level (level 1 only), answers 3 cards and
  continues each, then the app is relaunched on Home, Then "Resume deck" shows with detail
  "Focus · 17 cards left". When it is clicked, the h1 is "Focus drill", the progress reads "3 / 20" and the hole
  cards are those of card 4 of `buildFocusDeck({ size: 20, schedules: new Map(), unlocked: [1], now: T, seed: S },
  { group: 'late', level: 'any' })`.
- Verification: acceptance `src/ui/focus-deck.acceptance.test.tsx::a Focus deck closed after 3 answers shows Resume deck with Focus and 17 cards left and resumes at card 4`

### SPEC-06: A stored filter with an invalid seat group reads as no seat-group filter
- Verifies: AC#6, DoD#1
- Behaviour: Given stored JSON Focus records with filter `{ group: '__proto__', level: 1 }` and `{ group: 'Early',
  level: 1 }`, When each goes through `deckRecordsFrom([record])` and, with a valid 20-card Focus slot at position 3,
  `resumableDeck(slot, [record])`, Then neither throws. Both return the record with `filter` equal to
  `{ group: 'any', level: 1 }`. `resumableDeck` returns mode `focus` with 17 cards left and logs nothing.
  `focusFilterFrom` of each filter equals `{ group: 'any', level: 1 }`. `buildFocusDeck` with that result and
  unlocked [1] returns 20 cards.
- Verification: acceptance `src/core/deck/focus-deck.acceptance.test.ts::a stored Focus filter whose seat group is not a seat group is read as no seat-group filter without throwing`

### SPEC-07: The discard prompt comes before a Focus deck is dealt
- Verifies: AC#7, DoD#1
- Behaviour: Given a memory store holding an in-progress Advanced record and its slot at position 1 of 20, and
  `StoredProgressProvider` with that deck as `unfinished`, inside `<App />` at `#/focus`, When the learner clicks
  Start (Any + Any), Then the h1 is "Discard the unfinished deck?", the detail is "Advanced · 19 cards left", there
  is no "Your action" group, and `readDecks()` holds only the Advanced record.
  - When "Yes, discard it" is clicked, Then the Advanced record is `discarded` with `endedAt` set, a Focus record
    is `in-progress`, and a card shows.
  - In a second mount, when "No, keep it" is clicked, Then Home shows, "Resume deck" is offered, and `readDecks()`
    still holds only the in-progress Advanced record.
- Verification: acceptance `src/ui/focus-deck.acceptance.test.tsx::starting a Focus drill with an unfinished deck asks to discard it first, Yes starts the Focus deck and No keeps Resume deck`

### SPEC-08: Filter, record and resume units
- Verifies: AC#6, DoD#3
- Behaviour: The §5 `focusFilterFrom` and `focusDeckFilter` examples hold (`focusDeckFilter([1], { group: 'any',
  level: 2 })` is Any/Any). `startDeckRecord('focus', 20, T, 1)` throws `RangeError('focus deck needs a filter')`.
  `startDeckRecord('basic', 20, T, 1, DEFAULT_FOCUS_FILTER)` throws. A Focus record with an extra key, or a
  Basic record with `filter`, fails `isDeckRecord`. A Focus slot round-trips through JSON and `resumableDeck`, and
  `unfinishedDeckText` gives "Focus · 1 card left" at the last card. `buildAdvancedDeck` without a filter equals
  its output before this change for seeds 0..49 (`buildFocusDeck(…, DEFAULT_FOCUS_FILTER)` equals
  `buildAdvancedDeck(…)`). Pure-module line coverage stays ≥ 90%.
- Verification: unit `src/core/focus/focus-filter.test.ts::focusFilterFrom keeps only known groups and levels and focusDeckFilter falls back to Any`

### SPEC-09: Focus summary and Another deck in the real app, with the sweep checks
- Verifies: AC#4, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: A new sweep entry, "Focus deck summary, Late + Level 2". `open` runs the TASK-10.1 "Focus drill card,
  Late + Level 2" state's `open`, presses the first answer by Enter, waits for Continue, presses "End deck" by
  Enter, and waits for the "Deck complete" h1. The shared checks (axe, 44 px targets, no horizontal scroll, one
  origin) pass. `check` then asserts:
  - the "Another deck" bottom at 375x667 is ≤ 625;
  - after "Another deck" is pressed by Enter, the h1 is "Focus drill", `.deck-progress` reads "0 / 20", and the
    seat is "CO (Late)" or "BTN (Late)";
  - `readStoredDecks` (polled) returns 2 records with mode `focus` and filter `{ group: 'late', level: 2 }`, the
    first `finished` and the second `in-progress`.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Focus deck summary, Late + Level 2 passes the layout sweep`

### SPEC-10: README
- Verifies: DoD#7
- Behaviour: The Focus drill paragraph says that Start starts a Focus deck of the Settings size (progress,
  retries, End deck, summary) with due cards first and new cards, both limited to the filter. It says "Another
  deck" keeps the filter, the discard question comes after Start, and deck ids are `deck-<startedAt>-<seed>`. The
  "endless stream", the `focus-…` id and "come with TASK-7.12" go. The Resume paragraph names Focus
  ("Focus · N cards left").
- Verification: manual Read `README.md` Focus drill and Resume deck paragraphs.

### SPEC-11: Gates
- Verifies: DoD#2, DoD#3
- Behaviour: Lint (zero warnings, prettier check), typecheck, and `npm test` with coverage thresholds all pass.
  The existing TASK-10.1 sweep entries still pass with the deck (card and feedback bottom ≤ 625).
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e -- layout-sweep -g "Focus"`

## 7. Edge cases
- Invalid stored group or level, or a non-object filter: read as `'any'` (SPEC-06, SPEC-08, A-1).
- A Focus record without `filter`, or with extra keys: invalid, as today (SPEC-08).
- A valid but undealable filter (tampered locked level): Another deck uses Any/Any (A-4, SPEC-08).
- A choice with no spot at Start: Start is disabled, as today (TASK-10.1 Q-4).
- An unfinished deck when Start is pressed: discard prompt (SPEC-07). The Resume route never asks (`resumed`).
- Wrong answers: retries as in Advanced decks (shared `useDeckRun`). There is no Focus-specific rule.
- A write failure: the existing deck-run handling (`deck-run.ts:217-226`).
- Old Focus answers with `focus-…` ids: unchanged. They have no deck record, so deck history ignores them as
  points and still counts them in "Cards answered" (`deck-history.ts:99-106`), as today.
- An older app build reading a new Focus slot or record: it rejects them (logs, no resume, not on Progress) and
  does not crash. This needs no work.
- Concurrency (two tabs) and permissions: N/A, as for Advanced decks.

## 8. Security considerations
- Trust boundary: deck records and the unfinished slot read from IndexedDB, which another same-origin script or
  devtools could have edited. Validation:
  - exact key sets;
  - mode from a fixed list;
  - the filter normalised by `focusFilterFrom`, which compares with `Array.prototype.find` against fixed lists and
    reads only own properties. No stored string is used as an object key, so `'__proto__'` and similar values
    never reach `GROUP_OF`/`SEAT_GROUP_NAMES` (doc-18);
  - the existing card, seed and id checks in `resume.ts`.
  Readers never throw (SPEC-06).
- The filter is not rendered (Q-4, Q-5). If it ever is, it goes through React text, never `innerHTML`.
- No authn/authz, secrets or logging of user data. The existing fixed log messages stay.
- No new dependencies and no new origins (the sweep's `expectOnlyOrigin`).
- Randomness: `nextAppSeed` / `createRandom` for practice decks, which are not security-sensitive. Spot
  fairness is the uniform `random.pick` over the filtered pools, checked by SPEC-02.

## 9. Non-functional
- SPEC-02 builds 1,000 decks in the normal suite (fixed seeds) with a 30,000 ms timeout. That is about 20,000
  cards, the same order as the TASK-10.1 10,000-deal tests.
- Fit at 375x667, local bottom ≤ 625 (CI fonts ~31 px taller): Focus card and feedback (existing TASK-10.1
  entries), and the Focus summary's Another deck (SPEC-09).
- Touch targets ≥ 44x44: unchanged controls (End deck, Another deck, Start, discard buttons), checked by the
  sweep.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then Home → Focus drill → Late + Level 1 → Start → answer, End deck → Another deck.
  Close mid-deck and reopen to check Resume deck.
- New tests (path → SPEC ids):
  - `src/core/deck/focus-deck.acceptance.test.ts` → SPEC-01, SPEC-02, SPEC-06.
  - `src/ui/focus-deck.acceptance.test.tsx` → SPEC-03, SPEC-04, SPEC-05, SPEC-07.
  - `src/core/focus/focus-filter.test.ts`, `src/core/deck/resume.test.ts` (extended) → SPEC-08.
  - `e2e/layout-sweep.spec.ts` (one entry) → SPEC-09.
- Re-pin (Q-8): `src/ui/FocusDrill.drill.acceptance.test.tsx:89` [locked TASK-10.1], in "a Middle and Level 1
  Focus drill stores each answer with mode focus and the card's spot":
  `expect(R?.deckId).toMatch(/^focus-\d+-\d+$/);` becomes `expect(R?.deckId).toMatch(/^deck-\d+-\d+$/);`, and
  one line is added: `expect((await store.readDecks()).map((d) => (d as { id: string }).id)).toEqual([R?.deckId]);`.
  No assertion is dropped. Other locked tests checked and unchanged:
  - the same file's second test (one Start button, h1 "Focus drill", answers shown, chooser after Home);
  - `src/ui/FocusDrill.acceptance.test.tsx` [TASK-10.7] (chooser only);
  - `e2e/layout-sweep.spec.ts` TASK-10.1 entries (8 answers fit inside a 20-card deck);
  - `src/ui/deck-resume.acceptance.test.tsx` [TASK-7.6] and `src/ui/deck-discard.acceptance.test.tsx` [TASK-7.9]
    (Basic/Advanced texts unchanged);
  - `src/core/deck/deck.test.ts` [TASK-7.2] (`buildAdvancedDeck` without a filter is unchanged);
  - `src/core/deal/level-deal.test.ts` [TASK-5.7] (same `dealableSpots` output).
- Judge end-to-end: `npm run e2e -- layout-sweep -g "Focus"`. Then in `npm run dev` on a fresh profile:
  1. Start Blinds + Any and answer 2 cards. Every card is SB unopened.
  2. Go Home. Resume deck reads "Focus · 18 cards left". Resume it.
  3. End deck, then Another deck. The cards are still SB unopened.
  4. In devtools, set the slot's record `filter.group` to `'__proto__'` and reload. Resume deck still works.

## 11. Open questions
None — Q-1 to Q-8 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-7.12/qa.md`.
