# Spec: TASK-1.2 — Read any chart cell from the bundled full-ring chart

Status: READY (approved 2026-12-05 by orchestrator in autopilot; no ask items)
Task: TASK-1.2 · Parent/epic: TASK-1 (Trust every answer to the chart) · Requirements: REQ-001.1–REQ-001.5 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
This task bundles a byte-for-byte copy of TLH Trainer's full-ring preflop chart
(`limitholdem/src/advice/charts/full-ring.json`, format `tlh-preflop-chart` version 1, 52 spots of 13×13 tokens)
in `src/core/chart/`. A manifest beside it records the source path, format, version and SHA-256, and a test fails
when the file's SHA-256 differs from the manifest. A pure reader (no UI) parses the statically imported JSON once.
It returns, for any (seat, situation, hand class), the cell's action, borderline flag and alternative (or none).
Every later answer, tier, grade, lesson example and chart view reads the chart through this module.

## 2. Scope
- In scope:
  - `src/core/chart/full-ring.json`: a byte-for-byte copy of TLH's file (SHA-256
    `985159dcadaa124f6abd45b1eb0cc90be4ead99472f9e2a544685c86e40edcf5`, re-checked at copy time), plus
    `src/core/chart/full-ring.manifest.json`.
  - `src/core/chart/hand-class.ts`: the 169 hand classes and the grid layout, ported from TLH.
  - `src/core/chart/chart.ts`: chart types, the 52 full-ring spots, a validating `parseChart` and `chartCell`.
  - `src/core/chart/full-ring.ts`: a static JSON import, `FULL_RING_CHART` and `readCell`.
  - `src/core/chart/full-ring.expected.tsv`: the expected-values fixture (8,788 rows), generated once with TLH
    Trainer's own parser (D-3).
  - Tests: two acceptance files and one unit file in `src/core/chart/`, plus one new case in `tests/readme.test.ts`.
  - A short "Bundled chart" section in `README.md`. One `.prettierignore` line so `npm run format` can never
    rewrite the copy.
- Not doing:
  - The refresh command `npm run chart:refresh` and any tooling script (TASK-1.12). The fixture generator is a
    one-off run outside the repo and is **not** committed (Lean CI rule).
  - Tiers (TASK-1.3), drillable spots/47-spot filter (TASK-1.6), legal answers and BB-limpers Check mapping
    (TASK-1.7), grading (TASK-1.4/1.8), seat groups and labels (TASK-1.10), chart viewer UI (REQ-029).
  - Spot or chart justification text. The reader does not keep it, and the TLH word-count rules are not ported.
  - TLH's `heads-up`/`6-max` charts, `handClassOf` (hole cards → class) and the cards engine.
  - Any UI, screen, control, e2e spec, CI job or new dependency. `src/ui`, `src/main.tsx`, `index.html`, `e2e/`,
    `.github/` and `package.json` stay unchanged.
  - `.gitattributes` or line-ending protection for Windows checkouts. CI and dev are Linux/macOS (§7).
- Scope budget: files=12, lines=10450   (data dominates: the chart copy is 1,048 lines and the fixture 8,789 lines.
  The code and tests are about 600 lines.)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Files live in `src/core/chart/`: `full-ring.json` (copy), `full-ring.manifest.json`, `full-ring.expected.tsv` (fixture), `chart.ts`, `hand-class.ts`, `full-ring.ts` | yes | The pure-module folder is `src/core/**` (`eslint.config.js:9`, README "Pure modules"). Keeping the data beside the reader lets the reader use a relative static import | `src/data/` for the JSON, `tests/fixtures/` for the fixture |
| A-2 | Manifest is JSON with exactly four keys in this order: `{"source": "limitholdem/src/advice/charts/full-ring.json", "format": "tlh-preflop-chart", "version": 1, "sha256": "<64 lowercase hex>"}`, Prettier-formatted, ending in a newline | yes | AC#1 names source path, version and SHA-256. `format` is added so TASK-1.12 can check it in one place. It is a developer file, not user data | YAML/text manifest; no `format` key |
| A-3 | The reader API uses the requirements vocabulary: `seat` (not TLH's `position`), `situation`, `hand`. The values are TLH's strings (`'UTG+1'`, `'re-raise-not-mine'`, `'AJo'`). "No alternative" is `null` | yes | Glossary in `dreams/limit-flash/requirements.md:16-22` ("Spot: a seat plus a situation"). REQ-002.1 names the 9 seats. `null` matches TLH's `ChartCell` | keep `position`; `undefined` or `'none'` for no alternative |
| A-4 | The token grammar is strict: only `X` and `X*/Y` (X, Y in F/C/R, Y ≠ X) are accepted. TLH also accepts `X*` and `X/Y`, but they do not occur in chart v1 | yes | REQ-001.4 and the glossary ("an alternative when borderline") define only these two forms. Grading (REQ-007) relies on borderline ⇔ alternative. If a future TLH chart uses another form, loading fails loudly rather than reading something grading cannot handle. The 9 distinct tokens in v1 are `R F C F*/R R*/F F*/C C*/F R*/C C*/R` (checked) | accept all four TLH forms |
| A-5 | `parseChart` validates the whole structure (format, version, reference size, exactly the 52 spots, 13 rows × 13 tokens, token grammar). It throws one `ChartFormatError` that lists every problem. It does not port TLH's justification word counts or the BB-limpers-no-fold rule | yes | Malformed data can only arrive through a refresh (TASK-1.12). Failing at load with a list is the safe outcome, and the error lines also keep `src/core` coverage ≥ 90%. Word counts are TLH authoring rules | port TLH's validator whole; no validation |
| A-6 | The fixture is a tab-separated text file. Header `seat	situation	hand	action	borderline	alternative`, then one row per cell: spots in chart order (§5), hands in `HAND_CLASSES` order. Values `fold/call/raise`, `true/false`, and `fold/call/raise/none`. LF endings and a final newline | yes | 8,788 rows stay human-checkable and grep-able. Prettier skips `.tsv`, so it is not reflowed into thousands of formatted lines | JSON keyed by spot |
| A-7 | `.prettierignore` gets the line `src/core/chart/full-ring.json` | yes | The copy must stay byte-for-byte. Prettier 3.10.1 accepts it today (checked), but a later Prettier or a TLH formatting change must never let `npm run format` change the checksum | rely on Prettier staying compatible |
| A-8 | README gets a short "Bundled chart" section (where the copy and manifest live, never edit by hand, the checksum test, the fixture). `tests/readme.test.ts` gets one case for it | yes | DoD#7 does not strictly need it (no user-visible command changes), but it tells a developer why a hand edit fails the build. It costs about 10 lines | no README change |
| A-9 | No `Object.freeze` on parsed cells. Immutability is by `readonly` types only | yes | Same as TLH. Strict TS stops writes in project code | deep-freeze `FULL_RING_CHART` |

## 3. Current system
- Toolchain from TASK-1.1: strict TS (`tsconfig.json:1-22`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`,
  `moduleResolution: "bundler"` at `tsconfig.json:6`). Vitest runs `src/**/*.test.{ts,tsx}` and
  `tests/**/*.test.{ts,tsx}` in a `node` environment (`vite.config.ts:21-22`, `:29`). Coverage covers
  `src/**/*.{ts,tsx}` with thresholds of 70% overall and 90% for `src/core/**` (`vite.config.ts:34-39`).
- The pure-module lint boundary applies to `src/core/**`, test files included (`eslint.config.js:9`, `:62-75`). It
  forbids React/UI/storage/IndexedDB imports and browser-only globals (for example `XMLHttpRequest`, `EventSource`).
  `fetch`, `crypto`, `Buffer`, `WebSocket` and `node:*` imports are allowed. Tests therefore stub network globals by
  **string name** with `vi.stubGlobal('XMLHttpRequest', …)`, never by bare identifier.
- JSON import: `import raw from './full-ring.json'` type-checks under the project's compiler options with no
  `resolveJsonModule` change. This was checked with a scratch project using the same `module`/`moduleResolution`
  settings and `tsc` 6.0.3 (exit 0). Vite and Vitest bundle JSON imports natively.
- `src/core/` does not exist yet. TASK-1.1 created no pure module (`doit/TASK-1.1/spec.md` "Not doing").
- Prettier: `.prettierignore` lists dist, coverage, reports, lock, backlog, dreams, doit, .claude and CLAUDE.md.
  `prettier --check` on the TLH copy passes today.
- README test pattern: `tests/readme.test.ts:1-5` reads `README.md` with `readFileSync(new URL(..., import.meta.url))`.
- The TLH source chart (checked 2026-12-05) has SHA-256 `985159dc…40edcf5`, 75,072 bytes and 1,048 lines. Top-level
  keys are `format, version, referenceSize, justification, spots`. Each spot is
  `{position, situation, justification, grid}`, and `grid` is 13 strings of 13 whitespace-separated tokens. Its 52
  spots appear in exactly the full-ring `APPLICABLE_SPOTS` order (`limitholdem/src/advice/preflop-chart.ts:83-92`).
  UTG unopened tokens: AJo (row 3, col 0) = `R*/F`, AA (0,0) = `R`, 72o (row 12, col 7) = `F`. Totals: 8,788 cells,
  98 of them borderline.
- Existing code to reuse (port it; LimitFlash cannot import from the sibling repo):
  - `limitholdem/src/advice/hand-class.ts:12-21` → `handClassAt(row, col)` and `HAND_CLASSES` (index 0 = A; row = col
    pair; row < col suited; row > col offsuit). Port as is. `RANK_CHARS` becomes a local `'AKQJT98765432'`
    indexed directly.
  - `limitholdem/src/advice/preflop-chart.ts:83-92` → full-ring spot order for `CHART_SPOTS`.
  - `limitholdem/src/advice/preflop-chart.ts:95-103` → error class shape (`problems` array, bulleted message).
  - `limitholdem/src/advice/preflop-chart.ts:132-200` → token split on `/`, `*` mark, row tokenising with
    `split(/\s+/)`, and per-cell problem collection.
  - `limitholdem/src/advice/preflop-chart.ts:257-269` → `chartCell` RangeError contract.
  - `limitholdem/tools/playtest/resolve-ts.js` → lets Node 22.18 run TLH's TS parser for the one-off fixture
    generation (D-3).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Parse once at module load: `FULL_RING_CHART = parseChart(raw)` in `full-ring.ts`. A malformed bundled chart therefore throws on first import | lazy parse on first `readCell` | Simplest. Any test that imports the module fails at once on a bad chart. Parsing 8,788 tokens takes well under 50 ms | no | n/a |
| D-2 | The checksum check runs inside Vitest (`npm test`). It reads the file bytes with `node:fs` and hashes them with `node:crypto`. There is no new script or CI job | a `chart:verify` npm script | Lean CI rule. `npm test` already runs on every push | no | n/a |
| D-3 | The expected-values fixture is generated **once** with TLH Trainer's own `parseChart` and `HAND_CLASSES` (§5 "Fixture generation"), not with LimitFlash's reader. The generator is not committed | generate with the new reader (tautological); hand-write | An independent oracle: the test then proves LimitFlash reads every cell exactly as TLH Trainer plays it (story benefit). The Judge can regenerate the file and diff it | no | n/a |
| D-4 | Spot lookup uses a `Map` keyed `"<seat> <situation>"`, and cells use a `Map<HandClass, ChartCell>` | plain records | Avoids prototype-key pitfalls (`'toString'` as a hand) and works well with `noUncheckedIndexedAccess` | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/chart/full-ring.json` — byte-for-byte copy of `limitholdem/src/advice/charts/full-ring.json` (create, `cp`)
- `src/core/chart/full-ring.manifest.json` — source path, format, version, SHA-256 (create)
- `src/core/chart/full-ring.expected.tsv` — expected-values fixture, 8,789 lines (create, generated per D-3)
- `src/core/chart/hand-class.ts` — `HandClass`, `handClassAt`, `HAND_CLASSES` (create)
- `src/core/chart/chart.ts` — types, `SEATS`, `SITUATIONS`, `CHART_SPOTS`, `ChartFormatError`, `parseChart`, `chartCell` (create)
- `src/core/chart/full-ring.ts` — static JSON import, `FULL_RING_CHART`, `readCell` (create)
- `src/core/chart/full-ring.manifest.test.ts` — acceptance: AC#1, AC#2 (create)
- `src/core/chart/full-ring.test.ts` — acceptance: AC#3–AC#6 (create)
- `src/core/chart/chart.test.ts` — unit: hand classes, spots, parser errors, `chartCell` errors (create)
- `tests/readme.test.ts` — add one case for the README chart section (modify)
- `README.md` — add the "Bundled chart" section (modify)
- `.prettierignore` — add `src/core/chart/full-ring.json` (modify)

### Components, interfaces and data
`hand-class.ts`
```ts
/** A pair ('AA'), or two ranks high-first plus 's' or 'o' ('AKs', '72o'). */
export type HandClass = string;
/** row === col pair; row < col suited (rank row high); row > col offsuit (rank col high). 0 = A … 12 = 2. */
export function handClassAt(row: number, col: number): HandClass;
/** 169 entries in grid order: row-major, row r col c at index r * 13 + c. */
export const HAND_CLASSES: readonly HandClass[];
```

`chart.ts`
```ts
export type Seat = 'UTG' | 'UTG+1' | 'MP' | 'LJ' | 'HJ' | 'CO' | 'BTN' | 'SB' | 'BB';
export type Situation = 'unopened' | 'limpers' | 'raise' | 'raise-and-calls' | 're-raise'
  | 're-raise-not-mine' | 'blind-defence-early' | 'blind-defence';
export type ChartAction = 'fold' | 'call' | 'raise';
export interface ChartCell {
  readonly action: ChartAction;
  readonly borderline: boolean;
  readonly alternative: ChartAction | null; // null = none; non-null iff borderline (A-4)
}
export interface SpotId { readonly seat: Seat; readonly situation: Situation }
export interface ChartSpot extends SpotId { readonly cells: ReadonlyMap<HandClass, ChartCell> } // 169 entries
export interface Chart { readonly spots: readonly ChartSpot[] } // CHART_SPOTS order, 52 entries
export const SEATS: readonly Seat[];            // preflop acting order (REQ-002.1)
export const SITUATIONS: readonly Situation[];  // order as in the Situation type
export const CHART_SPOTS: readonly SpotId[];    // the 52 full-ring spots, chart order (below)
export class ChartFormatError extends Error { readonly problems: readonly string[] }
export function parseChart(raw: unknown): Chart;                 // throws ChartFormatError
export function chartCell(chart: Chart, seat: Seat, situation: Situation, hand: HandClass): ChartCell; // RangeError
```

`full-ring.ts`
```ts
import raw from './full-ring.json';
export const FULL_RING_CHART: Chart = parseChart(raw);
export function readCell(seat: Seat, situation: Situation, hand: HandClass): ChartCell; // = chartCell(FULL_RING_CHART, …)
```
`full-ring.ts` must not call `fetch`, `XMLHttpRequest` or any other I/O. The JSON comes only from the static import.

`CHART_SPOTS` order (52), the same as TLH and the file:
1. unopened: UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB (8)
2. limpers: UTG+1, MP, LJ, HJ, CO, BTN, SB, BB (8)
3. raise: UTG, UTG+1, MP, LJ, HJ, CO, BTN (7)
4. raise-and-calls: UTG … BTN (7)
5. re-raise: UTG … BTN, SB, BB (9)
6. re-raise-not-mine: UTG … BTN, SB, BB (9)
7. blind-defence-early: SB, BB (2)
8. blind-defence: SB, BB (2)

### Rules and algorithms
- Token decoding: match the token against `/^([FCR])(?:\*\/([FCR]))?$/`. F→fold, C→call, R→raise.
  - `X` → `{action: X, borderline: false, alternative: null}`.
  - `X*/Y` → `{action: X, borderline: true, alternative: Y}`. Y equal to X is an error.
  - Examples: `R` → raise/false/null. `R*/F` → raise/true/fold. `C*/R` → call/true/raise.
  - `R*` → error (invalid). `R/F` → error (invalid). `F*/F` → error (repeats).
- Grid: row r of spot s is `grid[r].split(/\s+/).filter(t => t !== '')`. Token c of row r is the cell for
  `handClassAt(r, c)`. Examples: (3,0) = `AJo`, (0,1) = `AKs`, (1,0) = `AKo`, (12,7) = `72o`, (12,12) = `22`.
- `parseChart` gathers every problem before throwing. It returns spots in `CHART_SPOTS` order whatever the file
  order. Spot keys are read from the JSON field `position` (TLH format) and exposed as `seat`.
- `chartCell`: look up the spot (else RangeError), then the hand (else RangeError).
- Fixture generation (builder runs this once, outside the repo, and does not commit the script). Save as
  `<scratch>/gen-fixture.ts`:
  ```ts
  import { readFileSync, writeFileSync } from 'node:fs';
  const TLH = '/Users/gregwhite/Documents/claudeworkspaces/limitholdem';
  const { parseChart } = await import(`${TLH}/src/advice/preflop-chart.ts`);
  const { HAND_CLASSES } = await import(`${TLH}/src/advice/hand-class.ts`);
  const chart = parseChart(JSON.parse(readFileSync(`${TLH}/src/advice/charts/full-ring.json`, 'utf8')));
  const rows = ['seat\tsituation\thand\taction\tborderline\talternative'];
  for (const s of chart.spots)
    for (const hc of HAND_CLASSES) {
      const c = s.cells[hc];
      rows.push([s.position, s.situation, hc, c.action, String(c.borderline), c.alternative ?? 'none'].join('\t'));
    }
  writeFileSync(process.argv[2], rows.join('\n') + '\n');
  ```
  Run it with `node --import /Users/gregwhite/Documents/claudeworkspaces/limitholdem/tools/playtest/resolve-ts.js <scratch>/gen-fixture.ts src/core/chart/full-ring.expected.tsv`
  from the project root. Expect 8,789 lines (`wc -l`), 98 rows with `true`, and row 2 =
  `UTG	unopened	AA	raise	false	none`. A prototype of this generator was run during spec writing and gave 52
  spots, 8,788 cells and 98 borderline cells.

### Error handling and configuration
- `ChartFormatError`: `name = 'ChartFormatError'`, `problems` in discovery order, and
  `message = 'Invalid chart:\n- ' + problems.join('\n- ')`. Untrusted text in messages is echoed as its first 20
  characters plus `...` when cut. Problem strings (exact):
  - not an object, or `format !== 'tlh-preflop-chart'`, or `version !== 1` → the single problem
    `Chart file: expected format "tlh-preflop-chart" version 1`, thrown at once.
  - `referenceSize !== 'full-ring'` → the single problem `Chart file: expected reference size "full-ring"`, thrown at
    once.
  - spot not in `CHART_SPOTS` → `unknown spot <echo of "position situation">`.
  - repeated spot → `duplicate spot <seat> <situation>`.
  - absent spot → `missing spot <seat> <situation>`.
  - `grid` not an array of 13 → `spot <seat> <situation> needs 13 grid rows, got <n>` (0 when not an array).
  - row with other than 13 tokens (or not a string, which counts as 0) →
    `spot <seat> <situation> row <rank char> has <n> cells, expected 13`. That row's cells are then skipped (no
    per-cell problems). A spot with the wrong row count records only its row-count problem.
  - bad token → `<seat> <situation> <hand> has invalid cell "<echo>" (use X or X*/Y with X, Y in F, C, R)`.
  - Y = X → `<seat> <situation> <hand> repeats its action as the alternative`.
- `chartCell` RangeErrors (exact): `Chart has no spot <seat> <situation>` (for example `UTG limpers`, `BB unopened`)
  and `Unknown hand class <echo>`.
- No configuration. No environment variables.

## 6. Behaviour specification

### SPEC-01: The bundled chart is the verified TLH copy and the manifest records it
- Verifies: AC#1
- Behaviour: Given the repository, When `src/core/chart/full-ring.manifest.test.ts` reads the bytes of `src/core/chart/full-ring.json`, Then (a) their SHA-256 (lowercase hex, `node:crypto`) equals the literal `985159dcadaa124f6abd45b1eb0cc90be4ead99472f9e2a544685c86e40edcf5`, (b) `JSON.parse` of them has `format === 'tlh-preflop-chart'` and `version === 1`, and (c) `full-ring.manifest.json` deep-equals `{source: 'limitholdem/src/advice/charts/full-ring.json', format: 'tlh-preflop-chart', version: 1, sha256: '985159dc…40edcf5'}` (full value). The comparison of (a) against `manifest.sha256` goes through a file-local helper `expectChecksumMatches(bytes)` that SPEC-02 reuses.
- Verification: acceptance `src/core/chart/full-ring.manifest.test.ts::bundled chart is format tlh-preflop-chart version 1 and matches the manifest SHA-256`

### SPEC-02: A one-byte change fails the checksum check
- Verifies: AC#2
- Behaviour: Given a copy of the bundled bytes with the byte at index 1000 XOR-ed with `0x01`, When `expectChecksumMatches(copy)` runs, Then it throws an assertion error whose message contains the manifest SHA-256, and the copy's SHA-256 differs from `manifest.sha256`. The real file is never modified.
- Verification: acceptance `src/core/chart/full-ring.manifest.test.ts::a one-byte change to the chart fails the checksum check`

### SPEC-03: All 8,788 cells decode and match the expected-values fixture
- Verifies: AC#3
- Behaviour: Given `full-ring.expected.tsv` (D-3, A-6), When the test builds one line per (spot in `CHART_SPOTS`, hand in `HAND_CLASSES`) from `readCell` as `seat\tsituation\thand\taction\tborderline\t(alternative ?? 'none')`, Then (a) the fixture header is exactly `seat	situation	hand	action	borderline	alternative`, (b) the fixture has exactly 8,788 data rows, (c) the built lines `toEqual` the fixture rows in order, and (d) every cell has `action` in {fold, call, raise}, a boolean `borderline`, and `alternative` in {fold, call, raise, null}. `CHART_SPOTS.length === 52` and `HAND_CLASSES.length === 169`.
- Verification: acceptance `src/core/chart/full-ring.test.ts::all 8,788 cells match the expected-values fixture`

### SPEC-04: A borderline cell `R*/F` reads as raise, borderline, alternative fold
- Verifies: AC#4
- Behaviour: Given the raw UTG unopened grid, whose row 3 token 0 is `R*/F` (the test asserts this token from `full-ring.json`), When `readCell('UTG', 'unopened', 'AJo')` is called, Then it equals `{action: 'raise', borderline: true, alternative: 'fold'}`.
- Verification: acceptance `src/core/chart/full-ring.test.ts::UTG unopened AJo written R*/F reads raise, borderline, alternative fold`

### SPEC-05: Plain cells `R` and `F` read with no borderline and no alternative
- Verifies: AC#5
- Behaviour: Given the raw UTG unopened grid with row 0 token 0 = `R` (AA) and row 12 token 7 = `F` (72o) (asserted from the JSON), When `readCell('UTG', 'unopened', 'AA')` and `readCell('UTG', 'unopened', '72o')` are called, Then they equal `{action: 'raise', borderline: false, alternative: null}` and `{action: 'fold', borderline: false, alternative: null}`.
- Verification: acceptance `src/core/chart/full-ring.test.ts::UTG unopened AA written R and 72o written F read raise and fold, not borderline, no alternative`

### SPEC-06: Loading and reading the chart makes no network request
- Verifies: AC#6, DoD#6
- Behaviour: Given `fetch`, `XMLHttpRequest`, `WebSocket` and `EventSource` replaced through `vi.stubGlobal(name, spy)`, where each spy throws `Error('network request: <name>')` when called or constructed, When the test calls `vi.resetModules()`, then `await import('./full-ring')` (fresh load and parse), then calls `readCell` for all 52 × 169 cells, Then all 8,788 reads return a cell, every spy has 0 calls, and `vi.unstubAllGlobals()` restores the globals afterwards.
- Verification: acceptance `src/core/chart/full-ring.test.ts::loading the chart and reading all 8,788 cells makes no network request`

### SPEC-07: Hand classes follow the TLH grid layout
- Verifies: AC#3
- Behaviour: Given `HAND_CLASSES`, Then it has 169 unique entries: 13 pairs, 78 ending `s`, 78 ending `o`. `HAND_CLASSES[0] === 'AA'`, `[1] === 'AKs'`, `[13] === 'AKo'`, `[168] === '22'`, `handClassAt(3, 0) === 'AJo'` and `handClassAt(12, 7) === '72o'`.
- Verification: unit `src/core/chart/chart.test.ts::HAND_CLASSES lists the 169 hand classes in grid order`

### SPEC-08: The 52 full-ring spots in chart order
- Verifies: AC#3
- Behaviour: Given `CHART_SPOTS`, Then it has 52 unique `seat situation` pairs in the §5 order (first `UTG unopened`, 9th `UTG+1 limpers`, last `BB blind-defence`), with per-situation counts 8, 8, 7, 7, 9, 9, 2, 2. `SEATS` equals `['UTG','UTG+1','MP','LJ','HJ','CO','BTN','SB','BB']`.
- Verification: unit `src/core/chart/chart.test.ts::CHART_SPOTS lists the 52 full-ring spots in chart order`

### SPEC-09: `parseChart` decodes both token forms in a synthetic chart
- Verifies: AC#4, AC#5
- Behaviour: Given a test helper `syntheticChart()` that builds a valid 52-spot full-ring object with every token `F`, and an override that sets the UTG unopened row 0 to `R C*/R F*/C R*/C F C F F F F F F F`, When parsed and read with `chartCell`, Then AA = raise/false/null, AKs = call/true/raise, AQs = fold/true/call, AJs = raise/true/call, ATs = fold/false/null and A9s = call/false/null. `parseChart` also accepts the spots in reverse file order and returns them in `CHART_SPOTS` order.
- Verification: unit `src/core/chart/chart.test.ts::parseChart decodes X and X*/Y tokens`

### SPEC-10: Wrong format, version or reference size is rejected
- Verifies: AC#1
- Behaviour: Given `syntheticChart()` with `format: 'other'`, then separately with `version: 2`, then `null`, When `parseChart` runs, Then each throws `ChartFormatError` with `problems` equal to `['Chart file: expected format "tlh-preflop-chart" version 1']`. Given `referenceSize: '6-max'`, Then `problems` equals `['Chart file: expected reference size "full-ring"']`.
- Verification: unit `src/core/chart/chart.test.ts::parseChart rejects a wrong format, version or reference size`

### SPEC-11: Malformed grids and cells are all listed
- Verifies: AC#3
- Behaviour: Given `syntheticChart()` with three changes (UTG unopened row 0 token 0 = `R*`, token 1 = `F*/F`, token 2 = `X`; MP raise row 5 with 12 tokens; HJ limpers `grid` of 12 rows), When `parseChart` runs, Then it throws `ChartFormatError` whose `problems` holds exactly these 5 strings (order not asserted): `UTG unopened AA has invalid cell "R*" (use X or X*/Y with X, Y in F, C, R)`, `UTG unopened AKs repeats its action as the alternative`, `UTG unopened AQs has invalid cell "X" (use X or X*/Y with X, Y in F, C, R)`, `spot MP raise row 9 has 12 cells, expected 13`, `spot HJ limpers needs 13 grid rows, got 12`. The message starts with `Invalid chart:\n- `. A second parse of `syntheticChart()` whose UTG unopened AA token is 25 × `R` throws with the single problem `UTG unopened AA has invalid cell "RRRRRRRRRRRRRRRRRRRR..." (use X or X*/Y with X, Y in F, C, R)` (first 20 characters plus `...`).
- Verification: unit `src/core/chart/chart.test.ts::parseChart lists every malformed grid and cell problem`

### SPEC-12: Missing, duplicate and unknown spots are rejected
- Verifies: AC#3
- Behaviour: Given `syntheticChart()` with the `SB blind-defence` spot removed, the `CO raise` spot repeated and an extra spot `UTG limpers`, When `parseChart` runs, Then `problems` holds exactly these 3 strings (order not asserted): `unknown spot UTG limpers`, `duplicate spot CO raise` and `missing spot SB blind-defence`.
- Verification: unit `src/core/chart/chart.test.ts::parseChart rejects missing, duplicate and unknown spots`

### SPEC-13: `chartCell` rejects absent spots and unknown hands
- Verifies: AC#3
- Behaviour: Given `FULL_RING_CHART`, When `chartCell` is called for (`UTG`, `limpers`, `AA`), Then it throws `RangeError('Chart has no spot UTG limpers')`. For (`BB`, `unopened`, `AA`) it throws `RangeError('Chart has no spot BB unopened')`. For (`UTG`, `unopened`, `AKx`) and (`UTG`, `unopened`, `toString`) it throws `RangeError` with message `Unknown hand class AKx` and `Unknown hand class toString`.
- Verification: unit `src/core/chart/chart.test.ts::chartCell throws RangeError for an absent spot or an unknown hand class`

### SPEC-14: README explains the bundled chart
- Verifies: DoD#7
- Behaviour: Given `README.md`, Then it contains `src/core/chart/full-ring.json`, `full-ring.manifest.json`, `SHA-256` and `full-ring.expected.tsv`, and states that the chart must not be edited by hand. `.prettierignore` contains the line `src/core/chart/full-ring.json`.
- Verification: unit `tests/readme.test.ts::README describes the bundled chart and its manifest`

### SPEC-15: All checks pass with coverage held
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the finished tree, When `npm run lint`, `npm run typecheck` and `npm test` run, Then each exits 0 with zero warnings. `npm test` reports 16 passed tests (2 existing + 14 new: 2 in `full-ring.manifest.test.ts`, 4 in `full-ring.test.ts`, 7 in `chart.test.ts`, 1 new in `tests/readme.test.ts`). Coverage passes the thresholds (`src/core/**` ≥ 90% lines, overall ≥ 70%). The CI run on the pushed branch is green; **orchestrator step**: push the branch and record the run id (the builder cannot push).
- Verification: command `npm run lint && npm run typecheck && npm test`

### SPEC-16: No screen, control or e2e change
- Verifies: DoD#4, DoD#5, DoD#8, DoD#6
- Behaviour: Given the branch, When `git diff --name-only ec118e9046861220c042bb80d1fcab545cdba7ce -- src/ui src/main.tsx index.html e2e .github package.json package-lock.json` runs, Then it prints nothing. There is no new or changed screen or control, so the axe scan, layout sweep and 44 px checks have nothing new to cover. The existing `npm run e2e` (smoke spec with axe and the same-origin check) still passes. **Orchestrator step**: record in the task's implementation notes that DoD#4/#5/#8 are met trivially (no UI change).
- Verification: command `git diff --name-only ec118e9046861220c042bb80d1fcab545cdba7ce -- src/ui src/main.tsx index.html e2e .github package.json package-lock.json && npm run e2e`

## 7. Edge cases
- Malformed or wrong-version chart (possible only through a refresh): SPEC-10, SPEC-11, SPEC-12. The bundled chart
  fails at import (D-1), so every chart test fails loudly.
- Seat/situation pair outside the chart (the types allow `UTG limpers` and `BB unopened`): SPEC-13.
- Unknown or prototype-named hand class: SPEC-13 (D-4).
- Hand-edited chart byte: SPEC-02. `npm run format` rewriting the copy: A-7, SPEC-14.
- Line endings: a Windows checkout with `core.autocrlf=true` would change the bytes and fail SPEC-01. This is
  accepted (Not doing). Dev and CI are macOS/Linux.
- Empty input, concurrency, interruption, permissions, persisted user data: N/A. The data is static and bundled and
  read-only, with no I/O at runtime.

## 8. Security considerations
- Trust boundary: the chart JSON is developer-supplied, checksum-pinned data, not user input. `parseChart` still
  treats it as `unknown` and validates it fully (A-5). Error messages echo at most 20 characters of untrusted text.
- No network (SPEC-06). No new origin (DoD#6). No secrets, storage, randomness or new dependency.
- Hashing uses `node:crypto` SHA-256 in tests only. No runtime code computes or depends on the hash.

## 9. Non-functional
- Performance: parsing plus 8,788 reads is far below any limit (D-1). No speed test, so `test:slow` gains nothing
  (standing rule 1).
- Bundle: the app does not import the chart yet. When it does, the chart adds about 75 KB raw (justification text
  included) to the bundle. Trimming it is out of scope.
- Coverage: `src/core/**` ≥ 90% lines (SPEC-15). The unit tests reach the error branches.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — pure logic with no UI or CLI. Judge end to end with `npm test -- src/core/chart` and the scenario below.
- New tests (path → SPEC ids):
  - `src/core/chart/full-ring.manifest.test.ts` → SPEC-01, SPEC-02 (2 tests, acceptance)
  - `src/core/chart/full-ring.test.ts` → SPEC-03, SPEC-04, SPEC-05, SPEC-06 (4 tests, acceptance)
  - `src/core/chart/chart.test.ts` → SPEC-07 … SPEC-13 (7 tests, unit)
  - `tests/readme.test.ts` → SPEC-14 (1 new test)
  - Expected `npm test` total: 16 passed (SPEC-15).
- End-to-end scenario for the Judge:
  1. `shasum -a 256 src/core/chart/full-ring.json /Users/gregwhite/Documents/claudeworkspaces/limitholdem/src/advice/charts/full-ring.json`
     prints the same hash `985159dc…40edcf5` twice, and `cmp` of the two files is silent.
  2. Regenerate the fixture with the §5 generator into a temp file and `diff` it against
     `src/core/chart/full-ring.expected.tsv`. There is no difference.
  3. `npm test` is green with 16 tests. Change one byte of `src/core/chart/full-ring.json` (for example one `F` to
     `C` in a grid), run `npm test`, and see SPEC-01 (checksum) and SPEC-03 fail. Restore with `git checkout`.
  4. `grep -rnE "fetch|XMLHttpRequest|import\(" src/core/chart/*.ts --exclude=*.test.ts` prints nothing.
  5. `npm run lint && npm run typecheck && npm run e2e` are green.

## 11. Open questions
- None.

## 12. Clarifications log
See `doit/TASK-1.2/qa.md`.
