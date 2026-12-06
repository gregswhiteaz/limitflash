# Spec: TASK-1.3 — Compute every hand's tier from the chart

Status: READY (approved 2026-12-05 by orchestrator in autopilot; no ask items)
Task: TASK-1.3 · Parent/epic: TASK-1 (Trust every answer to the chart) · Requirements: REQ-004.1–REQ-004.6, REQ-004.8 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
This task adds a pure module, `src/core/tier/tier.ts`, that computes each of the 169 hand classes' Basic tier
(Premium, Strong, Playable, Speculative, Trash) from the bundled chart using the REQ-004 rules. It reads cells
only through the TASK-1.2 reader. Basic mode then takes its tiers from the same chart as Advanced mode, so the
two can never disagree. The module also holds the five one-line tier definitions (REQ-004.8). A golden tier
table for chart v1 is committed. It is generated once by an independent script from TLH Trainer's cell fixture,
and an acceptance test recomputes all 169 tiers and compares them with it, counts 6/14/21/32/96 included.

## 2. Scope
- In scope:
  - `src/core/tier/tier.ts`: `Tier`, `TIERS` (strongest first), `TIER_NAMES`, `TIER_DEFINITIONS`,
    `TIER_SETTING_SPOTS`, `tierOf`, `computeTiers`.
  - `src/core/tier/full-ring.tiers.tsv`: the golden tier table for chart v1 (169 rows), generated once (D-3).
  - Tests: one acceptance file (`tier.test.ts`, AC#1–AC#7) and one unit file (`tier-rules.test.ts`, each rule on
    synthetic charts, ignored spots, ignored borderline alternatives, errors).
- Not doing:
  - Boundary hands (REQ-004.7, the 20-hand golden list) and Basic grading (REQ-007). Both belong to TASK-1.4.
    This task only exports `TIER_SETTING_SPOTS`, which TASK-1.4 can reuse (A-5).
  - Showing tiers or definitions anywhere: lessons (TASK-3.1), feedback (TASK-6.6), the tier grid and chart
    viewer (E08). No UI, screen, control, e2e spec, CI job, npm script or new dependency. `src/ui`,
    `src/main.tsx`, `index.html`, `e2e/`, `.github/`, `package.json` and `package-lock.json` stay unchanged.
  - Any change to `src/core/chart/**` (reader, chart copy, manifest, fixture) or `README.md` (A-6).
  - Committing the golden-table generator script (Lean CI rule; D-3).
  - Caching or memoising tiers. A slow/speed test (`test:slow`) — nothing here is speed-sensitive (standing rule 1).
  - Persisting tiers or choosing a storage format for them.
- Scope budget: files=4, lines=500   (code ~75, acceptance tests ~95, unit tests ~160, golden table 170 lines)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The module lives in a new folder `src/core/tier/` (`tier.ts`, its two test files and the golden `full-ring.tiers.tsv`) | yes | `src/core/**` is the pure-module folder with the lint boundary and the 90% coverage threshold (`eslint.config.js:9`, `vite.config.ts:39`). README already names tiers as pure logic in `src/core/` (`README.md:48`). One folder per concept follows `src/core/chart/` | put it in `src/core/chart/tier.ts` |
| A-2 | Tier ids are lowercase string literals `'premium' \| 'strong' \| 'playable' \| 'speculative' \| 'trash'`; display names live in `TIER_NAMES` (`Premium` … `Trash`) | yes | Matches the codebase's lowercase literal unions (`ChartAction` `'fold'/'call'/'raise'`, `Situation` at `src/core/chart/chart.ts:4-13`) and TASK-1.4's planned grade ids `'correct'/'acceptable'/'wrong'`. Nothing is persisted yet, so ids can still change | capitalised ids that double as display names |
| A-3 | Golden table format: TSV, header `hand	tier`, then 169 rows in `HAND_CLASSES` order, tier as the lowercase id, LF endings and a final newline (170 lines) | yes | Same style as `src/core/chart/full-ring.expected.tsv` (TASK-1.2 A-6). Prettier skips `.tsv`, and a TSV is easy to read and grep | JSON object keyed by hand |
| A-4 | `tierOf(hand, chart = FULL_RING_CHART)` and `computeTiers(chart = FULL_RING_CHART)`: the chart is an optional last parameter that defaults to the bundled chart | yes | Callers (Basic card, lessons, tier view) pass only the hand. Unit tests pass synthetic charts to exercise each rule, including the limpers clause that no chart-v1 hand needs alone (§3) | separate pure `tierOfChart(chart, hand)` plus a bundled wrapper file |
| A-5 | `TIER_SETTING_SPOTS` (the 11 spots read by REQ-004.1–REQ-004.4, in rule order) is exported | yes | REQ-004.7 defines boundary hands by exactly these spots. Exporting the list from the rule table gives TASK-1.4 one source of truth at a cost of one line | TASK-1.4 restates the list |
| A-6 | No README change | yes | No command, setting or user-visible behaviour changes (DoD#7). `README.md:48` already says tiers live in `src/core/` | a "Tiers" README section |

## 3. Current system
- Toolchain (TASK-1.1): strict TS with `noUncheckedIndexedAccess`; Vitest runs `src/**/*.test.{ts,tsx}` and
  `tests/**/*.test.{ts,tsx}` in `node` (`vite.config.ts:20-23`, `:29`). Coverage covers `src/**/*.{ts,tsx}` with
  thresholds of 70% overall and 90% lines for `src/core/**` (`vite.config.ts:32-41`). The pure-module lint boundary
  covers `src/core/**`, tests included (`eslint.config.js:9`, `:62-75`). `node:fs` imports are allowed there.
  `npm test` currently reports 16 tests: 4 in `src/core/chart/full-ring.test.ts`, 7 in `chart.test.ts`, 2 in
  `full-ring.manifest.test.ts`, 2 in `tests/readme.test.ts` and 1 in `src/ui/App.test.tsx`.
- Chart reader (TASK-1.2):
  - `src/core/chart/chart.ts:3-13` → `Seat`, `Situation`, `ChartAction` types; `:15-20` → `ChartCell`
    `{action, borderline, alternative}`; `:22-25` → `SpotId`; `:38` → `SEATS` in acting order (UTG+1, MP, LJ, HJ,
    CO, BTN are the limpers seats "from UTG+1 to BTN"); `:57-66` → `CHART_SPOTS` (52 spots; limpers spots exist
    for UTG+1…BB at `:59`); `:141` → `parseChart(raw)`; `:187-198` → `chartCell(chart, seat, situation, hand)`,
    which throws `RangeError('Unknown hand class <hand>')` for an unknown hand.
  - `src/core/chart/full-ring.ts:13` → `FULL_RING_CHART`; `:16` → `readCell(seat, situation, hand)`.
  - `src/core/chart/hand-class.ts:2` → `HandClass` (string); `:15-17` → `HAND_CLASSES` (169, grid order).
  - `src/core/chart/chart.test.ts:14-30` → the synthetic all-fold raw chart pattern (`rawSpot`, `ALL_FOLD_ROW`)
    to copy into the unit test's `chartWith` helper.
  - `src/core/chart/full-ring.expected.tsv` → every cell of chart v1 as TLH Trainer's own parser reads it
    (TASK-1.2 D-3). It is the independent input for the golden table (D-3).
- Facts from chart v1, computed from `full-ring.expected.tsv` with the §5 rules (checked 2026-12-05):
  - Counts: premium 6, strong 14, playable 21, speculative 32, trash 96 — exactly REQ-004.6.
  - AC hands: AA UTG+1 raise = raise → premium. AQs UTG+1 raise = call, UTG unopened = raise → strong. KQo UTG+1
    raise = fold, UTG unopened = fold, HJ unopened = raise → playable. 76s folds in the first three spots, CO
    unopened = raise (borderline `R*/F`), BTN unopened = raise, CO and BTN limpers = call → speculative. 72o folds
    in all 11 tier-setting spots → trash.
  - Ignored spots occur in real data: all 96 trash hands call (check) in BB limpers, and 9 of them call in BB
    blind-defence (Q7s among them). 72o calls in BB limpers and nowhere else.
  - Borderline alternatives occur in tier-setting spots and must be ignored: K8o BTN unopened = fold, alternative
    raise (`F*/R`) → still trash; KTs UTG unopened = `F*/R` → playable, not strong; AQo UTG+1 raise = call,
    alternative fold (`C*/F`) → strong.
  - No chart-v1 hand is speculative through a limpers spot alone, and none through a call alone. The unit tests
    exercise those clauses on synthetic charts (A-4).
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/chart/chart.ts` → `chartCell` for every lookup (no second parser); `SpotId`, `Seat`,
    `ChartAction`, `Chart` types; `parseChart` and `CHART_SPOTS` to build synthetic charts in tests.
  - `src/core/chart/full-ring.ts` → `FULL_RING_CHART` as the default chart, `readCell` in acceptance tests.
  - `src/core/chart/hand-class.ts` → `HAND_CLASSES` for iteration order and grid positions.
  - `src/core/chart/full-ring.test.ts:14-17` → the TSV-reading pattern (`readFileSync(new URL(..., import.meta.url))`,
    split on `\n`, drop the trailing empty line).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Rules are an ordered table `TIER_RULES` of `{tier, spots, actions}`. `tierOf` returns the first rule's tier for which any of its spots has a cell action in its `actions`; otherwise `'trash'`. Only `cell.action` is read, never `borderline` or `alternative` | if/else chain | The table is the rule text of REQ-004.1–REQ-004.4 in data form, and gives `TIER_SETTING_SPOTS` for free. "Not Premium …" clauses are exactly first-match order | no | n/a |
| D-2 | No caching: `tierOf` does at most 11 `Map` lookups, and `computeTiers` builds a fresh `Map` each call | memoise per chart in a `WeakMap` | 169 × 11 lookups is microseconds; less code. Can be added later without an interface change | no | n/a |
| D-3 | The golden table is generated **once** by the independent Python script in §5 from `src/core/chart/full-ring.expected.tsv` (TLH Trainer's own reading of every cell), not by `tier.ts`. The script is not committed | generate with `computeTiers` (tautological); hand-write 169 rows | An independent oracle (story note: "generated once from chart v1 and committed"). Its counts equal REQ-004.6, checked. The Judge can re-run it and `diff` | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/tier/tier.ts` — tier types, order, names, definitions, rule table, `tierOf`, `computeTiers` (create)
- `src/core/tier/full-ring.tiers.tsv` — golden tier table for chart v1, 170 lines (create, generated per D-3)
- `src/core/tier/tier.test.ts` — acceptance: AC#1–AC#7 (create)
- `src/core/tier/tier-rules.test.ts` — unit: rule table, synthetic-chart rules, ignored spots/alternatives, errors (create)

### Components, interfaces and data
`src/core/tier/tier.ts` (imports only from `../chart/chart`, `../chart/full-ring`, `../chart/hand-class`):
```ts
export type Tier = 'premium' | 'strong' | 'playable' | 'speculative' | 'trash';

/** Strongest first; index + 1 is the tier number (1 = premium … 5 = trash). */
export const TIERS: readonly Tier[] = ['premium', 'strong', 'playable', 'speculative', 'trash'];

export const TIER_NAMES: Readonly<Record<Tier, string>> = {
  premium: 'Premium', strong: 'Strong', playable: 'Playable', speculative: 'Speculative', trash: 'Trash',
};

/** One-line definitions shown wherever tiers are taught (REQ-004.8). */
export const TIER_DEFINITIONS: Readonly<Record<Tier, string>> = {
  premium: 're-raises even an early raise',
  strong: 'opens from under the gun',
  playable: 'opens from the middle seats',
  speculative: 'plays only from late seats or behind limpers',
  trash: 'folds everywhere',
};

interface TierRule {
  readonly tier: Exclude<Tier, 'trash'>;
  readonly spots: readonly SpotId[];
  readonly actions: readonly ChartAction[];
}

/** REQ-004.1–REQ-004.4 in order; the first match wins; no match = trash (REQ-004.5). Not exported. */
const TIER_RULES: readonly TierRule[];

/** The 11 spots the tier rules read, in rule order (REQ-004.7 uses the same set). */
export const TIER_SETTING_SPOTS: readonly SpotId[]; // = TIER_RULES.flatMap((r) => r.spots)

/** The hand's tier in `chart`. Throws RangeError('Unknown hand class <hand>') via chartCell. */
export function tierOf(hand: HandClass, chart: Chart = FULL_RING_CHART): Tier;

/** All 169 tiers; keys in HAND_CLASSES order. */
export function computeTiers(chart: Chart = FULL_RING_CHART): ReadonlyMap<HandClass, Tier>;
```
Invariants: `TIERS` has 5 distinct entries; `TIER_NAMES` and `TIER_DEFINITIONS` have exactly the 5 tier keys;
`TIER_SETTING_SPOTS` has 11 distinct spots, all in `CHART_SPOTS`; `computeTiers` returns exactly 169 entries.

### Rules and algorithms
`TIER_RULES` (exact content and order):

| # | tier | spots (seat situation) | actions |
|---|---|---|---|
| 1 | premium | UTG+1 raise | raise |
| 2 | strong | UTG unopened | raise |
| 3 | playable | HJ unopened | raise |
| 4 | speculative | CO unopened, BTN unopened, UTG+1 limpers, MP limpers, LJ limpers, HJ limpers, CO limpers, BTN limpers | call, raise |

So `TIER_SETTING_SPOTS` = `UTG+1 raise, UTG unopened, HJ unopened, CO unopened, BTN unopened, UTG+1 limpers,
MP limpers, LJ limpers, HJ limpers, CO limpers, BTN limpers`. Every other spot (41 of 52, including SB unopened,
SB limpers and BB limpers) never affects a tier.

```ts
for (const rule of TIER_RULES) {
  if (rule.spots.some((s) => rule.actions.includes(chartCell(chart, s.seat, s.situation, hand).action))) {
    return rule.tier;
  }
}
return 'trash';
```
Because rule 1 always reads a cell, an unknown hand always throws, even on a chart where it would be trash.

Worked examples (chart v1): AA → rule 1 (raise) → premium. AQs → rule 1 call (no), rule 2 raise → strong.
KQo → rules 1–2 fold, rule 3 raise → playable. 76s → rules 1–3 fold, rule 4 CO unopened raise → speculative.
72o → no rule matches (its BB limpers call is not a rule spot) → trash. K8o → BTN unopened `F*/R` has action
fold, alternative ignored → trash.

Golden table generation (D-3), run once from the project root, output committed as
`src/core/tier/full-ring.tiers.tsv`:
```python
# python3 -I gen_tiers.py src/core/chart/full-ring.expected.tsv > src/core/tier/full-ring.tiers.tsv
import sys
rows = [l.rstrip('\n').split('\t') for l in open(sys.argv[1])][1:]
act = {(s, sit, h): a for s, sit, h, a, _b, _alt in rows}
hands = list(dict.fromkeys(r[2] for r in rows))  # HAND_CLASSES order (first spot lists all 169)
spec = [('CO', 'unopened'), ('BTN', 'unopened')] + [(x, 'limpers') for x in ['UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN']]
def tier(h):
    if act[('UTG+1', 'raise', h)] == 'raise': return 'premium'
    if act[('UTG', 'unopened', h)] == 'raise': return 'strong'
    if act[('HJ', 'unopened', h)] == 'raise': return 'playable'
    if any(act[s + (h,)] in ('call', 'raise') for s in spec): return 'speculative'
    return 'trash'
sys.stdout.write('hand\ttier\n' + ''.join(f'{h}\t{tier(h)}\n' for h in hands))
```
Expected tier sets (from the checked run; the golden file must match):
- premium (6): AA, AKs, AKo, KK, QQ, JJ
- strong (14): AQs, AJs, ATs, KQs, KJs, AQo, QJs, AJo, JTs, TT, 99, 88, 77, 66
- playable (21): A9s, A8s, A7s, A6s, A5s, A4s, A3s, A2s, KTs, K9s, KQo, QTs, KJo, QJo, J9s, ATo, T9s, 98s, 55, 44, 33
- speculative (32): K8s, K7s, K6s, K5s, K4s, K3s, K2s, Q9s, Q8s, J8s, KTo, QTo, JTo, T8s, A9o, K9o, Q9o, J9o,
  T9o, 97s, A8o, 87s, A7o, 76s, A6o, 65s, A5o, 54s, A4o, A3o, A2o, 22
- trash (96): every other hand class

### Error handling and configuration
- Unknown hand class (`HandClass` is `string`, so any text type-checks): `tierOf` and nothing else throws
  `RangeError('Unknown hand class <hand>')`, propagated unchanged from `chartCell` (`chart.ts:196`).
- A chart missing a rule spot cannot come from `parseChart` (it requires all 52 spots); not handled further.
- No configuration. The only input is the chart, defaulting to `FULL_RING_CHART`.

## 6. Behaviour specification

Synthetic charts in the unit file come from a helper `chartWith(overrides: [Seat, Situation, HandClass, token][])`.
It builds the raw all-fold chart of `chart.test.ts:14-30` for all 52 `CHART_SPOTS`, replaces each override's
token at the hand's grid position (`i = HAND_CLASSES.indexOf(hand)`, row `⌊i/13⌋`, column `i % 13`), and returns
`parseChart(raw)`.

### SPEC-01: AA, which raises in UTG+1 raise, is Premium
- Verifies: AC#1
- Behaviour: Given chart v1, where `readCell('UTG+1', 'raise', 'AA').action` is `'raise'`, When `tierOf('AA')` runs, Then it returns `'premium'`.
- Verification: acceptance `src/core/tier/tier.test.ts::AA raises in the UTG+1 raise spot and is Premium`

### SPEC-02: AQs, which calls in UTG+1 raise and raises in UTG unopened, is Strong
- Verifies: AC#2
- Behaviour: Given chart v1, where AQs's action is `'call'` in UTG+1 raise and `'raise'` in UTG unopened, When `tierOf('AQs')` runs, Then it returns `'strong'`.
- Verification: acceptance `src/core/tier/tier.test.ts::AQs calls in UTG+1 raise and raises in UTG unopened, so it is Strong`

### SPEC-03: KQo, which raises in HJ unopened, is Playable
- Verifies: AC#3
- Behaviour: Given chart v1, where KQo's action is not `'raise'` in UTG+1 raise or UTG unopened, and is `'raise'` in HJ unopened, When `tierOf('KQo')` runs, Then it returns `'playable'`.
- Verification: acceptance `src/core/tier/tier.test.ts::KQo is not Premium or Strong and raises in HJ unopened, so it is Playable`

### SPEC-04: 76s, which plays only in a late or limpers spot, is Speculative
- Verifies: AC#4
- Behaviour: Given chart v1, where 76s's action is `'fold'` in UTG+1 raise, UTG unopened and HJ unopened, and is `'call'` or `'raise'` in at least one of CO unopened, BTN unopened or the limpers spots UTG+1…BTN, When `tierOf('76s')` runs, Then it returns `'speculative'`.
- Verification: acceptance `src/core/tier/tier.test.ts::76s plays only from CO, BTN or behind limpers, so it is Speculative`

### SPEC-05: 72o, which meets no rule, is Trash
- Verifies: AC#5
- Behaviour: Given chart v1, where 72o's action is `'fold'` in all 11 `TIER_SETTING_SPOTS`, When `tierOf('72o')` runs, Then it returns `'trash'`.
- Verification: acceptance `src/core/tier/tier.test.ts::72o meets none of the rules, so it is Trash`

### SPEC-06: All 169 tiers match the golden table with counts 6/14/21/32/96
- Verifies: AC#6
- Behaviour: Given the bundled chart (its JSON `version` is `1`) and `src/core/tier/full-ring.tiers.tsv` (header `hand	tier`, 169 rows), When `computeTiers()` runs, Then it has 169 entries whose keys equal `HAND_CLASSES` in order, every value is one of `TIERS`, the rows `${hand}\t${tier}` equal the golden rows exactly, and the counts are premium 6, strong 14, playable 21, speculative 32, trash 96.
- Verification: acceptance `src/core/tier/tier.test.ts::chart v1 gives every hand class one tier matching the golden table, counts 6/14/21/32/96`

### SPEC-07: Each tier's one-line definition
- Verifies: AC#7
- Behaviour: Given `TIER_DEFINITIONS`, When each tier's definition is read, Then premium is `re-raises even an early raise`, strong `opens from under the gun`, playable `opens from the middle seats`, speculative `plays only from late seats or behind limpers` and trash `folds everywhere`, and the object has exactly these 5 keys.
- Verification: acceptance `src/core/tier/tier.test.ts::each tier has its one-line definition`

### SPEC-08: Tier order, names and the 11 tier-setting spots
- Verifies: AC#6, AC#7
- Behaviour: Given the module, Then `TIERS` equals `['premium', 'strong', 'playable', 'speculative', 'trash']`; `TIER_NAMES` maps them to `Premium`, `Strong`, `Playable`, `Speculative`, `Trash`; and `TIER_SETTING_SPOTS` equals, in order, UTG+1 raise, UTG unopened, HJ unopened, CO unopened, BTN unopened, then limpers for UTG+1, MP, LJ, HJ, CO, BTN (11 spots, each present in `CHART_SPOTS`).
- Verification: unit `src/core/tier/tier-rules.test.ts::TIERS, TIER_NAMES and TIER_SETTING_SPOTS list the tiers and the 11 tier-setting spots in order`

### SPEC-09: Each tier-setting spot alone sets its rule's tier
- Verifies: AC#1, AC#2, AC#3, AC#4, AC#5
- Behaviour: Given an all-fold synthetic chart, Then `tierOf('AA', chart)` is `'trash'`. For each single override on AA the tier is: UTG+1 raise `R` → premium; UTG unopened `R` → strong; HJ unopened `R` → playable; each of the 8 speculative spots (CO unopened, BTN unopened, limpers UTG+1, MP, LJ, HJ, CO, BTN) with `C` → speculative and with `R` → speculative (16 cases).
- Verification: unit `src/core/tier/tier-rules.test.ts::each tier-setting spot alone sets the tier its rule names`

### SPEC-10: Call does not count in the Premium, Strong and Playable spots
- Verifies: AC#2, AC#5
- Behaviour: Given an all-fold synthetic chart, When AA's only non-fold cell is `C` in UTG+1 raise, or in UTG unopened, or in HJ unopened (three charts), Then `tierOf('AA', chart)` is `'trash'` in each.
- Verification: unit `src/core/tier/tier-rules.test.ts::a call in the UTG+1 raise, UTG unopened or HJ unopened spot leaves an otherwise folding hand Trash`

### SPEC-11: The strongest matching rule wins
- Verifies: AC#1, AC#2, AC#3
- Behaviour: Given a synthetic chart where AA is `R` in all 11 tier-setting spots, Then it is premium; with UTG+1 raise set back to `F` it is strong; with UTG unopened also `F` it is playable; with HJ unopened also `F` it is speculative.
- Verification: unit `src/core/tier/tier-rules.test.ts::the strongest matching rule wins`

### SPEC-12: The 41 other spots never change a tier
- Verifies: AC#5
- Behaviour: Given a synthetic chart where AA is `R` in every one of the 41 `CHART_SPOTS` not in `TIER_SETTING_SPOTS` (SB unopened, SB and BB limpers, all raise spots except UTG+1 raise, MP/LJ unopened, re-raise and blind-defence spots included) and `F` in the 11 tier-setting spots, Then `tierOf('AA', chart)` is `'trash'`; the same chart with `C` instead of `R` in those 41 spots also gives `'trash'`. (Fails if any ignored spot were read.)
- Verification: unit `src/core/tier/tier-rules.test.ts::raising or calling in all 41 other spots leaves a hand Trash`

### SPEC-13: A borderline alternative never changes a tier
- Verifies: AC#1, AC#5
- Behaviour: Given a synthetic chart where AA is `F*/R` in all 11 tier-setting spots, Then it is `'trash'` (fails if the alternative were read). Given AA `R*/F` in UTG+1 raise only, Then it is `'premium'`. Given AA `F*/C` in all 8 speculative spots, Then it is `'trash'`.
- Verification: unit `src/core/tier/tier-rules.test.ts::a borderline alternative never changes a tier`

### SPEC-14: Chart v1 borderline and blind cells do not move real hands
- Verifies: AC#2, AC#3, AC#5, AC#6
- Behaviour: Given chart v1, Then K8o (BTN unopened `F*/R`) is `'trash'`; KTs (UTG unopened `F*/R`) is `'playable'`; AQo (UTG+1 raise `C*/F`) is `'strong'`; 72o, whose `readCell('BB', 'limpers', '72o').action` is `'call'`, is `'trash'`; Q7s, which calls in BB limpers and BB blind-defence, is `'trash'`. The test asserts each quoted cell via `readCell` before asserting the tier.
- Verification: unit `src/core/tier/tier-rules.test.ts::chart v1 borderline alternatives and big-blind calls do not change K8o, KTs, AQo, 72o or Q7s`

### SPEC-15: computeTiers covers a synthetic chart in grid order
- Verifies: AC#6
- Behaviour: Given an all-fold synthetic chart with AA `R` in UTG+1 raise and 72o `C` in BTN limpers, When `computeTiers(chart)` runs, Then its keys equal `HAND_CLASSES`, AA is `'premium'`, 72o is `'speculative'` and the other 167 are `'trash'`.
- Verification: unit `src/core/tier/tier-rules.test.ts::computeTiers gives all 169 hand classes in grid order for any chart`

### SPEC-16: Unknown hand classes are rejected
- Verifies: AC#6
- Behaviour: Given chart v1, When `tierOf('XYz')`, `tierOf('')` or `tierOf('toString')` runs, Then each throws a `RangeError` whose message starts with `Unknown hand class`.
- Verification: unit `src/core/tier/tier-rules.test.ts::tierOf throws RangeError for an unknown hand class`

### SPEC-17: All checks pass with coverage held
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the finished tree, When `npm run lint`, `npm run typecheck` and `npm test` run, Then each exits 0 with zero warnings. `npm test` reports 32 passed tests (16 existing + 16 new: 7 in `tier.test.ts`, 9 in `tier-rules.test.ts`). Coverage passes the thresholds (`src/core/**` ≥ 90% lines, overall ≥ 70%), and `src/core/tier/tier.ts` is at 100% lines. **Orchestrator step**: push the branch and record the green CI run id (the builder cannot push).
- Verification: command `npm run lint && npm run typecheck && npm test`

### SPEC-18: No screen, control, request, doc or e2e change
- Verifies: DoD#4, DoD#5, DoD#6, DoD#7, DoD#8
- Behaviour: Given the branch, When `git diff --name-only f3ef300ff18b24f992474218ebff7c1207322daa -- src/ui src/main.tsx index.html e2e .github package.json package-lock.json README.md src/core/chart` runs, Then it prints nothing; `grep -rnE "fetch|XMLHttpRequest|WebSocket|EventSource|import\(" src/core/tier` finds nothing; and the existing `npm run e2e` (smoke spec with axe and the same-origin check) passes. With no new screen, control, origin or user-visible command, DoD#4/#5/#7/#8 are met trivially. **Orchestrator step**: record that in the task's implementation notes.
- Verification: command `test -z "$(git diff --name-only f3ef300ff18b24f992474218ebff7c1207322daa -- src/ui src/main.tsx index.html e2e .github package.json package-lock.json README.md src/core/chart)" && ! grep -rnE "fetch|XMLHttpRequest|WebSocket|EventSource|import\(" src/core/tier && npm run e2e`

## 7. Edge cases
- Unknown, empty or prototype-named hand class (any string type-checks): SPEC-16.
- Call versus raise in single-action rules: SPEC-10. Call or raise in the speculative rule: SPEC-09.
- Borderline cells in tier-setting spots (25 such cells exist in chart v1): only `action` counts — SPEC-13, SPEC-14.
- Spots outside the rules (SB unopened, SB/BB limpers, the BB "call" that means check, raise/re-raise/blind
  spots): SPEC-12 (synthetic, all 41) and SPEC-14 (real 72o and Q7s).
- Overlapping rules: SPEC-11. Exactly one tier per hand: by construction (first match or trash) and SPEC-06.
- A future chart version with other counts: out of scope (the chart refresh is TASK-1.12). A changed chart fails
  SPEC-06 loudly, which is the intended signal to regenerate the golden table.
- Empty input, duplicates, concurrency, interruption, persistence, permissions: N/A — static bundled data, pure
  synchronous functions, no I/O at runtime.

## 8. Security considerations
- Trust boundary: none new. Input is a hand-class string from app code and the checksum-pinned bundled chart.
  Unknown hands fail with `RangeError` and an echo capped at 20 characters (`chart.ts:91-94`, `:196`).
- No network (SPEC-18), no new origin, storage, secrets, randomness or dependency.

## 9. Non-functional
- Performance: `computeTiers()` does 169 × at most 11 `Map` lookups, well under 1 ms. No speed test (standing rule 1).
- Coverage: `src/core/**` ≥ 90% lines; `tier.ts` 100% (SPEC-17).
- Bundle: no app code imports the module yet, so the bundle is unchanged.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — pure logic with no UI or CLI. Judge end to end with `npm test -- src/core/tier` and the scenario below.
- New tests (path → SPEC ids):
  - `src/core/tier/tier.test.ts` → SPEC-01 … SPEC-07 (7 tests, acceptance)
  - `src/core/tier/tier-rules.test.ts` → SPEC-08 … SPEC-16 (9 tests, unit)
  - Expected `npm test` total: 32 passed (16 existing + 16 new; SPEC-17). Use plain `it(...)` cases with loops
    inside, not `it.each`, so the count holds.
- End-to-end scenario for the Judge:
  1. Save the §5 Python generator to a scratch file, run it on `src/core/chart/full-ring.expected.tsv`, and `diff`
     the output with `src/core/tier/full-ring.tiers.tsv`. There is no difference.
  2. `cut -f2 src/core/tier/full-ring.tiers.tsv | tail -n +2 | sort | uniq -c` prints playable 21, premium 6,
     speculative 32, strong 14, trash 96.
  3. `npm test -- src/core/tier` is green with 16 tests. Edit one line of the golden file (for example `KQo	playable`
     → `KQo	strong`) and see SPEC-06 fail; restore with `git checkout`.
  4. Temporarily change rule 4's limpers list in `tier.ts` to include `SB` and `BB` and see SPEC-12 and SPEC-14
     fail; revert.
  5. `npm run lint && npm run typecheck && npm test && npm run e2e` are green.

## 11. Open questions
- None.

## 12. Clarifications log
See `doit/TASK-1.3/qa.md`.
