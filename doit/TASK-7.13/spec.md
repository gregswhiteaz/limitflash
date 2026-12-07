# Spec: TASK-7.13 — Get decks of the size I chose in Settings

Status: READY (approved 2026-12-07)
Task: TASK-7.13 · Parent/epic: TASK-7 (Review the deck) · Requirements: REQ-023.1, REQ-023.2, REQ-025.1, REQ-057.1 (REQ-033 "from the next deck"; DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
A new deck takes its size from Settings (10, 20, 30 or 50; 20 by default) instead of the fixed 20. The size is read
once when the deck starts and is kept for that deck. A deck that is already running or is resumed keeps the size
in its stored record, so a change applies from the next deck. The deck record already stores the size, and the due
cap already follows the size, so the wiring is one line in `useDeckRun` plus tests and docs.

## 2. Scope
- In scope:
  - `src/ui/deck-run.ts`: when no `deckSize` test hook is passed, a new deck uses `useSettings().deckSize`.
  - Doc-comment updates in `BasicDrill.tsx` and `AdvancedDrill.tsx` (they say "20-card deck").
  - New acceptance file `src/ui/deck-size.acceptance.test.tsx` (AC#1 to AC#4). Two unit tests appended to
    `src/ui/deck-drill.test.tsx`. One additive layout-sweep state. README updates.
- Not doing:
  - Any change to the deck record, the unfinished-deck slot, `resume.ts` validation, the settings format, the DB
    schema or migrations. The record's `size` already exists (§3).
  - Any change to `dueShare` or deck composition (already size-driven, §3).
  - The answer-timer snapshot [TASK-7.16 / E07-S15]. Any Settings screen text such as "applies from the next deck".
  - A new e2e spec file (Lean CI). Removing the `deckSize` test-hook prop.
  - Re-pinning tests: none is needed (§10).
- Scope budget: files=7, lines=420

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The `deckSize` prop on `BasicDrill`/`AdvancedDrill`/`useDeckRun` stays a test hook and wins over Settings when passed. Routes never pass it. | yes | 9 existing tests pass `deckSize={10}` without a settings provider (`src/ui/deck-retry.acceptance.test.tsx:215` and others); keeping the hook means none of them change. | Remove the prop and seed Settings in every such test. |
| A-2 | The size is read in the `useState` initializer of `useDeckRun` (`src/ui/deck-run.ts:103`), i.e. once per deck mount. A later Settings change never alters a mounted deck. | yes | "Another deck" remounts the deck with a new `key` (`src/ui/BasicDrill.tsx:66-75`), so each deck re-reads Settings. This is the snapshot TASK-10.2 A-2 planned for. | Read Settings in a ref at screen mount (would make "Another deck" ignore a change). |
| A-3 | One additive `SWEEP_STATES` entry, "Basic drill, deck size 10 from Settings", covers DoD#4/5/6/8 for the changed progress line and doubles as REQ-033's e2e fit criterion (deck size part). | yes | The progress line is the only changed screen state; a new e2e file is not allowed (Lean CI). | No sweep state (argue the screen is unchanged). |

## 3. Current system
- Deck size is fixed at 20 only by a default: `useDeckRun` destructures `deckSize = DEFAULT_SETTINGS.deckSize`
  (`src/ui/deck-run.ts:89`; `DEFAULT_SETTINGS.deckSize` is 20 at `src/core/settings/settings.ts:11`). It passes that
  size to both `startDeckRecord` and `build` (`src/ui/deck-run.ts:97-98`). Routes pass no `deckSize`
  (`src/ui/BasicDrill.tsx:48`, `src/ui/AdvancedDrill.tsx:162`).
- The deck record already stores the size: `DeckRecord.size` (`src/core/deck/deck-record.ts:19`), set by
  `startDeckRecord(mode, size, …)` (`src/core/deck/deck-record.ts:55-69`). No persisted-format change is needed.
- A resumed deck keeps its stored size: `useDeckRun` takes `resume.record` and `resume.cards` instead of calling
  `start()` (`src/ui/deck-run.ts:103-112`), and the total is the played cards (`:147`, `:250`). `resumableDeck`
  checks `record.size` is one of 10/20/30/50 and `cards.length <= record.size` (`src/core/deck/resume.ts:26,119,128`).
- The due cap is computed from the size: `dueShare(size) = floor(size * 3 / 5)` (`src/core/deck/deck.ts:49-52`),
  used by `planDeck` (`:79`). 10→6, 20→12, 30→18, 50→30, already tested for all four sizes
  (`src/core/deck/deck-rules.test.ts:15-16`).
- `useSettings()` returns the session settings, `DEFAULT_SETTINGS` without a provider
  (`src/ui/stored-settings.tsx:22-25,58-60`); `StorageGate` provides it in both loaded and unavailable cases
  (`src/ui/StorageGate.tsx:77,98`).
- Tests: vitest (`npm test`, with coverage), happy-dom per file; gate-level patterns in
  `src/ui/deck-progress.acceptance.test.tsx:200-248` (seeding schedules `{ box, dueAt, answeredAt }` through
  `openProgressStore(factory).putEntry('schedules', …)`, reading the `unfinishedDeck` slot) and
  `src/ui/Settings.acceptance.test.tsx:63-79` (`launch`, `seedSettings`).
- Existing code to reuse:
  - `src/ui/stored-settings.tsx` → `useSettings`, `StoredSettingsProvider`, `StoredSettingsContext` (unit tests).
  - `src/core/deck/deck.ts` → `buildBasicDeck`, `buildAdvancedDeck` to predict the dealt cards.
  - `src/core/deck/retry.ts:38` `playedCards`, `:63` `addRetry` → the played order with a retry (AC#4).
  - `src/core/deal/level-deal.ts` `dealableSpots([1])`, `src/core/schedule/schedule.ts:38` `cardKey` → due keys.
  - `chartAnswer`/`readCell`/`legalAnswers`/`gradeAdvanced` for correct and Wrong Advanced answers, as in
    `src/ui/deck-progress.acceptance.test.tsx:100-101`.
  - `e2e/support/seed-answers.ts` `readStoredSettings`; sweep Settings states at `e2e/layout-sweep.spec.ts:2148-2186`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Fallback order for a new deck's size: `options.deckSize ?? useSettings().deckSize`. | Settings only | A-1. | no | n/a |
| D-2 | No re-pins. A prototype of the change ran the full unit suite: 170 files, 757 tests, all pass. | Re-pin tests that say 20 | They render without a provider or with no stored settings, so they still get 20. | no | n/a |

## 5. Design

### Files to create / modify
- `src/ui/deck-run.ts` — call `useSettings()` unconditionally at the top of `useDeckRun`; default `deckSize` to its
  `deckSize`; drop the `DEFAULT_SETTINGS` import; update the `deckSize` doc comment (`:57`).
- `src/ui/BasicDrill.tsx`, `src/ui/AdvancedDrill.tsx` — doc comments only (`:28,37` and `:141,150`): "a stored deck of
  the Settings deck size".
- `src/ui/deck-size.acceptance.test.tsx` — new, happy-dom (SPEC-01 to SPEC-04).
- `src/ui/deck-drill.test.tsx` [unlocked] — append two unit tests (SPEC-05, SPEC-06). Additive only.
- `e2e/layout-sweep.spec.ts` [locked, 19 owners, TASK-2.1 to TASK-8.4, TASK-10.2 entries too] — append one
  `SWEEP_STATES` entry (SPEC-07). Additive only.
- `README.md` — `:69`, `:139` "a 20-card deck" → "a deck of the Settings deck size (20 by default)"; `:261-262`
  replace "once TASK-7.13 lands; until then decks stay 20 cards" with "from the next deck; a deck in progress or
  resumed keeps its size".

### Components, interfaces and data
- `useDeckRun` signature is unchanged. Inside: `const { deckSize: chosen } = useSettings();` then
  `deckSize = chosen` as the destructuring default. `start()` is only called from the `useState` initializer, so
  the size is fixed per deck (A-2). The record's `size` equals the size passed to `build`.

### Rules and algorithms
- New deck: size = hook prop if given, else Settings. Resumed deck: size = stored `record.size`, cards = stored cards.
- Due cap = `dueShare(size)`; e.g. size 50 with 40 due → 30 due first, then 20 new.

### Error handling and configuration
- No new errors. Missing or unreadable settings already give 20 (TASK-10.2 SPEC-05).

## 6. Behaviour specification

### SPEC-01: Deck size 10 gives a 10-card Basic deck
- Verifies: AC#1
- Behaviour: Given a fake-indexeddb store whose `settings` slot is `{ deckSize: 10, timer: 'off' }`, When
  `<StorageGate storage={createAppStorage(openProgressStore(factory))}><BasicDrill seeds={seedsOf(S)} /></StorageGate>`
  mounts, Then the line under the h1 reads `0 / 10`, the stored deck record has `size: 10`, and the
  `unfinishedDeck` slot has 10 cards. When the learner answers each card with its tier (from
  `buildBasicDeck({ size: 10, … seed: S })`) and continues, Then exactly 10 cards are dealt, the h1 is
  "Deck complete" and the line reads `10 / 10`. The loop test ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-size.acceptance.test.tsx::with deck size 10 a Basic drill deals 10 cards, reads 0 / 10 and stores size 10`

### SPEC-02: Deck size 50 with 40 Advanced cards due puts 30 due cards first
- Verifies: AC#2
- Behaviour: Given settings `{ deckSize: 50, timer: 'off' }` and 40 level-1 Advanced schedules (keys from
  `dealableSpots([1])` × `HAND_CLASSES`, all with `dueAt < T`, distinct `dueAt`), When an Advanced drill mounts in a
  `StorageGate` with a fixed seed, Then the line reads `0 / 50`, the record's size is 50, and the slot's 50 card keys
  are distinct; the first 30 are the 30 oldest-due keys, oldest first; none of the last 20 is one of the 40 due keys.
- Verification: acceptance `src/ui/deck-size.acceptance.test.tsx::with deck size 50 and 40 Advanced cards due the deck has 50 cards and the first 30 are due`

### SPEC-03: A change mid-deck applies from the next deck
- Verifies: AC#3
- Behaviour: Given `<StorageGate><App routes={…} /></StorageGate>` over a fresh fake-indexeddb store, with the basic
  route's screen `() => <BasicDrill seeds={seedsOf(S)} />` and the other routes from `ROUTES`, When the learner opens
  `#/basic` (line `0 / 20`), answers 3 cards with their tier and continues, opens `#/settings` and clicks
  "30 cards", returns to Home and clicks "Resume deck", Then the line reads `3 / 20` and the fourth card of
  `buildBasicDeck({ size: 20, … seed: S })` is shown. When they click "End deck" then "Another deck", Then the line
  reads `0 / 30`. The store then holds two deck records: the first with size 20 (status finished), the second with
  size 30 (in progress).
- Verification: acceptance `src/ui/deck-size.acceptance.test.tsx::changing deck size to 30 during a 20-card deck keeps that deck at 20 and the next deck has 30`

### SPEC-04: Deck size 30 Advanced deck ends after the 30th card plus retries
- Verifies: AC#4
- Behaviour: Given settings `{ deckSize: 30, timer: 'off' }` and a fixed seed S whose deck card 1 has a legal answer
  graded Wrong (asserted as a precondition), When an Advanced drill mounts in a `StorageGate`, Then the line reads
  `0 / 30`. When the learner answers card 1 Wrong, Then it reads `1 / 31`. When every later card, the retry included
  (order from `playedCards`/`addRetry`), is answered with its chart answer and continued, Then 31 cards are dealt,
  the h1 is "Deck complete", the line reads `31 / 31`, 31 answers are stored and no further card is dealt. The loop
  test ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-size.acceptance.test.tsx::with deck size 30 an Advanced deck reads 0 / 30 and ends after the 30th card plus its retry`

### SPEC-05: The size is fixed when the deck starts
- Verifies: AC#3
- Behaviour: Given a `StoredSettingsProvider` (memory store, loaded `{ deckSize: 20, timer: 'off' }`) around a
  `StoredProgressProvider` and `<BasicDrill seeds={seedsOf(S1, S2)} />`, When 1 card is answered and a probe calls
  `setDeckSize(30)` while the deck stays mounted, Then the line still reads `1 / 20` and the record size is 20. When
  "End deck" then "Another deck", Then it reads `0 / 30`.
- Verification: unit `src/ui/deck-drill.test.tsx::a deck size change while a deck is mounted applies only to the next deck`

### SPEC-06: The deckSize test hook wins over Settings
- Verifies: AC#1
- Behaviour: Given a settings provider loaded with `{ deckSize: 50, timer: 'off' }`, When
  `<BasicDrill seeds={seedsOf(S)} deckSize={10} />` mounts, Then the line reads `0 / 10` and the record size is 10.
- Verification: unit `src/ui/deck-drill.test.tsx::an explicit deckSize prop overrides the Settings deck size`

### SPEC-07: Layout sweep for a deck of the chosen size
- Verifies: DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: One additive `SWEEP_STATES` entry "Basic drill, deck size 10 from Settings", `drillCard: true`: `goto('/')`,
  open Settings, check "10 cards", poll `readStoredSettings(page)` to `{ deckSize: 10, timer: 'off' }` (helper loaded
  by dynamic import), click "Back to Home", click "Basic drill", wait for the "Trash" button. `check`:
  `.deck-progress` has text `0 / 10`. Shared checks pass: axe 0 violations, app origin only, targets ≥ 44 px, no
  horizontal scroll 320–1440, card fits 375 × 667.
- Verification: command `npm run build && npx playwright test e2e/layout-sweep.spec.ts -g "deck size 10 from Settings"`

### SPEC-08: Quality gates and no regressions
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: The full unit suite (no re-pins, no assertion removed), lint with 0 warnings, Prettier, typecheck and
  coverage (`src/core/**` ≥ 90% lines, overall ≥ 70%) pass.
- Verification: command `npm test && npm run lint && npm run typecheck`

### SPEC-09: README says decks use the Settings size
- Verifies: DoD#7
- Behaviour: README no longer says decks stay 20 until TASK-7.13; the Basic and Advanced paragraphs and the Settings
  paragraph say a new deck uses the Settings deck size and a deck in progress or resumed keeps its size.
- Verification: command `! grep -n "until then decks stay 20" README.md && grep -n "keeps its size" README.md`

## 7. Edge cases
- No provider / no or unreadable stored settings: 20 (TASK-10.2 SPEC-05, SPEC-08); existing 20-card tests prove it.
- Resumed deck after a size change: SPEC-03. Change while a deck is mounted: SPEC-05.
- Fewer due cards than the cap, or too few new cards: existing composition tests (`src/core/deck/deck.test.ts:33,73`).
  Pools are never short for 50: Basic has 169 classes; Advanced level 1 has several spots × 169.
- A stored record with a size outside 10/20/30/50 is already rejected by `resume.ts:119`. N/A here.

## 8. Security considerations
- The only input is the session settings value, already validated by `parseSettings` at load. No new storage
  format, dependency, request, randomness or secret. Origin check runs in SPEC-07.

## 9. Non-functional
- A 50-card deck builds in one synchronous call as today; no measurable change. Layout targets as SPEC-07.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then Settings → 10 cards → Back to Home → Basic drill: the line reads "0 / 10".
- New tests: `src/ui/deck-size.acceptance.test.tsx` → SPEC-01..04; `src/ui/deck-drill.test.tsx` (appended) →
  SPEC-05, SPEC-06; `e2e/layout-sweep.spec.ts` (appended state) → SPEC-07. Heavy loops end with a bare `}, 30_000);`.
- Re-pins: none. Prototype (repo copy in scratch, `deck-run.ts` changed as §5, `vitest run src`): 170 files,
  757 tests passed. Tests that pin 20 still pass because they have no settings provider or no stored settings:
  `src/ui/deck-progress.acceptance.test.tsx` [locked TASK-7.3], `src/ui/deck-drill.acceptance.test.tsx:96`
  [locked TASK-7.15], `src/ui/deck-resume.acceptance.test.tsx` [locked TASK-7.6]. The only test that seeds a non-20
  size and opens a drill, `e2e/storage-restart.spec.ts:75-81`, asserts only the two hole cards, so it is unaffected.
- End-to-end scenario for the Judge: Settings → 30 cards; Home → Advanced drill: "0 / 30". Answer 2 cards, open
  Settings → 10; Home → Resume deck: "2 / 30". End deck → Another deck: "0 / 10".

## 11. Open questions
None.

## 12. Clarifications log
See `doit/TASK-7.13/qa.md`.
