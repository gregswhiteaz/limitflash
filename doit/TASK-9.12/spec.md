# Spec: TASK-9.12 — Reset my progress to a fresh start

Status: READY (approved 2026-12-08)
Task: TASK-9.12 · Parent/epic: TASK-9 (Track mastery and rank) · Requirements: REQ-032.1, REQ-032.2, REQ-032.3 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
Adds a "Reset progress" button to the Settings screen. It first shows a confirmation that names what will be
deleted. On Reset, the app clears every progress store in the one existing IndexedDB transaction
(`clearProgress(true)`), keeps the settings, reloads the stored state and remounts the session providers. Home and
Progress then show a fresh start at once, without a reload. The storage delete already exists and is tested. The
gap is the Settings UI, an `AppStorage.resetProgress()` entry point and the in-memory session reset.

## 2. Scope
- In scope:
  - `AppStorage.resetProgress()` in `src/storage/app-storage.ts`.
  - In `src/ui/StorageGate.tsx`: a `ResetProgressContext`, a generation `key` that remounts the three session
    providers after a reset, and the existing confirmation markup moved into an exported `ResetConfirmation`
    component that both the gate and Settings use.
  - The Reset progress button, the in-place confirmation, the failure line and the focus handling in
    `src/ui/Settings.tsx`.
  - New jsdom (happy-dom) acceptance tests, a new unit test file, one e2e journey (AC#7), two additive sweep
    states, re-pins of 4 lines in TASK-10.2's and TASK-10.3's locked tests (Q-3), and a README paragraph.
- Not doing:
  - Any change to `clearProgress`, `PROGRESS_STORES`, the DB version, the migrations, the stored formats, or the
    TASK-2.7 unreadable-data Reset flow (its text and behaviour stay byte-identical).
  - Telling other open windows of the app about the reset (A-4).
  - Undo or export before reset. Clearing the `meta` store (the persistent-storage flag, TASK-2.7 A-6).
  - New dependencies, npm scripts or CI changes. A second e2e journey.
- Scope budget: files=11, lines=750

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | After the clear, `resetProgress` reloads through `load()` and the gate remounts `StoredProgressProvider`, `LessonTicksProvider` and `StoredSettingsProvider` with a new `key`. It does not add a `reset()` method to each provider. | yes | The providers read their props once (`stored-progress.tsx:65-87`, `lesson-ticks.tsx:22-28`, `stored-settings.tsx:42-46`). A remount drops every session cache in one place: answers, schedules, deck records, `best` and the `latest` ref, ticks, `unfinished`, settings. A reload also reads back the settings that were really kept. | A reset method per provider (3 files, easy to miss one). |
| A-2 | Levels need no separate reset. Unlocked levels are derived from the answers (`FocusDrill.tsx:38-50`, `Progress.tsx:22-24`). The `levels` slot is cleared with the `progress` store. | yes | Codebase. | — |
| A-3 | The reset uses `storage.current()`. When IndexedDB is unavailable, it clears the in-memory store the session uses. | yes | The same "drills write to current()" rule as `app-storage.ts:123-124,161`. | Hide Reset progress when storage is unavailable. |
| A-4 | Single window. If a second window of the app is open, its session still holds the old progress, and its next answer writes its best rank back (`progress-store.ts:244-262`). Not handled here. | yes | Neither the ACs nor REQ-032 mention multiple windows. Handling it needs a cross-window message (BroadcastChannel), which is new infrastructure. Raised as a scope concern. | Broadcast the reset and supersede other windows (follow-up). |
| A-5 | A double tap on the confirming Reset clears once. A ref guard plus disabled buttons while busy, the same as `StorageGate.tsx:69-81` (TASK-2.7 A-8). | yes | Codebase pattern. | — |

## 3. Current system
- Stack: React 19 + Vite + TypeScript. Vitest 5 with happy-dom and fake-indexeddb, Playwright for e2e
  (`package.json:10-22`). UI tests mount `<StorageGate storage={createAppStorage(openProgressStore(factory))}><App/>`
  over a fake-indexeddb factory (`src/ui/Settings.acceptance.test.tsx:61-72`).
- AC → code, and the gap:
  - AC#1: the confirmation markup already exists, with the exact deletion list and "Your settings are kept."
    (`src/ui/StorageGate.tsx:159-189`). It is reachable only from the unreadable-data screen. **Gap:** Settings
    (`src/ui/Settings.tsx:13-51`) has no button and no way to reach a confirmation.
  - AC#2 / AC#3: `ProgressStore.clearProgress(keepSettings)` clears answers, decks, schedules, lessonTicks and
    progress (the slots `levels`, `highestRank`, `unfinishedDeck`) in one `readwrite`, `durability: 'strict'`
    transaction, and the settings too unless `keepSettings`. It never clears `meta`
    (`src/storage/progress-store.ts:56-58,68-74,292-297`). It is tested as one transaction
    (`src/storage/app-storage.test.ts:138-160`). The memory store mirrors it (`src/storage/memory-store.ts:58-65`).
    **Gap:** no caller for a loaded store. `confirmReset` throws unless the last load was unreadable
    (`app-storage.ts:163-164`).
  - AC#4 / AC#5: Home derives rank, best, Resume and "Start here" from `StoredAnswersContext`,
    `LessonTicksContext` and `StoredProgressContext` (`src/ui/Home.tsx:15-20`). Progress and Focus derive levels,
    totals and best from the same contexts (`src/ui/Progress.tsx:22-30`, `src/ui/FocusDrill.tsx:38-50`). **Gap:**
    the providers hold session state initialised once from props (A-1), so after a clear they would still show
    the old progress until the next launch. This is the TASK-3.5 implementation note.
  - AC#6: the settings live in the separate `settings` store and `clearProgress(true)` leaves it alone. Deck start
    reads `useSettings()` (`src/ui/stored-settings.tsx:79-81`). **Gap:** none beyond the remount reading the kept
    settings back.
  - AC#7: a reload runs `loadProgress` again (`app-storage.ts:42-120`). **Gap:** tests only.
- Superseded interplay (TASK-7.17): when a newer version's upgrade closes the connection, `opening` is reset and
  `superseded()` becomes true (`progress-store.ts:218-225`). The gate then renders the "updated in another window"
  screen instead of `children` (`StorageGate.tsx:56-98`), so Settings is not visible. Risk: if supersession
  lands between the clear and the reload, `load()` would fail to open at the old version and switch to the
  in-memory fallback (`app-storage.ts:150-157`). That would replace the superseded screen with the "won't be
  saved" notice. **Handled:** `resetProgress` checks `current().superseded()` after the clear and then resolves
  `null` without loading (SPEC-08).
- Fit: Settings is not a `drillCard` state, so the sweep checks horizontal scroll, axe, 44 px targets and origin
  (TASK-10.3 §3). The confirmation reuses `.storage-actions` (`src/ui/app.css:365-376`: wrapping flex,
  44 × 44 minimum) and is already swept at every width as "Reset progress confirmation"
  (`e2e/layout-sweep.spec.ts:712-723`). The longest new line is the failure text (Q-1), which wraps.
- Existing code to reuse:
  - `src/storage/progress-store.ts:292-297` `clearProgress(true)` → the whole delete. Not rewritten.
  - `src/storage/app-storage.ts:150-158` `load()` → the reload after the clear.
  - `src/ui/StorageGate.tsx:159-189` → extracted as `ResetConfirmation`. Same DOM, so the TASK-2.7 tests stay green.
  - `src/ui/StorageGate.tsx:69-81` → the pending-ref and busy pattern.
  - `e2e/support/seed-answers.ts:9,36,63,89,116,139` → seed and read helpers for the e2e journey and sweep states.
  - `src/ui/Settings.acceptance.test.tsx:35-86` → the `mount`/`launch`/`settle`/`storedSettings` helpers. They are
    copied into the new test file, because the locked file exports nothing.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | User-visible text and labels. See Q-1. | see Q-1 | User-visible text | yes | Q-1 auto-accepted (recommended) |
| D-2 | Placement, focus and the screen shown after a reset. See Q-2. | see Q-2 | UX | yes | Q-2 auto-accepted (recommended) |
| D-3 | Re-pin 4 "no buttons on Settings" lines in locked tests. See Q-3. | see Q-3 | Locked tests of other stories | yes | Q-3 auto-accepted (recommended) |
| D-4 | Reuse `clearProgress(true)` in its one transaction. Settings and meta are kept. | per-store deletes | Atomic. A crash leaves all or none (task note). | no | n/a |
| D-5 | A failed clear rejects and deletes nothing. The session is unchanged and stays on the same store, with no switch to the in-memory store. | TASK-2.7 A-7 (switch to memory) | Here the data is readable and still intact. Switching would hide it for the session. | no | n/a |

## 5. Design

### Files to create / modify
- `src/storage/app-storage.ts` — add `resetProgress()` to `AppStorage`.
- `src/ui/StorageGate.tsx` — `ResetProgressContext`, the generation key, the exported `ResetConfirmation`.
- `src/ui/Settings.tsx` — the Reset progress button, the confirmation view, the failure line and focus.
- `src/storage/reset-progress.test.ts` — new, unit (SPEC-08).
- `src/ui/Settings.reset.acceptance.test.tsx` — new, happy-dom (SPEC-01 to SPEC-06, SPEC-09).
- `src/ui/Settings.acceptance.test.tsx` [locked, TASK-10.2] — re-pin lines 155 and 165 (Q-3).
- `src/ui/Settings.timer.acceptance.test.tsx` [locked, TASK-10.3] — re-pin lines 101 and 111 (Q-3).
- `e2e/progress-reset.spec.ts` — new, the one e2e journey (SPEC-07).
- `e2e/layout-sweep.spec.ts` [locked, many owners] — two additive states (SPEC-10). No existing line changes.
- `README.md` — a paragraph in the Settings section (SPEC-12).
- `src/ui/app.css` — only if needed: at most a top margin for the reset row (≤ 6 lines).

### Components, interfaces and data
- `AppStorage.resetProgress(): Promise<StorageState | null>`:
  1. `await current().clearProgress(true)`. If this rejects, `console.error('Progress could not be reset', error)`
     and re-throw. Nothing is deleted, and `last` and the fallback are unchanged.
  2. If `current().superseded()`, resolve `null` without loading.
  3. Otherwise `return load()`. This never rejects.
- `ResetProgressContext = createContext<(() => Promise<void>) | null>(null)`, exported from `StorageGate.tsx`.
  The gate provides it only in the `loaded` and `unavailable` views. Its function:
  `const state = await storage.resetProgress()`. If the state is not `null`: `setUnfinished(unfinishedOf(state))`,
  `setView(state)`, and `setGeneration(g => g + 1)`, where the generation is the `key` on `StoredProgressProvider`.
  It rejects when `resetProgress` rejects. Outside a gate the value is `null`, and Settings then shows no reset
  button (nothing is stored there).
- `ResetConfirmation({ settingsReadable, busy, onCancel, onReset, headingRef, children? })` renders the
  current `StorageGate.tsx:162-188` markup without its `<main>` wrapper (the gate keeps its `<main id="app-root">`).
  `children` is the slot for the failure line.
- `Settings` gains local state `'settings' | 'confirm'`, `busy`, `failed`. It renders the reset row only when the
  context is non-null.

### Rules and algorithms
- Settings flow (text and placement per Q-1/Q-2 recommendations):
  - Settings view: after "Changes apply from your next deck.", a `<div className="storage-actions">` with
    `<button type="button">Reset progress</button>`.
  - Pick Reset progress → confirm view: `ResetConfirmation` with `settingsReadable` true. Focus goes to its h1
    "Reset progress?" (`tabIndex={-1}`). The "Back to Home" link from `App` stays.
  - Cancel → Settings view, with focus on the Reset progress button. Nothing is written.
  - Reset → `busy` (both buttons disabled, and the ref guard). On success: `location.hash = HOME_HREF` (`'#/'`).
    The gate has already remounted the providers, so Home shows the fresh start. On rejection: `busy` false and
    `failed` true. The failure line is shown in the confirmation with `role="alert"`, and focus stays on Reset.
- Worked example (AC#3): 300 answers, 12 decks, 5 schedules, `levels` [1,2,3,4], `highestRank` 'solid', 3 ticks,
  `unfinishedDeck` set, settings {30,'5s'} and meta {granted:false} → after Reset the store counts are answers 0,
  decks 0, schedules 0, lessonTicks 0, progress 0, settings 1 (unchanged value), meta 1 (unchanged value).

### Error handling and configuration
- Clear fails (transaction abort or error): rejects. Shows the failure line (Q-1). Nothing is deleted (one
  transaction).
- Superseded during the reset: no reload. The gate's existing superseded screen shows (TASK-7.17).
- Reload finds unreadable data: the gate shows its existing "couldn't be loaded" screen (`StorageGate.tsx:139-158`).

## 6. Behaviour specification

### SPEC-01: Settings offers Reset progress and confirms what it deletes
- Verifies: AC#1
- Behaviour: Given the app is launched at `#/settings` over a seeded history, When the learner picks the
  "Reset progress" button, Then the h1 is "Reset progress?" and has focus. The text contains "This deletes your
  answers, schedules, levels, ranks, lesson ticks, deck history and any unfinished deck on this device." and "Your
  settings are kept.". The buttons are exactly ["Cancel", "Reset"]. `clearProgress` has not been called and every
  store count is unchanged.
- Verification: acceptance `src/ui/Settings.reset.acceptance.test.tsx::Reset progress asks for confirmation naming what will be deleted`

### SPEC-02: Cancel deletes nothing
- Verifies: AC#2
- Behaviour: Given the AC#3 seeded history and the confirmation, When the learner picks Cancel, Then the raw
  contents of the answers, decks, schedules, lessonTicks, progress (levels, highestRank, unfinishedDeck), settings
  and meta stores deep-equal their contents before. The Settings h1 is back, and focus is on "Reset progress".
- Verification: acceptance `src/ui/Settings.reset.acceptance.test.tsx::Cancel keeps every stored answer, deck, schedule, level, best rank, tick and unfinished deck`

### SPEC-03: Confirmed reset clears every progress store in one transaction
- Verifies: AC#3
- Behaviour: Given 300 answers, 12 deck records, 5 schedules, `levels` [1,2,3,4], `highestRank` 'solid',
  3 lesson ticks and an `unfinishedDeck` (as in §5 Rules), When the learner confirms Reset, Then
  `IDBDatabase.prototype.transaction` was called once in `readwrite` mode for
  ['answers','decks','schedules','lessonTicks','progress'], and those stores hold 0 entries. Settings and meta
  hold their seeded values.
- Verification: acceptance `src/ui/Settings.reset.acceptance.test.tsx::confirmed reset leaves no answer, deck, schedule, best rank, tick or unfinished deck`

### SPEC-04: Home shows a fresh start without a reload
- Verifies: AC#4
- Behaviour: Given that seeded history (before: Home best "Solid", "Resume deck" shown, no "Start here"), When
  Reset is confirmed in the same mounted app, Then `location.hash` is `#/`, the h1 is "LimitFlash", rank and best
  read "Novice", there is no "Resume deck" link, and the Learn link is described by "Start here".
- Verification: acceptance `src/ui/Settings.reset.acceptance.test.tsx::after reset Home shows Novice, no Resume deck and Learn Start here`

### SPEC-05: Only level 1 is unlocked and Progress reads zero
- Verifies: AC#5
- Behaviour: Given that seeded history (before: Progress shows level 4 unlocked), When Reset is confirmed and the
  learner opens Progress and then the Focus drill, Then Progress shows "Cards answered" 0, "Decks finished" 0,
  best rank "Novice", `data-unlocked="true"` only on level 1. The Focus chooser has only the level 1 radio enabled
  (levels 2 to 5 disabled with the locked note).
- Verification: acceptance `src/ui/Settings.reset.acceptance.test.tsx::after reset only level 1 is unlocked and Progress shows 0 answered, 0 finished, best Novice`

### SPEC-06: Settings are kept and drive the next deck
- Verifies: AC#6
- Behaviour: Given deck size 30 and timer 5 s are picked in Settings, When Reset is confirmed, Then the stored
  settings are `{ deckSize: 30, timer: '5s' }`. Back on Settings, the "30 cards" and "5 s" radios are checked.
  Opening the Basic drill shows the deck progress "0 / 30".
- Verification: acceptance `src/ui/Settings.reset.acceptance.test.tsx::reset keeps deck size 30 and timer 5 s and the next deck has 30 cards`

### SPEC-07: The reset survives a restart (e2e journey)
- Verifies: AC#7, DoD#6
- Behaviour: Given a launched app with seeded answers, one deck record and `highestRank` 'solid' (Home before:
  best "Solid") and deck size 30 picked, When the learner opens Settings, picks Reset progress, then Reset, then
  closes the page and opens a new page in the same context, Then Home shows rank and best "Novice", no "Resume
  deck" and Learn "Start here". `readStoredAnswers` and `readStoredDecks` are `[]`, `readStoredSettings` has deck
  size 30, and every request stays on the app origin.
- Verification: acceptance `e2e/progress-reset.spec.ts::a confirmed reset stays a fresh start after the app is closed and launched again`

### SPEC-08: resetProgress keeps the session's store and respects supersession
- Verifies: AC#3, DoD#1
- Behaviour: (a) Given a loaded IndexedDB store, `resetProgress()` calls `clearProgress(true)` once and resolves `loaded` with empty answers, decks, ticks and schedules, and the kept settings. (b) Given an 'unavailable' load, it clears the in-memory store and resolves `unavailable` with empty progress and the in-memory settings kept. (c) Given `clearProgress` rejects, it rejects with that error, logs "Progress could not be reset", and `current()` is still the primary store. A following `load()` returns the full history. (d) Given the store reports `superseded()` after the clear, it resolves `null` and makes no `ready()` or read call.
- Verification: unit `src/storage/reset-progress.test.ts::resetProgress clears the current store, keeps settings, rejects without switching store and skips the reload when superseded`

### SPEC-09: A failed or repeated Reset is safe
- Verifies: AC#2, AC#3
- Behaviour: (a) Given the confirmation and a store whose `clearProgress` rejects, When Reset is picked, Then the confirmation stays, a `role="alert"` element shows the Q-1 failure text, the buttons are enabled again, and Home still shows the seeded best rank after Back to Home. (b) Given the confirmation, When Reset is clicked twice in the same tick, Then `clearProgress` is called once.
- Verification: acceptance `src/ui/Settings.reset.acceptance.test.tsx::a failed reset keeps everything and says so, and a double tap clears once`

### SPEC-10: Settings reset states are in the shared sweep
- Verifies: DoD#4, DoD#5, DoD#8
- Behaviour: `SWEEP_STATES` gains "Settings, Reset progress confirmation" (opened from Settings on a fresh
  install, h1 "Reset progress?" visible) and "Settings, reset failed". The second uses an init script that makes
  `IDBDatabase.prototype.transaction` throw for the 5-store readwrite list, with the alert visible. The existing
  "Settings" state now includes the Reset progress button. All three pass the sweep's no-horizontal-scroll at
  320/375/768/1024/1440, 44 × 44 targets, axe with zero violations and the origin check.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Settings, Reset progress confirmation`

### SPEC-11: Quality gates
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the change, When the five Test plan commands run, Then they exit 0. Coverage stays ≥ 90 %
  lines for the pure modules and ≥ 70 % overall.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e`

### SPEC-12: README describes the reset
- Verifies: DoD#7
- Behaviour: The README Settings section says that "Reset progress" asks for confirmation naming what is deleted,
  deletes answers, schedules, levels, ranks (including best), lesson ticks, deck history and any unfinished deck in
  one transaction, keeps deck size and answer timer, and returns to Home at Novice.
- Verification: manual `README.md` Settings paragraph reviewed against REQ-032

## 7. Edge cases
- Empty history: Reset still clears (a no-op) and Home is a fresh start. Covered by the SPEC-10 sweep state.
- Interruption or crash mid-clear: one transaction, so all or nothing (D-4, `app-storage.test.ts:138-160`).
- Clear failure: SPEC-09(a), SPEC-08(c).
- Double tap: SPEC-09(b).
- IndexedDB unavailable: SPEC-08(b).
- Newer version supersedes the connection mid-reset: SPEC-08(d). Before the click, Settings is not rendered.
- Settings write still in flight when Reset is picked: the writes go to the `settings` store, which the clear does
  not touch, and IndexedDB orders the later reload after it. Covered by SPEC-06.
- A second open window: N/A here (A-4, scope concern).
- Unfinished deck in progress: Settings is a separate route, so no deck run is mounted during a reset. The
  `unfinishedDeck` slot is cleared (SPEC-03).

## 8. Security considerations
- Destructive operation: it is reachable only through two explicit taps (Reset progress, then Reset) on a screen
  that names what is deleted. Cancel and Back to Home write nothing (SPEC-02). There is no URL or hash that
  triggers it.
- Integrity: one strict-durability transaction, so a crash or failure leaves either everything or nothing. `meta`
  (the persistent-storage grant) and `settings` are kept.
- Trust boundaries: no new untrusted input. The reload reuses `loadProgress`'s validation.
- Residual risk: another open window can write its in-memory best rank back after a reset (A-4).
- No secrets, no logging of user data (only the error object), no new dependency, no randomness, and no
  new origin (SPEC-07, SPEC-10).

## 9. Non-functional
- The reset completes, Home included, within the existing test `settle()` window with 300 answers under
  fake-indexeddb. No new performance target. The clear is one transaction.
- Accessibility: focus moves to the confirmation h1, returns to the button on Cancel, and the failure is
  `role="alert"`. Axe reports zero violations (SPEC-10).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then open Settings, pick Reset progress, then Reset
- New tests:
  - `src/ui/Settings.reset.acceptance.test.tsx` → SPEC-01 to SPEC-06, SPEC-09
  - `src/storage/reset-progress.test.ts` → SPEC-08
  - `e2e/progress-reset.spec.ts` → SPEC-07 (the story's one e2e journey)
  - `e2e/layout-sweep.spec.ts` (2 additive states) → SPEC-10
- Re-pins (Q-3): `src/ui/Settings.acceptance.test.tsx:155,165` (TASK-10.2) and
  `src/ui/Settings.timer.acceptance.test.tsx:101,111` (TASK-10.3). Each changes
  `expect(el.querySelectorAll('button')).toHaveLength(0)` to
  `expect([...el.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Reset progress'])`. This is
  strengthen-only: there is still no Save step.
- Judge end-to-end: `npm run dev`. Answer a few Basic cards, finish a lesson, and set deck size 30. In Settings,
  pick Reset progress and check the text, then Cancel and check Home is unchanged. Pick Reset progress and then
  Reset: Home shows Novice and Learn "Start here" with no Resume deck. Progress shows 0 and 0 with only level 1
  unlocked. Settings still shows 30. Reload the app and check again.

## 11. Open questions
None — Q-1..Q-3 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-9.12/qa.md`.
