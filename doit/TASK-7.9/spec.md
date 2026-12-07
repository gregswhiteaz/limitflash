# Spec: TASK-7.9 — Choose to discard an unfinished deck when starting a new one

Status: READY (approved 2026-12-07)
Task: TASK-7.9 · Parent/epic: TASK-7 (Review the deck) · Requirements: REQ-028.3, REQ-057.2 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
When a learner opens Basic drill or Advanced drill while the session holds an unfinished deck (the one Home offers
to resume), the drill screen first asks "Discard the unfinished deck?". It does not deal a card or write anything
first. Yes stores the old deck record as `discarded` and starts the new deck at "0 / 20", and the new deck replaces
the slot. The old deck's answers stay stored and keep counting. No changes nothing and goes back to Home, which still
shows "Resume deck". This supersedes TASK-7.6 Q-3, where a new deck silently replaced the slot.

## 2. Scope
- In scope:
  - `DiscardGate` (new `src/ui/DiscardDeck.tsx`). It wraps the first deck of `BasicDecks`/`AdvancedDecks` and shows
    the question in-page while an unfinished deck exists at screen open (Q-1). The Yes and No handlers are part of it.
  - `discardDeck` in `src/ui/deck-run.ts`: writes the discarded record on the screen's shared chain.
  - `unfinishedDeckText` in `src/core/deck/resume.ts`. It holds the "<Mode> · <n> cards left" words, now shared by
    Home and the question.
  - First-card tap guard after Yes (A-4). The guard CSS for the question buttons. README.
  - Tests: one new acceptance file, one new unit file, `resume.test.ts` cases, one additive layout-sweep state, and
    step-only re-pins of 3 locked tests and 2 unlocked unit tests (§10).
- Not doing (owner in brackets):
  - Asking in Focus drills [TASK-7.12 reuses `DiscardGate`], lesson practice, or the test-hook stream drills
    (`seed`/`hands`/`card` props). None of these is a deck today.
  - Marking older orphan records. TASK-7.6 left replaced decks `in-progress` with no slot, and 0-answer decks
    replaced without a question stay that way too (A-6). They are not rewritten, migrated or deleted.
  - A modal/`<dialog>`, a confirmation on End deck or Another deck, and resuming from the question.
  - Any persisted-format, schema or DB-version change, new `ProgressStore` method, dependency, npm script, CI job or
    `*.slow.*` test. A new e2e journey (Lean CI): the re-pinned `e2e/drills-without-lessons.spec.ts` already walks AC#1/#2
    in Chromium and WebKit, and the sweep renders the screen.
- Scope budget: files=16, lines=800   (src ~125: DiscardDeck.tsx 75, deck-run +12, BasicDrill +8, AdvancedDrill +8,
  Home ±6, resume.ts +10, app.css +5; tests ~660: acceptance 300, unit 280, resume.test +20, sweep +40, re-pins ~15;
  README +8)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The discarded record gets `status: 'discarded'` and `endedAt: Date.now()` at the Yes press. Other fields are unchanged | yes | REQ-057.2 names only the status. But the deck does end then, and `endedAt` is the record's end time (`deck-record.ts:22-23`). TASK-9.5 plots finished decks only | Keep `endedAt: null` |
| A-2 | Opening `#/basic` or `#/advanced` directly (deep link, reload) with an unfinished deck asks the same question. No goes to Home (`#/`) here too | yes | One rule for every way of opening a drill. Home is the screen that offers Resume | Go back in history |
| A-3 | For `TAP_GUARD_MS` (500 ms) after the question mounts, its two buttons ignore pointer taps (`useTapGuard` + `isGuardedTap`, CSS `pointer-events: none`). Keyboard activation always works | yes | Without this, the second tap of a double-tap on Home's drill link could land on "Yes, discard it". Same guard as TASK-6.10/6.11/6.12 | No guard |
| A-4 | After Yes, the new deck's first card has its answers guarded for `TAP_GUARD_MS` (`guardFirstCard` on Basic, `guardAnswers` on Advanced) | yes | A double-tap on Yes must not answer card 1 | No guard |
| A-5 | If the discard write fails, the error is logged once ("Deck progress could not be saved", `logDeckError`) and the new deck still starts. The old record stays `in-progress`. The new deck's slot write replaces the slot, so the old deck is not offered again | yes | Same handling as every other deck write (TASK-7.4 A-4) | Block the new deck |
| A-6 | Only a resumable deck (≥ 1 answer, ≥ 1 card left; `unfinished` non-null) asks. A 0-answer deck is replaced without a question and its record stays `in-progress`, as it is today | yes | Matches TASK-7.6 Q-2: Home offers no Resume for it and no answer is lost. "Home still shows Resume deck" (AC#4) presumes a resumable deck | Ask for any in-progress record |
| A-7 | The gate reads `unfinished` once, when the drill screen mounts. "Another deck" never asks, because the previous deck has ended and `unfinished` is null. The screen's own running deck never triggers it | yes | The question is about opening a drill. `unfinished` changes as the deck plays (`deck-run.ts:189`) | Re-check on every render (wrong: the running deck would ask) |

## 3. Current system
- What counts as unfinished: `StoredProgressContext.unfinished` (`src/ui/stored-progress.tsx:16-19,62`). At launch
  it comes from `resumableDeck(slot, decks)` (`src/core/deck/resume.ts:165-170`). That returns null for no slot, a
  `finished` or `discarded` record (`:124`), position 0 or position = total (`:155-156`). In session it comes from
  `noteDeck(resumableOf(...))` after each stored answer (`src/ui/deck-run.ts:189`; null unless 1 ≤ position < total,
  `resume.ts:173-182`). A new deck's mount sets it to null (`deck-run.ts:122`), and so does End deck (`:152`). So a
  non-null `unfinished` means a resumable deck with a valid in-progress record (A-6). An orphan `in-progress` record with
  no slot pointing at it (TASK-7.6 Q-3) cannot make it non-null, because only the slot is read.
- When a deck is dealt and written: `useDeckRun` builds the deck in its `useState` initialiser, calling `seeds()`
  and `build` (`deck-run.ts:75-94`). Its mount effect calls `noteDeck(null)`, then `putDeck(record)` and
  `writeSlot(slot at 0)` on `chain.current` (`:118-127`). So "before dealing any card" (AC#1) means `BasicDeck`/
  `AdvancedDeck` must not mount while the question shows. The gate sits in `BasicDecks` (`src/ui/BasicDrill.tsx:51-72`)
  and `AdvancedDecks` (`src/ui/AdvancedDrill.tsx:160-184`), which own the shared `chain` ref.
- Resume route: `ResumeDeck` passes `resume={deck}` (`src/ui/ResumeDeck.tsx:19`). The Decks components pass it only
  to deck 0 (`BasicDrill.tsx:67`, `AdvancedDrill.tsx:179`). If `resume !== undefined`, the gate never asks.
- The slot: the new deck's existing mount write replaces it (`deck-run.ts:125`). This task adds no slot write.
  A slot left pointing at a discarded record (write race, §7) is not resumable (`resume.ts:124`).
- The answers are never deleted. The session's answers (`StoredAnswersContext`, `stored-progress.tsx:49-61`) feed
  levels (`AdvancedDrill.tsx:201,209`) and schedules, so the discarded deck's answers keep counting with no change.
- Home's resume text: `MODE_WORDS` and the template at `src/ui/Home.tsx:10,17,29`. Pinned by locked
  `deck-resume.acceptance.test.tsx:191,233` and the sweep state `e2e/layout-sweep.spec.ts:1243-1248`, so the words
  must stay identical.
- Confirmation pattern: StorageGate's "Reset progress?" has an h1 with `tabIndex={-1}`, focused on mount, and a button
  row (`src/ui/StorageGate.tsx:46,113-139`). `DeckComplete` focuses its h1 the same way (`src/ui/deck-view.tsx:28-41`).
  `.deck-actions` gives a wrapping row of buttons at least 44 × 44 (`src/ui/app.css:347-361`). The tap guard is in
  `src/ui/tap-guard.ts:9-37`, with CSS at `app.css:154-158`. `TAP_GUARD_MS = 500` (`src/ui/Feedback.tsx:36`).
- Navigation: `App` re-renders on `hashchange` (`src/ui/App.tsx:10-20`). On a drill route it renders the "Back to
  Home" link before the screen (`:28-36`). Setting `window.location.hash = '#/'` fires `hashchange` in happy-dom (probed)
  and in browsers. Every drill link is on Home (`Home.tsx:33-52`, `routes.ts:17-21`), so "stays where they were"
  (story) means Home.
- Tests: Vitest + happy-dom + fake-indexeddb. `el.click()` dispatches `detail: 0` in happy-dom (probed), so the tap
  guards never block jsdom clicks. The StorageGate + App harness is `launch`/`settle`/`seedsOf`/`answer`/`readStored`
  (`src/ui/deck-resume.acceptance.test.tsx:61-170`). The `inProvider` memory-store harness is
  `src/ui/deck-drill.test.tsx:133-140`. The Playwright sweep is `SWEEP_STATES` in `e2e/layout-sweep.spec.ts`.
- Locked-test probe: I ran the suite with a throw added where the gate would show. Exactly 3 jsdom tests open a
  drill with an unfinished deck: `deck-drill.acceptance.test.tsx` "one more Correct level-1 answer…" [TASK-7.15],
  `deck-retry.acceptance.test.tsx` "a level-1 retry answered Correct…" [TASK-7.5], and the unlocked `deck-drill.test.tsx`
  "a card answered Wrong is due first…" and "resuming a deck". All other 594 tests were unaffected. In e2e, only
  `e2e/drills-without-lessons.spec.ts` [TASK-3.9] answers a card and then opens another drill in the same profile
  (`:47-55`). Every other spec opens a single drill, opens again after a finished deck (`deck-end.spec.ts:82`,
  `basic-drill-seed.spec.ts:94`), or relaunches to Home / Resume deck only.
- Existing code to reuse:
  - `src/core/deck/resume.ts` → `cardsLeft` for the detail text; `ResumableDeck.record` is the record to discard
  - `src/ui/deck-run.ts` → `logDeckError` and the `chain.current = chain.current.then(...).catch(logDeckError)` pattern (`:142`)
  - `src/ui/tap-guard.ts` → `useTapGuard`, `isGuardedTap`; `BasicCardView.guardFirstCard`, `AdvancedCardView.guardAnswers`
  - `src/ui/deck-view.tsx` → the focus-heading pattern of `DeckComplete`; the `.deck-actions` CSS
  - `src/ui/deck-resume.acceptance.test.tsx` → harness helpers (copied; locked files are not imported)
  - `e2e/layout-sweep.spec.ts` → the "Home, Resume deck" state's steps (`:1224-1242`), copied into the new state

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Question screen form, text, button labels, order and focus | see Q-1 | User-visible text and UX | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-2 | No sets `location.hash = '#/'` (Home) and writes nothing. Home shows "Resume deck" because `unfinished` is unchanged | Stay on the question; open `#/resume` | The story says "stays where they were (Home still offers Resume deck)", and every drill link is on Home (§3) | no | n/a (story) |
| D-3 | The trigger is `unfinished !== null` at screen mount and no `resume` prop (A-6, A-7) | Any `in-progress` record in `decks` | Uses the validated value Home already shows. Orphan TASK-7.6 records can never trigger it | no | n/a (codebase) |
| D-4 | Yes appends the discard `putDeck` to the screen's `chain.current` before the new deck mounts. Order on the chain: discarded record, then the new record, then the new slot | Write the discard outside the chain | Keeps the TASK-7.4 D-4 serial order, so the slot write always comes after the discard | no | n/a |
| D-5 | No new e2e journey. The re-pinned TASK-3.9 journey covers Basic answered → Advanced → Yes in a real browser, and one sweep state renders the question | A new discard e2e | Lean CI | no | n/a |
| D-6 | `unfinishedDeckText(deck)` moves Home's words into `resume.ts`, and Home uses it with byte-identical output | Duplicate the template | One source of the words. Pure and unit-tested | no | n/a |

## 5. Design

### Files to create / modify
- `src/ui/DiscardDeck.tsx` — new: `DiscardGate` and its `DiscardQuestion` view.
- `src/ui/deck-run.ts` — export `discardDeck(store, record, chain)`.
- `src/core/deck/resume.ts` — export `unfinishedDeckText(deck)`.
- `src/ui/Home.tsx` — use `unfinishedDeckText` (output unchanged).
- `src/ui/BasicDrill.tsx` — `BasicDecks` wraps deck 0 in `DiscardGate`; `BasicDeck` takes `guardFirst` → `BasicCardView guardFirstCard`.
- `src/ui/AdvancedDrill.tsx` — same; `AdvancedDeck`'s `continued` state starts at `guardFirst`.
- `src/ui/app.css` — `.discard-actions[data-tap-guard] { pointer-events: none; }`.
- `README.md` — replace "Opening a drill starts a new deck as before, which replaces the slot." (`README.md:266`).
- `src/ui/deck-discard.acceptance.test.tsx` — new, SPEC-01..06.
- `src/ui/deck-discard.test.tsx` — new, SPEC-07.
- `src/core/deck/resume.test.ts` — `unfinishedDeckText` cases (SPEC-08).
- `e2e/layout-sweep.spec.ts` — one appended `SWEEP_STATES` entry (SPEC-10).
- `e2e/drills-without-lessons.spec.ts`, `src/ui/deck-drill.acceptance.test.tsx`, `src/ui/deck-retry.acceptance.test.tsx`
  (locked) and `src/ui/deck-drill.test.tsx` — step-only re-pins (SPEC-09).

### Components, interfaces and data
- `unfinishedDeckText(deck: ResumableDeck): string` returns ``${'Basic'|'Advanced'} · ${n} ${n === 1 ? 'card' : 'cards'} left``,
  where `n = cardsLeft(deck)`. Pure. Examples: "Basic · 16 cards left", "Advanced · 1 card left".
- `discardDeck(store: ProgressStore, record: DeckRecord, chain: RefObject<Promise<void>>): void` sets
  `chain.current = chain.current.then(() => store.putDeck({ ...record, status: 'discarded', endedAt: Date.now() })).catch(logDeckError)`.
- `DiscardGate({ resumed, chain, children }: { readonly resumed: boolean; readonly chain: RefObject<Promise<void>>;
  readonly children: (discarded: boolean) => ReactNode }): JSX.Element`
  - It reads `{ store, unfinished }` from `StoredProgressContext`. `const [pending, setPending] = useState(() => resumed ? null : unfinished)`
    is read once (A-7). `const [discarded, setDiscarded] = useState(false)`.
  - If `pending === null`, it renders `children(discarded)`. Otherwise it renders `DiscardQuestion` for `pending`.
  - Yes: `if (store !== null) discardDeck(store, pending.record, chain); setPending(null); setDiscarded(true);`
    (D-4). It makes no other write and no `noteDeck` call (the new deck's mount sets null).
  - No: `window.location.hash = HOME_HREF;`. It writes nothing and does not call `seeds`.
- `DiscardQuestion` (Q-1 recommended) renders, in DOM order:
  `<h1 tabIndex={-1}>Discard the unfinished deck?</h1>`, focused on mount;
  `<p className="discard-detail">{unfinishedDeckText(deck)}</p>`;
  `<div className="deck-actions discard-actions">` holding `<button>No, keep it</button>` and then
  `<button>Yes, discard it</button>`, both `type="button"`. `useTapGuard(ref, true)` is on the div, and each handler
  is skipped when `isGuardedTap(event)` (A-3). There is no `role="dialog"`, no `<dialog>`, and no `.deck-progress`,
  hole cards or End deck. `App`'s "Back to Home" link stays above it.
- `BasicDecks`: `<DiscardGate resumed={resume !== undefined} chain={chain}>{(discarded) => <BasicDeck … guardFirst={discarded && deckNo === 0} />}</DiscardGate>`.
  `AdvancedDecks` does the same. `BasicDeck` passes `guardFirstCard={guardFirst}` to `BasicCardView`. In `AdvancedDeck`,
  `useState(guardFirst)` replaces `useState(false)` for `continued`. Test-hook stream drills are untouched.

### Rules and algorithms
- R1 Ask iff the screen is a deck screen (no `seed`/`hands`/`card` hook), `resume` is undefined, and `unfinished` was
  non-null at mount. Modes do not matter: Basic→Advanced, Basic→Basic, Advanced→Basic and Advanced→Advanced all ask.
- R2 While asking: `seeds` is not called, `build` is not called, no store method is called, and `noteDeck` is not
  called. Example (AC#1): Basic deck S with 4 answers → Home → Advanced drill. The h1 reads "Discard the unfinished
  deck?" and the detail reads "Basic · 16 cards left". `decks` holds 1 record and the slot is `{deckId: deck-T-S, position: 4}`.
- R3 Yes: the chain gets `putDeck(discarded)`, then the new deck's own `putDeck(new)` and `writeSlot(new, 0)`.
  The screen shows "Advanced drill" at "0 / 20". No summary ("Deck complete") is rendered at any point. The 4 answer
  records are unchanged. `unfinished` becomes null (new deck mount), so Home shows no Resume deck.
- R4 No: the hash becomes `#/` and Home renders with "Resume deck" and "Basic · 16 cards left". `decks`, the slot and
  `answers` are byte-identical to before. Opening a drill again asks again.

### Error handling and configuration
- A rejected discard `putDeck` is logged by `logDeckError` ("Deck progress could not be saved"), and the deck still
  starts (A-5). The text is fixed and comes from the code, so no stored value is echoed into the UI. No configuration.

## 6. Behaviour specification
Harness for SPEC-01..06: `StorageGate` + `App` over a fresh `IDBFactory`, `Date.now()` mocked to T, and drill routes
with a shared, counting `seedsOf(S, S2, …)`, as in `deck-resume.acceptance.test.tsx:130-150`. "Basic deck with 4
answers" means: launch at `#/basic`, answer cards 1–4 of `buildBasicDeck({size: 20, schedules: new Map(), now: T, seed: S})`
with their tiers (all Correct, no retry), and continue each. Labels are Q-1's recommended ones. Each test that plays
cards ends with `}, 30_000);`.

### SPEC-01: An unfinished Basic deck makes Advanced drill ask before dealing
- Verifies: AC#1, DoD#1
- Behaviour: Given a Basic deck with 4 answers and then "Back to Home" (in session), When "Advanced drill" is clicked,
  Then `location.hash` is `#/advanced`, the h1 is "Discard the unfinished deck?" and it is `document.activeElement`.
  The detail reads "Basic · 16 cards left". The buttons are exactly ["No, keep it", "Yes, discard it"]. There are no
  hole cards, no `.deck-progress`, no "Your action" group and no "End deck". `seeds` was called once (Basic only). The
  stored `decks` holds 1 record, the slot has `deckId: deckId(T, S)` and `position: 4`, and there are 4 answers.
  The same holds after unmounting and relaunching on the same factory at Home, then clicking "Advanced drill" (the
  launch-loaded path).
- Verification: acceptance `src/ui/deck-discard.acceptance.test.tsx::with an unfinished Basic deck opening Advanced drill asks "Discard the unfinished deck?" before dealing any card`

### SPEC-02: Yes starts the new deck with no summary and keeps the answers
- Verifies: AC#2, DoD#1
- Behaviour: Given SPEC-01's question (in session), When "Yes, discard it" is clicked, Then no h1 "Deck complete" and
  no `dl.deck-summary` appear (checked right after the click and after `settle()`). The h1 is "Advanced drill", the
  progress reads "0 / 20", and the shown hole cards are card 1 of `buildAdvancedDeck({size: 20, schedules: <session>,
  unlocked: [1], now: T, seed: S2})`. The store holds exactly the 4 answers, all with `deckId(T, S)`. The slot is
  `{deckId: deckId(T, S2), position: 0}`. After "Back to Home", Home shows no "Resume deck".
- Verification: acceptance `src/ui/deck-discard.acceptance.test.tsx::Yes shows no summary, starts the Advanced deck at 0 / 20 and keeps the 4 Basic answers stored`

### SPEC-03: The discarded deck's record reads discarded
- Verifies: AC#3, DoD#1
- Behaviour: Given SPEC-02 after Yes at Date.now() = T + 5000, When `readDecks()` is read after `settle()`, Then it
  equals (order-insensitive) `{...startDeckRecord('basic', 20, T, S), status: 'discarded', endedAt: T + 5000}` (A-1)
  and `startDeckRecord('advanced', 20, T + 5000, S2)` (in-progress). After a relaunch, Home shows no "Resume deck"
  and the discarded record is unchanged.
- Verification: acceptance `src/ui/deck-discard.acceptance.test.tsx::a deck discarded with Yes is stored with status discarded`

### SPEC-04: No starts nothing and Home still offers Resume deck
- Verifies: AC#4, DoD#1
- Behaviour: Given SPEC-01's question, When "No, keep it" is clicked, Then `location.hash` is `#/` and the h1 is
  "LimitFlash". "Resume deck" is shown, described by "Basic · 16 cards left". `seeds` was called once in total. The
  `decks`, slot and answers equal their values before the click (the record is still `in-progress` with
  `endedAt: null`). Clicking "Resume deck" then shows "Basic drill" at "4 / 20" with card 5 of deck S.
- Verification: acceptance `src/ui/deck-discard.acceptance.test.tsx::No starts no deck, keeps the record in progress and Home still shows Resume deck`

### SPEC-05: No unfinished deck, no question
- Verifies: AC#5, DoD#1
- Behaviour: In each case, opening the drill shows its h1 ("Basic drill"/"Advanced drill") with "0 / 20" and two
  hole cards, and no "Discard the unfinished deck?" text:
  (a) a fresh install → Advanced drill;
  (b) a Basic deck with 0 answers → Back to Home → Basic drill;
  (c) a Basic deck with 3 answers ended by "End deck" → Back to Home → Advanced drill;
  (d) a relaunch over a store seeded with an `in-progress` Basic record and no slot (the TASK-7.6 orphan) → Basic drill;
  (e) a relaunch over a slot at position 4 whose record is `discarded` → Basic drill.
- Verification: acceptance `src/ui/deck-discard.acceptance.test.tsx::with no unfinished deck opening a drill asks nothing and starts the deck`

### SPEC-06: Resume deck never asks
- Verifies: AC#4, AC#5
- Behaviour: Given a Basic deck with 4 answers, then a relaunch at Home, When "Resume deck" is clicked, Then no
  question shows, the h1 is "Basic drill" at "4 / 20", and `decks` still holds 1 `in-progress` record.
- Verification: acceptance `src/ui/deck-discard.acceptance.test.tsx::Resume deck continues the unfinished deck without asking`

### SPEC-07: Gate edge cases
- Verifies: AC#1, AC#2, AC#3, AC#4, DoD#3
- Behaviour: In `src/ui/deck-discard.test.tsx`, using an `inProvider`-style harness whose `StoredProgressProvider`
  is given `unfinished` (a `ResumableDeck` built with `resumableOf`) and a spying memory store:
  - (a) Write order after Yes: `putDeck(discarded)`, then `putDeck(new)`, then `writeSlot(new, position 0)`.
    Nothing is written before Yes.
  - (b) A rejected discard `putDeck`: `console.error('Deck progress could not be saved', …)` is called once, and the
    deck still shows "0 / 20" (A-5).
  - (c) No: hash `#/`, and no `putDeck`, `writeSlot` or `addAnswer` call, and `seeds` is not called.
  - (d) Advanced unfinished → Basic drill asks with "Advanced · n cards left". Basic → Basic asks too (R1).
  - (e) Tap guards: a `detail: 1` click on "Yes, discard it" within 500 ms of mount does nothing, and a `detail: 0`
    click works (A-3). After Yes, a `detail: 1` click on a card-1 answer within 500 ms is ignored for Basic and
    Advanced, and a keyboard click answers (A-4).
  - (f) A deck played to its summary, then "Another deck": no question, "0 / 20". With `unfinished` set after the
    deck's own answers, the running deck never shows the question (A-7).
  - (g) Test-hook stream drills (`BasicDrill seed`, `AdvancedDrill card`) with `unfinished` set never ask. Without a
    provider, no drill asks.
- Verification: unit `src/ui/deck-discard.test.tsx::discard gate`

### SPEC-08: Shared unfinished-deck words
- Verifies: AC#1, DoD#3
- Behaviour: `unfinishedDeckText` returns "Basic · 16 cards left" (20 base, position 4), "Advanced · 1 card left"
  (20 base, 1 retry, position 20) and "Basic · 21 cards left" (20 base, 2 retries, position 1). Home's resume detail
  is unchanged (locked `deck-resume.acceptance` and the sweep state pass unedited).
- Verification: unit `src/core/deck/resume.test.ts::unfinishedDeckText`

### SPEC-09: Locked and existing tests re-pinned by one added step, no assertion dropped
- Verifies: DoD#1
- Behaviour: The only edits insert the Yes step where a test now opens a drill over an unfinished deck. These are the
  probe's exact hits (§3):
  - `e2e/drills-without-lessons.spec.ts` [TASK-3.9]: after `:56` `await expect(page).toHaveURL(/#\/advanced$/);` insert
    `await page.getByRole('button', { name: 'Yes, discard it' }).press('Enter');`.
  - `src/ui/deck-drill.acceptance.test.tsx` [TASK-7.15]: after `:281-282` (render `'second'`, `settle()`) insert
    `click(buttonByText(el, 'Yes, discard it')); await settle();`.
  - `src/ui/deck-retry.acceptance.test.tsx` [TASK-7.5]: the same two statements after `:533-534`.
  - `src/ui/deck-drill.test.tsx` (unlocked): the same after `:423-424`. In "resuming a deck", the same after the first
    `await open('Basic drill');` (`:865`), and the `:864` comment "(Q-3)" becomes "(TASK-7.9: Yes discards the
    first deck)".
  - `e2e/layout-sweep.spec.ts` [many owners]: additive only (SPEC-10).
  Every other locked test passes unedited.
- Verification: command `git diff -U0 $(jq -r .base_commit doit/TASK-7.9/state.json) -- e2e/drills-without-lessons.spec.ts src/ui/deck-drill.acceptance.test.tsx src/ui/deck-retry.acceptance.test.tsx | grep '^-[^-]' ; npx vitest run src/ui/deck-drill.acceptance.test.tsx src/ui/deck-retry.acceptance.test.tsx src/ui/deck-drill.test.tsx && npx playwright test e2e/drills-without-lessons.spec.ts`
  (the grep prints no removed line).

### SPEC-10: Layout sweep: the question screen
- Verifies: DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: One appended `SWEEP_STATES` entry, "Discard the unfinished deck? question". `open` does the steps of
  "Home, Resume deck" (answer the shown hand's tier, then Back to Home), clicks "Advanced drill" and waits for the h1
  "Discard the unfinished deck?". `check`: the detail reads "Basic · 19 cards left", both buttons are visible, and
  `expectInView(page, '.discard-actions button', name)`. The shared checks are zero axe violations, no horizontal scroll
  at 320–1440, controls ≥ 44 × 44 (both buttons and Back to Home), and one origin. Not `drillCard`.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts`

### SPEC-11: Full suites, lint, typecheck, Prettier, coverage
- Verifies: DoD#1, DoD#2, DoD#3, DoD#6
- Behaviour: Every unit, acceptance and e2e test passes. Lint, type and format warnings are zero. `src/core/**` has
  ≥ 90% lines and overall ≥ 70%. No new origin appears in any e2e origin check.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e`

### SPEC-12: README describes the question
- Verifies: DoD#7
- Behaviour: `README.md:266` is replaced by text saying that opening Basic or Advanced drill while Home offers "Resume
  deck" first asks "Discard the unfinished deck?". "Yes, discard it" stores that deck as `discarded` with no summary,
  keeps its answers and starts the new deck. "No, keep it" returns to Home. A deck with no answers is replaced without
  asking. `tests/readme.test.ts` passes.
- Verification: command `grep -n "Discard the unfinished deck?" README.md && npx vitest run tests/readme.test.ts`

## 7. Edge cases
- Mode pairs, Basic/Advanced × Basic/Advanced: SPEC-07d. Deep link or reload at a drill URL: A-2, same as SPEC-01's relaunch path.
- 0-answer deck, finished deck, End deck, orphan record, slot to a discarded record: SPEC-05. Resume route: SPEC-06.
  Another deck, and the running deck's own answers: SPEC-07f.
- Double-tap on the Home link or on Yes: SPEC-07e. A failed discard write: SPEC-07b. No provider or stream drills: SPEC-07g.
- Write race: the learner answers, goes Back to Home at once, opens a drill and presses Yes while the old screen's
  schedule and slot writes are still queued on its own chain. The old slot write may land after the new one, which
  leaves the slot pointing at the discarded deck. `resumableDeck` returns null for it (`resume.ts:124`). The new deck
  has 0 answers and so is not resumable anyway, and its first answer rewrites the slot. This is tolerated, as TASK-7.6 D-4 does.
- Browser Back after No returns to `#/advanced` and asks again (R4). Across tabs: N/A (last writer wins, TASK-7.15).

## 8. Security considerations
- No new input or trust boundary. The detail text comes from the validated `ResumableDeck` (mode enum and numbers) and
  renders as a text node. The log message is fixed.
- No new origin (SPEC-10/11), no dependency, no randomness change (`seeds` is drawn only after Yes, as before).
  Authn/authz and secrets: N/A.

## 9. Non-functional
- The question renders on the screen's first render, with no store read (it uses the session value). Yes and No each
  take one state update. Acceptance tests that play cards end with `}, 30_000);`. No slow-tagged test and no new e2e journey.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then open http://localhost:5173/limitflash/ and go to Basic drill. Answer 4 cards, Back to Home, Advanced drill: "Discard the unfinished deck?" / "Basic · 16 cards left". "No, keep it" returns to Home with Resume deck. Advanced drill again, then "Yes, discard it" shows "Advanced drill" at "0 / 20".
- E2E command: `npm run e2e`
- New tests: `src/ui/deck-discard.acceptance.test.tsx` → SPEC-01..06 (locked after the first green build);
  `src/ui/deck-discard.test.tsx` → SPEC-07; `src/core/deck/resume.test.ts` → SPEC-08; `e2e/layout-sweep.spec.ts` → SPEC-10 (additive).
- Locked re-pins (owners from `locked_tests`; one step added each, no assertion dropped): see SPEC-09. Checked and not
  edited: `e2e/deck-end.spec.ts`, `e2e/basic-drill-seed.spec.ts` (second deck after a finished one),
  `e2e/deck-resume.spec.ts`, `e2e/deck-storage.spec.ts`, `e2e/start-here.spec.ts`, `e2e/storage-restart.spec.ts` (fixtures
  write no slot), `e2e/offline.spec.ts` (drills opened with 0 answers), `e2e/pages-base-path.spec.ts`,
  `src/ui/deck-resume.acceptance.test.tsx`, `src/ui/deck-summary.acceptance.test.tsx`, `src/ui/deck-progress.acceptance.test.tsx`,
  `src/ui/deck-end-early.acceptance.test.tsx`, `src/ui/level-unlocked.acceptance.test.tsx` (probe: unaffected).
- Judge scenario: `npm run build && npm run preview -- --port 4173`, open http://localhost:4173/limitflash/, Basic
  drill, answer 4 cards, Back to Home, Advanced drill. Focus is on the h1 "Discard the unfinished deck?". Tab → "No,
  keep it" → Enter: Home shows "Resume deck · Basic · 16 cards left". Advanced drill → "Yes, discard it": no summary,
  "Advanced drill" at "0 / 20". In DevTools, `decks` holds the Basic record `discarded` with `endedAt`, and `answers`
  still holds 4. Reload: no Resume deck. At 320 px both buttons fit and are ≥ 44 px tall.

## 11. Open questions
None — Q-1 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-7.9/qa.md`.
