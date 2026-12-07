# Spec: TASK-7.6 — Resume an unfinished deck from Home

Status: READY (approved 2026-12-07)
Task: TASK-7.6 · Parent/epic: TASK-7 (Review the deck) · Requirements: REQ-010.3, REQ-028.1, REQ-028.2 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
When the stored unfinished-deck slot holds a valid, in-progress deck with cards left, Home shows a "Resume deck"
entry with the deck's mode and cards left. Picking it rebuilds the same deck from the slot (base cards, retries,
position; no re-deal) and continues with the next unanswered card. Earlier answers come from the session, so the
progress count and the end summary cover the whole deck. The slot is validated on read (TASK-7.5 security note).

## 2. Scope
- In scope:
  - Pure `src/core/deck/resume.ts`: validate the raw slot plus its deck record and rebuild the deck (`ResumableDeck`).
  - Launch load also reads the `decks` store (`LoadedProgress.decks`), so the record's status can be checked.
  - Session tracking of the resumable deck in `StoredProgressProvider` (`unfinished`, `noteDeck`), updated by
    `useDeckRun` whenever it writes the slot, so Home is right after Back to Home without a relaunch.
  - Home "Resume deck" entry (Q-1); `#/resume` screen that mounts the mode's drill with `resume`.
  - `useDeckRun` `resume` option; `BasicDrill` / `AdvancedDrill` `resume` prop (first deck of the screen only).
  - Tests: acceptance AC#1–#5, unit, one e2e journey (AC#1), one additive layout-sweep state, README.
- Not doing (owner in brackets):
  - Asking whether to discard an unfinished deck when starting a new one; setting a record `discarded` [TASK-7.9].
  - End deck early [TASK-7.7]. Deck size from Settings [TASK-7.13]. Deck history on Progress [TASK-9.5].
  - Deleting or rewriting the slot or any deck record on read; any persisted-format, schema or DB-version change;
    a new `ProgressStore` method; new dependency, npm script, CI job or `*.slow.*` test.
  - Resuming lesson practice or the test-hook stream drills.
- Scope budget: files=22, lines=1250   (src ~330: resume 130, app-storage +8, stored-progress +25, StorageGate +6,
  deck-run +35, Basic/AdvancedDrill +20, Home +25, App +12, ResumeDeck 30, routes +2, deck +1, css +15;
  tests ~900: acceptance 380, resume unit 220, deck-drill +60, app-storage +25, e2e 140, sweep +25; README +15)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The deck seed for later retries is parsed from the record id `deck-<startedAt>-<seed>` (`src/core/deck/deck-record.ts:49-52`); the id's startedAt must equal the record's | yes | Retry suits use `retrySeed(deckSeed, k)` (`src/core/deck/retry.ts:27-35`); the id already carries the seed, so no format change | Store the seed in the slot (format change) |
| A-2 | The launch load reads `decks` with the other stores; a rejected `decks` read makes the load `unreadable`, as every other rejected read does (`src/storage/app-storage.ts:57-76`) | yes | One rule for every store | Hide Resume only |
| A-3 | Resumed cards get `origin: 'resumed'` (new member of `DeckCardOrigin`, `src/core/deck/deck.ts:19`); a retry copies its base card's origin. The slot does not store origin and no non-test code reads it | yes | Honest value, no format change | Reuse `'new'` |
| A-4 | Resume is the hash route `#/resume` (`RESUME_HREF` in `src/ui/routes.ts`), handled in `App` before `routeForHash`, not a `ROUTES` entry (the route table must equal the REQ-010.1 activities, `src/ui/routes.ts:52-81`). The screen snapshots the resumable deck at mount; with none it renders Home as an unknown URL does | yes | Keeps the locked route-table and Home tests valid | Query string on the mode route |
| A-5 | A resumed deck writes nothing at mount (the record and slot are already stored); later writes are as today: answer → schedule → slot, finished record on the last Continue | yes | Idempotent and avoids reordering the 7.4 D-4 chain | Re-put record and slot |
| A-6 | A slot prior action is valid when it is an array of at most 9 `{seat, kind}` objects (exactly those keys) with `seat` in `SEATS` in strictly ascending seat order and `kind` in `ACTION_KINDS`; Basic cards need `[]`. Its story is not re-checked against the spot | yes | Enough for safe rendering (text nodes only); re-deriving random stories is not possible | Classify the story and compare with the spot |
| A-7 | An invalid slot logs `console.error('Unfinished deck could not be resumed')` once per launch (no value echoed); a valid but finished / not-started slot logs nothing | yes | Diagnosable without leaking data | Silent |

## 3. Current system
- Slot format and builder: `UnfinishedDeck {schemaVersion 1, deckId, mode, cards: SlotCard[], position, retries:
  SlotRetry[]}`, `SlotCard {key, cards: [code, code], prior}` (`src/core/deck/deck-record.ts:27-47,84-101`).
  Written at deck start (position 0) and after each stored answer (`src/ui/deck-run.ts:93-100,123-136`). A finished
  deck leaves the slot at position = total and the record `finished` (TASK-7.4 Q-2, `src/ui/deck-run.ts:146-160`).
- The launch load already reads the slot raw: `LoadedProgress.unfinishedDeck` (`src/storage/app-storage.ts:15,54,90`);
  nothing uses it. `readDecks()` exists on both stores (`src/storage/progress-store.ts:42,234`, `memory-store.ts:28`).
- `useDeckRun` (`src/ui/deck-run.ts:34-187`): `played = playedCards(cards, retries)`, `index` = shown card,
  `answered = index + (pick ? 1 : 0)`, `total = played.length`; `answers` = the session's records with the deck's id
  plus this mount's (`:168-172`, the TASK-7.4 A-2 hook for resume).
- Session: `StoredProgressProvider` (`src/ui/stored-progress.tsx:26-61`), mounted by `StorageGate`
  (`src/ui/StorageGate.tsx:53-77`). Home reads `StoredAnswersContext` (`src/ui/Home.tsx:8-40`).
- Validation helpers: `parseCardKey` (`src/core/schedule/schedule.ts:51-61`), `SEATS` (`src/core/chart/chart.ts:38`),
  `ACTION_KINDS` (`src/core/prior-action/seat-action.ts:7`), `MAX_SEED` (`src/core/random/random.ts:5`),
  `MAX_RETRIES` (`src/core/deck/retry.ts:11`), `RANK_CHARS`/`SUIT_CHARS`/`makeCard` (`src/core/cards/cards.ts:10-22`).
  No card-code parser exists.
- Locked-test constraints: Home's activity links stay the only links in `nav[aria-label="Activities"]` and fresh
  installs show exactly the activity links (`src/ui/Home.activities.test.tsx`, `src/ui/App.routing.test.tsx:74-80`,
  `e2e/smoke.spec.ts:39-48`); `getByRole('link', {name: 'Basic drill'})` is substring-matched in e2e
  (`e2e/basic-drill-seed.spec.ts:95`), so the Resume link's accessible name must not contain a mode label.
- Tests: Vitest + happy-dom + fake-indexeddb; Playwright 375 × 667 projects; e2e answers with `press('Enter')`.
- Existing code to reuse:
  - `src/core/deck/retry.ts` → `playedCards`, `addRetry`, `DeckRetry`, `MAX_RETRIES`
  - `src/core/deck/deck-record.ts` → `DeckRecord`, `UnfinishedDeck`, `DECK_RECORD_VERSION`
  - `src/core/schedule/schedule.ts` → `parseCardKey`
  - `src/ui/deck-retry.acceptance.test.tsx`, `e2e/deck-summary.spec.ts`, `e2e/deck-storage.spec.ts` → `mount`,
    `settle`, `seedsOf`, `readStore`, `chartAnswerOf`, close-and-reopen pattern (copy; locked files are not imported)

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Home entry text and placement | see Q-1 | User-visible text | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-2 | Which slots offer Resume; what happens to an invalid or non-resumable slot | see Q-2 | Data discard | yes | Approved by Q-2 (auto-accepted, recommended) |
| D-3 | Starting a new deck while a resumable deck exists | see Q-3 | Data discard | yes | Approved by Q-3 (auto-accepted, recommended) |
| D-4 | Session tracking: `useDeckRun` calls `noteDeck` with the same state it writes to the slot (start, after each stored answer), so Home reflects the last write order of this session, not IndexedDB timing (tolerates SC-2) | Re-read the slot on each Home render (async) | Synchronous, no flash, no extra reads | no | n/a |
| D-5 | Validation lives in one pure function `resumableDeck(slot, decks)`; StorageGate calls it once per load | Validate inside the UI | Pure, fully unit-testable, 90% core coverage | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/deck/resume.ts` — new: `ResumableDeck`, `resumableDeck`, `resumableOf`, `cardsLeft`
- `src/core/deck/resume.test.ts` — new, unit
- `src/core/deck/deck.ts` — `DeckCardOrigin` gains `'resumed'` (A-3)
- `src/storage/app-storage.ts` — `LoadedProgress.decks`
- `src/storage/app-storage.test.ts` — unlocked: decks loaded / rejected
- `src/ui/stored-progress.tsx` — `unfinished`, `noteDeck`, prop `unfinished`
- `src/ui/StorageGate.tsx` — passes `resumableDeck(progress.unfinishedDeck, progress.decks)`
- `src/ui/deck-run.ts` — `resume` option, `noteDeck` calls
- `src/ui/BasicDrill.tsx`, `src/ui/AdvancedDrill.tsx` — `resume` prop to the first deck
- `src/ui/ResumeDeck.tsx` — new: the `#/resume` screen
- `src/ui/App.tsx` — `#/resume` handling (A-4)
- `src/ui/routes.ts` — `RESUME_HREF`
- `src/ui/Home.tsx` — the entry (Q-1)
- `src/ui/app.css` — `.resume-deck`
- `src/ui/deck-resume.acceptance.test.tsx` — new, acceptance AC#1–#5
- `src/ui/deck-drill.test.tsx` — unlocked: SPEC-08 cases
- `e2e/deck-resume.spec.ts` — new, the one e2e journey
- `e2e/layout-sweep.spec.ts` — one additive state (locked, owners §10)
- `README.md` — resume paragraph

### Components, interfaces and data
```ts
// src/core/deck/resume.ts (pure)
export type ResumableDeck =
  | { readonly mode: 'basic'; readonly record: DeckRecord; readonly seed: number; readonly cards: readonly BasicDeckCard[];
      readonly retries: readonly DeckRetry<BasicDeckCard>[]; readonly position: number }
  | { readonly mode: 'advanced'; …same with AdvancedDeckCard };
/** The stored deck to resume, or null unless every rule R1 holds (never throws). */
export function resumableDeck(slot: unknown, decks: readonly unknown[]): ResumableDeck | null;
/** In-session: the same value built from a run's state; null unless 1 <= position < cards + retries (Q-2). */
export function resumableOf<C>(record: DeckRecord, seed: number, cards: readonly C[], retries: readonly DeckRetry<C>[], position: number): ResumableDeck | null;
export function cardsLeft(d: ResumableDeck): number; // cards.length + retries.length - position
```
- `LoadedProgress.decks: readonly StoredValue[]` (`[]` in `EMPTY_PROGRESS`).
- `StoredProgressValue` gains `unfinished: ResumableDeck | null` and `noteDeck(d: ResumableDeck | null): void`
  (default context: `null`, no-op). Provider prop `unfinished?: ResumableDeck | null` (read once, default null).
- `useDeckRun` option `resume?: ResumableDeck` (same mode): `deck = {record, cards, seed}` from it, initial
  `retries` and `index = position`; no `seeds()`/`build` call, no mount writes (A-5). After each stored answer, next
  to the slot write: `noteDeck(resumableOf(record, seed, cards, nextRetries, position))`. The mount effect of a new
  deck calls `noteDeck(null)` alongside its slot write (position 0).
- `BasicDrill` / `AdvancedDrill` prop `resume?` → `BasicDecks`/`AdvancedDecks` pass it only while `deckNo === 0`.
- `ResumeDeck` (screen): `const { unfinished } = useContext(StoredProgressContext); const [deck] = useState(unfinished)`; renders
  `<BasicDrill resume={deck}/>` or `<AdvancedDrill resume={deck}/>`. `App`: on `#/resume` with a snapshot renders
  the back link + `ResumeDeck`; with none, Home.

### Rules and algorithms
- R1 `resumableDeck` returns a deck only when all hold (anything else → null, A-7 log):
  1. `slot` is a plain object with exactly the 6 keys; `schemaVersion === 1`; `mode` is `'basic'|'advanced'`;
     `deckId` matches `^deck-(\d{1,16})-(\d{1,10})$` with seed ≤ `MAX_SEED`.
  2. Exactly one entry of `decks` has `id === deckId`; it is a plain object with the 7 `DeckRecord` keys,
     `schemaVersion 1`, same `mode`, `size` in {10, 20, 30, 50}, `startedAt` equal to the id's, `endedAt === null`,
     `status === 'in-progress'`.
  3. `cards`: array, 1 ≤ length ≤ record.size, keys distinct.
  4. Each card (base or retry) is a plain object with exactly its keys; `key` passes `parseCardKey`, spot `null` iff
     Basic; `cards` is 2 distinct codes `^[2-9TJQKA][cdhs]$` whose ranks are the hand's first and second rank in
     order, same suit iff the hand ends in `s`; `prior` per A-6.
  5. `retries`: array of ≤ `MAX_RETRIES`; each `index` an integer, strictly ascending, 1 ≤ index <
     cards.length + retries.length; each retry's `key` equals some base card's key.
  6. `position`: integer, 1 ≤ position < cards.length + retries.length (Q-2).
- R2 Rebuild: codes → `makeCard(RANK_CHARS.indexOf(r), SUIT_CHARS.indexOf(s))`; Advanced cards get `spot` (the
  `DRILLABLE_SPOTS` object from `parseCardKey`), `prior`; origin per A-3. Retries become `{index, card}`.
- R3 Worked example (AC#3): base b1..b20, b2 Wrong, closed after card 3 → slot retries `[{index: 5, …b2}]`,
  position 3. Resume shows b4 with "3 / 21"; played order b4, b5, R(b2) at card 6; total 21.
- R4 Home entry (Q-1 Recommended), only when `unfinished !== null`, between the h1 and the Activities nav:
  `<p class="resume-deck"><a href="#/resume" aria-describedby="home-resume-detail">Resume deck</a>
  <span id="home-resume-detail">Advanced · 15 cards left</span></p>` — mode word "Basic" / "Advanced"; "1 card left"
  when one. Link ≥ 44 × 44 px.

### Error handling and configuration
- Invalid slot / record: no entry, A-7 log, stored values untouched (Q-2). Rejected `decks` read: `unreadable` (A-2).
- Write failures during a resumed deck: as today (logged; answer counts).
- No new setting or env var. New user-visible text only R4.

## 6. Behaviour specification

### SPEC-01: Relaunch shows Resume deck with mode and cards left
- Verifies: AC#1, AC#4
- Behaviour: Given StorageGate + App over fake-indexeddb with the Advanced route's `seeds` fixed to S, When 5 cards
  are answered with their chart answers, the tree is unmounted and a new StorageGate + App over a new
  `openProgressStore(factory)` opens Home, Then `.resume-deck a` has text "Resume deck", `href="#/resume"`, and its
  description element reads "Advanced · 15 cards left"; the Activities nav still holds only the 3 activity links.
- Verification: acceptance `src/ui/deck-resume.acceptance.test.tsx::after 5 answers and a relaunch Home shows Resume deck with Advanced and 15 cards left`

### SPEC-02: Resume continues with card 6, "5 / 20", earlier answers kept
- Verifies: AC#2
- Behaviour: Given SPEC-01's relaunched Home, When "Resume deck" is clicked, Then the h1 is "Advanced drill", the
  progress reads "5 / 20", the shown codes equal `buildAdvancedDeck({size: 20, schedules: new Map(), unlocked: [1],
  now: T, seed: S})[5]`'s, the store holds exactly 5 answers all with `deckId === deckId(T, S)`, and the decks store
  still has 1 record (no new deck). Answering card 6 stores a 6th answer with the same id and the slot position 6.
- Verification: acceptance `src/ui/deck-resume.acceptance.test.tsx::resuming shows card 6 of the same deck at 5 / 20 with the 5 earlier answers stored under its id`

### SPEC-03: A pending retry keeps its place after resume
- Verifies: AC#3
- Behaviour: Given a Basic deck (seeds S) where card 2 is answered Wrong, cards 1 and 3 with their tier, then a
  relaunch, When resumed, Then progress reads "3 / 21", cards 4 and 5 are base cards 4 and 5, card 6's codes equal
  `retryCard(deck[1], S, 0)`'s; played to the end with each card's tier, exactly 21 cards show and the summary reads
  "21 / 21". Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-resume.acceptance.test.tsx::a Wrong card 2 retry still comes after 3 other cards when resumed after card 3 and the total reads 21`

### SPEC-04: No Resume entry without a resumable deck
- Verifies: AC#4
- Behaviour: Given (a) a fresh install, (b) a Basic deck played to its summary then a relaunch, (c) a deck with 0
  answers then a relaunch, (d) a store whose slot is valid with position 5 but whose record is `finished`, When Home
  opens, Then no `.resume-deck` element and no "Resume deck" text exist. Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-resume.acceptance.test.tsx::Home shows no Resume deck on a fresh install, after a finished deck or for a finished record`

### SPEC-05: The resumed deck's summary covers all 20 answers
- Verifies: AC#5
- Behaviour: Given SPEC-02's resumed deck, When cards 6–20 are answered with their chart answers and the last
  Continue pressed, Then "Deck complete" shows "20 / 20" with Correct "20" and Accuracy "100.0% (0 Acceptable)", the
  stored record is `finished`, and after "Home" no Resume entry shows. Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-resume.acceptance.test.tsx::a resumed deck played to its last card summarises all 20 answers including the 5 from before closing`

### SPEC-06: e2e journey: close, relaunch, resume, finish
- Verifies: AC#1, AC#2, AC#5, DoD#6
- Behaviour: Given the page clock fixed at `Date.UTC(2026, 0, 1)` and the expected deck `buildAdvancedDeck({size:
  20, schedules: new Map(), unlocked: [1], now: FIXED, seed: clockSeed(FIXED)})`, When 5 cards are answered with
  `press('Enter')` (chart answers), the page is closed and a new page in the same context opens `/`, Then Home shows
  link "Resume deck" described as "Advanced · 15 cards left"; after clicking it "5 / 20" shows and the codes equal
  deck[5]'s; the raw `answers` store holds 5 records with the deck id; after the remaining 15 the summary reads
  "20 / 20", Correct "20"; Home then has no "Resume deck"; every request went to `http://localhost:4173`.
  `test.setTimeout(60_000)` as in `e2e/deck-summary.spec.ts`.
- Verification: acceptance `e2e/deck-resume.spec.ts::an Advanced deck closed after 5 answers resumes at card 6 from Home and its summary covers all 20`

### SPEC-07: Slot validation and rebuild rules
- Verifies: AC#4, DoD#3
- Behaviour: `resumableDeck` returns the deck for a valid slot built by `unfinishedDeckOf` (Basic and Advanced,
  with retries) whose cards/retries deep-equal the originals except `origin` (A-3) and whose `seed` is S; returns
  null for each single violation of R1 1–6 (e.g. retries descending, an index ≥ total, 6 retries, a retry key not in
  the deck, key `basic:AKx`, codes `Ah Kh` for `AKo`, `Kh Ah` for `AKo`, duplicate codes, a Basic card with a prior,
  prior seat out of order, record missing / `finished` / `discarded` / other mode / mismatched startedAt, position 0
  or = total, extra key, non-object), never throws on arbitrary JSON. `resumableOf` and `cardsLeft` per §5.
- Verification: unit `src/core/deck/resume.test.ts`

### SPEC-08: Session tracking and resumed-run edge cases
- Verifies: AC#2, AC#4
- Behaviour: Inside a memory-store provider: after 1 answer and Back to Home, Home shows "Resume deck" ("Basic · 19
  cards left") without a relaunch; opening Basic drill again (Q-3) hides it until the new deck has an answer; a
  resumed run writes no record or slot at mount; the resumed deck's finished record keeps its `startedAt`; "Another
  deck" after a resumed deck starts a new deck (new id, position 0); `#/resume` with nothing to resume shows Home; a
  failed answer write during a resumed deck leaves `unfinished` unchanged.
- Verification: unit `src/ui/deck-drill.test.tsx::resuming a deck`

### SPEC-09: The launch load reads deck records
- Verifies: AC#1
- Behaviour: `loadProgress` returns `decks` equal to `readDecks()`; a rejected `readDecks` yields `unreadable` (A-2);
  the in-memory fallback returns `[]` for a new store.
- Verification: unit `src/storage/app-storage.test.ts::the launch load includes the stored deck records`

### SPEC-10: Full suites, lint, typecheck, Prettier, coverage
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Every unit, acceptance and e2e test passes with zero lint/type/format warnings; `src/core/**` ≥ 90%
  lines, overall ≥ 70%. Every locked test passes unedited except the additive sweep state.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e`

### SPEC-11: Home with the Resume entry passes the layout sweep
- Verifies: DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: One state appended to `SWEEP_STATES`: "Home, Resume deck" — `goto('/')`, Basic drill, press Premium,
  wait for the status, Back to Home, expect link "Resume deck" visible. Check: the link has accessible description
  "Basic · 19 cards left", `expectInView(page, '.resume-deck a', name)`. Shared checks: zero axe violations, no
  horizontal scroll 320–1440, controls ≥ 44 × 44, one origin. No existing entry or helper changes.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts`

### SPEC-12: README describes resuming
- Verifies: DoD#7
- Behaviour: README's drill/storage text says Home shows "Resume deck" with mode and cards left while a valid
  in-progress deck has at least one answer and cards left; resuming continues from the stored card list; an invalid
  slot is ignored and left in place; a new deck replaces the slot; names `e2e/deck-resume.spec.ts`.
  `tests/readme.test.ts` passes.
- Verification: command `grep -n "Resume deck" README.md && grep -n "deck-resume.spec.ts" README.md && npx vitest run tests/readme.test.ts`

## 7. Edge cases
- Pending retries, retries at the end, 5 retries reached before closing: SPEC-03, SPEC-07 (rebuild + `addRetry`
  continues with ordinal = retries.length).
- Finished deck, 0 answers, record finished with a lagging slot (failed last slot write or SC-2 race), discarded
  record (TASK-7.9): SPEC-04, SPEC-07.
- Corrupt / hostile slot or record: SPEC-07; the app still loads (no Reset prompt for a bad slot).
- New deck while one is resumable: Q-3, SPEC-08. Another deck after a resumed one: SPEC-08.
- Reload while on `#/resume`: resumes again from the latest slot; with none, Home (A-4, SPEC-08).
- Earlier answer whose write failed: not stored, so the slot was not advanced for it; resume re-shows that card.
- Two tabs: last slot writer wins (TASK-7.15); each tab's Home reflects its own session. N/A beyond that.

## 8. Security considerations
- Trust boundary: the slot and deck records read from IndexedDB at launch. `resumableDeck` validates every field
  (R1) before any value reaches state or the DOM; it never throws and never echoes values into logs (A-7). Hand,
  seat and codes are re-derived from validated keys/codes; rendering stays React text nodes.
- Retry count capped at `MAX_RETRIES`, card count at the record size (≤ 50), prior at 9 entries: bounded work.
- No data is deleted or rewritten on read (Q-2). No new origin (SPEC-06, SPEC-11). No new dependency. Randomness:
  unchanged seeded sources; the seed is parsed, not drawn. Authn/authz, secrets: N/A.

## 9. Non-functional
- `resumableDeck` is O(cards + retries) once per launch; `readDecks` adds one `getAll` (~150 B per deck).
- Vitest tests playing 20+ cards end with `}, 30_000);`. No slow-tagged test. One new e2e journey (375 × 667 only).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, open http://localhost:5173/limitflash/ → Advanced drill, answer 5 cards, close the tab,
  reopen: Home shows "Resume deck" · "Advanced · 15 cards left"; pick it → "5 / 20".
- E2E command: `npm run e2e`
- New tests: `src/ui/deck-resume.acceptance.test.tsx` → SPEC-01..05; `e2e/deck-resume.spec.ts` → SPEC-06;
  `src/core/deck/resume.test.ts` → SPEC-07; `src/ui/deck-drill.test.tsx` → SPEC-08 (unlocked);
  `src/storage/app-storage.test.ts` → SPEC-09 (unlocked).
- Locked re-pins (owners from `locked_tests`; no assertion dropped):
  - `e2e/layout-sweep.spec.ts` [TASK-2.1, 2.7, 2.9, 3.1, 3.3, 3.5, 3.6, 3.7, 3.8, 4.1, 5.8, 6.1, 6.2, 6.3, 6.5, 6.6]:
    additive only (SPEC-11).
  - Checked and not edited: `src/ui/Home.activities.test.tsx` [TASK-2.9], `src/ui/App.routing.test.tsx` [TASK-2.1],
    `e2e/smoke.spec.ts` [TASK-1.1, 2.2, 3.1, 4.1, 5.8] (no provider / fresh install → no entry);
    `src/ui/Home.start-here.test.tsx` [TASK-3.5] (entry outside the nav, no h1, no `.start-here`);
    `e2e/basic-drill-seed.spec.ts` [TASK-4.2], `e2e/drills-without-lessons.spec.ts` [TASK-3.9],
    `e2e/offline.spec.ts` [TASK-2.4] (link name "Resume deck" never matches a mode label; 0-answer decks show no
    entry); `src/storage/app-storage.acceptance.test.ts`, `src/ui/StorageGate.test.tsx` [TASK-2.7] (compare fields,
    not whole `LoadedProgress`); `src/ui/deck-*.acceptance.test.tsx` [TASK-7.3, 7.4, 7.5, 7.15] (optional props).
- Judge scenario: `npm run build && npm run preview -- --port 4173`, open http://localhost:4173/limitflash/ →
  Advanced drill, answer 5, close the tab, reopen: "Resume deck" with "Advanced · 15 cards left"; resume → "5 / 20",
  play to the end → summary "20 / 20"; Home has no Resume entry. DevTools: edit `progress/unfinishedDeck` to give a
  retry index 99 and reload → no entry, app loads normally, value unchanged.

## 11. Open questions
None — Q-1..Q-3 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-7.6/qa.md`.
