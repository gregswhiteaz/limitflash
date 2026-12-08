# Build log — TASK-3.10

## BUILD
- Appended one independent Focus test (SPEC-01) to `e2e/drills-without-lessons.spec.ts`. It reuses `activities`, `homeHeading`, `holeCards`, `expectNoLessonGate`, `expectAllEnabled` and `recordRequestOrigins`/`expectOnlyOrigin`. The existing test is byte-for-byte unchanged (diff 53 additions, 0 deletions). No `src/` change.
- `npm run build` then `npx playwright test e2e/drills-without-lessons.spec.ts --project=chromium-375x667 --project=webkit-375x667`: 4 passed (2 tests x 2 projects).
- Can-fail check: temporarily added `disabled={level === 1}` to the focus-level radios in `src/ui/FocusDrill.tsx`, rebuilt, and the new test failed in both projects ("Level 1: expected enabled, received disabled"). The TASK-3.9 test still passed. Restored the file from a backup copy (`git diff --quiet -- src` is clean), rebuilt and reran: 4 passed.
- `npm run lint` exit 0, `npm run typecheck` exit 0, `npm run format` no changes, `npm test` 185 files, 823 tests passed.
