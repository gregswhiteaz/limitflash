# Spec: TASK-7.7 — End a deck early and see the summary so far

Status: READY (approved 2026-12-07)
Task: TASK-7.7 · Parent/epic: TASK-7 (Review the deck) · Requirements: REQ-023.3, REQ-057.2 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
Every card and feedback screen of a Basic or Advanced deck gets an "End deck" control. Picking it ends the deck at
once, with no confirmation. It shows the TASK-7.4 summary over the cards answered so far and stores the deck record
as `finished` with its end time. Unanswered cards and pending retry cards are dropped: no answer, schedule or slot
write is made for them. The deck can no longer be resumed.

## 2. Scope
- In scope:
  - `useDeckRun` gains `end()`: it ends the deck early, writes the finished record on the shared chain, clears the
    session's resumable deck and fixes the summary's count (§5).
  - `EndDeck` control in `deck-view.tsx`, rendered by `BasicDeck` and `AdvancedDeck` while the deck runs (Q-1).
  - CSS for the control. README paragraph.
  - Tests: one new acceptance file (AC#1–#4 plus resume), unit cases in `deck-drill.test.tsx`, two additive
    layout-sweep states, and value-only re-pins of 4 locked tests (§10).
- Not doing (owner in brackets):
  - A confirmation step. Discarding a deck or setting `discarded` [TASK-7.9]. Deck size from Settings [TASK-7.13].
  - Clearing or rewriting the unfinished-deck slot (A-2). No persisted-format, schema or DB-version change, no new
    `ProgressStore` method, dependency, npm script, CI job or `*.slow.*` test.
  - End deck in lesson practice or the test-hook stream drills (`seed`/`hands`/`card` props): they are not decks.
  - A new e2e journey. The jsdom acceptance tests cover the behaviour and the layout sweep covers the browser
    render (Lean CI).
- Scope budget: files=13, lines=750   (src ~110: deck-run +45, deck-view +15, BasicDrill +5, AdvancedDrill +5,
  app.css +15; tests ~600: acceptance 330, deck-drill +150, sweep +90, re-pins ~12; README +10)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | With 0 answers the Accuracy figure reads "— (0 Acceptable)" (AC#2's "—" plus the Acceptable count every summary shows). Median answer time "—". Every count "0". No Wrong or Retry list | yes | `formatAccuracy` already renders this for no records (`src/core/accuracy/accuracy.ts:47-65`, pinned by `src/core/deck/deck-summary.test.ts:137`). It is the unchanged E07-S04 summary | Special-case a bare "—" |
| A-2 | The unfinished-deck slot is not written or cleared by End deck. Only the record changes to `finished` | yes | Same rule as a normal end (TASK-7.4 Q-2). `resumableDeck` returns null for a `finished` record (`src/core/deck/resume.ts:125`), so a relaunch offers no Resume | Clear the slot (extra write) |
| A-3 | End deck pressed while an answer write is in flight (the answer is picked, its feedback not yet shown) does not end at once. The deck ends as soon as that write settles (stored or failed). That answer counts as answered (summary, schedule) and its feedback is never shown. A second press meanwhile does nothing more | yes | The answer was given before End deck and is stored anyway (`addAnswer` cannot be cancelled). Counting it keeps the summary, the answers store and the schedules in agreement (AC#4). The wait is one IndexedDB write | Ignore End deck while saving; or end at once and leave the stored answer out of the summary |
| A-4 | `endedAt` is `Date.now()` when the deck ends: the press, or the settle in A-3 | yes | Same as the last Continue (TASK-7.4 A-3) | Last `answeredAt` |
| A-5 | Without a StorageGate (A-7 of TASK-7.15), End deck shows the summary and writes nothing | yes | Same as every other deck write | n/a |

## 3. Current system
- `useDeckRun` (`src/ui/deck-run.ts:34-206`): `played = playedCards(cards, retries)` (`:120`). `answer` is ignored
  once ended, while a pick shows, or while saving (`:124`). It chains addAnswer → recordAnswer/show/`noteDeck(
  resumableOf(...))` → storeSchedule → writeSlot on `chain.current` (`:137-161`). `next()` on the last card sets
  `ended` and appends `putDeck({...record, status: 'finished', endedAt: Date.now()})` once, guarded by `finished`
  (`:165-181`). `answered = ended ? total : index + (pick ? 1 : 0)`, `total = played.length` (`:185-186`).
- The write chain is shared by consecutive decks of one drill screen (`BasicDrill.tsx:50-72`,
  `AdvancedDrill.tsx:155-180`; TASK-7.4 D-4). Appending the finished-record write to `chain.current` therefore puts
  it after every earlier write of this deck, including an in-flight answer's schedule and slot writes, and before
  the next deck's first write.
- Retries are added when a Wrong feedback shows, at played index `min(at + 4, total)` (`src/core/deck/retry.ts:59-85`,
  TASK-7.5 A-1/A-4). So at any moment every retry with `index >= answered` is pending (not yet played).
- Session resume state: `noteDeck` sets `unfinished` (`src/ui/stored-progress.tsx:17-19,62`). Home shows "Resume
  deck" while it is non-null (`src/ui/Home.tsx:16-29`). `resumableOf` returns null unless 1 <= position < total
  (`src/core/deck/resume.ts:173-182`).
- Screens: `BasicDeck` renders `<h1>`, `DeckProgress`, `BasicCardView` (`src/ui/BasicDrill.tsx:114-130`).
  `AdvancedDeck` renders `<h1>`, `DeckProgress`, `AdvancedCardView`, `AdvancedFeedback` (`src/ui/AdvancedDrill.tsx:240-270`).
  `App` renders the `a.back-link` "Back to Home" (min 44 × 44) before the screen in `main#app-root`
  (`src/ui/App.tsx:28-36`, `src/ui/app.css:13-18,73-78`).
- `DeckSummary`/`DeckComplete` (`src/ui/deck-view.tsx:18-155`): the h1 "Deck complete" takes focus on mount (`:19-22`).
  The progress line is the h1's next sibling. The actions ignore pointer taps for 500 ms after mount (TASK-7.4 A-6),
  so a double tap on End deck cannot hit "Another deck".
- Feedback's document-level Enter/Space handler ignores keys whose target is a button or link (`src/ui/Feedback.tsx:100-113`,
  `CONTROLS` at `:36`). So Enter on a focused End deck button does not also continue.
- Locked-test constraints:
  - The h1's `nextElementSibling` text must be exactly "n / total" (`src/ui/deck-progress.acceptance.test.tsx:104`;
    also `deck-retry`/`deck-resume`/`deck-summary` acceptance). `.deck-progress` text must be exact (e2e
    `deck-end`, `deck-retry`, `deck-resume`, `deck-summary`). So the control can't sit inside or before the
    progress line, nor between it and the h1.
  - Unscoped button lists on deck screens: `e2e/continue-double-tap.spec.ts:37,46`,
    `e2e/feedback-double-tap.spec.ts:36,40`, `e2e/pages-base-path.spec.ts:60,72,78,86`,
    `src/ui/BasicDrill.test.tsx:171`. A new `<button>` on deck screens changes these expected values (§10).
    `e2e/deck-end.spec.ts:74` and `layout-sweep.spec.ts:1133` see only the summary/end fixture, so they are unaffected.
  - Drill states with `drillCard: true` must fit 375 × 667 (`e2e/layout-sweep.spec.ts:1043-1110` and the live
    "Basic drill card/graded", "Advanced drill card/answered" states). The control must add no height.
- Tests: Vitest + happy-dom + fake-indexeddb, with `mount`/`settle`/`seedsOf`/`inProvider`/`Probe` helpers
  (`src/ui/deck-summary.acceptance.test.tsx:47-149`) and a held-write store (`src/ui/deck-drill.test.tsx:334-368`).
  Playwright sweep in `e2e/layout-sweep.spec.ts` (`SWEEP_STATES`, `screenFixtureHtml`).
- Existing code to reuse:
  - `src/ui/deck-view.tsx` → `DeckSummary` unchanged (summary over `run.answers`)
  - `src/core/deck/resume.ts` → `resumableOf` / `noteDeck(null)` pattern from the new-deck mount (`deck-run.ts:107`)
  - `src/core/deck/retry.ts` → `playedCards`, `addRetry`, `isWrong` (tests compute pending retries with them)
  - `src/ui/deck-summary.acceptance.test.tsx`, `src/ui/deck-retry.acceptance.test.tsx` → harness helpers, `figure`,
    `playBasic`-style loops (copied; locked files are not imported)
  - `e2e/layout-sweep.spec.ts` → the TASK-7.3 "feedback with answer lines and deck progress" fixture and
    `expectActionsInFirstScreen`

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Control text, element and placement | see Q-1 | User-visible text and UX | yes | Q-1 auto-accepted (recommended) |
| D-2 | Summary heading after an early end | see Q-2 | User-visible text | yes | Q-2 auto-accepted (recommended) |
| D-3 | Summary count after an early end | see Q-3 | User-visible number | yes | Q-3 auto-accepted (recommended) |
| D-4 | End deck calls `noteDeck(null)`, so Home shows no Resume deck in the session. A relaunch shows none because the record is `finished` | Leave `unfinished` set | Home would offer to resume a finished deck until the next launch | no | n/a |
| D-5 | The finished-record `putDeck` is appended to `chain.current` once per deck, shared with `next()`'s guard (`finished` ref). Nothing else is written at the end | Separate chain | Keeps the TASK-7.4 D-4 order: the deck's answer/schedule/slot writes, then its finished record, then the next deck's writes | no | n/a |
| D-6 | No new e2e journey (Lean CI) | One e2e "End deck" journey | jsdom acceptance tests drive the real components and store; the sweep renders the control in Chromium and WebKit | no | n/a |

## 5. Design

### Files to create / modify
- `src/ui/deck-run.ts` — `end()`; early-end state; deferred end while saving (A-3); `answered`/`total` at end.
- `src/ui/deck-view.tsx` — export `EndDeck({ onEnd })`.
- `src/ui/BasicDrill.tsx` — render `<EndDeck onEnd={run.end} />` in `BasicDeck` while not ended.
- `src/ui/AdvancedDrill.tsx` — same in `AdvancedDeck`.
- `src/ui/app.css` — `#app-root { position: relative; }` and `.end-deck` (Q-1 placement, ≥ 44 × 44).
- `README.md` — End deck paragraph in the drill text.
- `src/ui/deck-end-early.acceptance.test.tsx` — new, SPEC-01..06.
- `src/ui/deck-drill.test.tsx` — `describe`/`it('ending a deck early')` unit cases, SPEC-07.
- `e2e/layout-sweep.spec.ts` — 2 appended `SWEEP_STATES` entries plus `EndDeck` added to the existing deck-view import (SPEC-09).
- `e2e/continue-double-tap.spec.ts`, `e2e/feedback-double-tap.spec.ts`, `e2e/pages-base-path.spec.ts`,
  `src/ui/BasicDrill.test.tsx` — value-only re-pins (SPEC-08).

### Components, interfaces and data
- `useDeckRun` returns, in addition to the current fields, `readonly end: () => void`. It does nothing once ended.
  `ended` becomes true for both a normal and an early end. No new persisted field.
- `EndDeck({ onEnd }: { readonly onEnd: () => void }): JSX.Element` →
  `<button type="button" className="end-deck" onClick={onEnd}>End deck</button>`. Server-renderable for the sweep.
- DOM order in `BasicDeck`/`AdvancedDeck`: `h1`, `DeckProgress`, `EndDeck`, then the card view and feedback. The
  h1's next sibling stays the progress line. Tab order: Back to Home, End deck, answers / Continue.
- CSS (Q-1 recommended): `#app-root { position: relative; }`;
  `.end-deck { position: absolute; top: 16px; right: 16px; display: inline-flex; align-items: center;
  justify-content: center; min-width: 44px; min-height: 44px; padding: 8px 16px; font: inherit; }`. It sits on the
  Back to Home row (that row starts at the 16 px padding and is 44 px tall), so it adds no height. At 320 px the row
  holds about 288 px: "Back to Home" (~100 px) and "End deck" (~100 px) do not overlap.

### Rules and algorithms
- R1 `end()` when not ended and not saving: let `a = index + (pick === undefined ? 0 : 1)` (answered so far) and
  `kept = retries.filter(r => r.index < a)` (pending retries dropped). Set the end state with
  `answered = a`, `total = deckCards.length + kept.length`. Call `noteDeck(null)` (store present). Append the finished
  record write to the chain once (D-5). The view then renders `DeckSummary` with `run.answers`, `run.answered`,
  `run.total`.
  - Example (AC#1): a 20-card Basic deck, cards 1–6 answered with card 4 Wrong. Card 4's retry is at index 7, and card
    7 is on screen. Then a = 6, kept = [], and the summary reads "6 / 20" (Q-3). The progress line just before read "6 / 21".
  - Example: 9 answered where the 9th played card was card 2's retry (index 5): kept = [that retry], so "9 / 21".
  - Normal end (`next()` on the last card) is unchanged: answered = total = played.length.
- R2 `end()` while saving (A-3): record the request. When the in-flight answer's write settles (either branch), the
  run accepts the answer into `answers` (as `show()` does today) and applies R1 with `a = index + 1`. The retries
  include the one this answer may add, which is then pending and dropped. It does not call `noteDeck(resumableOf(...))`.
  The schedule and slot writes for that answer still run on the chain (they are already queued), then the finished record.
- R3 Nothing is written for unanswered or dropped cards: no answer, no schedule. Retries never write schedules (TASK-7.5 A-5).
- R4 After an end, `answer`, `next` and `end` do nothing. The summary's "Another deck" works as today (new deck on the
  shared chain).

### Error handling and configuration
- A failed finished-record write is logged with `console.error('Deck progress could not be saved', error)` via
  `logDeckError` and the summary still shows (TASK-7.4 A-4).
- A failed in-flight answer write under R2 is logged as today ("Answer could not be saved"). The answer still counts
  (TASK-7.3 A-2), and the deck still ends.
- No configuration.

## 6. Behaviour specification

### SPEC-01: End deck after 6 answers shows the summary so far and deals nothing more
- Verifies: AC#1, DoD#1
- Behaviour: Given a memory store in `inProvider`, `<BasicDrill seeds={seedsOf(S)} />` and S's 20-card deck
  `buildBasicDeck({size: 20, schedules: new Map(), now: T, seed: S})`, When cards 1–3 and 5–6 are answered with the
  hand's tier and card 4 with the first tier whose `gradeBasic` grade is `wrong`, each followed by Continue, the
  progress reads "6 / 21", and "End deck" is clicked on card 7's card screen, Then at once (after `settle()`): no hole cards,
  no answer group and no "End deck" remain; the h1 is "Deck complete" and focused; its next sibling reads "6 / 20"
  (Q-3); figures Accuracy "83.3% (0 Acceptable)", Correct "5", Acceptable "0", Wrong "1", Major "0" or "1" per
  `gradeBasic`; the Wrong list has card 4's hand only; no "Retry cards" heading; `seeds` was called once; the store
  holds 6 answer records with the deck id. Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-end-early.acceptance.test.tsx::End deck after 6 Basic answers with 1 Wrong shows 83.3% Correct 5 Wrong 1 at 6 / 20 and deals no further card`

### SPEC-02: End deck from a feedback screen counts the shown answer
- Verifies: AC#1, DoD#1
- Behaviour: Given an Advanced deck (`levelOneDeck(S)`) in `inProvider`, When 6 cards are answered with their chart
  answers, Continue pressed after the first 5, and "End deck" clicked while card 6's feedback shows, Then the summary
  reads "6 / 20", Correct "6", Accuracy "100.0% (0 Acceptable)", and the store holds 6 answers. Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-end-early.acceptance.test.tsx::End deck on an Advanced feedback screen counts that answer and reads 6 / 20`

### SPEC-03: End deck with 0 answers
- Verifies: AC#2, AC#3
- Behaviour: Given a fresh Advanced deck in `inProvider` with a memory store, When "End deck" is clicked on card 1,
  Then the summary shows "0 / 20", Accuracy "— (0 Acceptable)" (A-1), Correct, Acceptable, Wrong and Major "0",
  Median answer time "—", and no "Wrong cards" or "Retry cards" heading. The one stored deck record has
  `status: 'finished'` and `endedAt: T`. The store holds 0 answers and 0 schedules.
- Verification: acceptance `src/ui/deck-end-early.acceptance.test.tsx::End deck with 0 answers shows a dash accuracy and all counts 0 and finishes the record`

### SPEC-04: The ended deck's record is finished with its end time
- Verifies: AC#3
- Behaviour: Given SPEC-01's deck at Date.now() = T, and Date.now() = T + 5000 when "End deck" is clicked, When
  `store.readDecks()` is read after `settle()`, Then exactly one record exists with the deck's id, `startedAt: T`,
  `status: 'finished'`, `endedAt: T + 5000`, `size: 20`.
- Verification: acceptance `src/ui/deck-end-early.acceptance.test.tsx::a deck ended by End deck is stored finished with its end time`

### SPEC-05: Only the answered cards' schedules change
- Verifies: AC#4
- Behaviour: Given a memory store seeded via `putEntry('schedules', key, {box: 2, dueAt: T - 1000, answeredAt: T - 1000})`
  for 8 Basic keys, and the provider's `schedules` map holding the same 8, the deck is `buildBasicDeck({size: 20,
  schedules, now: T, seed: S})`. Its first 8 cards are those due cards (`src/core/deck/deck.ts:80`). When cards 1–6
  are answered (card 4 Wrong, the rest by tier) and "End deck" is clicked on card 7, Then `readEntries('schedules')`
  holds exactly the 8 seeded keys. Cards 1–6 each equal `scheduleAnswer(seeded, grade, T)`. Cards 7 and 8 equal their
  seeded value, and none of cards 9–20 has an entry. The session `schedules` map equals the store. Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-end-early.acceptance.test.tsx::after End deck at card 7 only the 6 answered cards changed box or due time`

### SPEC-06: An ended deck cannot be resumed
- Verifies: AC#3
- Behaviour: Given a StorageGate app (`createAppStorage(openProgressStore(new IDBFactory()))`, as in
  `deck-resume.acceptance.test.tsx`), When Basic drill is opened, 3 cards answered, "End deck" clicked, then "Home"
  clicked, Then Home has no "Resume deck" link. After unmounting and re-rendering the app on the same factory
  (relaunch), Home still has no "Resume deck" link, and the raw slot still has `position: 3` (A-2).
- Verification: acceptance `src/ui/deck-end-early.acceptance.test.tsx::after End deck Home offers no Resume deck in the session or after a relaunch`

### SPEC-07: Early-end edge cases in the deck run
- Verifies: AC#1, AC#3, AC#4, DoD#3
- Behaviour: In `src/ui/deck-drill.test.tsx`:
  - (a) With a held `addAnswer` (pattern at `:334-368`), clicking Premium then "End deck" shows no summary yet. After
    `release()` and `settle()`, the summary shows "1 / 20" and counts that answer, and no feedback was rendered. The
    store holds 1 answer, that card's schedule, and the record `finished`. The writes after the click, recorded by a spying
    store is `addAnswer`, `putEntry(schedules)`, `writeSlot`, `putDeck(finished)`, with `putDeck` finished called once even after a second "End deck" click
    before release.
  - (b) Same with a rejected `addAnswer`: logs "Answer could not be saved", the summary counts 1, and the record is
    `finished`.
  - (c) "End deck" right after a Wrong answer's feedback shows (the retry was just added): "1 / 20", no Retry list.
  - (d) Outside a provider: the summary shows and nothing is written (A-5).
  - (e) A resumed deck (`resume` at position 5) ended at once reads "5 / 20". Its summary counts the 5 session
    answers, and its finished record keeps the stored `startedAt`.
  - (f) After "End deck", "Another deck" starts a new deck at "0 / 20" whose record is put after the ended deck's
    finished record.
  - (g) A rejected finished-record `putDeck` logs "Deck progress could not be saved" and the summary stays.
- Verification: unit `src/ui/deck-drill.test.tsx::ending a deck early`

### SPEC-08: Locked tests re-pinned for the new button, no assertion dropped
- Verifies: DoD#1
- Behaviour: The only edits to locked tests are these expected-value changes, with "End deck" first because it
  precedes the card in DOM order:
  - `e2e/continue-double-tap.spec.ts` [TASK-6.11] :37 `TIER_TEXTS` → `['End deck', ...TIER_TEXTS]`; :46
    `['Continue']` → `['End deck', 'Continue']`.
  - `e2e/feedback-double-tap.spec.ts` [TASK-6.10] :36 → `['End deck', 'Continue']`; :40 →
    `['End deck', ...TIER_TEXTS]`.
  - `e2e/pages-base-path.spec.ts` [TASK-2.2, TASK-4.1, TASK-6.1] :60 → `['End deck', 'Premium', …, 'Trash']`; :72
    → `['End deck', 'Continue']`; :78 and :86 → `['End deck', ...answers]`.
  - `src/ui/BasicDrill.test.tsx` [TASK-4.1, TASK-6.1] :171 `toHaveLength(5)` → `toHaveLength(6)`.
  - `e2e/layout-sweep.spec.ts` [TASK-2.1, 2.7, 2.9, 3.1, 3.3, 3.5, 3.6, 3.7, 3.8, 4.1, 5.8, 6.1, 6.2, 6.3, 6.5, 6.6]:
    additive only (SPEC-09).
  Every other locked test passes unedited.
- Verification: command `git diff --stat $(jq -r .base_commit doit/TASK-7.7/state.json) -- e2e/continue-double-tap.spec.ts e2e/feedback-double-tap.spec.ts e2e/pages-base-path.spec.ts src/ui/BasicDrill.test.tsx && npx playwright test e2e/continue-double-tap.spec.ts e2e/feedback-double-tap.spec.ts e2e/pages-base-path.spec.ts && npx vitest run src/ui/BasicDrill.test.tsx`

### SPEC-09: Layout sweep: End deck on the tallest card and the 0-answer summary
- Verifies: DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Two entries appended to `SWEEP_STATES`:
  - "Advanced drill feedback with answer lines, deck progress and End deck, longest line" (`drillCard: true`): the
    TASK-7.3 fixture (`:1073-1110`) with `createElement(EndDeck, { onEnd: () => undefined })` after `DeckProgress`.
    Check: button "End deck" visible; its bounding box and the "Back to Home" link's box do not intersect and have
    equal `y`; `expectInView(page, 'button.end-deck', name)`.
  - "Deck summary, ended early with 0 answers": `DeckSummary` with `answered: 0, total: 20, records: []` after the
    back link. Check: "0 / 20" visible; Accuracy reads "— (0 Acceptable)"; no `ul.wrong-cards`;
    `expectActionsInFirstScreen(page, name)`.
  Shared checks: zero axe violations, no horizontal scroll at 320–1440, controls ≥ 44 × 44, one origin, and the
  drill-card fit. The existing live states ("Basic drill card", "Basic drill graded", "Advanced drill card",
  "Advanced drill answered", "Basic drill graded, progress won't be saved") now include the button and must still pass.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts`

### SPEC-10: Full suites, lint, typecheck, Prettier, coverage
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Every unit, acceptance and e2e test passes. Lint, type and format warnings are zero. `src/core/**` ≥ 90%
  lines, overall ≥ 70%.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e`

### SPEC-11: README describes End deck
- Verifies: DoD#7
- Behaviour: The README's drill text says every deck card and feedback screen has "End deck". It ends the deck at
  once with no confirmation and shows the summary over the cards answered so far ("6 / 20"). Unanswered and pending
  retry cards are dropped with their schedules unchanged. The record is stored `finished`, and the deck can't be
  resumed. `tests/readme.test.ts` passes.
- Verification: command `grep -n "End deck" README.md && npx vitest run tests/readme.test.ts`

## 7. Edge cases
- 0 answers: SPEC-03. Ending on a card vs a feedback screen: SPEC-01, SPEC-02.
- Pending retries dropped, including one just added: SPEC-01, SPEC-07c. An answered retry kept in the total: R1 example, SPEC-07 can add it.
- End deck during an in-flight answer write (stored or failed), double press: SPEC-07a/b.
- Resumed deck ended: SPEC-07e. Another deck after an early end (shared chain order): SPEC-07f.
- Failed finished-record write: SPEC-07g. No store: SPEC-07d.
- Enter on focused End deck during feedback: the Feedback key handler skips buttons (`Feedback.tsx:108`), so only the deck ends.
- Double tap on End deck: the summary's 500 ms action guard (TASK-7.4 A-6) absorbs the second tap.
- Concurrency across tabs: N/A beyond TASK-7.15 (last writer wins).

## 8. Security considerations
- No new trust boundary or input: the control is a fixed-text button. Stored values render as text nodes, as today.
- No new origin (SPEC-09). No new dependency. Randomness unchanged (no draw on End deck; `seeds` is not called).
  Authn/authz, secrets, logs: N/A (existing fixed log messages only).

## 9. Non-functional
- End deck shows the summary on the next render (one state update). Under A-3 it waits for one in-flight write.
- No height is added to drill screens (sweep fit check, SPEC-09). Acceptance tests that play 6+ cards end with
  `}, 30_000);`. No slow-tagged test. No new e2e journey.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, open http://localhost:5173/limitflash/ → Basic drill, answer 6 cards (one Wrong), press
  "End deck": the summary shows "Deck complete", "6 / 20" and the figures; Home shows no "Resume deck".
- E2E command: `npm run e2e`
- New tests: `src/ui/deck-end-early.acceptance.test.tsx` → SPEC-01..06; `src/ui/deck-drill.test.tsx` → SPEC-07
  (unlocked); `e2e/layout-sweep.spec.ts` → SPEC-09 (additive).
- Locked re-pins (owners from `locked_tests`; no assertion dropped): see SPEC-08. Checked and not edited:
  `src/ui/deck-progress.acceptance.test.tsx` [TASK-7.3] (h1 sibling and innerHTML-at-end unchanged),
  `src/ui/deck-summary.acceptance.test.tsx` [TASK-7.4], `src/ui/deck-retry.acceptance.test.tsx` [TASK-7.5],
  `src/ui/deck-resume.acceptance.test.tsx` [TASK-7.6], `src/ui/deck-drill.acceptance.test.tsx` [TASK-7.15]
  (buttons found by exact text), `e2e/deck-end.spec.ts` [TASK-7.3] (:74 is on the summary),
  `e2e/deck-summary.spec.ts`, `e2e/deck-retry.spec.ts`, `e2e/deck-resume.spec.ts`, `e2e/deck-storage.spec.ts`,
  `e2e/basic-drill-seed.spec.ts` (named buttons; "End deck" is not a substring of any name they use);
  stream-mode jsdom tests (`BasicDrill.feedback`, `continue-tap-guard`, `Feedback.double-tap`, `AdvancedDrill.*`)
  have no End deck.
- Judge scenario: `npm run build && npm run preview -- --port 4173`, open http://localhost:4173/limitflash/ → Basic
  drill. Answer 6 cards (one Wrong) and press "End deck" on card 7: "Deck complete", "6 / 20", accuracy 83.3%, Wrong 1.
  Back to Home: no "Resume deck". Reload: still none. In DevTools the `decks` record is `finished` with `endedAt`.
  Advanced drill → "End deck" at once: "0 / 20", "— (0 Acceptable)". At 320 px "End deck" sits right of "Back to Home".

## 11. Open questions
None — Q-1..Q-3 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-7.7/qa.md`.
