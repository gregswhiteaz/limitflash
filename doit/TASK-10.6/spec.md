# Spec: TASK-10.6 — See which Focus choices are locked or have no spots

Status: READY (approved 2026-12-08)
Task: TASK-10.6 · Parent/epic: TASK-10 (Tune the drills) · Requirements: REQ-020.2, REQ-020.3, REQ-020.5 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
The Focus drill chooser disables each Level radio that cannot be drilled. A locked level is disabled and gets a
visible locked note. A level with no drillable spot for the chosen seat group is disabled with the note "No spots".
That includes a level that is locked as well as empty (REQ-020.5). Each note is tied to its radio with
`aria-describedby`. Which combinations are empty is computed from `DRILLABLE_SPOTS`, never from a table.

## 2. Scope
- In scope:
  - A pure `focusLevelState` and `emptyFocusCombinations` in `src/core/focus/focus-filter.ts`.
  - Disabled Level radios, the notes and `aria-describedby` in `src/ui/FocusDrill.tsx`, plus CSS.
  - One new jsdom acceptance file (UI), one new core acceptance file, and unit tests.
  - Re-pins of two locked tests (Q-3) and one additive layout-sweep state. README.
- Not doing:
  - Disabling seat group radios. Every group has spots in level 1, which is always unlocked.
  - Changing Start's rule (`hasFocusSpots`, `FocusDrill.tsx:83`), `focusDeckFilter`, the resume path or the deck
    builder.
  - A new e2e spec file (Lean CI). The only browser coverage is one new `SWEEP_STATES` entry.
  - Editing any existing sweep entry or the locked TASK-7.12 / TASK-9.11 Focus tests.
  - A hard-coded table of empty pairs in `src/` (tests may state the six AC#2 pairs).
- Scope budget: files=9, lines=480

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | A "No spots" note sits outside the `<label>`, in a per-option wrapper `<span class="focus-option">`. The label text stays "Level n". | yes | Locked tests find radios by the exact label text (`FocusDrill.acceptance.test.tsx:63-66`, `FocusDrill.drill.acceptance.test.tsx:54-57`, `focus-deck.acceptance.test.tsx`) and assert the label list (`FocusDrill.acceptance.test.tsx:112,125-133`). The accessible name stays "Level n" and the note becomes the description. | Put the note inside the label, which changes the accessible name and breaks those lookups. |
| A-2 | Disabled look: the drawn ring is dashed and the label text uses `--text-muted`, with no opacity. | yes | Disabled controls are exempt from axe contrast, but the note text is not. `--text-muted` (`app.css:13`) is already used for text. The 44 px radio size is unchanged (`app.css:976-979`), so touch targets still pass. | Lower opacity. |
| A-3 | "Any unlocked level" uses the same rule (`hasFocusSpots`). With chart v1 it is never disabled. | yes | Keeps one generic rule with no special case. Level 1 is always unlocked (REQ-019.2) and every group has a level-1 spot. | Never disable Any. |
| A-4 | The UI acceptance tests unlock levels with a fixture of 50 Correct Advanced answers in each level 1..n−1. The answer is read from the chart cell. Each test asserts `unlockedLevels(history)` first. | yes | Same approach as `focus-deck.acceptance.test.tsx:116-129` and the sweep Late + Level 2 state. | Inject the unlocked levels as a prop. That would be a new public prop. |

## 3. Current system
- Stack: React 19 + TS. Vitest with happy-dom. Playwright for the layout sweep.
- AC → code today, and the smallest gap:
  - AC#1, AC#5 (locked): none of the 12 radios are ever disabled (`src/ui/FocusDrill.tsx:52-79`). A locked test pins
    this (`src/ui/FocusDrill.acceptance.test.tsx:141`, TASK-10.7 A-3). Locked levels only disable Start
    (`FocusDrill.tsx:83`, `hasFocusSpots` in `src/core/focus/focus-filter.ts:50-52`). **Gap:** add `disabled` to the
    level radio, plus the note.
  - AC#2, AC#3, AC#5 (no spots): no note exists. `dealableSpots(unlocked, filter)` (`src/core/deal/level-deal.ts:23-27`)
    and `spotFilterOf` (`focus-filter.ts:33-38`) already compute emptiness from `DRILLABLE_SPOTS`
    (`src/core/deal/advanced-deal.ts:24`). **Gap:** call `dealableSpots(LEVELS, …)` per level, which ignores
    unlocks, to get the "No spots" state.
  - AC#4: Start is already disabled for Early + 6 (`FocusDrill.tsx:83`). A unit test checks
    `hasFocusSpots(LEVELS, early 6) === false` (`focus-filter.test.ts:49`). **Gap:** the note and the disabled radio only.
  - AC#6: already true. Any unlocked level with each group and `[1]` has spots (`focus-filter.ts:50`,
    `focus-deal.acceptance.test.ts:24`). **Gap:** an acceptance test only.
  - AC#7: no function lists empty pairs. **Gap:** `emptyFocusCombinations()`.
- Measured layout at 375 × 667 (fresh install, chooser with Start): the Level fieldset is 4 rows, 280–491 px. Start
  bottom is 551 px. The locked TASK-10.1 sweep bound is ≤ 625 (`e2e/layout-sweep.spec.ts:2662-2682`) and the TASK-10.7
  bound is fieldset bottom ≤ 659 (`:2626-2659`). The inner width is 309 px, which fits two "Level n" options per row.
- Layout sweep: every `SWEEP_STATES` entry runs the origins, motion, axe, 44 × 44 touch-target and horizontal-scroll
  checks (`e2e/layout-sweep.spec.ts:3163-3181`). The touch-target selector includes disabled inputs
  (`e2e/support/layout.ts:8-14,72-104`). The chooser is not a drill card (`drillCard` unset).
- happy-dom ignores `click()` on a disabled input (`node_modules/happy-dom/.../HTMLInputElement.js:1267-1268`), as browsers do.
- Existing code to reuse:
  - `src/core/deal/level-deal.ts` → `dealableSpots`, `inSpotFilter`.
  - `src/core/focus/focus-filter.ts` → `spotFilterOf`, `hasFocusSpots`, `FOCUS_GROUPS`, `FOCUS_LEVELS`, labels.
  - `src/core/level/level.ts` → `LEVELS`, `unlockedLevels`. `src/core/seat/seat-group.ts` → `SEAT_GROUPS`.
  - `src/ui/FocusDrill.drill.acceptance.test.tsx:15-63` → the mount/settle/click/radioByLabel helpers (copy them).
  - `src/ui/focus-deck.acceptance.test.tsx:116-129` and `e2e/support/seed-answers.ts:9` → unlock fixtures and `seedAnswers`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Locked and "No spots" text and layout. See Q-1. | see Q-1 | User-visible text and UX | yes | Q-1 auto-accepted (recommended) |
| D-2 | What happens to a chosen level that becomes disabled. See Q-2. | see Q-2 | User-visible behaviour | yes | Q-2 auto-accepted (recommended) |
| D-3 | Re-pins of other stories' locked tests. See Q-3. | see Q-3 | Locked tests have owners | yes | Q-3 auto-accepted (recommended) |
| D-4 | "No spots" comes from `dealableSpots(LEVELS, {group, level})`, with every level counted as unlocked. It wins over locked (REQ-020.5). | Compute it from the unlocked levels only | That would make Early + 6 read as "locked" with levels 1–5 unlocked. AC#5 requires "No spots". | no | n/a |
| D-5 | No new e2e journey. AC#1–#7 are jsdom or pure tests. Browser checks come from one additive sweep state. | A Playwright journey | Lean CI. DoD#5 bans a story's own layout e2e. | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/focus/focus-filter.ts` — `FocusLevelState`, `focusLevelState`, `emptyFocusCombinations`.
- `src/core/focus/focus-filter.test.ts` — unit tests (SPEC-08).
- `src/core/focus/focus-empty.acceptance.test.ts` (new) — SPEC-07.
- `src/ui/FocusDrill.tsx` — disabled level radios, notes, `aria-describedby`.
- `src/ui/app.css` — `.focus-option`, `.focus-note`, disabled radio look (A-2).
- `src/ui/FocusDrill.disabled.acceptance.test.tsx` (new) — SPEC-01 to SPEC-06.
- `src/ui/FocusDrill.acceptance.test.tsx` [locked, TASK-10.7] — re-pin line 141 (Q-3).
- `src/ui/FocusDrill.drill.acceptance.test.tsx` [locked, TASK-10.1] — re-pin lines 105-109 (Q-3).
- `e2e/layout-sweep.spec.ts` [locked, many owners] — additive only. One new entry after the TASK-10.1 "Focus drill
  chooser with Start" entry (SPEC-09).
- `README.md` — replace the "Start is disabled, without a reason … come with TASK-10.6." sentences (README.md:229-230).

### Components, interfaces and data
```ts
// src/core/focus/focus-filter.ts
export type FocusLevelState = 'open' | 'locked' | 'no-spots';
/** How the chooser shows `level` for `group` (REQ-020.2, .3, .5). */
export function focusLevelState(unlocked: readonly Level[], group: FocusGroup, level: FocusLevel): FocusLevelState;
/** Seat group × level pairs (SEAT_GROUPS × LEVELS, in that order) with zero DRILLABLE_SPOTS (REQ-020.3). */
export function emptyFocusCombinations(): { readonly group: SeatGroup; readonly level: Level }[];
```
- `FocusDrill` renders each level option as
  `<span class="focus-option"><label><input type="radio" name="focus-level" disabled? aria-describedby?/>Level n</label>{note}</span>`.
  Text and placement are per Q-1. Group radios are unchanged.
- The note ids are `focus-no-spots-<level>` for "No spots" and `focus-locked-note` for the locked note (Q-1).
- The checked state follows Q-2. Start keeps `disabled={!hasFocusSpots(unlocked, filter)}`.

### Rules and algorithms
- `focusLevelState(unlocked, group, level)`:
  1. `level === 'any'`: `hasFocusSpots(unlocked, {group, level})` ? `'open'` : `'no-spots'` (A-3).
  2. `dealableSpots(LEVELS, spotFilterOf({group, level})).length === 0` → `'no-spots'` (D-4).
  3. `!unlocked.includes(level)` → `'locked'`.
  4. Otherwise `'open'`.
- A radio is disabled when its state is not `'open'`.
- Worked examples for chart v1:
  - `emptyFocusCombinations()` = `[early 4, early 6, middle 6, late 6, blinds 3, blinds 4]`.
  - `focusLevelState([1,2,3,4,5], 'early', 6)` = `'no-spots'`.
  - `focusLevelState([1,2], 'any', 3)` = `'locked'`.
  - `focusLevelState([1], 'blinds', 'any')` = `'open'`.

### Error handling and configuration
- None. Pure functions over fixed lists. No storage or settings change.

## 6. Behaviour specification

### SPEC-01: Locked levels are disabled and cannot be chosen
- Verifies: AC#1
- Behaviour: Given a history that unlocks levels 1 and 2 and group Any, When the chooser opens, Then the radios Any
  unlocked level, Level 1 and Level 2 are enabled and Levels 3–6 have `disabled`. Clicking Level 3 leaves "any"
  checked. Each of Levels 3–6 has an `aria-describedby` that resolves to a visible element with the locked note
  text (Q-1), and no "No spots" text is shown.
- Verification: acceptance `src/ui/FocusDrill.disabled.acceptance.test.tsx::with levels 1 and 2 unlocked levels 3 to 6 are disabled and cannot be chosen`

### SPEC-02: Exactly six combinations show "No spots"
- Verifies: AC#2, DoD#1
- Behaviour: Given all six levels unlocked, When each group Any, Early, Middle, Late and Blinds is chosen in turn,
  Then the disabled level values per group are exactly: Any `[]`, Early `['4','6']`, Middle `['6']`, Late `['6']`,
  Blinds `['3','4']`. Each disabled radio's `aria-describedby` resolves to a visible element whose text is exactly
  "No spots". The other 24 group and level radios are enabled. Choosing each of them enables Start.
- Verification: acceptance `src/ui/FocusDrill.disabled.acceptance.test.tsx::with all levels unlocked exactly the six empty group and level pairs show No spots`

### SPEC-03: Any group has no "No spots"
- Verifies: AC#3
- Behaviour: Given all six levels unlocked and group Any, Then all 7 level radios are enabled, Start is enabled for
  each, and the text "No spots" is not in the chooser.
- Verification: acceptance `src/ui/FocusDrill.disabled.acceptance.test.tsx::with all levels unlocked the Any group offers every level and no No spots note`

### SPEC-04: Changing the group to one with no spot at the chosen level
- Verifies: AC#4
- Behaviour: Given all six levels unlocked, Blinds and Level 6 chosen (Start enabled), When Early is chosen, Then
  Level 6 is disabled with "No spots" and Start is disabled. Clicking Start leaves the chooser shown (2 fieldsets,
  no answer buttons). The checked level follows Q-2.
- Verification: acceptance `src/ui/FocusDrill.disabled.acceptance.test.tsx::changing Blinds level 6 to Early shows No spots and no drill can start`

### SPEC-05: Locked and empty shows "No spots"
- Verifies: AC#5
- Behaviour: Given levels 1–5 unlocked and Early chosen, Then Level 6 is disabled and described by "No spots", not the
  locked note. Level 4 is also "No spots", and Levels 1, 2, 3 and 5 are enabled.
- Verification: acceptance `src/ui/FocusDrill.disabled.acceptance.test.tsx::with levels 1 to 5 unlocked Early level 6 shows No spots`

### SPEC-06: Any unlocked level can always start with only level 1
- Verifies: AC#6
- Behaviour: Given only level 1 unlocked, When each of the 5 groups is chosen with Any unlocked level, Then the Any
  unlocked level radio is enabled and Start is enabled. Clicking Start with Blinds shows the drill (0 fieldsets and
  answer buttons present).
- Verification: acceptance `src/ui/FocusDrill.disabled.acceptance.test.tsx::with only level 1 unlocked every group with Any unlocked level can start`

### SPEC-07: Empty combinations equal the zero-spot pairs of the drillable-spot list
- Verifies: AC#7
- Behaviour: Given `DRILLABLE_SPOTS`, When `emptyFocusCombinations()` is computed, Then it equals the
  SEAT_GROUPS × LEVELS pairs with zero spots, counted in the test with `levelOf(spot.situation)` and
  `seatGroupOf(spot.seat)`. It also equals the six pairs listed in SPEC-02, and for every pair
  `focusLevelState(LEVELS, group, level) === 'no-spots'`.
- Verification: acceptance `src/core/focus/focus-empty.acceptance.test.ts::empty Focus combinations are the group and level pairs with no drillable spot`

### SPEC-08: focusLevelState rules
- Verifies: AC#5, AC#7, DoD#3
- Behaviour: The worked examples in §5 hold. For every unlocked set `[1..n]` (n = 1..6) × FOCUS_GROUPS × FOCUS_LEVELS,
  the state is `'open'` exactly when `hasFocusSpots(unlocked, {group, level})`. `focus-filter.ts` keeps 100% line
  coverage.
- Verification: unit `src/core/focus/focus-filter.test.ts::focusLevelState marks locked and no-spots levels and is open exactly when dealable`

### SPEC-09: Layout sweep state with both note kinds
- Verifies: DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: A new `SWEEP_STATES` entry "Focus drill chooser, Blinds with levels 1 and 2 unlocked" seeds the 50
  answers used by the Late + Level 2 state, reloads, opens Focus drill and checks Blinds. The generic loop then
  checks axe (0 violations), the 44 × 44 targets (disabled radios included), no horizontal scroll, and only the
  app origin. Its `check` asserts that the disabled level values are `['3','4','5','6']`. Levels 3 and 4 are
  described by visible "No spots" and 5 and 6 by the visible locked note. Start is enabled. The existing TASK-10.7
  and TASK-10.1 chooser entries pass unchanged.
- Verification: command `npm run build && npx playwright test e2e/layout-sweep.spec.ts -g "Focus drill chooser"`

### SPEC-10: Gates pass
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the re-pins in Q-3, When the full unit suite with coverage, lint (0 warnings, Prettier) and
  typecheck run, Then all pass, with pure-module line coverage ≥ 90% and overall ≥ 70%.
- Verification: command `npm test && npm run lint && npm run typecheck`

### SPEC-11: README describes the disabled choices
- Verifies: DoD#7
- Behaviour: The Focus drill paragraph says that locked levels are disabled with the locked note, and that a
  seat group and level with no drillable spot is disabled with "No spots", also when locked. The "come with
  TASK-10.6" sentence is removed.
- Verification: manual Read `README.md` Focus drill paragraph.

## 7. Edge cases
- Group changed to one where the checked level is empty: SPEC-04, Q-2.
- Locked and empty: SPEC-05. Any group: SPEC-03. Only level 1: SPEC-06.
- A disabled level clicked: SPEC-01 (no change).
- A level unlocking while the chooser is open: N/A. Unlocks happen only on answers, which the chooser never shows.
- A resumed Focus deck with a stored filter: N/A. The resume path shows no chooser (`FocusDrill.tsx:38-45`) and is unchanged.

## 8. Security considerations
- No new input, storage, request, dependency or randomness. Note ids are built from the fixed `LEVELS`. N/A otherwise.

## 9. Non-functional
- Accessibility: native disabled radios, notes tied with `aria-describedby`, 0 axe violations, 44 × 44 targets (SPEC-09).
- Layout: at 375 × 667 in the fresh state, Start bottom stays ≤ 625 px and the fieldset bottom ≤ 659 px. These are the
  existing locked bounds. Today's values are 551 px and 491 px.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then on Home pick "Focus drill". On a fresh install Levels 2–6 are disabled with the locked note. After unlocking every level, Blinds shows Level 3 and Level 4 as "No spots".
- New tests: `src/ui/FocusDrill.disabled.acceptance.test.tsx` → SPEC-01 to SPEC-06.
  `src/core/focus/focus-empty.acceptance.test.ts` → SPEC-07. `src/core/focus/focus-filter.test.ts` → SPEC-08. The
  additive sweep entry in `e2e/layout-sweep.spec.ts` → SPEC-09. No new e2e file.
- Locked tests touched: Q-3. Owners are from `doit/*/state.json` `locked_tests`.
- Judge scenario: `npm test`, then `npm run build && npx playwright test e2e/layout-sweep.spec.ts -g "Focus drill"`.

## 11. Open questions
None — Q-1..Q-3 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-10.6/qa.md`.
