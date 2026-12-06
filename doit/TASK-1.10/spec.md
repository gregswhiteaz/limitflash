# Spec: TASK-1.10 — Name every seat with its seat group

Status: READY (approved 2026-12-06)
Task: TASK-1.10 · Parent/epic: TASK-1 (Trust every answer to the chart) · Requirements: REQ-003 (REQ-003.1, REQ-003.2) (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
This task adds the pure module `src/core/seat/seat-group.ts`. It defines the four seat groups (Early, Middle,
Late, Blinds), maps each of the nine `SEATS` to exactly one group, and formats a seat label as
`"<seat> (<group>)"`, for example `"UTG+1 (Early)"`. There is no UI. It is the single mapping and formatter that
the Advanced card (TASK-5.8), reason sentences (TASK-6.3), deck summary (TASK-7.4), Progress categories (TASK-9.1),
lessons (TASK-3.6) and the Focus chooser and filter (TASK-10.1, 10.6, 10.7) use.

## 2. Scope
- In scope:
  - `src/core/seat/seat-group.ts`: `SeatGroup`, `SEAT_GROUPS`, `SEAT_GROUP_NAMES`, `seatGroupOf(seat)`,
    `seatLabel(seat)`.
  - `src/core/seat/seat-group.test.ts`: acceptance tests for AC#1 and AC#2 (2 tests).
  - `src/core/seat/seat-group-rules.test.ts`: unit test for group order and names (1 test).
- Not doing (owner in brackets):
  - Showing the label anywhere: Advanced card and its e2e label check (REQ-003 fit criterion) [TASK-5.8]; reason
    sentences [TASK-6.3]; deck summary [TASK-7.4]; Progress per-group mastery [TASK-9.1]; lesson 2 content
    [TASK-3.6]; Focus chooser, "Any" group, "No spots" and the group filter on the dealer [TASK-10.1, 10.6, 10.7,
    TASK-5.7].
  - An "Any" pseudo-group. "Any" is a chooser option (REQ-020.1), not a seat group (REQ-003.1 has four).
  - A group → seats lookup (`seatsIn(group)`): callers write `SEATS.filter((s) => seatGroupOf(s) === g)`. Add it
    when a consumer needs it.
  - A new seat list or table module. `SEATS` in `src/core/chart/chart.ts:38` stays the only seat list (TASK-1.6
    A-1).
  - Any UI, route, screen, CSS, e2e, CI, npm script, lint/vite/playwright config, README or tooling change. No new
    dependency. No change to any existing file under `src/` or `tests/`. No slow test.
- Scope budget: files=3, lines=110   (seat-group.ts ~35; seat-group.test.ts ~50; seat-group-rules.test.ts ~20)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Module is `src/core/seat/seat-group.ts` in a new `seat` folder, with `seat-group.test.ts` (acceptance) and `seat-group-rules.test.ts` (unit) | yes | One concept per folder with `<name>.test.ts` + `<name>-rules.test.ts`, as in `src/core/answer/` and `src/core/tier/`. A `seat` folder leaves room for later seat helpers without touching `chart.ts` | Add the exports to `src/core/chart/chart.ts`; `src/core/table/table.ts` (TASK-1.6 A-1) |
| A-2 | The mapping is a module-private `Readonly<Record<Seat, SeatGroup>>`, read through `seatGroupOf(seat)` | yes | The `Record<Seat, …>` type makes `npm run typecheck` fail if a seat is missing or a tenth seat is added without a group, so "exactly one group" (AC#1) holds by construction. A function mirrors `tierOf(hand)` (`src/core/tier/tier.ts:58`) | Export the record itself (`SEAT_GROUP_OF[seat]`) |
| A-3 | The label separator is one ASCII space, and the group is in ASCII round brackets: `` `${seat} (${SEAT_GROUP_NAMES[seatGroupOf(seat)]})` ``. Seat text is the `Seat` id itself (`'UTG+1'`, not "Under the gun +1") | yes | Exactly the REQ-003.2 example `"UTG+1 (Early)"`. `Seat` ids are already the display names the chart uses | Non-breaking space; a full seat name |
| A-4 | No README change (DoD#7) | yes | Nothing a user or developer runs or sees changes. README "Pure modules" (`README.md:72-76`) covers `src/core/` in general | A line under "Pure modules" |

## 3. Current system
- `Seat` = `'UTG' | 'UTG+1' | 'MP' | 'LJ' | 'HJ' | 'CO' | 'BTN' | 'SB' | 'BB'` (`src/core/chart/chart.ts:3`).
  `SEATS` lists the nine in preflop acting order (`src/core/chart/chart.ts:38`), covered by the TASK-1.6 test.
- The seat groups and the label format are fixed by the requirements, so they are not open questions:
  - REQ-003.1: UTG and UTG+1 are Early; MP, LJ and HJ are Middle; CO and BTN are Late; SB and BB are Blinds
    (`dreams/limit-flash/requirements.md:82`, glossary `:20`).
  - REQ-003.2: `"<seat> (<group>)"`, for example `"UTG+1 (Early)"` (`dreams/limit-flash/requirements.md:83`).
  - Group order Early, Middle, Late, Blinds is the order REQ-003.1 and the Focus chooser use (REQ-020.1:
    "Any, Early, Middle, Late, Blinds", `dreams/limit-flash/requirements.md:369`; TASK-10.7 AC#2).
- Naming/labels pattern: lower-case string-union ids, an ordered constant and a `*_NAMES` record in core:
  `Tier`/`TIERS`/`TIER_NAMES` (`src/core/tier/tier.ts:5-16`), `Answer`/`ANSWERS`/`ANSWER_NAMES`
  (`src/core/answer/answer.ts:4-15`). The UI renders `TIER_NAMES[tier]` (`src/ui/BasicDrill.tsx:82`).
- Consumers and what they need from this module:
  - Label `"<seat> (<group>)"`: TASK-5.8 AC#8, TASK-6.3 AC#2, TASK-7.4 (summary lines), TASK-3.6 (lessons).
  - Group of a seat and the ordered group list with names: TASK-9.1 (one mastery category per group, REQ-030.2),
    TASK-10.1/10.6 (filter drillable spots by group), TASK-10.7 AC#2 (chooser lists Early, Middle, Late, Blinds
    after Any). The Focus deck record stores its filter (TASK-7.12, REQ-057), so the group id values are likely to
    be persisted later — settled by Q-1 (lower-case ids).
- Tests: Vitest `node` environment; `src/**/*.test.{ts,tsx}` run in `npm test` (`vite.config.ts:20-23`);
  coverage thresholds 70% lines overall and 90% for `src/core/**` (`vite.config.ts:38-41`). `src/core/**` is
  lint-pure (`eslint.config.js:9`). Baseline on `d9e7b33` from the runner summary of `npm test` (run 2026-12-06; TASK-1.14 changed only CI, tooling tests and README, per `qa.md`):
  `Test Files 21 passed (21)`, `Tests 94 passed (94)`. Tooling baseline: 20 tests (runner summary of
  `npm run test:tooling`, per the orchestrator; never count with `vitest list`).
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/chart/chart.ts:3` → `Seat` type (do not redefine).
  - `src/core/chart/chart.ts:38` → `SEATS` in the tests (do not list the nine seats again as a constant in the
    module).
  - `src/core/tier/tier.ts:5-16` and `src/core/answer/answer.ts:4-15` → pattern for `SeatGroup`, `SEAT_GROUPS`,
    `SEAT_GROUP_NAMES`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Exported API: `type SeatGroup = 'early' \| 'middle' \| 'late' \| 'blinds'`; `SEAT_GROUPS` (display order); `SEAT_GROUP_NAMES` (`Early`, `Middle`, `Late`, `Blinds`); `seatGroupOf(seat)`; `seatLabel(seat)`. Group ids lower-case per Q-1 | (a) display names as ids (`'Early'` …); (b) numeric indexes 0–3; (c) one formatter only, no ids | Same shape as `Tier`/`Answer`, so the team already knows it. Ids stay stable if display text ever changes. `SEAT_GROUPS` gives E09/E10 the order, `SEAT_GROUP_NAMES` gives them the text, `seatGroupOf` lets E05/E10 filter spots, and `seatLabel` gives E05/E06/E07/E03 one formatter so no screen builds the string itself | yes | auto-accepted in autopilot, recommended option (Q-1); not a user decision |
| D-2 | `seatLabel` takes a `Seat` (not a `SpotId`) and returns a plain string | `spotLabel(spot)` with the situation | TASK-7.4 and TASK-6.3 put the label inside longer text with different situation wording; the seat label is the shared part | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/seat/seat-group.ts` — create: seat group ids, order, names, seat → group lookup, label formatter.
- `src/core/seat/seat-group.test.ts` — create: SPEC-01, SPEC-02 (acceptance).
- `src/core/seat/seat-group-rules.test.ts` — create: SPEC-03 (unit).

### Components, interfaces and data
`src/core/seat/seat-group.ts` (pure; imports only the type `Seat` from `../chart/chart`):
```ts
/** A seat group (REQ-003.1). */
export type SeatGroup = 'early' | 'middle' | 'late' | 'blinds';

/** The four groups in display order: Early, Middle, Late, Blinds. */
export const SEAT_GROUPS: readonly SeatGroup[];

/** Display text for each group. */
export const SEAT_GROUP_NAMES: Readonly<Record<SeatGroup, string>>; // Early, Middle, Late, Blinds

/** The one group a seat belongs to (REQ-003.1). */
export function seatGroupOf(seat: Seat): SeatGroup;

/** "<seat> (<group>)", e.g. "UTG+1 (Early)" (REQ-003.2). */
export function seatLabel(seat: Seat): string;
```
Module-private: `const GROUP_OF: Readonly<Record<Seat, SeatGroup>>` with the nine entries below (A-2).

### Rules and algorithms
- `GROUP_OF`: UTG → early, UTG+1 → early, MP → middle, LJ → middle, HJ → middle, CO → late, BTN → late,
  SB → blinds, BB → blinds.
- `SEAT_GROUPS = ['early', 'middle', 'late', 'blinds']`;
  `SEAT_GROUP_NAMES = { early: 'Early', middle: 'Middle', late: 'Late', blinds: 'Blinds' }`.
- `seatGroupOf(seat) = GROUP_OF[seat]`.
- `seatLabel(seat) = `${seat} (${SEAT_GROUP_NAMES[seatGroupOf(seat)]})`` (A-3).
- All nine labels, in `SEATS` order: `UTG (Early)`, `UTG+1 (Early)`, `MP (Middle)`, `LJ (Middle)`, `HJ (Middle)`,
  `CO (Late)`, `BTN (Late)`, `SB (Blinds)`, `BB (Blinds)`.
- Seats per group in `SEATS` order: early `[UTG, UTG+1]`, middle `[MP, LJ, HJ]`, late `[CO, BTN]`,
  blinds `[SB, BB]` (sizes 2, 3, 2, 2; total 9).

### Error handling and configuration
- None. Input is the typed `Seat` union; every seat has a group by the `Record<Seat, …>` type. No config.

## 6. Behaviour specification

### SPEC-01: Each of the nine seats is in exactly one seat group
- Verifies: AC#1
- Behaviour: Given the nine `SEATS`, When `seatGroupOf` looks up each seat and the result is read through `SEAT_GROUP_NAMES`, Then UTG and UTG+1 are `Early`; MP, LJ and HJ are `Middle`; CO and BTN are `Late`; SB and BB are `Blinds` (asserted as one literal seat → name map over all nine). And for each group in `SEAT_GROUPS`, `SEATS.filter((s) => seatGroupOf(s) === group)` gives `[['UTG','UTG+1'], ['MP','LJ','HJ'], ['CO','BTN'], ['SB','BB']]`, so the four lists are disjoint and together hold all nine seats (lengths sum to 9 = `SEATS.length`), and every `seatGroupOf(seat)` is a member of `SEAT_GROUPS`.
- Verification: acceptance `src/core/seat/seat-group.test.ts::each of the nine seats is in exactly one seat group`

### SPEC-02: Every seat label reads "<seat> (<group>)"
- Verifies: AC#2
- Behaviour: Given each of the nine `SEATS`, When `seatLabel` formats it, Then `SEATS.map(seatLabel)` equals exactly `['UTG (Early)', 'UTG+1 (Early)', 'MP (Middle)', 'LJ (Middle)', 'HJ (Middle)', 'CO (Late)', 'BTN (Late)', 'SB (Blinds)', 'BB (Blinds)']`, which includes the AC examples `"UTG+1 (Early)"`, `"HJ (Middle)"`, `"BTN (Late)"` and `"BB (Blinds)"`.
- Verification: acceptance `src/core/seat/seat-group.test.ts::every seat label reads seat then group in brackets`

### SPEC-03: Seat groups are ordered Early, Middle, Late, Blinds with their names
- Verifies: AC#1, AC#2
- Behaviour: Given the module, When `SEAT_GROUPS` and `SEAT_GROUP_NAMES` are read, Then `SEAT_GROUPS` equals `['early', 'middle', 'late', 'blinds']` and `SEAT_GROUPS.map((g) => SEAT_GROUP_NAMES[g])` equals `['Early', 'Middle', 'Late', 'Blinds']`; `seatGroupOf('UTG+1')` is `'early'` and `seatGroupOf('BB')` is `'blinds'`.
- Verification: unit `src/core/seat/seat-group-rules.test.ts::seat groups are ordered Early, Middle, Late, Blinds with their names`

### SPEC-04: All checks pass with coverage held
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the finished tree, When `npm run lint`, `npm run typecheck`, `npm test` and `npm run test:tooling` run, Then each exits 0 with zero warnings. The `npm test` runner summary reads `Test Files 23 passed (23)` and `Tests 97 passed (97)` (21 files / 94 tests existing + 2 files / 3 tests new). Coverage passes (`src/core/**` ≥ 90% lines, overall ≥ 70%) with `src/core/seat/seat-group.ts` at 100% lines. `npm run test:tooling` passes with its pre-change count, 20 tests. Read every count from the runner summary, never from `vitest list`. **Orchestrator step**: push the branch and record the green CI run (the builder cannot push).
- Verification: command `npm run lint && npm run typecheck && npm test && npm run test:tooling`

### SPEC-05: No screen, control, request, e2e or config change
- Verifies: DoD#4, DoD#5, DoD#6, DoD#7, DoD#8
- Behaviour: Given the branch, When the command below runs, Then the diff against base `d9e7b33c0401a2539e5f5e6b921d4974600c26b8` lists no file under `src`, `tests`, `e2e`, `.github`, the root configs, `README.md` or `.prettierignore` other than `src/core/seat/**`; the module file exists; and `src/core/seat` contains no network API. No screen, control, origin or user-visible command changes, so DoD#4/#5/#6/#8 are met without new checks and DoD#7 needs no README change (A-4). **Orchestrator step**: run after the build commit and record the result in the task's implementation notes.
- Verification: command `test -z "$(git diff --name-only d9e7b33c0401a2539e5f5e6b921d4974600c26b8 -- src tests e2e .github package.json package-lock.json eslint.config.js vite.config.ts playwright.config.ts index.html README.md .prettierignore ':!src/core/seat')" && test -f src/core/seat/seat-group.ts && ! grep -rnE "fetch|XMLHttpRequest|WebSocket|EventSource|import\(" src/core/seat`

## 7. Edge cases
- Boundary seats of each group (UTG+1/MP, HJ/CO, BTN/SB): covered by the full nine-seat literals in SPEC-01 and
  SPEC-02.
- Seat with `+` in its id (`UTG+1`): label is literal, no escaping — SPEC-02.
- A missing or extra seat: a compile error through `Record<Seat, SeatGroup>` (A-2), caught by `npm run typecheck`
  (SPEC-04).
- Invalid input, empty lists, duplicates, concurrency, persistence, interruption, permissions, dependency failure:
  N/A — typed input, constant data, synchronous pure code with no I/O.

## 8. Security considerations
- Trust boundary: none. Input is a typed `Seat`; no user text, storage or network.
- No randomness, network (SPEC-05), secrets, logging or new dependency. The label is plain text; screens render
  it through React, which escapes it.

## 9. Non-functional
- Constant-time lookups; tests run in well under 10 ms. No slow test.
- Coverage: `seat-group.ts` 100% lines (SPEC-04).
- Bundle: nothing in `src/ui` imports the module yet.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — pure logic with no UI or CLI. The judge runs `npx vitest run src/core/seat` and the scenario below.
- New tests (path → SPEC ids):
  - `src/core/seat/seat-group.test.ts` → SPEC-01, SPEC-02 (acceptance). 2 tests.
  - `src/core/seat/seat-group-rules.test.ts` → SPEC-03 (unit). 1 test.
  - Use plain `it(...)` with loops or literal arrays inside, not `it.each`, so the counts hold. Expected totals
    (confirm from runner summaries): `npm test` 21 + 2 = 23 files, 94 + 3 = 97 tests; `npm run test:tooling` 20
    tests (unchanged). Run `npm run test:tooling` once before handing back: its sandbox copies `src/core`.
- End-to-end scenario for the Judge:
  1. `npm run lint && npm run typecheck && npm test && npm run test:tooling` are green with the counts above.
  2. Temporarily map HJ to `late`. SPEC-01 and SPEC-02 fail. Revert.
  3. Temporarily delete the `BB` entry from the private map. `npm run typecheck` fails. Revert.
  4. Temporarily change the label to `` `${seat} - ${name}` ``. SPEC-02 fails. Revert.
  5. Temporarily reorder `SEAT_GROUPS` to put `blinds` first. SPEC-01 and SPEC-03 fail. Revert.

## 11. Open questions
- None. Q-1 (seat group ids) was auto-accepted in autopilot with the recommended option: lower-case ids
  `'early' | 'middle' | 'late' | 'blinds'`, display text in `SEAT_GROUP_NAMES` (D-1). The user did not answer it.

## 12. Clarifications log
See `doit/TASK-1.10/qa.md`.
