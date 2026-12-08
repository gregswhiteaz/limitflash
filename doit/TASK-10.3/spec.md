# Spec: TASK-10.3 — Choose an answer timer in Settings

Status: READY (approved 2026-12-08)
Task: TASK-10.3 · Parent/epic: TASK-10 (Tune the drills) · Requirements: REQ-033.2, REQ-033.3 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
Adds an "Answer timer" choice (Off, 3 s, 5 s, 10 s; default Off) to the existing Settings screen, under Deck size. A
pick is saved at once to the existing `settings` slot, with no Save step, and survives a relaunch. The stored format
already holds `timer` (TASK-2.7 D-7), so only the control and a `setTimer` writer are new. Nothing reads the timer yet;
the countdown is TASK-10.4.

## 2. Scope
- In scope:
  - `ANSWER_TIMERS` export in `src/core/settings/settings.ts`.
  - `setTimer` in `src/ui/stored-settings.tsx`, mirroring `setDeckSize`.
  - The second fieldset in `src/ui/Settings.tsx`.
  - New acceptance tests in a new file. One additive layout-sweep state with a reload (AC#3). README sentence.
  - Re-pins of 2 lines in TASK-10.2's locked tests (Q-2).
- Not doing (owner in brackets):
  - The countdown, or any drill reading `settings.timer` [TASK-10.4]. Timer fixed per deck [TASK-7.16]. No
    countdown in lesson practice [TASK-3.11]. Pause when hidden [TASK-10.5]. Reset [TASK-9.12].
  - Any change to the stored settings format, `parseSettings` behaviour, `loadProgress`, DB version, migrations,
    dependencies, npm scripts or CI.
  - Making the write "durable before the radio shows it" (A-3).
  - A new e2e spec file (Lean CI). New CSS: the existing `.settings-options` rules apply as they are.
- Scope budget: files=8, lines=360

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | `setTimer(t)` behaves like `setDeckSize`: it updates the session at once, writes `{ deckSize: <session>, timer: t }`, skips a no-op pick, and logs a failed write with `console.error('Settings could not be saved', error)`. | yes | Same contract as TASK-10.2 A-3, A-4, A-6 (`src/ui/stored-settings.tsx:41-52`). It shares the `latest` ref, so mixed deck-size and timer picks write in order and the last write holds both. | A generic `update(patch)`. |
| A-2 | AC#4's "reloads the app" is verified with a unit-level relaunch (unmount, then a new `StorageGate` on the same fake-indexeddb factory). Only AC#3, which says "e2e restart", gets a sweep state. | yes | Lean CI. This is the TASK-10.2 SPEC-04 pattern (`src/ui/Settings.acceptance.test.tsx:168-176`). | A second reload sweep state. |
| A-3 | The TASK-7.14 save race is a test artefact and not a user-visible bug. No in-scope fix. The e2e state polls the stored value before it reloads. | yes | The write starts in the same task as the tap and commits a `durability: 'strict'` transaction (`src/storage/progress-store.ts:235,278`). Only a reload a few ms after the pick, which Playwright does (`doit/TASK-7.14/build-log.md:4`), cancels it. A person cannot close the app inside that window. Even then the loss is one setting, shown on the next launch. Holding the radio until the commit would add visible lag on every pick. | Show the pick only after the write commits. |

## 3. Current system
- The stack and how tests run are as in TASK-10.2 §3. Scripts are at `package.json:10-22`. Settings is not a
  `drillCard` state, so the sweep checks only horizontal scroll, axe, 44 px and origin for it, not the 375 × 667 fit
  (`e2e/layout-sweep.spec.ts:2986`).
- AC → code, and the gap:
  - AC#1: the type and the stored values already exist: `AnswerTimer = 'off'|'3s'|'5s'|'10s'` at
    `src/core/settings/settings.ts:4`, the default `timer: 'off'` at `:11`, and the private `TIMERS` list at `:15`.
    **Gap:** no control. `Settings.tsx:11-25` renders only Deck size.
  - AC#2: the save path is `writeSlot('settings', {deckSize, timer})` (`src/ui/stored-settings.tsx:47-49`).
    **Gap:** there is no `setTimer`, because the context exposes only `setDeckSize` (`:14-19`).
  - AC#3 and AC#4: load already reads and validates `timer` (`settings.ts:19-30`, `src/storage/app-storage.ts:98-113`),
    and the provider's `loaded` is passed through by `StorageGate`. **Gap:** none beyond AC#1 and AC#2. Tests only.
  - Persisted format: no change. `{ deckSize, timer: 'off'|'3s'|'5s'|'10s' }` was approved in TASK-2.7 D-7, and
    TASK-10.2 already writes `timer` (`Settings.acceptance.test.tsx:164`).
- Fit: the labels are at most 4 characters ("10 s"). Each row is a 44 px radio + 8 px gap + label inside a 16 px-padded
  fieldset (`src/ui/app.css:954-985`), about 110 px wide, so there is no horizontal risk at 320 px. Heavier CI fonts
  (+15 to 31 px) only add height, and height is not checked for Settings.
- Existing code to reuse:
  - `src/ui/stored-settings.tsx:40-52` → the `latest` ref and the write/catch pattern for `setTimer`.
  - `src/ui/Settings.tsx:11-25` and `.settings-options` (`src/ui/app.css:954-992`, the TASK-2.17 drawn rings) → the
    timer fieldset uses the same markup and class.
  - `src/ui/Settings.acceptance.test.tsx:35-110` → the `mount`/`launch`/`seedSettings`/`storedSettings` helpers. They
    are copied into the new test file, because the locked file exports nothing.
  - `e2e/support/seed-answers.ts:89` `readStoredSettings`, and the reload state pattern at
    `e2e/layout-sweep.spec.ts:2313-2333`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Labels and layout. See Q-1. | see Q-1 | User-visible text/UX | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-2 | Re-pin TASK-10.2's two all-radio queries. See Q-2. | see Q-2 | They are locked tests | yes | Approved by Q-2 (auto-accepted, recommended) |
| D-3 | No persisted-format change. The stored strings `'off'`, `'3s'`, `'5s'` and `'10s'` stay as they are. | none | Already approved (TASK-2.7 D-7) | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/settings/settings.ts`: export `ANSWER_TIMERS: readonly AnswerTimer[] = ['off', '3s', '5s', '10s']`, which
  replaces the private `TIMERS`. `parseSettings` behaviour is unchanged.
- `src/ui/stored-settings.tsx`: add `setTimer: (timer: AnswerTimer) => void` to `StoredSettingsValue`, the provider and
  the default context (a no-op).
- `src/ui/stored-settings.test.tsx`: unit tests for SPEC-05 (unlocked).
- `src/ui/Settings.tsx`: a second `<fieldset className="settings-options">` with `<legend>Answer timer</legend>`
  after Deck size and before the "Changes apply…" line. Radios `name="answer-timer"`, `value={t}`.
- `src/ui/Settings.timer.acceptance.test.tsx`: new, happy-dom, SPEC-01 to SPEC-04.
- `src/ui/Settings.acceptance.test.tsx` [locked TASK-10.2]: re-pin (Q-2).
- `e2e/layout-sweep.spec.ts` [locked, 30 owners]: one additive state (SPEC-06) and the 1-line re-pin (Q-2).
- `README.md`: one sentence in the Settings paragraph (`README.md:303-306`).

### Components, interfaces and data
```ts
// src/ui/Settings.tsx
const TIMER_LABELS: Record<AnswerTimer, string> = { off: 'Off', '3s': '3 s', '5s': '5 s', '10s': '10 s' };
// src/ui/stored-settings.tsx (added)
readonly setTimer: (timer: AnswerTimer) => void;
```

### Rules and algorithms
- Picking t: if `latest.current.timer === t`, return. Otherwise `next = { ...latest.current, timer: t }`, set it as
  latest and as the session, and `writeSlot('settings', { deckSize: next.deckSize, timer: next.timer })`. Example: on a
  fresh install, picking 5 s stores `{ deckSize: 20, timer: '5s' }`.

### Error handling and configuration
- A rejected write follows A-1. An unreadable stored value falls back to the defaults (existing behaviour). No new
  configuration.

## 6. Behaviour specification

### SPEC-01: A fresh install offers Off, 3 s, 5 s, 10 s with Off selected
- Verifies: AC#1
- Behaviour: Given a `StorageGate` over an empty fake-indexeddb at `#/settings`, Then the second `legend` is "Answer
  timer". Its radios (`name="answer-timer"`), in DOM order, have values `['off','3s','5s','10s']` and label text
  `['Off','3 s','5 s','10 s']`. Exactly one is checked: `off`. The Deck size fieldset comes first, and the screen has no
  buttons.
- Verification: acceptance `src/ui/Settings.timer.acceptance.test.tsx::a fresh install offers answer timer Off, 3 s, 5 s and 10 s with Off selected`

### SPEC-02: Picking 5 s is saved at once
- Verifies: AC#2
- Behaviour: Given a fresh store with Off checked, When the learner clicks the 5 s radio and microtasks settle, Then
  only `5s` is checked among the timer radios, `readSlot('settings')` is `{ deckSize: 20, timer: '5s' }`, and there are
  no buttons.
- Verification: acceptance `src/ui/Settings.timer.acceptance.test.tsx::picking 5 s selects it and stores timer 5 s at once without a Save step`

### SPEC-03: Deck size 30 and timer 3 s survive a relaunch
- Verifies: AC#3
- Behaviour: Given the learner picks deck size 30 and then timer 3 s on one factory, When the tree is unmounted and a new
  `StorageGate` opens the same factory at `#/settings`, Then `30` and `3s` are the checked values, and the slot is
  `{ deckSize: 30, timer: '3s' }`.
- Verification: acceptance `src/ui/Settings.timer.acceptance.test.tsx::deck size 30 and timer 3 s are still selected after a relaunch`

### SPEC-04: Setting 10 s back to Off survives a relaunch
- Verifies: AC#4
- Behaviour: Given a slot seeded `{ deckSize: 20, timer: '10s' }`, When the learner opens Settings (10 s checked), picks
  Off, and the app relaunches as in SPEC-03, Then Off is checked and the slot is `{ deckSize: 20, timer: 'off' }`.
- Verification: acceptance `src/ui/Settings.timer.acceptance.test.tsx::timer set back from 10 s to Off is still Off after a relaunch`

### SPEC-05: setTimer writes with the session deck size, skips no-ops, logs failures
- Verifies: AC#2
- Behaviour: Given `loaded = { deckSize: 50, timer: 'off' }`, When `setTimer('3s')`, `setTimer('3s')`, then
  `setDeckSize(10)` in one act, Then `writeSlot` calls are exactly `[['settings',{deckSize:50,timer:'3s'}],
  ['settings',{deckSize:10,timer:'3s'}]]`. Given a rejecting `writeSlot`, `setTimer('5s')` leaves `timer` as `'5s'`
  and logs once with `'Settings could not be saved'`. Without a provider, `setTimer` does nothing.
- Verification: unit `src/ui/stored-settings.test.tsx::setTimer writes the timer with the session deck size in order, skips no-ops and logs a failed write`

### SPEC-06: Layout sweep and the e2e restart
- Verifies: AC#1, AC#3, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: The existing "Settings" state now also renders the timer radios, so they pass axe, the 44 px check, the
  origin check and no horizontal scroll at every width. A new additive state, "Settings, deck size 30 and timer 3 s
  after relaunch": `goto('/')`, Enter on "Settings", check "30 cards", check the "3 s" radio, then
  `expect.poll(readStoredSettings)` equals `{ deckSize: 30, timer: '3s' }` (A-3), then `page.reload()`. `check`: "30
  cards" and "3 s" are checked, and the stored value equals `{ deckSize: 30, timer: '3s' }`. The helper is loaded with a
  dynamic import.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts -g "Settings"`

### SPEC-07: Quality gates and re-pins
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: With the Q-2 re-pins in place, the full unit suite, coverage (`src/core/**` at least 90% lines, overall at
  least 70%), lint (0 warnings, Prettier) and typecheck pass.
- Verification: command `npm test && npm run lint && npm run typecheck && npm run build && npx playwright test e2e/layout-sweep.spec.ts -g "Settings"`

### SPEC-08: README
- Verifies: DoD#7
- Behaviour: The README Settings paragraph adds that "Answer timer" offers Off, 3 s, 5 s or 10 s (Off by default), is
  saved at once and kept across a relaunch, and that the countdown arrives with TASK-10.4.
- Verification: command `grep -n "Answer timer" README.md`

## 7. Edge cases
- Unreadable stored value: the defaults show Off (existing, `app-storage.ts:98-113`). The first pick overwrites it (A-1).
- Re-picking the current timer: no write (SPEC-05). Mixed quick picks: ordered writes, last wins (SPEC-05).
- Write failure: SPEC-05. Storage unavailable: the memory store and the existing notice cover it.
- Reload while a write is in flight: A-3.
- A change in the middle of a deck: N/A, because nothing reads the timer yet (TASK-10.4, TASK-7.16).

## 8. Security considerations
- The stored value is untrusted and is validated by the existing `parseSettings`. The control can emit only the four
  `AnswerTimer` values. React escapes all text. No new dependency, no request to another origin (the sweep origin check),
  no randomness and no secrets.

## 9. Non-functional
- No horizontal scroll at 320 to 1440 px, axe 0 violations and targets at least 44 px (SPEC-06). A pick re-renders at
  once and writes one small slot.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`. Then Home → Settings, pick 30 cards and 3 s, reload, and see both still selected.
- New tests: `src/ui/Settings.timer.acceptance.test.tsx` covers SPEC-01 to SPEC-04. `src/ui/stored-settings.test.tsx`
  covers SPEC-05. `e2e/layout-sweep.spec.ts` covers SPEC-06.
- Re-pins (Q-2). Both only narrow an all-radio query to the deck-size group. No assertion is dropped.
  - `src/ui/Settings.acceptance.test.tsx:90` [locked TASK-10.2]: `'input[type="radio"]'` →
    `'input[type="radio"][name="deck-size"]'`. This one helper feeds `:143,144,150,151,163,174,192`. Without it, the
    values list gets the 4 timer values and `checkedValues` becomes `['20','off']`.
  - `e2e/layout-sweep.spec.ts:2330` [state written by TASK-10.2; the file is locked by 30 other stories, TASK-2.1 to
    TASK-10.1, including TASK-2.17]: `'input[type="radio"]:checked'` → `'input[type="radio"][name="deck-size"]:checked'`. Otherwise the count is 2.
  - Checked and unaffected: the "Settings" and "deck-radio rings" states (`:2304`, `:2356-2392`) and the TASK-7.13 state
    query `name="deck-size"` or radio names. `FocusDrill.acceptance.test.tsx` does not render Settings.
- End-to-end scenario for the Judge: `npm run build && npx playwright test e2e/layout-sweep.spec.ts -g Settings`, or by
  hand with `npm run dev`. Settings shows Deck size, then Answer timer with Off selected. Pick 10 s, reload: 10 s. Pick
  Off, reload: Off. At 320 px there is no horizontal scroll.

## 11. Open questions
None — Q-1, Q-2 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-10.3/qa.md`.
