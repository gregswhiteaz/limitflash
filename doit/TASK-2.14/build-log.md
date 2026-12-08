## BUILD

- Added `LICENSE`, the README `## Install the app` section, `"license": "UNLICENSED"` in package.json and package-lock.json, and `tests/docs.acceptance.test.ts` (4 tests). `tests/readme.test.ts` untouched.
- `npx vitest run tests/docs.acceptance.test.ts`: 4 passed.
- Proof: deleted the `npm run preview` table row from README, rerun: 1 failed ("expected [ '`npm run preview`' ] to deeply equal []"), 3 passed; README restored from backup.
- `npm run format`: no further changes. `npm run lint`: pass. `npm run typecheck`: pass.
- `npm test`: 185 files, 823 tests passed, coverage thresholds pass (exit 0).
- `git diff --name-only 1205ef1 -- src e2e tools index.html`: empty.
