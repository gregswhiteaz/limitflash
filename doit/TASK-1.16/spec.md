# Spec: TASK-1.16 — Keep the answer-record grading sweep inside CI's time limit

Status: READY
Task: TASK-1.16 · Parent/epic: TASK-1 (Trust every answer to the chart) · Requirements: n/a (follow-up to TASK-3.2 and TASK-5.2) · Dream: limit-flash

## 1. Summary
Main CI run 47742207036 (head 1078033) failed once. `src/core/record/answer-record-rules.test.ts` test "grades every
Basic and Advanced answer exactly as gradeBasic and gradeAdvanced" timed out at vitest's 5,000 ms default under
coverage (1,933 ms on re-run). The same run shows `src/ui/AdvancedDrill.raise.test.tsx` test "50 raise and 50
raise-and-calls cards …" at 846 ms. Same fix as TASK-1.15: a bare `}, 30_000);` closer on each, plus a one-line comment
citing the run. No assertion, loop bound or input set changes.

## 2. Scope
- In scope:
  - `src/core/record/answer-record-rules.test.ts` (not locked): closer of the `it` at line 87 (line 129) and a comment.
  - `src/ui/AdvancedDrill.raise.test.tsx` (LOCKED by TASK-5.2): closer of the `it` at line 57 (line 100) and a comment.
    The orchestrator has already unlocked this file for this edit. The builder does not unlock it.
- Not doing:
  - Changing any `expect`, the expected counts (845, 23660), seed 35, loops, inputs or test names.
  - Speeding up the code under test, moving tests to the slow group, or changing global `testTimeout`, CI or coverage config.
  - A named timeout constant: Prettier 3.10.1 expands `it(name, fn, IDENT)`; the bare literal stays hugged as in
    `src/storage/migrations.acceptance.test.ts:186`.
  - Other tests in these files.
- Scope budget: files=2, lines=6

### Assumptions
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Timeout is 30,000 ms for both | yes | Task text; 6x the 5,000 ms failure, 15x the 1,933 ms re-run; precedent `migrations.acceptance.test.ts:186` | 20,000 ms |
| A-2 | The comment sits on the line directly above each `it(`, wording: `// 30_000 ms: timed out at the 5,000 ms default under coverage on CI (run 47742207036).` (for the UI test: `// 30_000 ms: took 846 ms under coverage on CI (run 47742207036); the default 5,000 ms is too close.`) | yes | AC#1 requires a comment citing the CI timings and run | Comment inside the body |

## 3. Current system
- `npm test` = `vitest run --coverage` (`package.json:16`); the default group has no global `testTimeout`, so 5,000 ms applies.
- `answer-record-rules.test.ts:87-129`: one `it` sweeping all Basic and Advanced cases, ending `expect(basicCases).toBe(845); expect(advancedCases).toBe(23660);` and `});` at 129.
- `AdvancedDrill.raise.test.tsx:57-100`: one `it` (seed 35) ending with an inner `});` at 99 (loop) and `});` at 100.
- Existing code to reuse: vitest `it(name, fn, timeoutMs)`; no helper needed.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Explicit per-test timeout, as TASK-1.15 | Make the sweep faster | Task asks for it; restructuring risks looking like loosened assertions | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/record/answer-record-rules.test.ts` — comment above line 87; line 129 `});` becomes `}, 30_000);`
- `src/ui/AdvancedDrill.raise.test.tsx` — comment above line 57; line 100 `});` becomes `}, 30_000);` (the inner `});` at line 99 is unchanged)

### Rules
- Only the outermost closer of the named `it` changes. Errors: a run past 30 s still fails with vitest's timeout error.

## 6. Behaviour specification

### SPEC-01: Both heavy tests have a bare 30,000 ms closer and a comment citing the run
- Verifies: AC#1
- Behaviour: Given the two files, When read, Then each has exactly one `}, 30_000);` line closing the named `it`, and a comment line containing `47742207036` directly above that `it`.
- Verification: command (unit) `grep -c "^}, 30_000);" src/core/record/answer-record-rules.test.ts src/ui/AdvancedDrill.raise.test.tsx && grep -B1 "^it('grades every Basic\|^it('50 raise and 50" src/core/record/answer-record-rules.test.ts src/ui/AdvancedDrill.raise.test.tsx | grep -c 47742207036` (expect `1`, `1`, then `2`)

### SPEC-02: Nothing is removed or reduced; test count unchanged
- Verifies: AC#2
- Behaviour: Given `git diff main` on both files, When inspected, Then removed lines are exactly two `});` closers, added lines are exactly two comments and two `}, 30_000);` closers. No `expect`, loop bound, seed or test name changes. The TASK-5.2 unlock is in its state history.
- Verification: command (unit) `git diff main -U0 -- src/core/record/answer-record-rules.test.ts src/ui/AdvancedDrill.raise.test.tsx | grep -E '^[-+][^-+]'` (expect 2 `-` lines `});` and 4 `+` lines as above)

### SPEC-03: Suite still passes under coverage
- Verifies: AC#1, AC#2
- Behaviour: Given the change, When `npm test` runs, Then both tests pass and the test count equals main's.
- Verification: command (unit) `npm test`

### SPEC-04: Main CI is green after merge
- Verifies: AC#3
- Behaviour: Given the merge, When main's CI runs, Then the "Unit tests with coverage" job passes. This cannot be checked pre-merge; the orchestrator proves it by merging and watching CI, as in TASK-1.15.
- Verification: manual (orchestrator merge + CI watch)

## 7. Edge cases
- Slower runner than seen: 30,000 ms is 6x the failing limit. A real hang still fails, at 30 s. Other categories: N/A, test-only timing change.

## 8. Security considerations
N/A. Test-only; no input, dependency or secrets.

## 9. Non-functional
No added runtime; only the limit changes.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — test-only change
- New tests: none. Judge scenario: run `npm test`, then the SPEC-01 and SPEC-02 commands.

## 11. Open questions
- (none)

## 12. Clarifications log
None needed.
