# Spec: TASK-1.15 — Keep the 10,000-story raise test inside CI's time limit

Status: READY
Task: TASK-1.15 · Parent/epic: TASK-1 (Trust every answer to the chart) · Requirements: n/a (follow-up to TASK-5.2) · Dream: limit-flash

## 1. Summary
Main CI run 47711748297 (e4db672) failed once. In `src/core/deal/advanced-card.raise.test.ts`, the test
"10,000 prior actions per raise spot…" took 5623 ms under coverage, past vitest's default 5000 ms test timeout. The
re-run passed. This story gives each of the three 10,000-draw tests in that file an explicit 30,000 ms timeout,
which is 5.3× the slowest CI time seen. It changes no assertion and no draw count.

## 2. Scope
- In scope:
  - `src/core/deal/advanced-card.raise.test.ts` (LOCKED by TASK-5.2): one shared timeout constant, passed as the
    third argument to the three `it` calls that loop `DRAWS` times (lines 22, 61 and 92).
  - **Unlock needed before build:** the orchestrator runs
    `python3 /Users/gregwhite/.claude/skills/doit/scripts/doit.py unlock TASK-5.2 src/core/deal/advanced-card.raise.test.ts --reason "TASK-1.15: add per-test timeout to the 10,000-draw tests; no assertion or draw count changed"`.
    The builder does not unlock it.
- Not doing:
  - Changing, removing or loosening any `expect`. No change to `DRAWS` (stays `10_000`), the seeds (31, 32, 33,
    34), the spot lists or the test names.
  - Speeding up `priorActionFor`, `dealAdvancedCard` or the test loop (for example by batching assertions). D-1
    explains why.
  - Moving these tests to the slow group (`*.slow.test.ts`, `SLOW_TESTS=1`). They are correctness tests and stay
    in every `npm test`.
  - Changing the global `testTimeout` in `vite.config.ts`, the CI workflow, coverage settings or any tooling.
  - Other 10,000-draw tests outside this file (out of scope by instruction).
  - The 100-seed UTG+1 test (line 52). It runs in about 1 ms.
- Scope budget: files=1, lines=10

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Timeout is 30,000 ms | yes | 5.3× the 5623 ms CI worst case, so above AC#1's 3× floor (16,869 ms). It matches the repo precedent `}, 30_000);` in `src/storage/migrations.acceptance.test.ts:186` | 20,000 ms (3.6×); 60,000 ms |
| A-2 | One file-level constant `const DRAW_TEST_TIMEOUT_MS = 30_000;` with a one-line comment that cites the CI run, instead of three bare literals | yes | One place to change, and the reason sits next to the number | Bare `30_000` literal at each call, as in the migrations test |
| A-3 | The classifier test (line 92) also gets the timeout, even though it takes ~100 ms locally | yes | It runs 2 × 10,000 draws, and AC#1 says "none can exceed". The cost is zero | Leave it on the 5000 ms default |

## 3. Current system
- Test runner: vitest 5 via `npm test` = `vitest run --coverage` (`package.json:15`), with v8 coverage
  (`vite.config.ts:37`). There is no global `testTimeout` for the default group (`vite.config.ts:22-25`), so
  vitest's 5000 ms default applies. The tooling group alone sets `testTimeout: 180_000` (`vite.config.ts:16`).
- `src/core/deal/advanced-card.raise.test.ts:9` `const DRAWS = 10_000;`. The 10,000-draw tests are at `:22`
  (6 raise spots × 10,000), `:61` (5 raise-and-calls spots × 10,000) and `:92` (2 × 10,000 dealt cards).
- Local timing with coverage (measured while writing this spec): 909 ms, 806 ms and 100 ms. CI runners under
  parallel file load were about 6× slower (5623 ms).
- Precedent for per-test timeouts: vitest's `it(name, fn, timeoutMs)` third argument, as in
  `src/storage/migrations.acceptance.test.ts:186,205,259` (`}, 30_000);`).
- Existing code to reuse:
  - `it(name, fn, timeout)` signature (vitest). No helper is needed.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Fix with an explicit per-test timeout, not a faster implementation | Hoist the `expect` calls out of the inner loop (collect failures, assert once); optimise `priorActionFor` | The task and the orchestrator prefer the timeout. Restructuring assertions risks looking "loosened" under AC#2 and changes the failure messages. Production code is not slow (~0.1 ms per draw locally) | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/deal/advanced-card.raise.test.ts` — add `DRAW_TEST_TIMEOUT_MS` and pass it as the third argument of
  the three 10,000-draw `it` calls

### Components, interfaces and data
- After `const DRAWS = 10_000;` (line 9), add:
  ```ts
  // 10,000-draw loops took 5623 ms under coverage on CI (run 47711748297); allow >3× headroom.
  const DRAW_TEST_TIMEOUT_MS = 30_000;
  ```
- Each of the three closing `});` at the end of the `it` blocks that start on lines 22, 61 and 92 becomes
  `}, DRAW_TEST_TIMEOUT_MS);`.

### Rules and algorithms
- Headroom rule: `DRAW_TEST_TIMEOUT_MS >= 3 × 5623 = 16869`. 30,000 meets it.

### Error handling and configuration
- N/A. A run that goes past 30 s still fails with vitest's normal timeout error.

## 6. Behaviour specification

### SPEC-01: Every 10,000-draw test has a timeout with at least 3× headroom
- Verifies: AC#1
- Behaviour: Given `src/core/deal/advanced-card.raise.test.ts`, When it is read, Then `DRAWS` is `10_000`,
  `DRAW_TEST_TIMEOUT_MS` is `30_000` (≥ 16,869), and each of the three `it` blocks whose body loops `DRAWS` times
  ends with `}, DRAW_TEST_TIMEOUT_MS);`. `grep -c "}, DRAW_TEST_TIMEOUT_MS);"` on the file prints `3`.
- Verification: command `grep -c "}, DRAW_TEST_TIMEOUT_MS);" src/core/deal/advanced-card.raise.test.ts && grep -n "DRAW_TEST_TIMEOUT_MS = 30_000\|DRAWS = 10_000" src/core/deal/advanced-card.raise.test.ts` (expect `3`, then both lines)

### SPEC-02: The tests still pass under coverage in the full suite
- Verifies: AC#1
- Behaviour: Given the change, When `npm test` (vitest with coverage, as CI's unit job runs it) runs, Then all four
  tests in `advanced-card.raise.test.ts` pass and the coverage thresholds hold.
- Verification: command `npm test`

### SPEC-03: The diff only adds the timeout
- Verifies: AC#2
- Behaviour: Given `git diff main -- src/core/deal/advanced-card.raise.test.ts`, When it is inspected, Then the
  only removed lines are the three `});` closers. The only added lines are the comment, the
  `DRAW_TEST_TIMEOUT_MS` constant and the three `}, DRAW_TEST_TIMEOUT_MS);` closers. No `expect`, `DRAWS`, seed or
  test name line changes. The unlock is recorded in TASK-5.2's doit state history with a reason that cites TASK-1.15.
- Verification: command `git diff main -- src/core/deal/advanced-card.raise.test.ts | grep -E '^[-+][^-+]'` (expect exactly 3 `-` lines `});` and 5 `+` lines as above)

## 7. Edge cases
- Slower CI runner than seen: covered by the 5.3× headroom (SPEC-01).
- A real hang or regression in `priorActionFor`: still fails, now at 30 s instead of 5 s. That is acceptable.
- Empty, invalid-input, concurrency, permission and dependency-failure cases: N/A. This is a test-only timing
  change.

## 8. Security considerations
N/A. A test-only change: no input, no dependency and no secrets. The randomness is seeded test data and is
unchanged.

## 9. Non-functional
- Each 10,000-draw test's time limit ≥ 3 × 5623 ms. Measured by SPEC-01 (constant value) and CI's unit job
  (SPEC-02).
- No added runtime: the timeout only changes the limit, not the work.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — test-only change; nothing user-facing to run
- New tests: none. The existing tests at `src/core/deal/advanced-card.raise.test.ts:22,61,92` gain a timeout
  (SPEC-01..03). Judge scenario: run `npm test`, then the SPEC-01 and SPEC-03 commands.

## 11. Open questions
- (none)

## 12. Clarifications log
See `doit/TASK-1.15/qa.md`.
