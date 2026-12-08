# Spec: TASK-10.7 — Open the Focus drill chooser from Home

Status: READY (approved 2026-12-07)
Task: TASK-10.7 · Parent/epic: TASK-10 (Tune the drills) · Requirements: REQ-010.1, REQ-020.1 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
Adds the Focus drill chooser (`#/focus`) as Home entry 4, between Advanced drill and Chart (REQ-010.1). The
chooser offers a seat group (Any, Early, Middle, Late, Blinds) and a level (Any unlocked level, Level 1 to 6) as
native radios in the Settings deck-size pattern (TASK-2.17 drawn rings). Every time it opens, Any and Any unlocked
level are selected. It also adds the pure `FocusFilter` type and choice lists that TASK-10.1 and TASK-10.6 build on.
Starting a drill from the chooser is not part of this task.

## 2. Scope
- In scope:
  - `src/core/focus/focus-filter.ts`: the filter type, the choice lists in order, the default, and the labels.
  - `src/ui/FocusDrill.tsx`: the chooser screen. One `ROUTES` line. One `.focus-options` CSS rule block.
  - One additive `SWEEP_STATES` entry. A README paragraph.
  - Re-pins of the Home-list tests in §10. Each one only inserts Focus drill after Advanced drill, or drops the
    now-duplicate `focus` stub. No assertion is dropped.
- Not doing (owner in brackets):
  - A Start button, dealing Focus cards, and the dealer filter [TASK-10.1]. Focus decks [TASK-7.12].
  - Disabling locked levels and showing "No spots" [TASK-10.6]. In this task all 12 radios are enabled (A-3).
  - Keeping the last choice between opens or across a relaunch. There is no storage change of any kind.
  - A new e2e spec file (Lean CI). Deriving the locked Home-list tests from `ROUTES` (TASK-9.1 D-6, TASK-10.2 D-3).
  - Dependency, npm script or CI changes.
- Scope budget: files=19, lines=330

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The selection is React state local to the screen. It resets to Any / Any unlocked level on every open and is never stored. | yes | AC#3 says the defaults are selected when the chooser appears. Storing it would be a new persisted format. | Keep the last choice for the session or in the `settings` slot. |
| A-2 | Radio `value`s are the filter ids: groups `any`, `early`, `middle`, `late`, `blinds`; levels `any`, `1` to `6`. Radio `name`s are `focus-group` and `focus-level`. | yes | Matches `SeatGroup` (`src/core/seat/seat-group.ts:4`) and `Level` (`src/core/level/level.ts:6`). They are not shown to the user. | Label text as values. |
| A-3 | All seven level radios are enabled in this task, whatever is unlocked. | yes | TASK-10.6 owns disabling (REQ-020.2, .3, .5). With no Start button, a choice has no effect yet. | Read the unlocked levels now. |
| A-4 | The fieldsets reuse the class `settings-options` (box, 44 px rows, drawn 44 × 44 radios, forced-colours fallback; `src/ui/app.css:896-935`) and add `focus-options` for wrapping only. | yes | Reuses the TASK-2.17 radio look without copying CSS. | Copy the rules under a new name, or rename the class to a shared one. |

## 3. Current system
- React 19, Vite, TypeScript. vitest with happy-dom opt-in (`// @vitest-environment happy-dom`). Coverage gates are
  `src/core/**` at 90% lines or more and 70% overall (`vite.config.ts`).
- Routing: `ROUTES` (`src/ui/routes.ts:20-27`) has learn 1, basic 2, advanced 3, chart 5, progress 6, settings 7.
  `ACTIVITIES` (`routes.ts:47-55`) already reserves `{ id: 'focus', label: 'Focus drill' }` at index 3, so the entry is
  order 4. `routeTableErrors` (`routes.ts:60`) enforces this. The path follows the `/${id}` convention
  (`src/ui/stub-routes.tsx:7`), so it is `/focus`. `App` renders "Back to Home" above each route screen
  (`src/ui/App.tsx:29-37`). Each screen's h1 is its Home label (`BasicDrill.tsx:138`, `AdvancedDrill.tsx:276`,
  `Settings.tsx:10`).
- Radio pattern: `src/ui/Settings.tsx:9-23` (fieldset, legend, `label > input[type=radio]`, `checked` plus
  `onChange`). CSS is `src/ui/app.css:896-935`.
- Layout sweep: `SWEEP_STATES` (`e2e/layout-sweep.spec.ts:609`, closes at `:2555`). Each state runs the origin
  check, axe, 44 px targets, and no horizontal scroll at 320 to 1440 (`:2557-2569`). Inputs are touch targets
  (`e2e/support/layout.ts:7-22`). A viewport-restoring fit check precedent is at `:2538-2551` (`bottom <= 659` at
  375 × 667). The "Home with seven stub activities" state (`:668-689`) uses stubs only and is unaffected.
- Fit measured (prototype, built app, macOS Chromium and WebKit at 375 × 667). With stacked rows as in Settings,
  the last fieldset ends at 755 px, about 786 px with CI's Linux fonts (+31 px), so it scrolls. With wrapping rows
  (§5), it ends at 491 px, about 522 px on CI. The 6 sweep projects passed axe, targets and no-scroll.
- Existing code to reuse:
  - `src/core/seat/seat-group.ts:7,9` → `SEAT_GROUPS`, `SEAT_GROUP_NAMES`.
  - `src/core/level/level.ts:6-7` → `Level`, `LEVELS`.
  - `src/ui/app.css:896-935` → `.settings-options` radio styles (A-4).
  - `src/ui/AdvancedDrill.test.tsx:1,26-51` → happy-dom `mount`, `cleanup`, `click` helpers to copy into the new test.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Screen text and layout. See Q-1. | see Q-1 | User-visible text and UX | yes | Approved (Q-1 and related, auto-accepted, recommended) |
| D-2 | Choice lists, type and labels live in a pure `src/core/focus/focus-filter.ts`, not in the screen. | Constants inside `FocusDrill.tsx` | TASK-10.1's dealer filter (core) needs the type. Core cannot import UI. | no | n/a |
| D-3 | Locked Home-list tests are re-pinned by inserting Focus drill (Q-2 to Q-10). | Derive from `ROUTES` | Same as TASK-9.1 D-6 and TASK-10.2 D-3. | yes | Approved (Q-2 and related, auto-accepted, recommended) |

## 5. Design

### Files to create / modify
- `src/core/focus/focus-filter.ts` — new pure module (below).
- `src/core/focus/focus-filter.test.ts` — new unit tests (SPEC-04).
- `src/ui/FocusDrill.tsx` — new chooser screen.
- `src/ui/FocusDrill.acceptance.test.tsx` — new, happy-dom (SPEC-01 to SPEC-03).
- `src/ui/routes.ts` — import `FocusDrill`. Add `{ id: 'focus', label: 'Focus drill', path: '/focus', order: 4, Screen: FocusDrill }` between advanced and chart in `ROUTES` only.
- `src/ui/app.css` — `.focus-options { display: flex; flex-wrap: wrap; column-gap: 16px; } .focus-options legend { width: 100%; }`, with no fixed widths.
- `e2e/layout-sweep.spec.ts` [locked, 22 owners] — additive only. One entry before the closing `];` (SPEC-05).
- `README.md` — one paragraph under "Screens and the layout sweep" (SPEC-07).
- Re-pins (§10): `e2e/smoke.spec.ts`, `src/ui/AdvancedDrill.test.tsx`, `src/ui/BasicDrill.test.tsx`,
  `src/ui/Chart.acceptance.test.tsx`, `src/ui/deck-resume.acceptance.test.tsx`, `src/ui/Learn.test.tsx`,
  `src/ui/Progress.acceptance.test.tsx`, `src/ui/Settings.acceptance.test.tsx`, `src/ui/__snapshots__/home.html`,
  `src/ui/App.test.tsx`, `src/ui/deck-drill.test.tsx`.

### Components, interfaces and data
```ts
// src/core/focus/focus-filter.ts
export type FocusGroup = 'any' | SeatGroup;
export type FocusLevel = 'any' | Level;
export interface FocusFilter { readonly group: FocusGroup; readonly level: FocusLevel }
export const FOCUS_GROUPS: readonly FocusGroup[];   // ['any', 'early', 'middle', 'late', 'blinds']
export const FOCUS_LEVELS: readonly FocusLevel[];   // ['any', 1, 2, 3, 4, 5, 6]
export const DEFAULT_FOCUS_FILTER: FocusFilter;     // { group: 'any', level: 'any' }
export function focusGroupLabel(group: FocusGroup): string; // 'Any' | SEAT_GROUP_NAMES[group]
export function focusLevelLabel(level: FocusLevel): string; // 'Any unlocked level' | `Level ${level}`
```
- `FocusDrill()` uses `useState<FocusFilter>(DEFAULT_FOCUS_FILTER)` and renders the Q-1 markup: h1, then two
  `<fieldset className="settings-options focus-options">`. Each holds `label > input[type=radio]` + label text,
  mapped from `FOCUS_GROUPS` and `FOCUS_LEVELS` (values per A-2). `checked` compares with the state, and `onChange`
  sets that half of the filter. No buttons. No storage or context reads.

### Rules and algorithms
- `focusGroupLabel('late')` is `'Late'`. `focusLevelLabel(2)` is `'Level 2'`. `focusLevelLabel('any')` is `'Any unlocked level'`.

### Error handling and configuration
- None. The screen has no I/O and no failure path.

## 6. Behaviour specification

### SPEC-01: Focus drill is Home entry 4, opens the chooser, and returns
- Verifies: AC#1
- Behaviour: Given `ROUTES`, Then it contains `{ id: 'focus', label: 'Focus drill', path: '/focus', order: 4 }` and
  `routeTableErrors(ROUTES)` is `[]`. Given Home (`<App />` at `/`), Then the Activities links are, in order, Learn
  `#/learn`, Basic drill `#/basic`, Advanced drill `#/advanced`, Focus drill `#/focus`, Chart `#/chart`, Progress
  `#/progress`, Settings `#/settings`. When the learner clicks "Focus drill", Then `location.hash` is `#/focus` and
  the only h1 is "Focus drill". When they click "Back to Home", Then the hash is `#/` and the only h1 is "LimitFlash".
- Verification: acceptance `src/ui/FocusDrill.acceptance.test.tsx::Home lists Focus drill after Advanced drill and before Chart, it opens the Focus drill chooser and Back to Home returns`

### SPEC-02: The chooser offers the seat groups and levels in order
- Verifies: AC#2
- Behaviour: Given the chooser at `#/focus`, Then there are exactly two fieldsets. The first has legend "Seat group"
  and radios (DOM order) labelled `Any, Early, Middle, Late, Blinds` with values `any, early, middle, late, blinds`,
  all `name="focus-group"`. The second has legend "Level" and radios labelled `Any unlocked level, Level 1, Level 2,
  Level 3, Level 4, Level 5, Level 6` with values `any, 1, 2, 3, 4, 5, 6`, all `name="focus-level"`. All 12 radios
  are enabled. The screen has no button. (Text is per Q-1.)
- Verification: acceptance `src/ui/FocusDrill.acceptance.test.tsx::the chooser offers seat groups Any to Blinds and levels Any unlocked level then 1 to 6`

### SPEC-03: Any and Any unlocked level are selected whenever the chooser opens
- Verifies: AC#3
- Behaviour: Given Home, When the learner opens Focus drill, Then exactly one `focus-group` radio is checked (value
  `any`) and exactly one `focus-level` radio is checked (value `any`). When they click "Late" and "Level 2", Then only
  `late` and `2` are checked. When they go Back to Home and open Focus drill again, Then `any` and `any` are checked
  again (A-1).
- Verification: acceptance `src/ui/FocusDrill.acceptance.test.tsx::opening the chooser selects seat group Any and Any unlocked level every time`

### SPEC-04: Focus filter lists, default and labels
- Verifies: AC#2, AC#3, DoD#3
- Behaviour: `FOCUS_GROUPS` equals `['any','early','middle','late','blinds']`. `FOCUS_LEVELS` equals
  `['any',1,2,3,4,5,6]`. `DEFAULT_FOCUS_FILTER` equals `{ group: 'any', level: 'any' }`. `FOCUS_GROUPS.map(focusGroupLabel)`
  equals `['Any','Early','Middle','Late','Blinds']`. `FOCUS_LEVELS.map(focusLevelLabel)` equals
  `['Any unlocked level','Level 1',…,'Level 6']`. The module has 100% line coverage.
- Verification: unit `src/core/focus/focus-filter.test.ts::focus filter lists the groups and levels in order with Any first and Any defaults`

### SPEC-05: Layout sweep, axe, origin, 44 px, and the fit at 375 × 667
- Verifies: AC#1, AC#3, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: One additive `SWEEP_STATES` entry, "Focus drill chooser" (no `drillCard`). `open`: `goto('/')`, press
  Enter on the link "Focus drill" (`exact: true`), and wait for h1 "Focus drill". It passes the shared checks at every
  project (axe 0 violations, app origin only, all 12 radios and "Back to Home" at least 44 × 44, no horizontal scroll at
  320 to 1440). `check`: the `focus-group` values are `['any','early','middle','late','blinds']` and the
  `focus-level` values are `['any','1',…,'6']`. The radios "Any" (exact) and "Any unlocked level" are checked. Then,
  at 375 × 667 (viewport restored in `finally`, as at `:2538-2551`), the last fieldset's bottom is `<= 659` (it
  measured 491 locally, about 522 on CI).
- Verification: command `npm run build && npx playwright test e2e/layout-sweep.spec.ts -g "Focus drill chooser"`

### SPEC-06: Re-pins and quality gates
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the re-pins in §10, When the unit suite with coverage, lint (0 warnings, Prettier), typecheck and
  the smoke and sweep e2e run, Then all pass. `src/core/**` is at 90% lines or more and overall at 70% or more.
- Verification: command `npm test && npm run lint && npm run typecheck && npm run build && npx playwright test e2e/smoke.spec.ts e2e/layout-sweep.spec.ts`

### SPEC-07: README documents the Focus drill entry
- Verifies: DoD#7
- Behaviour: README "Screens and the layout sweep" has a paragraph on Home's "Focus drill" entry (`#/focus`,
  `src/ui/FocusDrill.tsx`). It covers the two choices and their order, the Any / Any unlocked level default on every
  open, and that starting the drill and disabled choices come with TASK-10.1 and TASK-10.6.
- Verification: command `grep -n "#/focus" README.md`

## 7. Edge cases
- Reopening after a pick: the defaults return (SPEC-03, A-1). Picking an already checked radio: no change event, so
  nothing happens.
- Locked levels and empty combinations: N/A here (TASK-10.6, A-3). Storage failure, concurrency, input validation:
  N/A, because the screen has no I/O and the radios can only emit the listed ids.
- Narrow widths: wrapping rows, with no horizontal scroll from 320 px up (SPEC-05).

## 8. Security considerations
- No untrusted input: the choices are fixed constants, and React escapes all text. No storage, no new dependency,
  no request to another origin (SPEC-05 origin check), no randomness and no secrets.

## 9. Non-functional
- The chooser content ends at 659 px or less at 375 × 667 (SPEC-05), leaving at least 137 px on CI for TASK-10.1's
  Start control. 44 px targets, axe clean, and no horizontal scroll (SPEC-05).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then on Home pick "Focus drill": the chooser shows Any and Any unlocked level selected. Back to Home returns.
- New tests: `src/ui/FocusDrill.acceptance.test.tsx` covers SPEC-01 to SPEC-03 (mounts `<App />` alone; there is no
  storage). `src/core/focus/focus-filter.test.ts` covers SPEC-04. The sweep entry covers SPEC-05. There are no heavy
  loops. If one is added, it ends with a bare `}, 30_000);`.
- Re-pins. Lock owners are from `doit/*/state.json` `locked_tests`. To confirm the list, I copied the repo to a
  scratch folder and added the `focus` route with a stub screen. `vitest run src tests` gave exactly 10 failures (the 10
  vitest items below). With these re-pins applied, 786/786 passed. `e2e/smoke.spec.ts` was found by grep, and no other e2e
  counts Home entries. Each re-pin only inserts Focus drill after Advanced drill:
  - Q-2 `e2e/smoke.spec.ts` "Home's only interactive controls are the registered activity entries" [locked
    TASK-1.1, 2.2, 2.15, 3.1, 4.1, 5.8]: `:44,:46` `toHaveCount(6)`→`7`; insert `'Focus drill'` after `:50`.
    Approved (Q-2 and related, auto-accepted, recommended)
  - Q-3 `src/ui/AdvancedDrill.test.tsx` "Home lists Advanced drill after Basic drill and before Focus drill, …"
    [locked TASK-5.8]: insert `['Focus drill', '#/focus']` after `:79`. `:91`: the stub filter `['focus']` selects
    nothing (`SEVEN_STUB_ROUTES.filter(() => false)`), because the real route now supplies Focus drill and a stub would
    list it twice. The seven-entry assertion at `:93-102` is unchanged.
    Approved (Q-3 and related, auto-accepted, recommended)
  - Q-4 `src/ui/BasicDrill.test.tsx` "Home lists Basic drill, which opens a dealt card, and Back to Home returns"
    [locked TASK-4.1, 6.1]: insert `['Focus drill', '#/focus']` after `:158`, and `{ id: 'focus', path: '/focus',
    order: 4 }` after `:166`. Approved (Q-4 and related, auto-accepted, recommended)
  - Q-5 `src/ui/Chart.acceptance.test.tsx` "Home lists Chart fifth in REQ-010.1 order, …" [locked TASK-8.1]: insert
    `['Focus drill', '#/focus']` after `:292`. Approved (Q-5 and related, auto-accepted, recommended)
  - Q-6 `src/ui/deck-resume.acceptance.test.tsx` "after 5 answers and a relaunch Home shows Resume deck with
    Advanced and 15 cards left" [locked TASK-7.6]: insert `'Focus drill'` after `:195`.
    Approved (Q-6 and related, auto-accepted, recommended)
  - Q-7 `src/ui/Learn.test.tsx` "Home lists Learn first, before Basic drill, …" [locked TASK-3.1]: insert
    `['Focus drill', '#/focus']` after `:71` and after `:93`. Approved (Q-7 and related, auto-accepted, recommended)
  - Q-8 `src/ui/Progress.acceptance.test.tsx` "Home lists Progress after Chart and before Settings, …" [locked
    TASK-9.1]: `:161` the `focus` stub filter selects nothing (`filter(() => false)`), as in Q-3. The seven-entry
    assertion is unchanged. `:173` insert `'Focus drill'` after `'Advanced drill'`.
    Approved (Q-8 and related, auto-accepted, recommended)
  - Q-9 `src/ui/Settings.acceptance.test.tsx` "Settings is the last Home entry, …" [locked TASK-10.2]: insert
    `['Focus drill', '#/focus']` after `:125`. Settings stays last.
    Approved (Q-9 and related, auto-accepted, recommended)
  - Q-10 `src/ui/__snapshots__/home.html`, the file snapshot of `src/ui/palette.acceptance.test.tsx` "Home matches the
    approved snapshot" [test locked by TASK-2.15, snapshot recorded by TASK-2.15]: insert
    `<li><a href="#/focus">Focus drill</a></li>` after the Advanced drill `<li>`. Hand edit, not `-u`, and that is the only diff.
    Approved (Q-10 and related, auto-accepted, recommended)
  - Unlocked (no approval needed): `src/ui/App.test.tsx:5,7` (insert the Focus `<li>` after Advanced drill and add
    "Focus drill" to the title), and `src/ui/deck-drill.test.tsx:926` (`toHaveLength(6)`→`7`).
  - Unchanged and passing in the prototype: `Home.activities.test.tsx`, `route-table.test.ts`,
    `App.routing.test.tsx`, `deck-size.acceptance.test.tsx`, and the sweep's "Home with seven stub activities".
- End-to-end scenario for the Judge: run `npm run build && npx playwright test e2e/layout-sweep.spec.ts -g "Focus drill chooser"`,
  or do it by hand with `npm run dev`. Home lists Focus drill fourth, between Advanced drill and Chart. Open it: the seat
  groups are Any to Blinds and the levels are Any unlocked level then Level 1 to 6, with Any and Any unlocked level
  selected. Pick Late and Level 2, go Back to Home, and reopen: the defaults are back. At 320 px there is no horizontal
  scroll, and at 375 × 667 everything is visible without scrolling.

## 11. Open questions
None — Q-1 to Q-10 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-10.7/qa.md`.
