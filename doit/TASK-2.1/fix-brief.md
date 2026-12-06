# Fix brief — TASK-2.1 (orchestrator finding after review round 1)

## BLOCKER O-1: Tooling workflow red on the branch (run 47624180766)
`npm run test:tooling` fails locally too: 5 failed / 13 passed (18). Cause: `tests/tooling/support/sandbox.ts` `SANDBOX_FILES` copies app files one by one (`src/main.tsx`, `src/ui/App.tsx`, `src/ui/App.test.tsx`, `e2e/smoke.spec.ts`, `e2e/support/axe.ts`). TASK-2.1 made `App.tsx` import `./Home`, `./routes`, `./app.css` and added `e2e/support/layout.ts`, which are not copied, so every sandbox `npm test`/`npm run e2e` fails with `Cannot find module './Home'`.

Fix (recorded deviation from the locked spec; the file belongs to TASK-1.1 and was unlocked with a reason):
- Copy whole directories instead of single app files: everything under `src/ui/` and `e2e/support/`, plus `src/main.tsx` and `index.html`, so new screens never break the sandbox again. Keep `src/core/**` NOT copied (pure-boundary probes rely on placing their own files there) and keep `e2e/*.spec.ts` other than `e2e/smoke.spec.ts` NOT copied unless a tooling test needs them (layout-sweep must not run inside sandbox e2e checks unless it passes there).
- Do not weaken or delete any tooling assertion.
- Verify: `npm run test:tooling` → 18 passed; `npm test` → 58 passed; lint/typecheck clean; `npm run e2e` unchanged (38 passed, 16 skipped).
- Add the file to changes.md.

## Not sent back
- NIT `e2e/support/layout.ts:93` tuple type — optional, fix only if trivial.
