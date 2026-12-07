# Spec: TASK-7.3 — Play a 20-card deck with a progress count

Status: READY (approved 2026-12-07)
Task: TASK-7.3 · Parent/epic: TASK-7 (Review the deck) · Requirements: REQ-023.1, REQ-023.2, REQ-024.1, REQ-024.3, REQ-025.1, REQ-025.2 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
TASK-7.15 already deals each Basic and Advanced drill as a stored 20-card deck. After card 20 it rolls over
into a new deck as a placeholder (7.15 Q-3). This story adds three things:
- A progress line "<answered> / <total>" under the drill heading.
- A real deck end: after the 20th card's Continue no card is dealt, and a minimal "Deck complete" screen shows
  until TASK-7.4 (E07-S04) replaces it with the summary.
- Lesson practice answers now refresh the session's stored answers and schedules, so the next deck in the same
  session sees them (AC#7, 7.15 follow-up SC-1).
AC#3, AC#4 and AC#5 already hold after 7.15. This story proves them with acceptance tests and does not rebuild
them.

## 2. Scope
- In scope:
  - `useDeckRun` exposes `answered`, `total` and `ended`. Continue after the last card sets `ended` instead of
    starting a new deck. The rollover code is removed.
  - The progress line in both drills' deck mode, and the deck-end screen (Q-1, Q-2).
  - Lesson practice calls the session's `recordAnswer` once each answer is stored (AC#7).
  - Acceptance tests for AC#1–AC#7. One new e2e journey. Additive layout-sweep states. A README update.
  - Re-pinning `e2e/basic-drill-seed.spec.ts` (locked, owner TASK-4.2) and rewriting 7.15's unlocked rollover
    unit test, with every assertion kept (§10).
- Not doing (owner in brackets):
  - The deck summary, "Another deck" / "Home" actions [TASK-7.4 / E07-S04].
  - Setting the deck record `finished` + `endedAt` [TASK-7.4 AC#7], unless Q-3 says otherwise.
  - Retry cards and the total growing with them [TASK-7.5 / E07-S06]. Here `total` is the deck's card count (20).
  - Clearing the unfinished-deck slot [TASK-7.4 / TASK-7.9, per 7.15 A-10]. Resume [TASK-7.6]. End deck early
    [TASK-7.7]. Deck size from Settings [TASK-7.13].
  - Leaving lesson records out of accuracy/levels/mastery [TASK-3.12]. Levels already skip mode `lesson`
    (`src/core/level/level.ts:55`).
  - Any change to a persisted format, the schema version, the stream (test-hook) mode of the drills, the card
    views, Feedback or the tap guards.
  - No `*.slow.*` tests, no new dependency, npm script or CI job.
- Scope budget: files=13, lines=800   (src ~110: deck-run +25, deck-view 45, BasicDrill +12, AdvancedDrill +14,
  LessonPractice +8, app.css +4; tests ~640: acceptance 330, deck-drill unit +90, e2e journey 90,
  basic-drill-seed re-pin +10, layout-sweep +80, lesson unit +40; README ~+15)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | `total` = the deck's card count (`deck.cards.length`, 20 today). `answered` = the cards whose feedback has been shown: `index + (pick shown ? 1 : 0)`, and `total` once the deck has ended | yes | REQ-023.2 total = size + extra cards added so far. TASK-7.5 appends retries to the deck's card list, and TASK-7.13 changes the size, so both grow `total` without touching the view. AC#2 "has answered 7 cards" reads "7 / 20" on card 7's feedback and on card 8 | Count only on Continue |
| A-2 | An answer whose record write fails (7.15 A-2: feedback still shows) still counts as answered in the progress | yes | The learner did answer it. The progress counts the deck's cards, not the stored records | Skip it in the count (the count would stall) |
| A-3 | At the deck end the slot is left as written: `position` 20 = `cards.length` after the last answer. Nothing new is written at the end | yes | 7.15 A-10 gives clearing to TASK-7.4 / TASK-7.9 (`doit/TASK-7.15/spec.md:67`). `position === cards.length` already tells TASK-7.6 that no card remains | Clear the slot now |
| A-4 | When the deck ends, focus moves to the "Deck complete" heading (`tabIndex={-1}`) | yes | The focused Continue button unmounts. StorageGate already focuses a new screen's h1 this way (`src/ui/StorageGate.tsx:35,81`) | Leave focus on `body` |
| A-5 | AC#5 "starts the next Basic drill straight away" = Back to Home → Basic drill in the same app load. Unit tests model it as a remount in the same provider (7.15 precedent, `src/ui/deck-drill.acceptance.test.tsx:268`). The re-pinned `basic-drill-seed` e2e does the real navigation | yes | Same session state, and `nextAppSeed` gives the next seed (`src/core/random/random.ts:101-111`) | Reload the page (also works, because storage holds the schedule) |
| A-6 | Lesson practice refreshes the session with `recordAnswer(record, schedule)` when `storeAnswer` resolves, using the schedule it returns. On a rejected save it only logs (unchanged) and does not refresh | yes | `storeAnswer` already resolves with the stored schedule (`src/storage/store-answer.ts:10-18`). Mirrors the drill: the session holds only stored answers (7.15 R4) | Refresh at answer time from an in-memory `scheduleAnswer` |
| A-7 | Lesson records join the session answers (`StoredAnswersContext`) as well as its schedules | yes | After a reload StorageGate loads every record, lesson ones included, so this makes the session match. `unlockedLevels` ignores mode `lesson` (`src/core/level/level.ts:55`) | Refresh schedules only |
| A-8 | In Advanced deck mode the drill renders its own `<h1>Advanced drill</h1>` and the progress line, then `AdvancedCardView` with `heading={null}` | yes | Puts the progress directly under the h1, as lesson practice does (`src/ui/LessonPractice.tsx:191-195`). `AdvancedCardView` stays unchanged | Add a `progress` prop to `AdvancedCardView` |
| A-9 | `DeckProgress` and `DeckComplete` live in a new `src/ui/deck-view.tsx` | yes | The layout-sweep fixtures server-render exported components (`e2e/layout-sweep.spec.ts:58-66`) | Inline them in each drill |

## 3. Current system
- Deck loop: `useDeckRun` (`src/ui/deck-run.ts:33-123`) holds `deck` (record + cards), `index`, `pick`, a
  `saving` ref and the serial write chain. `next()` (`:110-118`) advances the index, or at the end calls
  `setDeck(start())`. That is the 7.15 rollover (Q-3), and it calls `seeds()` again and writes a new record and slot
  (`:63-75`). It returns `{record, card, pick, elapsed, answer, next}` (`:122`).
- Drills: `BasicDeck` renders `<h1>Basic drill</h1>` + `BasicCardView` (`src/ui/BasicDrill.tsx:60-65`).
  `AdvancedDeck` renders `AdvancedCardView` (its default heading "Advanced drill", `src/ui/AdvancedDrill.tsx:46,53`)
  + `AdvancedFeedback` (`:191-203`). Stream mode (test hooks) is separate and unchanged (`:206-271`,
  `BasicDrill.tsx:68-90`).
- Every route screen already has a "Back to Home" link above it (`src/ui/App.tsx:22-28`).
- Position-line precedent: lesson practice shows `<p className="lesson-position">{n} / 5</p>` directly under its
  h1 (`src/ui/LessonPractice.tsx:141-142,191-192`). It is styled `margin: 0` (`src/ui/app.css:257-259`) and is not
  a live region. Learn shows its page position the same way (`src/ui/Learn.tsx:113`).
- Live regions: the feedback grade is the screen's only `role="status"` (`src/ui/Feedback.tsx:131`). Locked
  tests rely on that: `getByRole('status')` in strict mode (`e2e/layout-sweep.spec.ts:121`) and
  `toHaveCount(0)` after Continue (`e2e/basic-drill-seed.spec.ts:64`, `e2e/deck-storage.spec.ts:50`).
- Feedback's Enter/Space listener is on `document` and is removed on unmount (`src/ui/Feedback.tsx:105-120`). So
  once the end screen replaces the feedback, extra key presses do nothing.
- Session state: `StoredProgressProvider` (`src/ui/stored-progress.tsx:25-57`) holds answers and validated schedules.
  `recordAnswer(record, schedule)` appends and sets `cardKey` (`:42-47`). Its default outside a provider is a no-op
  (`:17-21`).
- Lesson practice saves in the background with `storeAnswer(store ?? appStorage().current(), record)` on a serial
  chain and logs failures (`src/ui/LessonPractice.tsx:74-81`). It never touches the session, which is the AC#7 gap.
  Learn passes its `store` test hook through (`src/ui/Learn.tsx:94-97`).
- Scheduling: `DAY_MS` = 86 400 000 (`src/core/schedule/schedule.ts:11`). Box 2 is due in 1 day (`:14`). A first
  Correct answer goes to box 2 (`:61-66`).
- Deck composition: due cards first, oldest due first, up to 60% (`src/core/deck/deck.ts:78`). Core test with 4 due
  (`src/core/deck/deck.test.ts:33`).
- Seeds: `nextAppSeed` under a fixed clock T gives `clockSeed(T)` and then `clockSeed(T + 1)`
  (`src/core/random/random.ts:101-111`). So a second deck opened from Home gets the same seed the rollover used.
- Layout sweep: `SWEEP_STATES` entries, with `drillCard: true` for the 375 × 667 fit (`e2e/layout-sweep.spec.ts:45-50,
  940-957`). The fit is checked at 375 × 667 and at each project viewport (`e2e/support/layout.ts:94-120`).
  Fixtures use `screenFixtureHtml` with the real app.css (`e2e/support/home-fixture.ts:9-17`).
- Measured fit (Chromium and WebKit, real app.css, server-rendered fixtures, page content bottom vs 667). A
  progress line under the h1 adds 34 px:

  | State | 375 × 667 now → with progress | 320 × 667 now → with progress |
  |---|---|---|
  | BB re-raise, three limpers, unanswered (tallest) | 595 → 629 | 613 → 647 |
  | BB re-raise answered + longest chart line + longest reason | 535 → 569 | 610 → 644 |
  | Basic card / Basic longest reason feedback | 577 → 611 / 470 → 504 | same |

  Everything fits at both widths. With the "Progress won't be saved" notice as well, the tallest Advanced card is
  655 at 375 (fits) and 691 at 320 (scrolls 24 px, see scope concern SC-2. The sweep does not check fit at 320).
- Tests: Vitest + happy-dom + fake-indexeddb (`npm test`). Playwright at 375 × 667 for ordinary specs. The
  layout sweep and smoke run at every viewport (`playwright.config.ts:4,13-17`). Answers in e2e use
  `press('Enter')`.
- Existing code to reuse:
  - `src/ui/deck-run.ts` → the deck state, extended (no new hook)
  - `src/ui/stored-progress.tsx` → `StoredProgressContext.recordAnswer` for lesson practice
  - `src/storage/store-answer.ts` → `storeAnswer`'s resolved schedule
  - `src/ui/LessonPractice.tsx` → the position-line markup pattern
  - `src/ui/StorageGate.tsx:35,81` → the focus-the-h1 pattern
  - `src/core/deck/deck.ts` → `buildBasicDeck` / `buildAdvancedDeck` as test oracles
  - `src/ui/deck-drill.acceptance.test.tsx` / `src/ui/deck-drill.test.tsx` → `mount`, `settle`, `seedsOf`, probe
    helpers (copy the pattern; locked files are not edited)
  - `e2e/deck-storage.spec.ts:13-34` → the raw IndexedDB `readStore` helper (copy)
  - `e2e/layout-sweep.spec.ts` → `LAYOUT_FIXTURES['BB re-raise, three limpers']`, `longestReason`,
    `longestChartAnswerText`

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | The deck-end screen content and text | see Q-1 | User-visible text and UX | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-2 | Progress line position, look and accessibility | see Q-2 | User-visible UX and a11y | yes | Approved by Q-2 (auto-accepted, recommended) |
| D-3 | Deck record status at the deck end | see Q-3 | Persisted data, and the owner boundary with TASK-7.4 | yes | Approved by Q-3 (auto-accepted, recommended) |
| D-4 | Remove the rollover: `next()` on the last card sets `ended`. It never calls `seeds()`, builds, `putDeck` or writes the slot again | Keep rollover behind a flag | AC#6. A new deck now starts only when a drill screen mounts | no | n/a |
| D-5 | `basic-drill-seed` re-pin: after card 20 the test checks the deck end, then goes Back to Home → Basic drill. `expectedCodes()` is unchanged because the second deck gets the same seed and schedules as the rollover did | Cut `CARD_COUNT` to 20 (drops deck-2 coverage) | Keeps every assertion and its 30 expected cards (A-5) | no | n/a |
| D-6 | The progress is never a `role="status"` / `aria-live` region | `role="status"` | Locked tests assume the feedback is the only status (§3). A second live region would also announce on every answer together with the grade | no | n/a |

## 5. Design

### Files to create / modify
- `src/ui/deck-run.ts` — `ended`, `answered`, `total`; remove rollover; ignore `answer` once ended
- `src/ui/deck-view.tsx` — new: `DeckProgress`, `DeckComplete`
- `src/ui/BasicDrill.tsx` — deck mode renders the progress line and the end screen
- `src/ui/AdvancedDrill.tsx` — deck mode renders its h1, the progress line, `AdvancedCardView heading={null}`, the end screen
- `src/ui/LessonPractice.tsx` — `recordAnswer` after each stored practice answer
- `src/ui/app.css` — `.deck-progress { margin: 0; }`
- `src/ui/deck-progress.acceptance.test.tsx` — new, acceptance (AC#1–AC#7)
- `src/ui/deck-drill.test.tsx` — rollover test rewritten as deck-end + next deck; new deck-end unit cases
- `src/ui/lesson-session.test.tsx` — new, unit: lesson refresh on failure / outside a provider
- `e2e/deck-end.spec.ts` — new, the one e2e journey
- `e2e/basic-drill-seed.spec.ts` — re-pin (locked, owner TASK-4.2)
- `e2e/layout-sweep.spec.ts` — additive states (locked, owners in §10)
- `README.md` — drill paragraphs, lesson practice paragraph, basic-drill-seed sentence

### Components, interfaces and data
- `useDeckRun` return type gains (existing members unchanged):
  ```ts
  readonly answered: number;  // A-1: index + (pick !== undefined ? 1 : 0); total once ended
  readonly total: number;     // A-1: deck.cards.length
  readonly ended: boolean;    // true after Continue on the last card; never reset in this mount
  ```
  `answer(...)` is ignored when `ended`. `next()`: if `index + 1 < deck.cards.length`, advance as today.
  Otherwise `setEnded(true)` and `setPick(undefined)`. No `start()`, no `seeds()` call and no write.
  `start` is used only by the `useState` initialiser.
- `src/ui/deck-view.tsx`:
  ```ts
  export function DeckProgress(props: { answered: number; total: number }): JSX.Element;
  //   <p className="deck-progress">{`${answered} / ${total}`}</p>   (Q-2 Recommended)
  export function DeckComplete(props: { answered: number; total: number }): JSX.Element;
  //   <h1 ref tabIndex={-1}>Deck complete</h1> <DeckProgress …/>   (Q-1 Recommended)
  //   focuses the h1 in a mount effect (A-4)
  ```
- `BasicDeck`: when `run.ended`, render `<DeckComplete answered={run.answered} total={run.total}/>`. Otherwise render
  `<h1>Basic drill</h1><DeckProgress …/><BasicCardView …/>`.
- `AdvancedDeck`: when `run.ended`, render `DeckComplete`. Otherwise render `<h1>Advanced drill</h1><DeckProgress …/>`,
  `<AdvancedCardView heading={null} …/>` and the feedback as today (A-8).
- `useLessonRun` (`LessonPractice.tsx`): `const { recordAnswer } = useContext(StoredProgressContext)`. The save
  becomes `.then(() => storeAnswer(...)).then((schedule) => recordAnswer(record, schedule), (error) => console.error('Answer could not be saved', error))`.
  The tick chain is unchanged.

### Rules and algorithms
- R1 Progress: shown on every card and feedback of a deck, directly under the h1. Text is exactly
  `` `${answered} / ${total}` ``. Worked example: card 1 shown → "0 / 20". Card 1's feedback → "1 / 20". Card 8
  shown → "7 / 20". Card 20's feedback → "20 / 20".
- R2 Deck end: Continue on card `cards.length` (20) → end screen: h1 "Deck complete" (focused) and "20 / 20".
  No hole cards, answer buttons, feedback or Continue. The deck record and slot keep their last written values
  (Q-3 Recommended, A-3). The "Back to Home" link stays. Opening a drill again mounts a new deck (7.15 R2).
- R3 Lesson refresh: each stored lesson answer → `recordAnswer(record, storedSchedule)`, in answer order (serial
  chain). Worked example: lesson 1 cards 72o (Wrong), AA, KK, QQ, JJ (Correct) at T → session schedules gain
  `basic:72o {box 1, dueAt T}` and `basic:AA…JJ {box 2, dueAt T + DAY_MS}`. The next Basic deck at T starts with
  72o (due) and deals none of AA/KK/QQ/JJ: they are not new and not due, and the deck fills from 164 new classes.

### Error handling and configuration
- Answer write failures in the deck: as 7.15 A-2. The card still counts as answered (A-2).
- Lesson save failure: logged as today (`'Answer could not be saved'`), no session refresh (A-6).
- No new user-visible error text, settings, flags or env vars.

## 6. Behaviour specification

### SPEC-01: A fresh Basic drill deals 20 cards and reads "0 / 20"
- Verifies: AC#1
- Behaviour: Given a `StoredProgressProvider` over an empty memory store (no settings stored) and
  `<BasicDrill seeds={seedsOf(21)}/>`, When it mounts, Then the text directly after the h1 "Basic drill" is exactly
  "0 / 20". When all cards are answered and continued, Then exactly 20 cards are shown before the deck ends. Their
  codes equal `buildBasicDeck({size: 20, schedules: new Map(), now: T, seed: 21})` in order, with 20 distinct
  keys. `readDecks()` holds one record with `size: 20`. Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-progress.acceptance.test.tsx::a fresh Basic drill deals a deck of 20 cards and its progress starts at 0 / 20`

### SPEC-02: The Advanced progress reads "7 / 20" after 7 answers
- Verifies: AC#2
- Behaviour: Given `<AdvancedDrill seeds={seedsOf(5)}/>` in a provider over a memory store, When it mounts, Then the
  progress reads "0 / 20". After i answers (first legal answer each), the feedback shows "i / 20". When card 7's
  feedback shows, Then it reads "7 / 20". After Continue, card 8 shows "7 / 20". There is exactly one element whose
  text matches `/^\d+ \/ \d+$/`, and it is not inside `[role="status"]`.
- Verification: acceptance `src/ui/deck-progress.acceptance.test.tsx::an Advanced deck of 20 reads 7 / 20 once 7 cards are answered`

### SPEC-03: Four due Basic cards come first, oldest due first, then 16 new
- Verifies: AC#3
- Behaviour: Given stored schedules `basic:AA {box 1, dueAt T-1000}`, `basic:72o {box 1, dueAt T-4000}`,
  `basic:T9s {box 1, dueAt T-2000}`, `basic:KQs {box 1, dueAt T-3000}` (each `answeredAt = dueAt`), loaded through
  `StorageGate` over fake-indexeddb, When a Basic drill starts and its first 4 cards are answered, Then the hands
  shown are 72o, KQs, T9s, AA in that order. The slot's 20 card keys hold those 4 first. The other 16 keys are
  distinct and none of them has a stored schedule (new cards).
- Verification: acceptance `src/ui/deck-progress.acceptance.test.tsx::with 4 Basic cards due the first 4 dealt are those cards oldest due first and the other 16 are new`

### SPEC-04: A first Correct answer stores box 2 due one day later
- Verifies: AC#4
- Behaviour: Given `StorageGate` over an empty fake-indexeddb factory and a Basic drill, When card 0 (never answered,
  hand H) is answered with `tierOf(H)` (Correct) at T and the queue settles, Then a store reopened on the same
  factory reads `schedules` entry `basic:H` = `{box: 2, dueAt: T + 86_400_000, answeredAt: T}`.
- Verification: acceptance `src/ui/deck-progress.acceptance.test.tsx::a never-answered Basic card answered Correct is stored in box 2 due 1 day later`

### SPEC-05: A card missed in a finished deck leads the next deck
- Verifies: AC#5
- Behaviour: Given a Basic deck (seed 11) in a provider over a memory store, When card 0 (hand M) is answered Wrong
  and cards 1–19 with their own tier (Correct), and the 20th is continued (deck ended), and the drill is remounted
  in the same provider with seed 12 (A-5), Then the first card shown has hand M. It equals
  `buildBasicDeck({size: 20, schedules: <session schedules>, now: T, seed: 12})[0]` with `origin: 'due'`. It is the
  only due card in that deck. Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-progress.acceptance.test.tsx::a Basic card answered Wrong in a finished deck is dealt among the due cards at the start of the next deck`

### SPEC-06: After the 20th card's Continue no card is dealt and the deck ends
- Verifies: AC#6
- Behaviour: Given a Basic deck and, separately, an Advanced deck (each `seeds` returning one seed and throwing if
  called again), When 20 cards are answered and the 20th is continued, Then the following hold:
  - No hole cards, no answer group, no Continue button and no `[role="status"]` exist.
  - The h1 is "Deck complete" (Q-1) and is `document.activeElement`. The progress reads "20 / 20".
  - `seeds` was called exactly once. `readDecks()` holds exactly 1 record and `readAnswers()` 20.
  - Pressing Enter and Space on `document` and clicking the heading change nothing.
  Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-progress.acceptance.test.tsx::continuing after the 20th card deals no further card and ends the deck`

### SPEC-07: Lesson practice answers refresh the session for the next deck
- Verifies: AC#7
- Behaviour: Given a provider over a memory store with no answers, When lesson 1's practice (`cards` hook: 72o, then
  4 hands L1–L4) is answered with 72o Wrong and L1–L4 Correct and completed, and then `<BasicDrill seeds={seedsOf(S)}/>`
  is mounted in the same provider, Then the following hold:
  - A probe of `StoredAnswersContext` reads the 5 lesson records.
  - The deck's first card is 72o (`origin: 'due'`).
  - None of L1–L4 is among the deck's 20 slot keys.
  - The deck equals `buildBasicDeck` over the session schedules.
  S is the smallest seed ≥ 0 whose `buildBasicDeck({schedules: new Map(), seed: S})` contains at least one of
  L1–L4, so the test fails without the refresh. The test asserts that precondition.
- Verification: acceptance `src/ui/deck-progress.acceptance.test.tsx::a card answered in lesson practice is not dealt as a new card in the next deck of the session`

### SPEC-08: e2e journey: progress through a whole Basic deck to its end
- Verifies: AC#1, AC#6, DoD#6
- Behaviour: Given the page clock fixed at `Date.UTC(2026, 0, 1)`, When the learner opens Home → Basic drill, Then
  the progress reads "0 / 20". The learner answers each card Correct (the tier of the shown class) with
  `press('Enter')` and Continues with `press('Enter')`. After answer i the progress reads "i / 20", and 20 distinct
  hand classes are shown. After the 20th Continue the following hold:
  - The heading "Deck complete" is visible and focused, and "20 / 20" shows.
  - No hole cards, answer buttons or Continue are shown. A further `press('Enter')` changes nothing.
  - Raw IndexedDB holds 20 answers and exactly 1 deck record.
  Then Back to Home → Basic drill reads "0 / 20" with a card shown, and the raw `decks` store holds 2 records.
  Every request went to `http://localhost:4173`. All answers are Correct, so TASK-7.5's retries do not change
  this journey.
- Verification: acceptance `e2e/deck-end.spec.ts::a Basic deck counts each answer and ends after its 20th card`

### SPEC-09: Progress counting rules and the Advanced end
- Verifies: AC#2, AC#6
- Behaviour: The following hold:
  - With `addAnswer` held on a deferred promise, the progress still reads "0 / 20" until it is released. Then it
    reads "1 / 20" together with the feedback.
  - With `addAnswer` rejecting, the feedback shows and the progress reads "1 / 20" (A-2).
  - An Advanced deck ends after its 20th Continue with the same end screen.
  - A double click on the 20th card's Continue (two clicks, `detail: 1` then `detail: 2`) shows the end screen
    and throws nothing (`seeds` once).
  - The progress `<p>` has no `role` or `aria-live` (D-6).
  Ends with `}, 30_000);`.
- Verification: unit `src/ui/deck-drill.test.tsx::the progress counts a card once its feedback shows and the deck ends after the last card`

### SPEC-10: The next deck opened after the end is built from the refreshed schedules
- Verifies: AC#5, AC#6
- Behaviour: This rewrites 7.15's "Continue after the 20th card starts a new deck…" test and keeps every assertion.
  It plays deck 1 (seed 11, cards 0–4 Wrong) to the end and asserts the deck ended (heading "Deck complete", no hole
  cards). It then remounts with seed 12 in the same provider. The original assertions all hold unchanged: the 20
  per-card codes, session and stored schedules, deck 2's first card and due keys, `readDecks()` = [record 11,
  record 12], the slot for record 12 at position 0, and 20 answers. Ends with `}, 30_000);`.
- Verification: unit `src/ui/deck-drill.test.tsx::after the deck ends the next deck opened is built from the refreshed schedules`

### SPEC-11: Lesson refresh edge cases
- Verifies: AC#7
- Behaviour: The following hold:
  - Given a store whose `addAnswer` rejects, When a lesson practice card is answered, Then
    `console.error('Answer could not be saved', error)` is logged, the session answers stay `[]` and its schedules
    stay empty.
  - Given no provider (as in the locked `LessonPractice.test.tsx`), the practice runs and stores as before, with no
    error.
  - Given a provider, the session schedules hold exactly the 5 schedules `storeAnswer` resolved, in answer order.
- Verification: unit `src/ui/lesson-session.test.tsx`

### SPEC-12: Re-pinned seeded journey plays across the deck end
- Verifies: DoD#1, AC#6
- Behaviour: `e2e/basic-drill-seed.spec.ts` keeps `CARD_COUNT = 30`, `expectedCodes()`, the title and every
  assertion. After the 20th Continue it asserts the heading "Deck complete", then clicks Back to Home and
  Basic drill. The 30 observed cards equal `expectedCodes()` (D-5).
- Verification: command `npx playwright test e2e/basic-drill-seed.spec.ts`

### SPEC-13: Full suites pass
- Verifies: DoD#1
- Behaviour: Every unit, acceptance and e2e test passes. Locked files other than the two re-pinned (§10) are
  unchanged.
- Verification: command `npm test && npm run e2e`

### SPEC-14: Lint, typecheck and Prettier clean
- Verifies: DoD#2
- Behaviour: Zero errors or warnings.
- Verification: command `npm run lint && npm run typecheck`

### SPEC-15: Coverage thresholds hold
- Verifies: DoD#3
- Behaviour: `src/core/**` ≥ 90% lines (no core change), overall ≥ 70%.
- Verification: command `npm test`

### SPEC-16: New states pass the shared layout sweep
- Verifies: DoD#4, DoD#5, DoD#8
- Behaviour: The real-route states "Basic drill card", "Basic drill graded", "Basic drill graded, progress won't be
  saved", "Advanced drill card" and "Advanced drill answered" now include the progress line and still pass. Three
  states are appended to `SWEEP_STATES`; no existing entry or helper is changed:
  - "Advanced drill BB re-raise card with deck progress, three limpers" (`drillCard: true`; back link, h1, `DeckProgress`
    "19 / 20", `AdvancedCardView heading={null}`; the existing `expectInView` table check).
  - "Advanced drill feedback with answer lines and deck progress, longest line" (`drillCard: true`; as
    `openAnswerLinesFixture` plus the h1 and "20 / 20").
  - "Deck complete" (back link + `DeckComplete` 20 / 20; checks the heading and "20 / 20" are visible, with no
    hole cards and no buttons).
  Each state has zero axe violations, no horizontal scroll at 320–1440 px, fits 375 × 667 where it is a drill card,
  and every control is ≥ 44 × 44.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts`

### SPEC-17: README describes the progress, the deck end and the lesson refresh
- Verifies: DoD#7
- Behaviour: README's Basic and Advanced drill paragraphs say the screen shows "<answered> / <total>" (e.g.
  "0 / 20") under the heading. They say that after the 20th card's Continue the deck ends with "Deck complete" and
  Back to Home, and that opening the drill again starts a new deck. The rollover sentence (README line 62) is
  removed, and the basic-drill-seed sentence (lines 89–92) says it plays deck 1 to its end and then the first 10
  cards of the next deck opened from Home. The lesson practice paragraph says practice answers also update the
  session, so the next deck sees them. `tests/readme.test.ts` passes.
- Verification: command `grep -n "Deck complete" README.md && grep -n "0 / 20" README.md && npx vitest run tests/readme.test.ts`

## 7. Edge cases
- Last card / boundary: SPEC-06, SPEC-08, SPEC-12. The first card: "0 / 20" (SPEC-01, SPEC-02).
- Double tap or held key on the 20th Continue: SPEC-09 (double click). Feedback's listener unmounts with it, so
  extra Enter/Space do nothing (SPEC-06, SPEC-08).
- Answer write failure: still counted (A-2, SPEC-09). Lesson save failure: no refresh (SPEC-11).
- Pending save: the progress does not advance before the feedback (SPEC-09).
- Interruption at the end screen (reload): StorageGate reloads and `#/basic` starts a new deck. The ended deck's
  record stays as Q-3 decides. Resume is TASK-7.6.
- Leaving mid-deck: unchanged (7.15 A-9).
- No provider (unit tests of the routes): deck mode still shows the progress and ends. Lesson practice
  `recordAnswer` is the default no-op (SPEC-11).
- Deck shorter than 20: N/A. The builders always fill the size (TASK-7.2 fill rule, `src/core/deck/deck.ts:84-91`).
- Concurrency across tabs: N/A. Each tab has its own session, as in 7.15.

## 8. Security considerations
- Trust boundaries: no new read from storage. The session refresh uses the schedule `storeAnswer` computed after
  validating the stored value with `isCardSchedule` (`src/storage/store-answer.ts:28-35`). So no untrusted value
  reaches the deck builders.
- Writes: none are added. The deck end writes nothing (Q-3 Recommended, A-3). If Q-3 picks (b), one `putDeck`
  of the same record with `status: 'finished'` and `endedAt` is added on the existing serial chain. That is the same
  validated format (7.15 Q-1).
- Injection: progress and end-screen text are numbers and fixed strings rendered by React. No HTML is built.
- Data leaving the device: none. No network call is added (REQ-049.1). The e2e journey asserts the same origin
  (SPEC-08).
- Logs: unchanged messages. Only the fixed text and the error object are logged, never records.
- Randomness: unchanged (seeded deck building, not security-relevant). No `Math.random` or `crypto` use.
- Authn/authz, secrets, new dependencies: N/A.

## 9. Non-functional
- The progress adds one text node per render, with no measurable cost. The deck end avoids a deck build.
- Fit: measured in §3. The tallest card with progress is 629 px at 375 × 667 (38 px spare) and 647 px at 320 × 667.
- Unit/acceptance tests that play 20 cards end with `}, 30_000);`. No slow-tagged tests.
- One new e2e (20 cards, keyboard), in the 375 × 667 projects only (Lean CI): about 10 s per browser.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then open http://localhost:5173/limitflash/ → Basic drill. Check "0 / 20" under the
  heading, play 20 cards, and see "Deck complete" with "20 / 20".
- E2E command: `npm run e2e`
- New tests (path → SPEC ids):
  - `src/ui/deck-progress.acceptance.test.tsx` → SPEC-01..07 (acceptance, locked after first green)
  - `e2e/deck-end.spec.ts` → SPEC-08 (acceptance, the one new e2e journey; answers and Continue use `press('Enter')`)
  - `src/ui/deck-drill.test.tsx` → SPEC-09, SPEC-10 (unit; not locked)
  - `src/ui/lesson-session.test.tsx` → SPEC-11
- Locked tests re-pinned (owners from `doit/*/state.json` `locked_tests`). No assertion is removed or weakened:
  - `e2e/basic-drill-seed.spec.ts` [TASK-4.2]: inside the loop, after the Continue of card `DECK_SIZE` (i = 19),
    add `expect(heading 'Deck complete').toBeVisible()`, then click "Back to Home" and "Basic drill". Update the
    header comment. `expectedCodes()`, `CARD_COUNT` and every existing assertion stay (D-5).
  - `e2e/layout-sweep.spec.ts` [TASK-2.1, 2.7, 2.9, 3.1, 3.3, 3.6, 3.7, 3.8, 4.1, 5.8, 6.1, 6.2, 6.3, 6.5, 6.6]:
    additive only. Three new `SWEEP_STATES` entries and the imports they need (`DeckProgress`, `DeckComplete`).
    No existing entry, helper or probe changes.
- Not locked but changed: `src/ui/deck-drill.test.tsx` (7.15's unit file). The rollover test becomes SPEC-10 with
  all its assertions kept, and the assertion count only grows.
- Checked and unaffected: `src/ui/deck-drill.acceptance.test.tsx` and `e2e/deck-storage.spec.ts` [TASK-7.15]
  (≤ 3 cards per deck). `App.routing.test.tsx` [2.1], `BasicDrill.test.tsx` [4.1/6.1] and `AdvancedDrill.test.tsx`
  [5.8] assert h1 lists, buttons and links, and the progress is a `<p>`. `App.test.tsx` renders Home only.
  `feedback-double-tap`, `continue-double-tap` and `pages-base-path` [6.10/6.11/6.1/4.1/2.2] list buttons only.
  `hole-cards.spec.ts` [4.3]: the Basic card with progress is 611 px. `LessonPractice.test.tsx` [3.2] and the
  `Learn.*` tests have no `StoredProgressProvider`, so `recordAnswer` is the default no-op.
- End-to-end scenario for the Judge: `npm run build && npm run preview -- --port 4173`, then open
  http://localhost:4173/limitflash/ → Basic drill. Check that the progress starts at "0 / 20" and counts each
  answer, and that after card 20's Continue "Deck complete" shows with "20 / 20" and no card. Back to Home → Basic
  drill starts at "0 / 20". Then Learn → lesson 1 → Start practice: answer card 1 Wrong and finish. Back to Home →
  Basic drill: the first card is that hand. Repeat a deck in Advanced drill and check "7 / 20" after 7 answers.

## 11. Open questions
- None. Q-1..Q-3 auto-accepted (recommended) — see qa.md.
  Recommended (a): an h1 "Deck complete" (focused) and the progress "20 / 20" below it, nothing else. The existing
  "Back to Home" link at the top of every drill screen is the way out (`src/ui/App.tsx:24-26`). Opening the drill
  again starts a new deck. Alternatives: (b) also an "Another deck" button that starts a new deck of the same
  mode (this takes TASK-7.4 AC#6 early); (c) a second "Back to Home" control under the heading (it duplicates the
  top link); (d) return to Home at once with no screen; (e) build the summary now (TASK-7.4 scope).]
  directly under the drill's h1, plain text exactly "7 / 20", with `margin: 0` like lesson practice's "1 / 5"
  (`src/ui/LessonPractice.tsx:142`). It is not a live region: screen readers reach it in reading order, and the
  grade's `role="status"` still announces each answer (D-6). It adds 34 px and still fits 375 × 667 and
  320 × 667 (§3). Alternatives: (b) on the heading's line, right-aligned (no added height; not measured);
  (c) `aria-live="polite"` or `role="status"` (announced together with the grade on every answer, and it breaks
  locked tests that expect one status); (d) a `<progress>` bar with the text; (e) worded "7 of 20 answered".]
  that wait for TASK-7.4 (its AC#7, REQ-057.2)? Recommended (a): wait for TASK-7.4. Here the record stays
  `in-progress` as under the 7.15 rollover. This respects the owner boundary, and TASK-7.4 finishes the record
  together with its summary. Nothing reads the status yet: TASK-7.6 and TASK-9.5 come later. Alternatives: (b) put
  the same record with `status: 'finished'`, `endedAt: Date.now()` on the write chain at the end (a small change,
  but it takes TASK-7.4 AC#7 early); (c) also clear the slot (TASK-7.4/7.9 own that per 7.15 A-10).]

## 12. Clarifications log
See `doit/TASK-7.3/qa.md`.
