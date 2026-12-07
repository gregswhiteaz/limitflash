# Fix brief — TASK-7.5 (recorded deviation from locked spec, autopilot)

## DEV-1 (resolves blocked.json SPEC-05 / R3)
R3 (Q-5) gave the retry list `class="wrong-cards retry-cards"`. Locked re-pin files select Wrong rows with `ul.wrong-cards li`
(src/ui/deck-summary.acceptance.test.tsx:116, e2e/deck-summary.spec.ts:116), so retry rows would be counted as Wrong rows.
Decision (builder's option a, auto-accepted): the retry list is `<ul class="retry-cards">` WITHOUT `wrong-cards`; add `.retry-cards`
to the existing `.wrong-cards` CSS rules so it looks the same. SPEC-19's selectors (`ul.wrong-cards:not(.retry-cards) li`,
`ul.retry-cards li`) still work. Locked selectors stay unchanged. Reviewers and judge: judge this deviation on substance.
