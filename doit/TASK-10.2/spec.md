# Spec: TASK-10.2 — Choose my deck size in Settings

Status: READY (approved 2026-12-07)
Task: TASK-10.2 · Parent/epic: TASK-10 (Tune the drills) · Requirements: REQ-010.1, REQ-033.1, REQ-033.3 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
Adds the Settings screen (`#/settings`, the last Home entry, position 7). It has one control, deck size 10, 20, 30
or 50 (default 20). A pick is saved at once to the existing on-device `settings` slot, with no Save step, and survives
a relaunch. It also adds a session settings reader, `useSettings()`, that TASK-7.13 will call when a deck starts.
This task does not change the deck size the drills deal.

## 2. Scope
- In scope:
  - `src/ui/stored-settings.tsx`: the session settings (launch load, then each change), `setDeckSize`, and the reader
    `useSettings()`.
  - `src/ui/Settings.tsx`: the screen. Adds the `settings` entry to `ROUTES`, the provider in `StorageGate`, and CSS.
  - Exports `DECK_SIZES` from `src/core/settings/settings.ts`.
  - Two additive layout-sweep states, one of them with a reload (AC#4). One e2e support read helper. README
    paragraph.
  - Re-pins of the 9 Home-list tests in §10. Each one only appends Settings or drops the now-duplicate Settings stub.
- Not doing (owner in brackets):
  - Using the deck size when a deck starts [TASK-7.13]. `deck-run.ts` keeps `DEFAULT_SETTINGS.deckSize`.
  - The answer timer control [TASK-10.3]. The countdown [TASK-10.4]. Reset [TASK-9.12].
  - Any change to the stored settings format, `parseSettings`, `loadProgress`, the DB schema/version, migrations,
    dependencies, npm scripts or CI.
  - A new e2e spec file (Lean CI). AC#4's restart is one additive sweep state that uses reload.
  - Deriving the locked Home-list tests from `ROUTES` (TASK-9.1 D-6).
- Scope budget: files=21, lines=620

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The reader returns the existing `Settings` type `{ deckSize, timer }` (`src/core/settings/settings.ts:6-9`). The task note's "answerTimer" is the field `timer`. | yes | The field is fixed by the approved stored format (TASK-2.7 D-7). Renaming it would mean a mapping layer or a format change. | Add an `answerTimer` alias. |
| A-2 | The reader is a React context (`useSettings()`) holding the session value: the launch load, then each change. It does not read the store again. | yes | Deck start runs in UI components (`src/ui/deck-run.ts:89`). A synchronous snapshot fits TASK-7.13 AC#3 ("change in Settings, return to the deck"). This follows the `StoredProgressContext` pattern (`src/ui/stored-progress.tsx:41`). | An async `readSettings(store)` that re-reads the slot. |
| A-3 | A change writes the whole value `{ deckSize: <picked>, timer: <session timer> }`. If the stored value was unreadable, the session holds the defaults (`src/storage/app-storage.ts:98-113`), so the first change replaces the bad value with a valid one. | yes | The only write is a user action. TASK-2.7 A-3 forbids writes at load only. | Leave an unreadable value until both settings are changed. |
| A-4 | A failed write is logged with `console.error('Settings could not be saved', error)`. The session keeps the pick, and nothing is shown. | yes | Same as other failed writes (`src/storage/app-storage.ts:168`). When storage is unavailable, the "won't be saved" notice already covers it (`src/ui/StorageGate.tsx:82`). | Show an inline error. |
| A-5 | Outside a `StorageGate` (tests that mount `<App />` alone), the context default is `DEFAULT_SETTINGS` and `setDeckSize` does nothing. | yes | Same as `StoredProgressContext`'s default (`src/ui/stored-progress.tsx:39-50`). | A local-state fallback. |
| A-6 | Picking the option that is already selected writes nothing. | yes | A native radio fires no change for it. `setDeckSize` also returns early when the size is equal. | Write anyway. |

## 3. Current system
- React 19, Vite and TypeScript. Tests run on vitest; a file opts into happy-dom with `// @vitest-environment happy-dom`.
  Coverage: `src/core/**` at least 90% lines, overall at least 70% (`vite.config.ts:36-41`). The Playwright layout sweep runs
  each `SWEEP_STATES` entry through axe, the origin check, 44 px targets and the no-horizontal-scroll check
  (`e2e/layout-sweep.spec.ts:2150-2166`). `input` elements are touch targets (`e2e/support/layout.ts:7-10`).
- Routing: `ROUTES` (`src/ui/routes.ts:19-25`) ends with progress at order 6. `ACTIVITIES` puts settings at index 6,
  so the entry is order 7 with label `Settings` (`routes.ts:52`), and `routeTableErrors` enforces this (`routes.ts:58`). `App`
  renders "Back to Home" above every route screen (`src/ui/App.tsx:29-37`).
- Storage (codebase-resolved): there is already a settings slot. It is store `settings`, key `settings`
  (`src/storage/progress-store.ts:20,22,33`), written with `writeSlot('settings', …)`. Its format is `{ deckSize: 10|20|30|50, timer:
  'off'|'3s'|'5s'|'10s' }`, validated by `parseSettings` (`src/core/settings/settings.ts:18-28`), and was approved as
  TASK-2.7 D-7 (`doit/TASK-2.7/spec.md:119`). `loadProgress` already reads the slot and puts `DEFAULT_SETTINGS` in
  place of a missing or unreadable value (`src/storage/app-storage.ts:85,98-113`). The memory store keeps it as well
  (`src/storage/memory-store.ts:63`). No DB bump is needed.
- `StorageGate` passes `view.progress` to the providers in both the `loaded` and `unavailable` cases
  (`src/ui/StorageGate.tsx:65-95`). Today nothing reads `progress.settings` in the UI.
- Existing code to reuse:
  - `src/core/settings/settings.ts` → `Settings`, `DeckSize`, `DEFAULT_SETTINGS`, the deck-size list.
  - `src/storage/progress-store.ts:51` `writeSlot`; `openProgressStore` (`:201`) + `fake-indexeddb` for relaunch tests,
    as `src/ui/deck-resume.acceptance.test.tsx:144,174` does.
  - `src/storage/app-storage.ts:133` `createAppStorage`; `src/storage/memory-store.ts:9` `createMemoryProgressStore`.
  - `e2e/support/seed-answers.ts:63` `seedProgressSlot` → pattern for the raw-IndexedDB read helper.
  - Sweep precedent for a reload state with a dynamic import: `e2e/layout-sweep.spec.ts:1632-1663` (TASK-9.8).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Persisted format. See Q-1. | see Q-1 | Persisted data | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-2 | Settings UI: control, labels, heading. See Q-2. | see Q-2 | User-visible text/UX | yes | Approved by Q-2 (auto-accepted, recommended) |
| D-3 | Re-pin the 9 Home-list tests. Do not derive them from `ROUTES`. | Derive from `ROUTES` | Same as TASK-9.1 D-6: locked tests may not be loosened. | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/settings/settings.ts`: export `DECK_SIZES: readonly DeckSize[] = [10, 20, 30, 50]`. `parseSettings` is
  unchanged in behaviour.
- `src/ui/stored-settings.tsx`: new. `StoredSettingsContext`, `StoredSettingsProvider`, `useSettings`.
- `src/ui/stored-settings.test.tsx`: new unit tests (SPEC-07, SPEC-08).
- `src/ui/Settings.tsx`: new screen.
- `src/ui/Settings.acceptance.test.tsx`: new acceptance tests, happy-dom (SPEC-01 to SPEC-06).
- `src/ui/routes.ts`: add `{ id: 'settings', label: 'Settings', path: '/settings', order: 7, Screen: Settings }`.
- `src/ui/StorageGate.tsx`: wrap the children in both the `loaded` and `unavailable` cases with
  `<StoredSettingsProvider store={storage.current()} loaded={view.progress.settings}>`.
- `src/ui/app.css`: `.settings-options` rules. Each radio is at least 44 × 44 and each label row has a min-height of 44 px. Nothing has a fixed width.
- `e2e/support/seed-answers.ts`: add `readStoredSettings(page): Promise<unknown>`, which reads store `settings`, key `settings`.
- `e2e/layout-sweep.spec.ts` [locked, 19 owners, TASK-2.1 to TASK-8.4]: additive only. Two `SWEEP_STATES` entries (SPEC-09).
- `README.md`: a Settings paragraph under "Screens and the layout sweep".
- Re-pins (§10): `e2e/smoke.spec.ts`, `src/ui/App.test.tsx`, `src/ui/AdvancedDrill.test.tsx`,
  `src/ui/BasicDrill.test.tsx`, `src/ui/Chart.acceptance.test.tsx`, `src/ui/deck-drill.test.tsx`,
  `src/ui/deck-resume.acceptance.test.tsx`, `src/ui/Learn.test.tsx`, `src/ui/Progress.acceptance.test.tsx`.

### Components, interfaces and data
```ts
// src/ui/stored-settings.tsx
export interface StoredSettingsValue {
  /** The session's settings: the launch load (defaults when none or unreadable), then each change. */
  readonly settings: Settings;
  /** Sets the deck size for the session at once and writes { deckSize, timer } to the settings slot (A-3, A-4, A-6). */
  readonly setDeckSize: (size: DeckSize) => void;
}
export const StoredSettingsContext: Context<StoredSettingsValue>; // default { DEFAULT_SETTINGS, no-op } (A-5)
export function StoredSettingsProvider(props: { store: ProgressStore; loaded: Settings; children: ReactNode }): JSX.Element;
/** The settings reader for deck start (TASK-7.13 snapshots it for the deck). */
export function useSettings(): Settings;
```
- `loaded` is read once, as `StoredProgressProvider` does. `setDeckSize` keeps the latest value in a ref, so two quick
  picks write in order. IndexedDB runs readwrite transactions on one store in creation order, so the last pick wins.
- `Settings()` renders the Q-2 markup from `DECK_SIZES`. Each radio has `name="deck-size"`, `value={n}` and
  `checked={settings.deckSize === n}`, and its `onChange` calls `setDeckSize(n)`. The screen has no buttons.

### Rules and algorithms
- A pick of n: the session becomes `{ ...settings, deckSize: n }` right away, then `store.writeSlot('settings',
  { deckSize: n, timer: settings.timer })`. Example: on a fresh install, picking 50 stores `{ deckSize: 50, timer: 'off' }`.

### Error handling and configuration
- Write rejected: A-4. Read unreadable: the defaults already apply (`app-storage.ts:98-113`). No new configuration.

## 6. Behaviour specification

### SPEC-01: Settings is the last Home entry and opens and returns
- Verifies: AC#1
- Behaviour: Given `ROUTES`, Then it contains `{ id: 'settings', label: 'Settings', path: '/settings', order: 7 }`
  and `routeTableErrors(ROUTES)` is `[]`. Given Home (`<App />`), Then the entries are, in order, Learn, Basic drill,
  Advanced drill, Chart, Progress, Settings (Settings last). When the learner clicks "Settings", Then `location.hash`
  is `#/settings` and the only h1 is "Settings". When they click "Back to Home", Then the hash is `#/` and the h1 is
  "LimitFlash".
- Verification: acceptance `src/ui/Settings.acceptance.test.tsx::Settings is the last Home entry, opens the Settings screen and Back to Home returns`

### SPEC-02: Fresh install shows 10, 20, 30, 50 with 20 selected
- Verifies: AC#2
- Behaviour: Given a `StorageGate` over an empty fake-indexeddb store at `#/settings`, Then the deck-size radios, in
  DOM order, have values `['10','20','30','50']` and the labels from Q-2. Exactly one is checked, value `20`. There
  are no other radios and no buttons on the screen.
- Verification: acceptance `src/ui/Settings.acceptance.test.tsx::a fresh install offers deck sizes 10, 20, 30 and 50 with 20 selected`

### SPEC-03: A pick is saved at once
- Verifies: AC#3
- Behaviour: Given the screen shows 20 over a fresh store, When the learner clicks the 50 radio and pending
  microtasks settle (no other action), Then only 50 is checked, `store.readSlot('settings')` is
  `{ deckSize: 50, timer: 'off' }`, and the screen has no button (no Save step).
- Verification: acceptance `src/ui/Settings.acceptance.test.tsx::picking 50 selects it and stores deck size 50 at once without a Save step`

### SPEC-04: The pick survives a relaunch (unit-level)
- Verifies: AC#4
- Behaviour: Given the learner picked 10 through the screen over a fake-indexeddb factory, When the tree is unmounted
  and a new `StorageGate` opens `openProgressStore` on the same factory at `#/settings`, Then 10 is checked and the
  slot is `{ deckSize: 10, timer: 'off' }`.
- Verification: acceptance `src/ui/Settings.acceptance.test.tsx::deck size 10 is still selected and stored after a relaunch`

### SPEC-05: The reader returns the stored deck size, or 20
- Verifies: AC#5
- Behaviour: Given a `StorageGate` over a store whose slot is `{ deckSize: 30, timer: 'off' }`, When a probe child
  calls `useSettings()`, Then `deckSize` is 30. With no stored value, it is 20. With an unreadable value
  `{ deckSize: 25, timer: 'off' }`, it is 20 and the Settings screen shows 20 checked.
- Verification: acceptance `src/ui/Settings.acceptance.test.tsx::the settings reader returns the stored deck size 30 and 20 when none is stored`

### SPEC-06: The reader sees a change without a reload
- Verifies: AC#3, AC#5
- Behaviour: Given a gate over a fresh store, When the learner picks 30 in Settings, goes Back to Home, and a probe reads
  `useSettings()`, Then `deckSize` is 30.
- Verification: acceptance `src/ui/Settings.acceptance.test.tsx::a pick reaches the settings reader in the same session`

### SPEC-07: Write failure keeps the pick and logs
- Verifies: AC#3
- Behaviour: Given a provider over a store whose `writeSlot` rejects with `Error('boom')`, When `setDeckSize(10)`,
  Then `useSettings().deckSize` is 10, and `console.error` was called once with `'Settings could not be saved'` and
  that error.
- Verification: unit `src/ui/stored-settings.test.tsx::a rejected write keeps the session value and logs`

### SPEC-08: Writes keep the timer and skip no-ops
- Verifies: AC#3
- Behaviour: Given `loaded = { deckSize: 20, timer: '5s' }`, When `setDeckSize(50)` then `setDeckSize(50)`, Then
  `writeSlot` was called exactly once, with `('settings', { deckSize: 50, timer: '5s' })`. Outside a provider,
  `useSettings()` is `DEFAULT_SETTINGS`.
- Verification: unit `src/ui/stored-settings.test.tsx::setDeckSize writes deck size with the session timer once and the default context is the defaults`

### SPEC-09: Layout sweep, axe, origin, 44 px, and the e2e restart
- Verifies: AC#2, AC#4, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Two additive `SWEEP_STATES` entries, each passing the shared checks at every width (axe 0 violations,
  app origin only, every radio and "Back to Home" at least 44 × 44, no horizontal scroll at 320 to 1440):
  1. "Settings": `goto('/')`, press Enter on the Home "Settings" link. `check`: the radios' values are
     `['10','20','30','50']` and 20 is checked.
  2. "Settings, deck size 10 after relaunch": `goto('/')`, open Settings, check the 10 radio, `page.reload()` (the app
     launches again at `#/settings`). `check`: 10 is checked and `readStoredSettings(page)` equals
     `{ deckSize: 10, timer: 'off' }`. The helper is loaded with a dynamic import so the locked file stays additive.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts -g "Settings"`

### SPEC-10: Re-pins and quality gates
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the 9 re-pins (§10), When the full unit suite, the e2e suite, lint, typecheck and coverage run locally
  (CI is down, so local runs are the proof), Then everything passes with 0 warnings, `src/core/**` has at least 90% line
  coverage and overall at least 70%.
- Verification: command `npm test && npm run lint && npm run typecheck && npm run build && npx playwright test e2e/smoke.spec.ts e2e/layout-sweep.spec.ts`

### SPEC-11: README documents Settings
- Verifies: DoD#7
- Behaviour: README "Screens and the layout sweep" has a paragraph on Home's "Settings" entry (`#/settings`). It
  covers deck size 10/20/30/50 (default 20), saved at once on this device, surviving a relaunch, and applying from the
  next deck once TASK-7.13 lands (until then, decks stay 20).
- Verification: command `grep -n "#/settings" README.md`

## 7. Edge cases
- No stored value, or an unreadable one: SPEC-05 (defaults). The first pick overwrites a bad value (A-3).
- Re-picking the current size: no write (SPEC-08, A-6). Quick successive picks: ordered writes, last wins (§5).
- Write failure: SPEC-07. Storage unavailable: the in-memory store takes the write, and the existing notice applies.
  The memory store is covered by its own tests, and N/A here otherwise.
- A pick in the middle of a deck: the deck is not affected in this task, because drills don't read settings yet
  (TASK-7.13).

## 8. Security considerations
- Untrusted input: the stored value. It is validated by the existing `parseSettings` before use. The control can
  only emit the four `DeckSize` values. React escapes all text. No new dependency, no request to another origin
  (checked by the SPEC-09 origin check), no randomness and no secrets.

## 9. Non-functional
- No horizontal scroll at 320 to 1440 px, axe 0 violations, and targets at least 44 px (SPEC-09). A pick updates the
  screen on the same render and writes one small slot.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then on Home pick Settings, pick 50, reload, and see 50 still selected.
- New tests: `src/ui/Settings.acceptance.test.tsx` covers SPEC-01 to SPEC-06. `src/ui/stored-settings.test.tsx`
  covers SPEC-07 and SPEC-08. The additive states in `e2e/layout-sweep.spec.ts` cover SPEC-09. e2e uses `press('Enter')` on
  links and `.check()` on radios.
- Re-pins. Lock owners are from `doit/*/state.json` `locked_tests` (owners listed). No assertion is dropped.
  To confirm the list, I copied the repo to a scratch folder, added a `settings` route at order 7 with a stub screen,
  and ran `vitest run src tests`: exactly 8 failures, all listed below. `e2e/smoke.spec.ts` was found by grep. No
  other e2e counts Home entries.
  - `e2e/smoke.spec.ts:44,46` [locked TASK-1.1/2.2/3.1/4.1/5.8]: `toHaveCount(5)`→`6` (twice). `:47-53`: append `'Settings'`.
  - `src/ui/App.test.tsx:5,7` [unlocked]: append `<li><a href="#/settings">Settings</a></li>` after the
    Progress item. Add "and Settings" to the title.
  - `src/ui/AdvancedDrill.test.tsx:76-82` [locked TASK-5.8]: append `['Settings', '#/settings']`. `:90`: change the
    stub filter `['focus', 'settings']` to `['focus']`, because with the real route Settings would be listed twice.
    The seven-entry assertion at `:93-101` stays as it is.
  - `src/ui/BasicDrill.test.tsx:155-161` [locked TASK-4.1/6.1]: append `['Settings', '#/settings']`. `:162-168`: append
    `{ id: 'settings', path: '/settings', order: 7 }`.
  - `src/ui/Chart.acceptance.test.tsx:289-295` [locked TASK-8.1]: append `['Settings', '#/settings']` to `home`.
  - `src/ui/deck-drill.test.tsx:924` [unlocked]: `toHaveLength(5)`→`6`.
  - `src/ui/deck-resume.acceptance.test.tsx:192-198` [locked TASK-7.6]: append `'Settings'`.
  - `src/ui/Learn.test.tsx:68-74,88-94` [locked TASK-3.1]: append `['Settings', '#/settings']` (twice).
  - `src/ui/Progress.acceptance.test.tsx:161-164` [locked TASK-9.1]: change the stub filter to `r.id === 'focus'`
    (duplicate, as above). `:176`: append `'Settings'` to `home`. The seven-entry assertion stays.
  - Unchanged and passing in the prototype: `Home.activities.test.tsx`, `route-table.test.ts`,
    `App.routing.test.tsx`, and the sweep's "Home with seven stub activities", which uses stubs only.
- Heavy loops in new tests end with a bare `}, 30_000);`.
- End-to-end scenario for the Judge (local, `npm run build && npx playwright test e2e/layout-sweep.spec.ts -g
  Settings`, or by hand with `npm run dev`): Home lists Settings last. Open it: four choices 10, 20, 30, 50 with 20
  selected. Pick 10, reload: 10 is still selected. Back to Home returns. Narrow to 320 px: no horizontal scroll.

## 11. Open questions
None — Q-1..Q-2 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-10.2/qa.md`.
