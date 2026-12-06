# Spec: TASK-1.5 — Provide one seeded random source for every random choice

Status: READY (approved 2026-12-06 — Q-1..Q-3 auto-accepted in autopilot, recommended options; not approved by the user)
Task: TASK-1.5 · Parent/epic: TASK-1 (Trust every answer to the chart) · Requirements: REQ-048.3 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
This task adds the app's only random source: a pure module `src/core/random/random.ts` that turns a 32-bit seed into
a reproducible stream of values, with an exactly uniform `int(n)` and a `pick(items)` built on it, plus a
`clockSeed()` helper the app will use to seed it. A repo-wide ESLint rule (`no-restricted-properties`) fails lint
for `Math.random` and any `getRandomValues` call in every file except that module, so later stories (Basic suits
E04-S01, Advanced draws TASK-1.6, prior actions, deck composition E07-S02) cannot bypass it and their tests can use
fixed seeds.

## 2. Scope
- In scope:
  - `src/core/random/random.ts`: `Random` interface, `MAX_SEED`, `isSeed`, `createRandom(seed)`, `clockSeed(nowMs?)`.
  - `eslint.config.js`: a `seeded-random-only` block (all linted files) and a `seeded-random-source` override for
    `src/core/random/random.ts`; export `SEEDED_RANDOM_FILE`.
  - Tests: acceptance `src/core/random/random.test.ts` (AC#1, AC#2), unit `src/core/random/random-rules.test.ts`,
    acceptance tooling test `tests/tooling/seeded-random-lint.test.ts` (AC#3).
  - `README.md`: a short "Randomness" section (DoD#7: a new lint rule developers will hit).
- Not doing:
  - Wiring the source into the app (no caller exists yet). E04-S01 (Basic card suits) is the first caller and will
    call `createRandom(clockSeed())` at the point it needs randomness; this task adds no UI, React context, hook or
    module-level singleton.
  - Shuffle, weighted pick, sampling without replacement, floats in [0, 1), forking/splitting streams, or
    saving/restoring generator state. Later stories add them to this module when they need them (deck building,
    TASK-7.x resume).
  - Storing or showing a seed, a `?seed=` URL parameter, or any seed entry in the UI.
  - Forbidding other randomness APIs (`crypto.randomUUID`, `node:crypto` `randomInt`/`randomBytes`) — A-3.
  - Blocking `// eslint-disable` comments that switch the rule off — A-4.
  - Any change to `src/ui`, `src/main.tsx`, `index.html`, `e2e/`, `.github/`, `package.json`, `package-lock.json`,
    `src/core/chart/**`, `src/core/tier/**`, `src/core/grade/**`, `tests/tooling/support/**` or any locked test
    (`tests/tooling/pure-boundary.test.ts` and the other TASK-1.1 tooling files stay unchanged). No new dependency
    (no property-testing library), no new CI job or npm script (Lean CI rule), no slow test (standing rule 1).
- Scope budget: files=6, lines=360   (code ~60, eslint ~20, acceptance tests ~45, unit tests ~120, tooling test ~100, README ~10)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The module lives at `src/core/random/random.ts` and exposes a factory `createRandom(seed): Random` returning an object with `nextUint32()`, `int(n)` and `pick(items)`; no class is exported | yes | `src/core/**` is the pure-module folder with the lint boundary and 90% coverage (`eslint.config.js:9`, `vite.config.ts:39`); one folder per concept like `src/core/grade/`. An interface lets later tests pass a scripted fake `Random` to dealing code. Nothing calls it yet | export TLH's `Xoshiro128` class directly; `src/core/rng.ts` |
| A-2 | The lint rule applies to every file ESLint checks (src, tests, e2e, configs), not only `src/` | yes | The story says "anywhere except that module", and tests must use fixed seeds; no current file uses either API (`grep` 2026-12-06: none) | `src/**` only |
| A-3 | The rule forbids exactly `Math.random` and any `.getRandomValues` (property-only form, so `crypto.`, `globalThis.crypto.`, `window.crypto.`, `self.crypto.` and destructuring are all caught). `crypto.randomUUID` and `node:crypto` `randomInt`/`randomBytes` are not forbidden | yes | AC#3 names those two APIs; the property-only form was checked against `globalThis.crypto.getRandomValues`, `const { getRandomValues } = crypto`, `const { random } = Math` and `Math['random']` with the repo's ESLint (all reported). Unique IDs are not "random choices"; adding more entries later is a one-line change | also forbid `randomUUID` / `node:crypto` random imports |
| A-4 | `// eslint-disable` comments can still switch the rule off for a line; no `noInlineConfig` or review rule is added | yes | Same as every other rule in the repo; code review catches it; `noInlineConfig` would affect all rules | `linterOptions.noInlineConfig: true` |
| A-5 | Seeds are integers 0..4294967295 (`MAX_SEED`); `createRandom` throws `RangeError('Seed must be an integer from 0 to 4294967295, got <v>')` for anything else; `int(n)` accepts integers 1..2^32 and throws `RangeError('int needs an integer n from 1 to 2^32, got <v>')`; `pick([])` throws `RangeError('pick needs a non-empty list')` | yes | Same contract and message style as TLH `botRandom`/`nextIntUnbiased` (`limitholdem/src/engine/bot-random.ts:35-39`, `seeded-random.ts:91-94`); silent wrap-around (`seed \| 0`) would make two different seeds give one stream | wrap seeds modulo 2^32 |
| A-6 | `clockSeed(nowMs = Date.now())` returns `nowMs >>> 0` (the low 32 bits of the millisecond clock); confirmed by D-2 (Q-2) | yes | Story: "The app seeds it from the clock". `Date` is allowed in pure modules (not in `BROWSER_ONLY_GLOBALS`, `eslint.config.js:15-24`); the parameter keeps it testable | seconds instead of ms; mix the clock through a hash |
| A-7 | The AC#3 lint check is a tooling test (sandbox `npm run lint`), like the existing pure-boundary lint checks, so it runs in the Tooling workflow, which triggers on `eslint.config.js` and `tests/tooling/**` changes (`.github/workflows/tooling.yml`) and daily | yes | Reuses `runInSandbox` (`tests/tooling/support/sandbox.ts:59`); the only change that can break the rule is an `eslint.config.js` edit, which triggers that workflow. No new CI job (Lean CI rule) | ESLint Node API (`lintText`) in the normal suite |

## 3. Current system
- Toolchain (TASK-1.1): strict TS with `noUncheckedIndexedAccess` (`tsconfig.json`); Vitest runs
  `src/**/*.test.{ts,tsx}` and `tests/**/*.test.{ts,tsx}` in `node`, excluding `tests/tooling/**` and `*.slow.test.*`
  (`vite.config.ts:20-23`); coverage 70% overall and 90% lines in `src/core/**` (`vite.config.ts:37-40`).
  `npm run lint` = `eslint . --max-warnings 0 && prettier --check .` (`package.json` scripts). Baseline on
  2026-12-06: `npm test` **43 passed** (9 files); `npm run test:tooling` **16 passed** (5 files).
- ESLint flat config (`eslint.config.js`): `pure-modules` block for `src/core/**` (`:62-75`) using
  `no-restricted-imports` and `no-restricted-globals`; `prettier` last (`:76`). Exports `PURE_MODULE_FILES` (`:9`)
  and `BROWSER_ONLY_GLOBALS` (`:15`), which `tests/tooling/pure-boundary.test.ts:2` imports. `no-restricted-properties`
  is not used yet, so the new block cannot clash with an existing option list.
- ESLint message format (`node_modules/eslint/lib/rules/no-restricted-properties.js:76-81`):
  `'Math.random' is restricted from being used. <message>` and `'getRandomValues' is restricted from being used. <message>`.
- Tooling sandbox: `runInSandbox(files, 'lint')` copies the config files and `src/ui/App.tsx` etc. plus the given
  probe files into a temp dir and runs `npm run lint` (`tests/tooling/support/sandbox.ts:23-37, 59-90`). The real
  `src/core/**` is NOT copied, so a probe at `src/core/random/random.ts` is the only file at that path in the sandbox.
  ESLint's default (stylish) output prints each file's absolute path on its own line followed by that file's problems.
- No file uses `Math.random` or `getRandomValues` today (`grep -rnE "Math\.random|getRandomValues" src tests e2e *.ts *.js`
  finds nothing; `src/core/chart/full-ring.manifest.test.ts:1` imports only `createHash` from `node:crypto`).
- `src/core/chart/hand-class.ts:15` → `HAND_CLASSES` (169 hand classes) for AC#2.
- Requirements context: REQ-048.3 "Every random choice goes through a seeded random source"; REQ-025.6 "Deck building
  uses a seeded random source; the same seed and stored state give the same deck" (`dreams/limit-flash/requirements.md:465`)
  — a later task may store seeds, which is why Q-3 asks whether the stream is a stable contract.
- Existing code to reuse (path → what to reuse instead of writing new):
  - `/Users/gregwhite/Documents/claudeworkspaces/limitholdem/src/engine/seeded-random.ts:13-27, 43-80, 87-119` →
    port `splitMix32`/`mix32` seeding, the `Xoshiro128` `nextUint32` step and `nextIntUnbiased` + `multiply32`
    (Lemire multiply-shift with rejection, exact) — D-1 (Q-1). Do not port `fnv1a32`, `mixState128`,
    `fromState` or the biased `nextInt` (unused).
  - `/Users/gregwhite/Documents/claudeworkspaces/limitholdem/src/engine/bot-random.ts:7-13, 34-39` → seed range check
    and error message style.
  - `tests/tooling/support/sandbox.ts` → `runInSandbox`, `TOOLING_TIMEOUT_MS`, `REPO_ROOT`.
  - `tests/tooling/pure-boundary.test.ts:59-71` → pattern for a lint probe test (do not modify that file).
  - `src/core/chart/hand-class.ts:15` → `HAND_CLASSES`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Generator: port TLH Trainer's xoshiro128** seeded via SplitMix32, with exactly uniform `int(n)` (Lemire multiply-shift with rejection), pinned by golden vectors in §5 | (b) mulberry32 (task note) with `Math.floor(u32 * n / 2^32)` (bias ≤ n/2^32, ~4e-8 for 169); (c) mulberry32 with the same Lemire rejection | (a) is already tested in TLH, 128-bit state, and every item has exactly equal probability | yes | auto-accepted (Q-1, autopilot) |
| D-2 | App seed source: `clockSeed(nowMs = Date.now())` = `nowMs >>> 0`, the low 32 bits of the millisecond clock, as the story states | (b) one `crypto.getRandomValues(new Uint32Array(1))[0]` inside the random module (allowed there by the lint override) | Story text says clock; nothing here is security- or money-sensitive; (a) needs no exception to the rule | yes | auto-accepted (Q-2, autopilot) |
| D-3 | Reproducibility promise: "same seed → same values" is a stable contract across releases; a unit test pins the first five `nextUint32` values for seeds 0, 1 and 4294967295, so changing the generator is a deliberate, visible test change. The seed is never shown to or entered by the learner | (b) reproducible only within one build (no golden vectors); (c) also expose the seed to the learner (e.g. share/replay a deck) | REQ-025.6 may store seeds with a deck; a silent generator change would then deal a different resumed deck | yes | auto-accepted (Q-3, autopilot) |
| D-4 | `pick(items)` = `items[int(items.length)]`, one draw per pick; it never mutates `items` | rejection over indices; shuffle-and-take | Simplest form that inherits `int`'s uniformity; SPEC-07 pins it to `int` | no | n/a |
| D-5 | Lint: a `seeded-random-only` block with no `files` key (applies to everything ESLint checks) sets `no-restricted-properties` to `['error', { object: 'Math', property: 'random', message }, { property: 'getRandomValues', message }]`; a later `seeded-random-source` block with `files: [SEEDED_RANDOM_FILE]` sets the rule `'off'`. `message` = `Use the seeded random source in src/core/random/random.ts (REQ-048.3).` | `no-restricted-globals` for `crypto` (misses `Math.random`); a custom rule (new tooling) | Stock rule named in the task note; one exempt file, not a folder, so helpers next to it are still checked (SPEC-05) | no | n/a |
| D-6 | AC#2 and the distribution check run in the normal suite (fast, < 50 ms) with fixed seeds | slow suite | Standing rule 1: fast correctness fuzzing stays in `npm test` | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/random/random.ts` — the seeded random source (create)
- `src/core/random/random.test.ts` — acceptance: AC#1, AC#2 (create)
- `src/core/random/random-rules.test.ts` — unit: golden vectors, `int` bounds and uniformity, errors, `pick`, `clockSeed` (create)
- `eslint.config.js` — `SEEDED_RANDOM_FILE` export, `seeded-random-only` and `seeded-random-source` blocks (modify)
- `tests/tooling/seeded-random-lint.test.ts` — acceptance: AC#3 via sandbox lint (create)
- `README.md` — "Randomness" section (modify)

### Components, interfaces and data
`src/core/random/random.ts` (no imports):
```ts
/** The largest seed: seeds are unsigned 32-bit integers. */
export const MAX_SEED = 0xffffffff;

/** One stream of reproducible random values. Not for security uses. */
export interface Random {
  /** Next unsigned 32-bit integer (0..4294967295). */
  nextUint32(): number;
  /** Integer in [0, n), every value exactly equally likely. n must be an integer 1..2^32, else RangeError. */
  int(n: number): number;
  /** items[int(items.length)]; RangeError('pick needs a non-empty list') for []. Does not mutate items. */
  pick<T>(items: readonly T[]): T;
}

/** True iff seed is an integer from 0 to MAX_SEED. */
export function isSeed(seed: unknown): seed is number;

/** A new stream for seed. RangeError('Seed must be an integer from 0 to 4294967295, got <seed>') otherwise. */
export function createRandom(seed: number): Random;

/** The app's seed: nowMs >>> 0 (low 32 bits of the millisecond clock). Always a valid seed. */
export function clockSeed(nowMs: number = Date.now()): number;
```
Each `createRandom` call has its own state; two streams never share state. The error echo of a bad seed/n is
`String(value)`.

### Rules and algorithms
Per D-1 (Q-1), a port of TLH `seeded-random.ts`:
- Seeding: state words `s0..s3` = the first four outputs of SplitMix32(seed): `state = (state + 0x9e3779b9) | 0`,
  output `mix32(state)` with `mix32(x)`: `x = imul(x ^ x>>>16, 0x85ebca6b); x = imul(x ^ x>>>13, 0xc2b2ae35); return (x ^ x>>>16) >>> 0`.
- `nextUint32`: xoshiro128** step exactly as `seeded-random.ts:68-80`.
- `int(n)`: Lemire multiply-shift with rejection exactly as `seeded-random.ts:91-104` with `multiply32` (`:111-119`).
Golden vectors (computed 2026-12-06 with a scratch port of the TLH code; first five `nextUint32()` values):
- seed 0 → `3809008728, 1133695204, 53579671, 2891528803, 139681546`
- seed 1 → `2442144158, 3238099751, 3819917871, 2104621829, 2021136066`
- seed 4294967295 → `835879718, 1921286648, 2356205009, 1885780724, 980451116`
Facts with the same port: seed 1, 10,000 × `int(169)` → every index hit, minimum count 39. Seed 1, 169,000 ×
`int(169)` → chi-square 185.6 (df 168), counts 908..1094 (seeds 2, 3, 7, 42: 147.6, 126.9, 194.8, 149.0).
`clockSeed`: `clockSeed(0) = 0`, `clockSeed(1765000000000) = 4063408640`, `clockSeed(2 ** 32 + 7) = 7`.

Lint (D-5), placed after the `pure-modules` block and before `prettier` in `eslint.config.js`:
```js
/** The one file allowed to use Math.random and getRandomValues (REQ-048.3). */
export const SEEDED_RANDOM_FILE = 'src/core/random/random.ts';
// { name: 'seeded-random-only', rules: { 'no-restricted-properties': ['error', {object:'Math',property:'random',message}, {property:'getRandomValues',message}] } }
// { name: 'seeded-random-source', files: [SEEDED_RANDOM_FILE], rules: { 'no-restricted-properties': 'off' } }
```

### Error handling and configuration
- `createRandom(bad)`: `RangeError` `Seed must be an integer from 0 to 4294967295, got <bad>` (A-5).
- `int(bad)`: `RangeError` `int needs an integer n from 1 to 2^32, got <bad>`.
- `pick([])`: `RangeError` `pick needs a non-empty list`.
- No configuration; no environment variables.

## 6. Behaviour specification

### SPEC-01: Same seed, same sequence; different seed, different sequence
- Verifies: AC#1
- Behaviour: Given `createRandom(1)` created twice, When 100 `nextUint32()` values are drawn from each, Then the two arrays are equal, each has 100 integers in 0..4294967295; and Given `createRandom(2)`, When 100 values are drawn, Then that array differs from the seed-1 array.
- Verification: acceptance `src/core/random/random.test.ts::the same seed gives the same 100 values and a different seed gives a different sequence`

### SPEC-02: Picking from the 169 hand classes covers them all
- Verifies: AC#2
- Behaviour: Given `HAND_CLASSES` (169) and `createRandom(1)`, When `pick(HAND_CLASSES)` runs 10,000 times, Then every pick is a member of `HAND_CLASSES`, the set of picked items has size 169 (every hand class at least once), and `HAND_CLASSES` is unchanged (still 169 entries, same order as a copy taken before).
- Verification: acceptance `src/core/random/random.test.ts::10,000 picks from the 169 hand classes are all members and pick every hand class at least once`

### SPEC-03: Lint fails on Math.random or getRandomValues outside the seeded random source
- Verifies: AC#3, DoD#2
- Behaviour: Given a sandbox with these prettier-formatted probe files: `src/core/probe-math.ts` (`Math.random()`), `src/core/random/helper.ts` (the `ALLOWED_SOURCE` string from SPEC-04, i.e. the exact source that passes at `SEEDED_RANDOM_FILE`), `src/ui/probe-crypto.ts` (`crypto.getRandomValues(new Uint32Array(1))`), `src/ui/probe-global.ts` (`globalThis.crypto.getRandomValues(new Uint32Array(1))`), `src/ui/probe-destructure.ts` (`const { random } = Math;`), `tests/probe.test.ts` (`Math.random()`), When `npm run lint` runs, Then the exit code is non-zero and, for each probe, the stylish-output section that starts at the line ending with that probe's path contains `no-restricted-properties` and the matching text (`'Math.random' is restricted from being used` or `'getRandomValues' is restricted from being used`) and `Use the seeded random source in src/core/random/random.ts`.
- Verification: acceptance `tests/tooling/seeded-random-lint.test.ts::lint fails on Math.random or getRandomValues in any file other than the seeded random source`

### SPEC-04: The seeded random source itself is exempt
- Verifies: AC#3
- Behaviour: Given a sandbox whose only probe is `src/core/random/random.ts` containing `ALLOWED_SOURCE` (a prettier-formatted module exporting one function that calls both `Math.random()` and `crypto.getRandomValues(new Uint32Array(1))`), When `npm run lint` runs, Then it exits 0. (The same `ALLOWED_SOURCE` fails at `src/core/random/helper.ts` in SPEC-03, so the exemption is for the one file, not the folder.) The test also asserts `SEEDED_RANDOM_FILE` imported from `eslint.config.js` equals `'src/core/random/random.ts'` and the real file exists at `REPO_ROOT`.
- Verification: acceptance `tests/tooling/seeded-random-lint.test.ts::the seeded random source file may call Math.random and getRandomValues`

### SPEC-05: Golden vectors pin the stream
- Verifies: AC#1
- Behaviour: Given seeds 0, 1 and 4294967295, When five `nextUint32()` values are drawn from each, Then they equal the §5 golden vectors exactly. (D-1, D-3.)
- Verification: unit `src/core/random/random-rules.test.ts::the first five values for seeds 0, 1 and 4294967295 match the pinned vectors`

### SPEC-06: int(n) stays in range at every bound
- Verifies: AC#2
- Behaviour: Given `createRandom(7)`, When `int(n)` is drawn 1,000 times for each n in `[1, 2, 3, 169, 2 ** 31 + 1, 2 ** 32]`, Then every result is an integer with `0 <= r < n`, `int(1)` is always 0, and for n = 2 both 0 and 1 occur. (n = 2^31 + 1 rejects about half its raw draws, so the rejection loop runs and is covered.)
- Verification: unit `src/core/random/random-rules.test.ts::int(n) returns integers in [0, n) for n from 1 to 2^32`

### SPEC-07: int(169) is close to uniform and pick uses one int draw
- Verifies: AC#2
- Behaviour: Given `createRandom(1)`, When `int(169)` is drawn 169,000 times, Then every one of the 169 counts is between 850 and 1150 and the chi-square statistic `Σ (count − 1000)² / 1000` is below 230. And Given two `createRandom(5)` streams `a` and `b` and a 5-item list, When 50 rounds compare `a.pick(list)` with `list[b.int(5)]`, Then they are equal every round.
- Verification: unit `src/core/random/random-rules.test.ts::int(169) over 169,000 draws is close to uniform and pick draws exactly one int`

### SPEC-08: Invalid seeds, bounds and empty lists are rejected
- Verifies: AC#1, AC#2
- Behaviour: Given seeds `-1`, `1.5`, `NaN`, `Infinity`, `4294967296` and `'1' as unknown as number`, When `createRandom` runs, Then each throws `RangeError` with message starting `Seed must be an integer from 0 to 4294967295, got`; `isSeed` is false for each and true for 0 and 4294967295. Given `createRandom(1)`, When `int` runs with `0`, `-1`, `1.5`, `NaN`, `Infinity` and `2 ** 32 + 1`, Then each throws `RangeError` starting `int needs an integer n from 1 to 2^32, got`; When `pick([])` runs, Then it throws `RangeError('pick needs a non-empty list')`.
- Verification: unit `src/core/random/random-rules.test.ts::invalid seeds, bounds and empty lists throw RangeError`

### SPEC-09: clockSeed turns the clock into a valid seed
- Verifies: AC#1
- Behaviour: Given nothing, When `clockSeed(0)`, `clockSeed(1765000000000)` and `clockSeed(2 ** 32 + 7)` run, Then they return 0, 4063408640 and 7; And Given `vi.useFakeTimers()` with `vi.setSystemTime(1765000000000)`, When `clockSeed()` runs, Then it returns 4063408640 and `isSeed` of it is true (timers restored afterwards). (D-2.)
- Verification: unit `src/core/random/random-rules.test.ts::clockSeed maps clock milliseconds to a 32-bit seed`

### SPEC-10: All checks pass with coverage held
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the finished tree, When `npm run lint`, `npm run typecheck`, `npm test` and `npm run test:tooling` run, Then each exits 0 with zero warnings; `npm test` reports **50 passed** (43 existing + 7 new: 2 in `random.test.ts`, 5 in `random-rules.test.ts`); `npm run test:tooling` reports **18 passed** (16 existing + 2 in `seeded-random-lint.test.ts`); coverage passes (`src/core/**` ≥ 90% lines, overall ≥ 70%) with `src/core/random/random.ts` at 100% lines. **Orchestrator step**: push the branch and record the green CI run and the green Tooling run (it triggers on the `eslint.config.js` and `tests/tooling/**` changes); the builder cannot push.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run test:tooling`

### SPEC-11: No screen, control, request or e2e change; README documents the rule
- Verifies: DoD#4, DoD#5, DoD#6, DoD#7, DoD#8
- Behaviour: Given the branch, When `git diff --name-only 01cb1d41198cf3d21f25bbfc2fd6cc19dc60a779 -- src/ui src/main.tsx index.html e2e .github package.json package-lock.json src/core/chart src/core/tier src/core/grade tests/tooling/support tests/tooling/pure-boundary.test.ts` runs, Then it prints nothing; `grep -rnE "fetch|XMLHttpRequest|WebSocket|EventSource|import\(" src/core/random` finds nothing; `README.md` contains `src/core/random/random.ts`, `Math.random`, `getRandomValues` and `seed`; and `npm run e2e` passes (existing smoke spec with axe and same-origin check). With no new screen, control, origin or user-visible command, DoD#4/#5/#6/#8 are met trivially. **Orchestrator step**: record that in the task's implementation notes.
- Verification: command `test -z "$(git diff --name-only 01cb1d41198cf3d21f25bbfc2fd6cc19dc60a779 -- src/ui src/main.tsx index.html e2e .github package.json package-lock.json src/core/chart src/core/tier src/core/grade tests/tooling/support tests/tooling/pure-boundary.test.ts)" && ! grep -rnE "fetch|XMLHttpRequest|WebSocket|EventSource|import\(" src/core/random && grep -q "src/core/random/random.ts" README.md && grep -q "Math.random" README.md && grep -q "getRandomValues" README.md && grep -qi "seed" README.md && npm run e2e`

## 7. Edge cases
- Seed bounds 0 and 4294967295, out-of-range / fractional / non-number seeds: SPEC-05, SPEC-08.
- `int(1)` (only 0), `int(2^32)` (whole range), n where rejection is frequent (2^31 + 1), invalid n: SPEC-06, SPEC-08.
- Empty list for `pick`: SPEC-08. List not mutated: SPEC-02.
- Rule bypass forms: `globalThis.crypto.`, destructuring `const { random } = Math`, a helper beside the exempt
  file, test files: SPEC-03. Exempt file with the very source that fails elsewhere: SPEC-04.
- Clock beyond 2^32 ms (every real `Date.now()`): SPEC-09.
- Concurrency, persistence, interruption, permissions, dependency failure: N/A — pure synchronous code, no I/O; each
  `createRandom` call has private state.

## 8. Security considerations
- Trust boundary: none new; seeds come from app code or the clock and are range-checked (SPEC-08).
- Randomness: the generator is NOT a CSPRNG and the module says so. Fairness here means each listed item is equally
  likely (exact, D-1) — there is no money, opponent or secret, so predictability of a clock seed does not
  harm the learner (D-2).
- No network (SPEC-11), no storage, no secrets, no new dependency, nothing logged.

## 9. Non-functional
- Performance: `nextUint32` is a handful of 32-bit ops; the 169,000-draw test runs in well under 100 ms. No speed test (standing rule 1).
- Coverage: `src/core/random/random.ts` 100% lines (SPEC-10).
- Bundle: no app code imports the module yet, so the bundle is unchanged.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — pure logic with no UI or CLI yet. Judge end to end with `npm test -- src/core/random`, `npm run test:tooling -- tests/tooling/seeded-random-lint.test.ts` and the scenario below.
- New tests (path → SPEC ids):
  - `src/core/random/random.test.ts` → SPEC-01, SPEC-02 (2 tests, acceptance)
  - `src/core/random/random-rules.test.ts` → SPEC-05 … SPEC-09 (5 tests, unit)
  - `tests/tooling/seeded-random-lint.test.ts` → SPEC-03, SPEC-04 (2 tests, acceptance; one sandbox lint run each; timeout `TOOLING_TIMEOUT_MS`)
  - Expected totals: `npm test` 50 passed (43 + 7); `npm run test:tooling` 18 passed (16 + 2). Use plain `it(...)` with loops inside, not `it.each`, so the counts hold.
- End-to-end scenario for the Judge:
  1. `npm test -- src/core/random` is green with 7 tests.
  2. Add `export const r = (): number => Math.random();` to a new `src/core/probe.ts`; `npm run lint` fails naming `no-restricted-properties` and `'Math.random' is restricted`. Move the same line into `src/core/random/random.ts`; `npm run lint` passes the ESLint step. Revert both.
  3. Temporarily delete the `seeded-random-source` block; `npm run lint` still passes if `random.ts` uses neither API, but SPEC-04's tooling test fails. Restore.
  4. Temporarily make `createRandom` ignore its seed (always seed 0); SPEC-01 and SPEC-05 fail. Temporarily make `pick` return `items[0]`; SPEC-02 and SPEC-07 fail. Revert.
  5. `npm run lint && npm run typecheck && npm test && npm run test:tooling && npm run e2e` are green.

## 11. Open questions
- None. Q-1, Q-2 and Q-3 were auto-accepted in autopilot with the recommended options (see `doit/TASK-1.5/qa.md`, D-1..D-3).

## 12. Clarifications log
See `doit/TASK-1.5/qa.md`.
