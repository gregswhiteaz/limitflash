# Fix brief — TASK-1.18 (from branch CI Tooling run 47931407506)

## F-1 (BLOCKER) — added assertion fails on CI because of ANSI colour codes
`tests/tooling/coverage.test.ts`: `expect(met.output).toContain('Test Files  2 passed (2)')` fails on the CI runner. The nested `npm test` output there contains ANSI colour escapes (e.g. `\x1b[2m Test Files \x1b[22m \x1b[1m\x1b[32m2 passed...`), so the plain string never matches. Locally output was uncoloured.

Fix: keep the assertion but match against the output with ANSI escapes removed, e.g. `import { stripVTControlCharacters } from 'node:util';` and `expect(stripVTControlCharacters(met.output)).toContain('Test Files  2 passed (2)');`. Do not change any other assertion. Check the other new/changed assertions in coverage.test.ts and commands.test.ts for the same issue (the pre-existing ones passed on CI, so leave them). Prove it locally with colours forced: `FORCE_COLOR=1 TOOLING_TESTS=1 npx vitest run tests/tooling/coverage.test.ts`, plus without FORCE_COLOR.

Timings on CI were good: coverage 2.3 s, npm-test-fails 1.4 s, excludes 1.7 s (was 272–285 s / 171 s / 86 s).
