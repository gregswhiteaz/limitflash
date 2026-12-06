# Spec: TASK-5.1 — Classify a prior action into its situation with TLH Trainer's rules

Status: READY (no questions; autopilot 2026-12-06)
Task: TASK-5.1 · Parent/epic: TASK-5 (Drill Advanced: make the play) · Requirements: REQ-017.9 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
A pure classifier, `classifyPriorAction(actions, learner)`, returns the situation (one of the 8 `Situation` values)
for the preflop actions before the learner acts at a 9-seat full-ring table. It uses the same rules as TLH Trainer's
`situationOf` (`limitholdem/src/advice/preflop.ts:109-140`). A committed parity fixture of 66 prior actions, each
labelled by running TLH's own `situationOf` on the same hand replayed in TLH's engine, proves the two agree and covers
all 8 situations and all 47 drillable spots. Every prior-action generator in E05 (TASK-5.2 … 5.5, 5.8) will check its
cards against this classifier. Nothing changes on screen.

## 2. Scope
- In scope:
  - `src/core/prior-action/prior-action.ts` (new, pure): `PriorAction`, `PriorActionType`, `EARLY_RAISERS`,
    `classifyPriorAction`.
  - `src/core/prior-action/situation-parity.tsv` (new): the TLH-labelled parity fixture (§5), 67 lines.
  - `src/core/prior-action/prior-action.test.ts` (new): acceptance tests for AC#1–AC#6.
  - `src/core/prior-action/prior-action-rules.test.ts` (new): unit tests for the rule edges.
  - `README.md`: one short paragraph under "Bundled chart" naming the classifier and its TLH-labelled fixture.
- Not doing:
  - Any prior-action generator, random story, or the REQ-017 fit criterion (10,000 cards per situation): those are
    TASK-5.2 … 5.5 and 5.8, which call this classifier.
  - Rendering the prior action (table or text line, TASK-5.9), legal answer buttons (TASK-5.10), any screen.
  - Validating that a sequence is legal poker (turn order, bet cap, who may act). The classifier is a total function
    over any list, like TLH's (A-3). Generators are checked against it, not the other way round.
  - TLH's short-all-in voiding (`voidedBets`), seat numbers, button, stacks, amounts, `check`, heads-up and 6-max rules,
    and TLH's `chartSpotOf` limpers remap (A-2, A-4).
  - Committing the fixture generator script; any change to TLH Trainer (read only); any dependency, npm script, CI,
    config, `SWEEP_STATES` entry, e2e or slow test; any change to a locked test file.
- Scope budget: files=5, lines=330   (prior-action.ts ~50; situation-parity.tsv 67; prior-action.test.ts ~120; prior-action-rules.test.ts ~85; README ~6)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The module lives in a new pure folder `src/core/prior-action/` and exports `classifyPriorAction(actions: readonly PriorAction[], learner: Seat): Situation`, with `PriorAction = { readonly seat: Seat; readonly type: PriorActionType }` and `PriorActionType = 'fold' \| 'call' \| 'raise'`. Seat and situation strings are the existing `Seat`/`Situation` types (`src/core/chart/chart.ts:3-12`) | yes | Task Notes say "Lives in the pure-module folder" (`src/core/**`, `eslint.config.js:9`). The generators of TASK-5.2 … 5.5 will sit beside it. An in-project TS API, like `BASIC_CARD_SET` (TASK-4.2 A-3), not a persisted or public format | Name it `situationOf` like TLH; put it in `src/core/deal/`; use TLH's `ActionRecord` shape with seat numbers and amounts |
| A-2 | A prior action carries no amount. A call is a call of the current bet (a limp when no raise came first, including the SB completing); a raise is one more bet level | yes | Fixed-limit: sizes follow from the raise count, and the classifier only counts types (TLH `preflop.ts:117-139` reads only `type` and `seat` once voided bets are dropped). LimitFlash has no stacks, so nothing is voided (task Notes) | Carry TLH's `amount`/`added` |
| A-3 | No input validation: any list of `PriorAction`s gets a situation by the rules in §5, exactly as TLH computes it (TLH does not validate either). Folds are ignored and may be omitted. An unreachable sequence (e.g. a single raise that is the learner's own) gets TLH's answer, not an error | yes | TypeScript types already restrict seats and types. The classifier's job is to be TLH's oracle; legality is the generators' job and their stories' property tests | Throw `RangeError` on out-of-order seats or a seat acting after the learner |
| A-4 | `check` is not a `PriorActionType` | yes | Before the learner acts preflop nobody can check: the only preflop check is the BB with no raise, and the BB is last to act; in the BB re-raise story (REQ-017.5) every prior action is a call, raise or fold. TLH ignores checks in `situationOf` anyway (`preflop.ts:117-119` counts only `raise` and `call`) | Add `'check'` and ignore it |
| A-5 | The fixture is tab-separated: header `learner	actions	situation`; `actions` is space-separated `SEAT:type` tokens in acting order with every fold written out, or `-` for none; LF endings and a final newline. Every row is a real hand: TLH's engine accepts every action in turn and the learner is the seat to act after the last one | yes | Same style as `src/core/chart/full-ring.expected.tsv` (TASK-1.2 A-6). Prettier skips `.tsv` (TASK-1.2). Explicit folds let TLH's engine replay the row, so each label is TLH's own answer for a legal hand | JSON; folds omitted |
| A-6 | The fixture has 66 rows: one canonical row per drillable spot (47), the extra AC examples (all 15 blind-defence raiser/blind pairs of AC#5 and the limp-then-raise row of AC#3), and 7 rule-edge rows (§5) | yes | Covers all 8 situations (AC#6) and every spot a learner can be dealt (`DRILLABLE_SPOTS`, `src/core/deal/advanced-deal.ts:24`), small enough to review by eye | An exhaustive enumeration of every legal sequence (~10,000 rows) |
| A-7 | README gets one paragraph although nothing visible to the user changes | yes | The "Bundled chart" section already documents the chart's TLH-labelled fixture (`README.md:148-154`); generator stories need to know the oracle and how to relabel the fixture | No README change (DoD#7 strictly needs none) |

## 3. Current system
- Types: `Seat` (9 seats) and `Situation` (8 values) at `src/core/chart/chart.ts:3-12`; `SEATS` in preflop acting
  order UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB, BB (`chart.ts:38`); `SITUATIONS` (`chart.ts:40-49`); `CHART_SPOTS`
  (`chart.ts:57-66`).
- Drillable spots: `DRILLABLE_SPOTS` = the 47 chart spots minus UTG raise, UTG raise-and-calls, UTG re-raise-not-mine,
  UTG+1 raise-and-calls, UTG+1 re-raise-not-mine (`src/core/deal/advanced-deal.ts:11-26`).
- TLH rules (read only, checked 2026-12-06):
  - `situationOf(view)` (`limitholdem/src/advice/preflop.ts:109-140`): drops blind posts, non-preflop records and
    voided bets; `raises = 0` → `limpers` if some record is a `call` by a seat other than the viewer, else `unopened`;
    `raises > 1` → `re-raise` if one raise is the viewer's, else `re-raise-not-mine` (full-ring has that spot); one
    raise and the viewer's position is SB or BB → `blind-defence-early` if the raiser's position is in
    `EARLY_RAISERS['full-ring']`, else `blind-defence`; otherwise `raise-and-calls` if any `call` record comes after
    the raise, else `raise`.
  - `EARLY_RAISERS['full-ring'] = ['UTG', 'UTG+1', 'MP', 'LJ']` (`limitholdem/src/advice/preflop-chart.ts:55-60`).
  - `SEATS_BEFORE_BUTTON['full-ring'] = ['BTN', 'CO', 'HJ', 'LJ', 'MP', 'UTG+1', 'UTG']`
    (`preflop-chart.ts:49-53`); with 9 seats numbered 1–9 and the button on 7, seats 1–7 are UTG…BTN, 8 is SB,
    9 is BB (`positionOf`, `preflop.ts:73-88`).
  - Engine: `createHand`, `legalActions`, `applyAction` (`limitholdem/src/engine/hand.ts:248,429,702`), `playerView`
    (`limitholdem/src/engine/player-view.ts:69`). `node --import limitholdem/tools/playtest/resolve-ts.js` runs TLH's
    TS under Node 22.18 (used by TASK-1.2 D-3 for the chart fixture).
- Tests: Vitest, node environment; `npm test` = `vitest run --coverage`, thresholds 90% lines in `src/core/**`, 70%
  overall (`vite.config.ts:36-46`). Today `npx vitest run` → 48 files, 201 tests passed (2026-12-06). Convention:
  `<name>.test.ts` holds acceptance tests (locked after build), `<name>-rules.test.ts` holds unit tests
  (e.g. `src/core/grade/grade.test.ts` / `grade-rules.test.ts`).
- Fixture-reading pattern to copy: `readFileSync(new URL('./full-ring.expected.tsv', import.meta.url), 'utf8')`
  (`src/core/chart/full-ring.test.ts:14-17`).
- Locked tests checked against this design: none is touched. `tests/tooling/pure-boundary.test.ts:50` pins
  `PURE_MODULE_FILES` to `src/core/**`, which already covers the new folder. `tests/readme.test.ts` only requires
  strings that stay in the README. `src/core/deal/advanced-deal.test.ts` (TASK-1.6) is only read from (import of
  `DRILLABLE_SPOTS`), not changed.
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/chart/chart.ts` → `Seat`, `Situation`, `SEATS`, `SITUATIONS`.
  - `src/core/deal/advanced-deal.ts` → `DRILLABLE_SPOTS` (fixture coverage check in the test).
  - `src/core/chart/full-ring.test.ts:14-17` → how to read a sibling `.tsv` fixture.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | The parity fixture's `situation` column is produced once by TLH's own `situationOf` on each row replayed in TLH's engine (§5 "Fixture generation"); the generator is not committed | Label rows by hand; label them with the new classifier (tautological) | An independent oracle, as TASK-1.2 D-3. The engine replay also proves each row is a legal hand with the learner to act. The Judge can rerun it and diff | no | n/a |
| D-2 | Mirror TLH exactly, including cases the REQ-017 clauses forbid (limps before a blind-defence raise, calls after it, a learner's limp before two raises) | Return an error or a different value for clause-breaking sequences | REQ-017.9 asks for "the same rules as TLH Trainer's `situationOf`"; the clause shapes are enforced by each generator story | no | n/a (A-3) |
| D-3 | No new dependency, script or config | Add fast-check | A pure function over at most ~12 actions; plain Vitest tables cover it | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/prior-action/prior-action.ts` — create: types, `EARLY_RAISERS`, `classifyPriorAction`.
- `src/core/prior-action/situation-parity.tsv` — create: the fixture below, byte for byte.
- `src/core/prior-action/prior-action.test.ts` — create: SPEC-01 … SPEC-06 (acceptance).
- `src/core/prior-action/prior-action-rules.test.ts` — create: SPEC-07 … SPEC-11 (unit).
- `README.md` — modify: SPEC-13.

### Components, interfaces and data
```ts
// src/core/prior-action/prior-action.ts (pure: imports only ../chart/chart types)
import type { Seat, Situation } from '../chart/chart';

/** What one seat did before the learner acts. Blind posts are not actions. */
export type PriorActionType = 'fold' | 'call' | 'raise';

export interface PriorAction {
  readonly seat: Seat;
  readonly type: PriorActionType;
}

/** Raisers whose single raise into SB or BB reads blind-defence-early (TLH EARLY_RAISERS['full-ring']). */
export const EARLY_RAISERS: readonly Seat[] = ['UTG', 'UTG+1', 'MP', 'LJ'];

/**
 * The situation the learner faces, by TLH Trainer's situationOf rules at 9 seats.
 * `actions`: the preflop actions before the learner acts, in acting order, blind posts excluded.
 */
export function classifyPriorAction(actions: readonly PriorAction[], learner: Seat): Situation;
```
- Never throws; does not read or mutate anything but its arguments; no randomness.

### Rules and algorithms
Let `raises` = the actions of type `raise`.
1. `raises.length === 0` → `limpers` if some action has `type === 'call'` and `seat !== learner`, else `unopened`.
2. `raises.length > 1` → `re-raise` if some raise has `seat === learner`, else `re-raise-not-mine`.
3. Exactly one raise and `learner` is `SB` or `BB` → `blind-defence-early` if the raiser's seat is in
   `EARLY_RAISERS`, else `blind-defence`. Calls and limps around the raise do not matter.
4. Exactly one raise, `learner` is UTG…BTN → `raise-and-calls` if any action after the raise (by index) is a `call`,
   else `raise`. Limps before the raise are not callers.

Worked examples (all are fixture rows, labelled by TLH):
- CO, `UTG:call UTG+1:fold MP:raise LJ:fold HJ:fold` → `raise` (limp before the raise is not a caller).
- CO, `UTG:call UTG+1:fold MP:raise LJ:call HJ:fold` → `raise-and-calls`.
- BB, `UTG:raise UTG+1:call MP:fold … SB:fold` → `blind-defence-early` (the call is ignored for a blind).
- UTG, `UTG:call UTG+1:fold MP:raise LJ:fold HJ:fold CO:raise BTN:fold SB:fold BB:fold` → `re-raise-not-mine` (the
  learner's limp is not a raise).

### Fixture generation (builder runs once; Judge may rerun and diff)
The builder writes `src/core/prior-action/situation-parity.tsv` with exactly the content in "Fixture content" below,
then confirms it with TLH. Save outside the repo as `<scratch>/gen-situations.ts`:
```ts
import { readFileSync, writeFileSync } from 'node:fs';
const TLH = '/Users/gregwhite/Documents/claudeworkspaces/limitholdem';
const { createHand, applyAction, legalActions } = await import(`${TLH}/src/engine/hand.ts`);
const { playerView } = await import(`${TLH}/src/engine/player-view.ts`);
const { situationOf, positionOf } = await import(`${TLH}/src/advice/preflop.ts`);

const SEATS = ['UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN', 'SB', 'BB'];
const NUM = (s: string) => SEATS.indexOf(s) + 1; // UTG=1 .. BTN=7, SB=8, BB=9; button = 7
const [input, output] = process.argv.slice(2);
const lines = readFileSync(input, 'utf8').split('\n').slice(1).filter((l) => l !== '');
const out = ['learner\tactions\tsituation'];
for (const line of lines) {
  const [learner, actions] = line.split('\t');
  let state = createHand({
    stakes: { smallBlind: 1, bigBlind: 2, smallBet: 2, bigBet: 4 },
    seats: SEATS.map((_, i) => ({ seat: i + 1, stack: 1000 })),
    button: 7,
    deck: Array.from({ length: 52 }, (_, i) => i),
  });
  const tokens = actions === '-' ? [] : actions.split(' ');
  for (const t of tokens) {
    const [seat, type] = t.split(':');
    const legal = legalActions(state).find((a: { type: string }) => a.type === type);
    if (state.toAct !== NUM(seat) || legal === undefined) throw new Error(`${line}: ${t} not legal`);
    const r = applyAction(state, legal);
    if (!r.ok) throw new Error(`${line}: ${t} rejected`);
    state = r.state;
  }
  if (state.toAct !== NUM(learner)) throw new Error(`${line}: learner not to act (toAct ${state.toAct})`);
  const view = playerView(state, NUM(learner));
  if (positionOf(view) !== learner) throw new Error(`${line}: position ${positionOf(view)}`);
  out.push([learner, actions, situationOf(view)].join('\t'));
}
writeFileSync(output, out.join('\n') + '\n');
```
Run from the TLH root (read only; nothing is written there):
`cd /Users/gregwhite/Documents/claudeworkspaces/limitholdem && node --import ./tools/playtest/resolve-ts.js <scratch>/gen-situations.ts /Users/gregwhite/Documents/claudeworkspaces/limitflash/src/core/prior-action/situation-parity.tsv <scratch>/out.tsv`
then `cmp <scratch>/out.tsv /Users/gregwhite/Documents/claudeworkspaces/limitflash/src/core/prior-action/situation-parity.tsv`
must report no difference. This exact script was run on 2026-12-06 during spec writing: all 66 rows replayed legally,
the learner was to act in each, and TLH's labels equal the content below (counts: unopened 8, limpers 9, raise 7,
raise-and-calls 6, re-raise 10, re-raise-not-mine 9, blind-defence-early 9, blind-defence 8).

### Fixture content (`src/core/prior-action/situation-parity.tsv`; columns separated by one TAB, shown here as TABs)
```
learner	actions	situation
UTG	-	unopened
UTG+1	UTG:fold	unopened
MP	UTG:fold UTG+1:fold	unopened
LJ	UTG:fold UTG+1:fold MP:fold	unopened
HJ	UTG:fold UTG+1:fold MP:fold LJ:fold	unopened
CO	UTG:fold UTG+1:fold MP:fold LJ:fold HJ:fold	unopened
BTN	UTG:fold UTG+1:fold MP:fold LJ:fold HJ:fold CO:fold	unopened
SB	UTG:fold UTG+1:fold MP:fold LJ:fold HJ:fold CO:fold BTN:fold	unopened
UTG+1	UTG:call	limpers
MP	UTG:call UTG+1:fold	limpers
LJ	UTG:fold UTG+1:call MP:fold	limpers
HJ	UTG:fold UTG+1:fold MP:call LJ:fold	limpers
CO	UTG:fold UTG+1:fold MP:call LJ:fold HJ:fold	limpers
BTN	UTG:call UTG+1:fold MP:fold LJ:fold HJ:call CO:fold	limpers
SB	UTG:fold UTG+1:fold MP:fold LJ:call HJ:fold CO:call BTN:call	limpers
BB	UTG:fold UTG+1:fold MP:fold LJ:fold HJ:fold CO:fold BTN:fold SB:call	limpers
UTG+1	UTG:raise	raise
MP	UTG:fold UTG+1:raise	raise
LJ	UTG:fold UTG+1:fold MP:raise	raise
HJ	UTG:fold UTG+1:fold MP:fold LJ:raise	raise
CO	UTG:raise UTG+1:fold MP:fold LJ:fold HJ:fold	raise
BTN	UTG:fold UTG+1:fold MP:fold LJ:fold HJ:fold CO:raise	raise
CO	UTG:call UTG+1:fold MP:raise LJ:fold HJ:fold	raise
MP	UTG:raise UTG+1:call	raise-and-calls
LJ	UTG:raise UTG+1:fold MP:call	raise-and-calls
HJ	UTG:fold UTG+1:raise MP:call LJ:call	raise-and-calls
CO	UTG:raise UTG+1:fold MP:call LJ:fold HJ:fold	raise-and-calls
BTN	UTG:fold UTG+1:fold MP:fold LJ:fold HJ:raise CO:call	raise-and-calls
UTG	UTG:raise UTG+1:fold MP:fold LJ:fold HJ:raise CO:fold BTN:fold SB:fold BB:fold	re-raise
UTG+1	UTG:fold UTG+1:raise MP:fold LJ:fold HJ:fold CO:raise BTN:fold SB:fold BB:fold	re-raise
MP	UTG:fold UTG+1:fold MP:raise LJ:fold HJ:fold CO:fold BTN:raise SB:fold BB:fold	re-raise
LJ	UTG:fold UTG+1:fold MP:fold LJ:raise HJ:fold CO:fold BTN:fold SB:raise BB:fold	re-raise
HJ	UTG:fold UTG+1:fold MP:fold LJ:fold HJ:raise CO:fold BTN:raise SB:fold BB:fold	re-raise
CO	UTG:fold UTG+1:fold MP:fold LJ:fold HJ:fold CO:raise BTN:fold SB:fold BB:raise	re-raise
BTN	UTG:fold UTG+1:fold MP:fold LJ:fold HJ:fold CO:fold BTN:raise SB:raise BB:fold	re-raise
SB	UTG:fold UTG+1:fold MP:fold LJ:fold HJ:fold CO:fold BTN:fold SB:raise BB:raise	re-raise
BB	UTG:call UTG+1:fold MP:fold LJ:fold HJ:fold CO:fold BTN:fold SB:fold BB:raise UTG:raise	re-raise
MP	UTG:raise UTG+1:raise	re-raise-not-mine
LJ	UTG:raise UTG+1:fold MP:raise	re-raise-not-mine
HJ	UTG:raise UTG+1:fold MP:raise LJ:fold	re-raise-not-mine
CO	UTG:fold UTG+1:fold MP:fold LJ:raise HJ:raise	re-raise-not-mine
BTN	UTG:fold UTG+1:raise MP:fold LJ:fold HJ:fold CO:raise	re-raise-not-mine
SB	UTG:fold UTG+1:fold MP:fold LJ:fold HJ:raise CO:fold BTN:raise	re-raise-not-mine
BB	UTG:fold UTG+1:fold MP:fold LJ:fold HJ:fold CO:raise BTN:raise SB:fold	re-raise-not-mine
SB	UTG:raise UTG+1:fold MP:fold LJ:fold HJ:fold CO:fold BTN:fold	blind-defence-early
SB	UTG:fold UTG+1:raise MP:fold LJ:fold HJ:fold CO:fold BTN:fold	blind-defence-early
SB	UTG:fold UTG+1:fold MP:raise LJ:fold HJ:fold CO:fold BTN:fold	blind-defence-early
SB	UTG:fold UTG+1:fold MP:fold LJ:raise HJ:fold CO:fold BTN:fold	blind-defence-early
SB	UTG:fold UTG+1:fold MP:fold LJ:fold HJ:raise CO:fold BTN:fold	blind-defence
SB	UTG:fold UTG+1:fold MP:fold LJ:fold HJ:fold CO:raise BTN:fold	blind-defence
SB	UTG:fold UTG+1:fold MP:fold LJ:fold HJ:fold CO:fold BTN:raise	blind-defence
BB	UTG:raise UTG+1:fold MP:fold LJ:fold HJ:fold CO:fold BTN:fold SB:fold	blind-defence-early
BB	UTG:fold UTG+1:raise MP:fold LJ:fold HJ:fold CO:fold BTN:fold SB:fold	blind-defence-early
BB	UTG:fold UTG+1:fold MP:raise LJ:fold HJ:fold CO:fold BTN:fold SB:fold	blind-defence-early
BB	UTG:fold UTG+1:fold MP:fold LJ:raise HJ:fold CO:fold BTN:fold SB:fold	blind-defence-early
BB	UTG:fold UTG+1:fold MP:fold LJ:fold HJ:raise CO:fold BTN:fold SB:fold	blind-defence
BB	UTG:fold UTG+1:fold MP:fold LJ:fold HJ:fold CO:raise BTN:fold SB:fold	blind-defence
BB	UTG:fold UTG+1:fold MP:fold LJ:fold HJ:fold CO:fold BTN:raise SB:fold	blind-defence
BB	UTG:fold UTG+1:fold MP:fold LJ:fold HJ:fold CO:fold BTN:fold SB:raise	blind-defence
BB	UTG:call UTG+1:fold MP:call LJ:fold HJ:fold CO:fold BTN:fold SB:call	limpers
BB	UTG:raise UTG+1:call MP:fold LJ:fold HJ:fold CO:fold BTN:fold SB:fold	blind-defence-early
SB	UTG:call UTG+1:fold MP:fold LJ:fold HJ:fold CO:fold BTN:raise	blind-defence
CO	UTG:call UTG+1:fold MP:raise LJ:call HJ:fold	raise-and-calls
HJ	UTG:raise UTG+1:fold MP:raise LJ:raise	re-raise-not-mine
HJ	UTG:fold UTG+1:fold MP:fold LJ:fold HJ:raise CO:raise BTN:raise SB:fold BB:fold	re-raise
UTG	UTG:call UTG+1:fold MP:raise LJ:fold HJ:fold CO:raise BTN:fold SB:fold BB:fold	re-raise-not-mine
```
File lines 2–45 are one canonical row for each of the 43 non-blind-defence drillable spots plus the AC#3
limp-then-raise row (line 24); lines 46–60 are the 15 blind-defence pairs of AC#5 (4 of them are the canonical rows of
SB/BB blind-defence-early and blind-defence); lines 61–67 are 7 rule edges: BB with three limpers
including the SB, a blind facing raise-then-call, a blind facing limp-then-raise, limp + raise + call, a capped
three-raise pot not mine, a capped pot where one raise is the learner's, and a learner's limp before two raises.

### Error handling and configuration
- No errors, configuration, environment variables or npm scripts. The test's fixture parser fails the test (with the
  line number) on a token whose seat is not in `SEATS` or whose type is not `fold`/`call`/`raise`.

## 6. Behaviour specification

Test conventions: Vitest, node environment, imports only `src/core` modules and `node:fs`. A small helper in each
test file builds actions from a token string (`'UTG:raise UTG+1:fold'` → `[{ seat: 'UTG', type: 'raise' }, …]`), so
the tests read like the ACs. Each `it` loops inside where it checks several cases, and uses
`expect(result, '<learner> <actions>')` so a failure names the case.

### SPEC-01: Folded-to and limped-to spots read unopened and limpers
- Verifies: AC#1
- Behaviour: Given learner CO and actions `UTG:fold UTG+1:fold MP:fold LJ:fold HJ:fold`, When classified, Then
  `unopened`; and given learner CO and `UTG:fold UTG+1:fold MP:call LJ:fold HJ:fold`, Then `limpers`.
- Verification: acceptance `src/core/prior-action/prior-action.test.ts::every seat before the CO folded reads unopened and an MP limp reads limpers`

### SPEC-02: The SB completing alone is limpers for the BB
- Verifies: AC#2
- Behaviour: Given learner BB and `UTG:fold UTG+1:fold MP:fold LJ:fold HJ:fold CO:fold BTN:fold SB:call`, When
  classified, Then `limpers`.
- Verification: acceptance `src/core/prior-action/prior-action.test.ts::the SB completing after UTG to BTN folded reads limpers for the BB`

### SPEC-03: One raise reads raise, or raise-and-calls when a call follows it; a limp before it is not a caller
- Verifies: AC#3
- Behaviour: Given learner CO, When classified, Then `UTG:raise UTG+1:fold MP:fold LJ:fold HJ:fold` → `raise`;
  `UTG:raise UTG+1:fold MP:call LJ:fold HJ:fold` → `raise-and-calls`; `UTG:call UTG+1:fold MP:raise LJ:fold HJ:fold`
  → `raise`.
- Verification: acceptance `src/core/prior-action/prior-action.test.ts::a single raise reads raise, raise-and-calls after a call, and raise after a limp then a raise`

### SPEC-04: Two raises read re-raise when one is the learner's, else re-raise-not-mine
- Verifies: AC#4
- Behaviour: Given learner HJ, When classified, Then
  `UTG:fold UTG+1:fold MP:fold LJ:fold HJ:raise CO:fold BTN:raise SB:fold BB:fold` → `re-raise`; and
  `UTG:raise UTG+1:fold MP:raise LJ:fold` → `re-raise-not-mine`.
- Verification: acceptance `src/core/prior-action/prior-action.test.ts::the HJ re-raised by the BTN reads re-raise and a raise and re-raise before the HJ reads re-raise-not-mine`

### SPEC-05: A blind facing one raise reads blind-defence-early for UTG to LJ, blind-defence for HJ to SB
- Verifies: AC#5
- Behaviour: Given learner SB and, for each raiser in UTG, UTG+1, MP, LJ, HJ, CO, BTN, the raiser raising and every
  other seat from UTG to BTN folding; and learner BB with the same seven raisers plus SB, every other seat from UTG to
  SB folding, When classified, Then raisers UTG, UTG+1, MP, LJ give `blind-defence-early` and raisers HJ, CO, BTN and
  (for BB) SB give `blind-defence` — 15 cases.
- Verification: acceptance `src/core/prior-action/prior-action.test.ts::a single raise into the SB or BB reads blind-defence-early from UTG to LJ and blind-defence from HJ to SB`

### SPEC-06: Every row of the TLH-labelled parity fixture classifies to TLH's situation
- Verifies: AC#6, DoD#1
- Behaviour: Given `src/core/prior-action/situation-parity.tsv` (§5), When it is read, Then the header is exactly
  `learner\tactions\tsituation`; there are 66 data rows; every learner, token seat and situation is a known value;
  the set of situations equals all 8 `SITUATIONS`; every one of the 47 `DRILLABLE_SPOTS` has a row with that learner
  and situation; and for every row `classifyPriorAction(actions, learner)` equals the `situation` column.
- Verification: acceptance `src/core/prior-action/prior-action.test.ts::all 66 rows of the TLH-labelled parity fixture classify to TLH's situation and cover all 8 situations and 47 drillable spots`

### SPEC-07: Only another seat's call makes limpers; folds may be omitted
- Verifies: AC#1, AC#2
- Behaviour: Given no raise, When classified, Then learner UTG with `[]` → `unopened`; learner MP with
  `UTG:fold UTG+1:fold MP:call` (the learner's own call) → `unopened`; learner MP with `UTG:call` → `limpers`; and
  learner CO with `MP:raise` (folds left out) → `raise`, the same as with every fold written out.
- Verification: unit `src/core/prior-action/prior-action-rules.test.ts::only a call by another seat makes limpers and folds may be left out`

### SPEC-08: For a blind, limps and calls around the single raise do not matter
- Verifies: AC#5
- Behaviour: Given one raise and a blind learner, When classified, Then BB with `UTG:raise UTG+1:call` → 
  `blind-defence-early`; SB with `UTG:call BTN:raise` → `blind-defence`; BB with `MP:call CO:raise BTN:call` →
  `blind-defence`.
- Verification: unit `src/core/prior-action/prior-action-rules.test.ts::a blind facing one raise reads by the raiser whatever limps or calls surround it`

### SPEC-09: Only calls after the raise make raise-and-calls
- Verifies: AC#3
- Behaviour: Given learner CO, When classified, Then `UTG:call UTG+1:call MP:raise` → `raise`;
  `UTG:call MP:raise LJ:call` → `raise-and-calls`; `UTG:raise UTG+1:call MP:call` → `raise-and-calls`.
- Verification: unit `src/core/prior-action/prior-action-rules.test.ts::limps before the raise are not callers and calls after it are`

### SPEC-10: Three raises still split on whether one is the learner's; a limp is not a raise
- Verifies: AC#4
- Behaviour: When classified, Then learner HJ with `UTG:raise MP:raise LJ:raise` → `re-raise-not-mine`; learner HJ
  with `HJ:raise CO:raise BTN:raise` → `re-raise`; learner UTG with `UTG:call MP:raise CO:raise` →
  `re-raise-not-mine`; learner BB with `UTG:call BB:raise UTG:raise` → `re-raise`.
- Verification: unit `src/core/prior-action/prior-action-rules.test.ts::three raises split on the learner's raise and a learner's limp is not a raise`

### SPEC-11: EARLY_RAISERS is TLH's full-ring list and the input is not changed
- Verifies: AC#5
- Behaviour: Given the module, Then `EARLY_RAISERS` deep-equals `['UTG', 'UTG+1', 'MP', 'LJ']`; and When
  `classifyPriorAction` runs on a frozen array of frozen actions, Then it returns without throwing and the array is
  unchanged.
- Verification: unit `src/core/prior-action/prior-action-rules.test.ts::EARLY_RAISERS matches TLH full-ring and the actions are not mutated`

### SPEC-12: Lint, typecheck, Prettier, suite and coverage pass; no screen, control or request changes
- Verifies: DoD#1, DoD#2, DoD#3, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Given the finished change, When the checks run, Then `npm run lint` and `npm run typecheck` exit 0 with
  no warnings; `npm test` passes 50 files and 212 tests (201 + 6 in `prior-action.test.ts` + 5 in
  `prior-action-rules.test.ts`; read the runner summary) with `src/core/**` ≥ 90% lines and overall ≥ 70%, and
  `src/core/prior-action/prior-action.ts` at 100% lines; `git diff --name-only <base>` lists no file under `src/ui/`,
  `e2e/`, `src/pwa/` or `.github/`, so no screen, state or control is added or changed (DoD#4, #5, #8 have nothing
  new to scan or register) and no request to another origin can be added (DoD#6: the module does no I/O). Branch CI
  is green.
- Verification: command `npm run lint && npm run typecheck && npm test && test -z "$(git diff --name-only 28e15e81af56a7923fddd01a9aa2cbc5a9d02c4c -- src/ui e2e src/pwa .github)"`

### SPEC-13: README names the classifier and its TLH-labelled fixture
- Verifies: DoD#7
- Behaviour: Given `README.md`, When read, Then the "Bundled chart" section ends with a paragraph saying that
  `classifyPriorAction` in `src/core/prior-action/prior-action.ts` gives the situation of the actions before the
  learner by TLH Trainer's `situationOf` rules; that `src/core/prior-action/situation-parity.tsv` holds prior actions
  labelled by TLH Trainer itself and a test checks the classifier against every row; and that every Advanced
  prior-action generator is checked against the classifier. `tests/readme.test.ts` still passes.
- Verification: command `grep -q "classifyPriorAction" README.md && grep -q "src/core/prior-action/situation-parity.tsv" README.md`

## 7. Edge cases
- Empty list (learner UTG, nobody acted) → `unopened` — SPEC-07, fixture row 2.
- Folds omitted vs written out → same result — SPEC-07.
- Learner's own earlier call with no raise → not limpers (TLH `a.seat !== view.seat`) — SPEC-07.
- SB completing as the only limper for BB — SPEC-02; SB among three limpers — fixture.
- Limp before the only raise (non-blind) → `raise` — SPEC-03, SPEC-09; call after it → `raise-and-calls` — SPEC-09.
- Blind learner with limps or calls around the raise → by raiser only — SPEC-08, fixture.
- Bet cap reached (three raises) → still split by ownership — SPEC-10, fixture.
- BB re-raise story (limper re-raises the BB's raise) → `re-raise` — SPEC-10, fixture.
- Learner limped, then two other raises → `re-raise-not-mine` — SPEC-10, fixture.
- A single raise that is the learner's own: unreachable before the learner acts (the action never returns to a lone
  raiser who was only called or folded to); classified per rules 3/4 like TLH, not tested (A-3).
- Invalid seats or types: prevented by TypeScript; the fixture parser in the test rejects them — §5.
- Concurrency, storage, permissions, interruption: N/A (a pure function).

## 8. Security considerations
- Trust boundary: none. Inputs come from the app's own generators; nothing comes from the user, URL, storage or
  network.
- No randomness, no I/O, no secrets, no logging, no new dependency. TLH Trainer is read during the one-off fixture
  generation only and is never written.

## 9. Non-functional
- `classifyPriorAction` is O(n) over at most ~12 actions; the new tests run in well under 100 ms, so they stay in the
  normal suite. No bundle impact until a generator imports it.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — no user-facing feature; the classifier has no screen until TASK-5.8. Exercise it with `npx vitest run src/core/prior-action`.
- New tests (path → SPEC ids):
  - `src/core/prior-action/prior-action.test.ts` → SPEC-01 … SPEC-06 (acceptance) — 6 tests.
  - `src/core/prior-action/prior-action-rules.test.ts` → SPEC-07 … SPEC-11 (unit) — 5 tests.
  - Expected totals (confirm from the runner summary): `npm test` 212 passed in 50 files. No e2e change.
- End-to-end scenario for the Judge:
  1. `npm run lint && npm run typecheck && npm test` are green.
  2. Rerun the fixture generation (§5) against TLH and `cmp` the output with the committed fixture: no difference.
  3. Temporarily remove `'LJ'` from `EARLY_RAISERS` → SPEC-05, SPEC-06 and SPEC-11 fail. Revert.
  4. Temporarily drop the `seat !== learner` condition in rule 1 → SPEC-07 fails. Revert.
  5. Temporarily make rule 4 count any call (before or after the raise) → SPEC-03 and SPEC-06 fail. Revert.
  6. Temporarily return `re-raise` for every multi-raise case → SPEC-04, SPEC-06 and SPEC-10 fail. Revert.
  7. Temporarily let blind learners fall through to rule 4 → SPEC-05 and SPEC-06 fail. Revert.
- No orchestrator unlocks are needed: no locked file changes.

## 11. Open questions
- None.

## 12. Clarifications log
See `doit/TASK-5.1/qa.md`.
