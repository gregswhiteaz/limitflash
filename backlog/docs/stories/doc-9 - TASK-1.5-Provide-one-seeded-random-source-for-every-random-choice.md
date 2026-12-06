---
id: doc-9
title: 'TASK-1.5: Provide one seeded random source for every random choice'
type: other
created_date: '2026-12-06T07:27:00Z'
updated_date: '2026-12-06T07:27:00Z'
---
# TASK-1.5: Provide one seeded random source for every random choice

Status: Done (pending orchestrator close) · Completed: 2026-12-06 · Epic: TASK-1 — Trust every answer to the chart · Milestone: m-0 · Requirements: REQ-048.3 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Branch: doit/TASK-1.5

## What was asked
As a learner, I want every random choice (suits, spots, hands, prior actions, deck mix) to come from one seeded source so cards and decks are reproducible in tests. ACs: (1) the same seed gives the same sequence, a different seed a different one; (2) picking from the 169 hand classes covers them all; (3) lint fails on `Math.random` or `crypto.getRandomValues` anywhere except the random module. The app seeds it from the clock. Spec: doit/TASK-1.5/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Module at `src/core/random/random.ts`, factory `createRandom(seed): Random` (`nextUint32`, `int`, `pick`); no class exported | yes | `src/core/**` is the pure folder with the 90% coverage gate; an interface lets tests inject a fake | Export a class or move the file |
| A-2 | Lint rule applies to every linted file (src, tests, e2e, configs) | yes | Story says "anywhere except that module"; tests must use fixed seeds | Restrict to `src/**` |
| A-3 | Forbids exactly `Math.random` and any `.getRandomValues` (property form, so `crypto.`/`globalThis.crypto.`/destructuring are caught). `crypto.randomUUID` and `node:crypto` are not forbidden | yes | AC#3 names those two APIs | Add more entries to the rule |
| A-4 | `// eslint-disable` can still bypass the rule; no `noInlineConfig` | yes | Same as every other rule; review catches it | Set `linterOptions.noInlineConfig` |
| A-5 | Seeds are integers 0..4294967295; `createRandom`, `int(n)` (1..2^32) and `pick([])` throw `RangeError` with fixed messages | yes | Same contract as TLH Trainer; silent wrap-around would hide bugs | Clamp or wrap instead |
| A-6 | `clockSeed(nowMs = Date.now())` = `nowMs >>> 0` | yes | Story says seed from the clock; parameter keeps it testable (confirmed by D-2) | Hash the clock or use seconds |
| A-7 | AC#3 is checked by a tooling test (sandbox `npm run lint`), run in the Tooling workflow, not a new CI job | yes | Reuses `runInSandbox`; Lean CI rule | ESLint Node API in the normal suite |

## Clarifications and decisions
Q-1, Q-2 and Q-3 were not answered by the user. They were auto-accepted in autopilot with the recommended option each time (qa.md). The spec header says the same.
- Q-1 / D-1: port TLH Trainer's xoshiro128** seeded via SplitMix32, with exactly uniform `int(n)` (Lemire multiply-shift with rejection), pinned by golden vectors.
- Q-2 / D-2: app seed is `clockSeed()` = low 32 bits of the millisecond clock.
- Q-3 / D-3: same-seed-same-values is a stable contract across releases; the first five `nextUint32` values for seeds 0, 1 and 4294967295 are pinned. The seed is never shown to or entered by the learner.
- D-4: `pick(items)` = `items[int(items.length)]`, one draw. D-5: lint via a `seeded-random-only` block (no `files` key) plus a `seeded-random-source` override for the one file. D-6: AC#2 runs in the normal suite.
- Spec §3 (line 70) still words Q-3 as an open question. Leftover wording only; the spec is locked and §11/D-3 record it as resolved.

## What was built
- `src/core/random/random.ts` (new): `Random` interface, `MAX_SEED`, `isSeed`, `createRandom(seed)`, `clockSeed(nowMs?)`. Same seed gives the same stream; `int(n)` is exactly uniform; `pick(items)` does not mutate the list.
- `eslint.config.js` (modified): exports `SEEDED_RANDOM_FILE`; `no-restricted-properties` for `Math.random` and `getRandomValues` everywhere, switched off for `src/core/random/random.ts` only.
- `README.md` (modified): short "Randomness" section on the source and the lint rule.
- Tests (new): `src/core/random/random.test.ts` (acceptance, AC#1/AC#2), `src/core/random/random-rules.test.ts` (unit), `tests/tooling/seeded-random-lint.test.ts` (acceptance, AC#3).
- Not wired into the app: no caller exists yet. E04-S01 (Basic suits) is the first expected caller via `createRandom(clockSeed())`. No new dependencies.

```ts
const rng = createRandom(clockSeed());
rng.int(6);        // 0..5
rng.pick(handClasses);
```

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1 | `random.test.ts` | PASS | judge round 1 |
| SPEC-02 | AC#2 (all 169 classes reachable) | `random.test.ts` | PASS | judge round 1 |
| SPEC-03 | AC#3 (probes outside the module fail lint) | tooling test, sandbox lint | PASS | judge round 1 |
| SPEC-04 | exempt file passes | tooling test | PASS | judge round 1 |
| SPEC-05..09 | golden vectors, int bounds, uniformity, errors, clockSeed | `random-rules.test.ts` | PASS | 24 asserts |
| SPEC-10, 11 | coverage held, no UI/e2e change, README | full suite | PASS | `random.ts` 100% lines and branches |

- Judge round 1: `npm test` 50 passed (43 existing + 7 new), `test:tooling` 18 passed, lint and typecheck clean, e2e 24 passed. The judge also ran mutations: dropping the override block failed SPEC-04, a seed-ignoring `createRandom` failed SPEC-01/05, and `pick` returning `items[0]` failed SPEC-02/07. A probe `Math.random` in `src/core/probe.ts` failed lint with the rule name and REQ-048.3 text.
- Gates: build run 1 PASS, fix run 2 PASS (338 changed lines). CI run 47622482273 and Tooling run 47622482237, both on 8d6cf33.
- Verdict: PASS, no unproven AC or DoD, no escalations.

## Review
No blocking findings in round 1 (code and security reviewers). Security: no findings.

### Non-blocking review notes (deliberately not fixed)
- MINOR (also judge LOW J-1-01): no test pins `int(n)` outputs, so removing the Lemire rejection loop or using a wrong threshold still passes all tests. SPEC-06 only range-checks and the uniformity test cannot see a bias of about n/2^32. Exactness rests on the port matching TLH.
- NIT: `SEEDED_RANDOM_MESSAGE` in `eslint.config.js` repeats the literal path `src/core/random/random.ts` instead of building it from `SEEDED_RANDOM_FILE`.

## How to try it
`npm test -- src/core/random`, `npm run test:tooling`, `npm run lint`. To see the rule, put `Math.random()` in any `src/core/*.ts` file and run `npm run lint`.

## Run metrics
Questions asked: 0 to the user (3 auto-accepted) · assumptions logged: 7 · review rounds: 1 · judge rounds: 1 · gate runs: 2 · escalations: 0 · send-backs: 0 · changed lines: 338 (6 files).

## Known limitations and follow-ups
- [trainer] Pin a few `int(2**31 + 1)` outputs for a fixed seed (values from TLH `nextIntUnbiased`) in `random-rules.test.ts` so the rejection loop is protected. Owner: none existing; add as an AC on this task's area or fold into the first caller, TASK-1.6.
- [trainer] Wire `createRandom(clockSeed())` where Basic suits are dealt (E04-S01) and Advanced draws (TASK-1.6); both already depend on this source.
- [infra] Build `SEEDED_RANDOM_MESSAGE` from `SEEDED_RANDOM_FILE` (NIT). It would not cause a failure, so it is listed below instead of as a follow-up.

### Not tracked (infra, below the value bar)
- eslint.config.js message hardcodes the module path; no plausible failure.

## Lessons for the factory (proposals — not applied)
- Spec text kept an open-question wording (§3 line 70) after Q-3 was auto-accepted. The spec writer should rewrite question-phrased context once a Q is resolved.
- Tests for "exactly uniform" claims should require at least one pinned output on the rejection path; the reviewer and judge both found this gap only after the build.
