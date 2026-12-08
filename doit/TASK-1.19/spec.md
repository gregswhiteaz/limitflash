# Spec: TASK-1.19 — Make the base-path Basic drill e2e wait for Continue focus before pressing Enter

Status: READY (approved 2026-12-08)
Task: TASK-1.19 · Parent/epic: TASK-1 (Trust every answer to the chart) · Requirements: n/a (infra follow-up) · Dream: limit-flash

## 1. Summary
CI run 47994602811 failed once in webkit-375x667 at `e2e/pages-base-path.spec.ts:86`: after a bare
`page.keyboard.press('Enter')` the feedback status was still shown. The journey waits only for Continue to be
visible (`:84`), while focus moves to Continue in a `useEffect` (`src/ui/Feedback.tsx:86-88`) and the document Enter
listener is also attached in a `useEffect` (`:107-124`). This story makes the journey assert that Continue is
focused before it presses Enter. The change is test-only and only adds an assertion.

## 2. Scope
- In scope: one added `toBeFocused()` assertion on Continue in `e2e/pages-base-path.spec.ts`, before the second
  `page.keyboard.press('Enter')`.
- Not doing:
  - No `src/` change. See D-2 for why this is not a user-visible bug.
  - No edits to other e2e specs. All other Continue presses use `locator.press('Enter')`, which focuses Continue
    itself, or wait for focus first. See §3.
  - No CI or workflow change, and no new repeat or slow test. The 50x repeat is a one-off command run by the
    builder and the judge (Lean CI and the opt-in slow-tests rule).
  - No removed, relaxed or reordered assertion, and no added timeout or retry.
- Scope budget: files=1, lines=6

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Keep the existing `toBeVisible()` on Continue and add `toBeFocused()` straight after it, using a `continueButton` const for the locator. | yes | This adds a check and removes none. A focused element is necessarily attached, so the visible check is kept only for clarity. | Replace `toBeVisible()` with `toBeFocused()`. Rejected because the brief says nothing may be weakened. |
| A-2 | AC#2's "parallel load" means Playwright's default worker count with `fullyParallel: true` (`playwright.config.ts`), and running the whole file, so both tests in it repeat 50 times side by side. | yes | This uses the same parallelism as CI's `npm run e2e`, with no special flags. | `--workers=1` gives no load. A fixed high `--workers` depends on the machine. |

## 3. Current system
- `src/ui/Feedback.tsx:86-88`: `useEffect` focuses Continue on mount. `:107-124`: `useEffect` attaches the document
  keydown handler for Enter and Space. That handler ignores events whose target is a control (`:118`). Continue
  has no handler of its own: its native click bubbles to the section's `onClick` (`:99-105`, `:129-133`), so Enter
  on a focused Continue continues without depending on the second effect.
- The two effects belong to the same component and are flushed together. So once Continue is observed focused,
  the keydown listener is attached too. Waiting for focus therefore waits for "the handler to be ready" in both
  senses of AC#1.
- `e2e/pages-base-path.spec.ts:81-87` is the only Continue press that uses a bare `page.keyboard.press('Enter')`
  with no focus precondition. Other e2e files checked:
  - `basic-drill-seed:90`, `deck-retry:76`, `deck-resume:57`, `deck-end:63`, `deck-storage:49`,
    `deck-summary:90`, `offline-journey:40,114` all use `getByRole('button', { name: 'Continue' }).press('Enter')`.
    The locator press focuses Continue before sending the key, and the native click reaches the section's
    `onClick`, which exists from the first commit. These have no race and are not changed.
  - `layout-sweep.spec.ts:2465-2470` tabs until Continue is `document.activeElement`, asserts that, then presses
    Enter. This already waits for focus.
  - `deck-end.spec.ts:77` presses Enter on the focused "Deck complete" heading (asserted at `:71`). It is not a
    Continue press.
- Locked-test owners of `e2e/pages-base-path.spec.ts` (from `doit/*/state.json` `locked_tests`): **TASK-2.2,
  TASK-4.1, TASK-6.1**. None of their hashes matches the current file (`ec9a8843…`), because TASK-7.7 also edited it
  (`git log`). The edit here only adds an assertion.
- Tests: `npm run e2e` = `playwright test`, run against the production build served at `localhost:4173/limitflash/`
  (`playwright.config.ts` webServer), with projects `{chromium,webkit}-{375x667,…}`, `fullyParallel: true` and
  `retries: 0`.
- Existing code to reuse:
  - `@playwright/test` `expect(locator).toBeFocused()`, already used in `e2e/deck-end.spec.ts:71`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Fix by asserting `toBeFocused()` on Continue before the bare Enter. | (a) `continueButton.press('Enter')`, which focuses Continue itself. This would hide a focus regression and would no longer check that focus lands on Continue by itself, so the keyboard journey would be weaker. (b) A sleep or retry, which is banned. | Makes the precondition explicit. It also turns any future focus failure into a clear "not focused" error instead of a status-count mismatch. | no | n/a |
| D-2 | Product code is unchanged; this is not treated as a user-visible bug. | Move the focus and listener into `useLayoutEffect`. | React 19 flushes the passive effects of a sync-lane (discrete-event) update at the end of that same commit (`node_modules/react-dom/cjs/react-dom-client.production.js:13204`: `0 !== (pendingEffectsLanes & 3) && flushPendingEffects()`). An answer chosen by click or key is a discrete event, so by the time Continue can be painted, focus and the listener are already in place. A person cannot press Enter between these steps. Playwright can only do so in theory, between the DOM commit and its next poll. Changing product code here would be a speculative fix. See the note in §11. | no | n/a |

## 5. Design

### Files to create / modify
- `e2e/pages-base-path.spec.ts` — add the focus wait before the second Enter (about 3 changed lines).

### Components, interfaces and data
- Lines 84-85 become:
  ```ts
  const continueButton = page.getByRole('button', { name: 'Continue' });
  await expect(continueButton).toBeVisible();
  await expect(continueButton).toBeFocused();
  await page.keyboard.press('Enter');
  ```
  Every other line of the file stays byte-identical.

### Rules and algorithms
- N/A.

### Error handling and configuration
- If focus never reaches Continue, the test fails at `toBeFocused()` within the default expect timeout. That is
  the intended signal.

## 6. Behaviour specification

### SPEC-01: The journey waits for Continue focus before Enter, with no assertion weakened
- Verifies: AC#1
- Behaviour: Given the base-path Basic drill journey has answered Premium with Enter, When it is about to press Enter
  to continue, Then it first asserts that Continue is visible and focused, and afterwards still asserts status
  count 0 and the buttons `['End deck', 'Premium', 'Strong', 'Playable', 'Speculative', 'Trash']`. `git diff` of
  the file shows only added lines plus the `getByRole('button', { name: 'Continue' })` locator moved into a const.
  No `expect` is removed or relaxed, and no timeout, retry or `test.fixme`/`skip` is added.
- Verification: acceptance `e2e/pages-base-path.spec.ts::picking Basic drill under /limitflash/ deals a card, grades a pick and Back to Home returns`

### SPEC-02: 50 repeats in WebKit under parallel load all pass
- Verifies: AC#2
- Behaviour: Given the fixed journey, When the whole file runs 50 times per test in webkit-375x667 with the default
  parallel workers, Then the run reports 100 passed, 0 failed and 0 flaky.
- Verification: command `npx playwright test e2e/pages-base-path.spec.ts --project=webkit-375x667 --repeat-each=50`
  (one-off run by the builder and the judge. It is not added to CI or npm scripts.)

## 7. Edge cases
- Focus never lands on Continue (a regression in `Feedback.tsx:86-88`): the test fails at `toBeFocused()`. This
  is intended (SPEC-01).
- Concurrency/load: covered by SPEC-02.
- Empty input, invalid input, permissions, dependency failure: N/A, because this is a test-only change.

## 8. Security considerations
N/A. The change is test-only, with no new dependency, no input, and no secrets.

## 9. Non-functional
- The suite's run time does not change measurably: one extra auto-waiting assertion that is normally already
  satisfied.

## 10. Test plan
- Test command: `npm test && npm run e2e`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — test-only change; the user journey itself is unchanged.
- New tests: none. One assertion is added to the existing test (SPEC-01).
- Judge scenario:
  1. Run the SPEC-02 command and expect 100 passed.
  2. Optional holdout to show the new assertion can fail: in a scratch copy, comment out
     `continueRef.current?.focus()` (`src/ui/Feedback.tsx:87`). Run the journey in webkit-375x667 and confirm it fails
     at `toBeFocused()`, then revert.

## 11. Open questions
- None.
- Note for the caller (not blocking): given D-2, the effect race may not be the real cause of the single CI
  failure. 300 local repeats did not reproduce it. If it recurs after this change, the failure will now show at
  `toBeFocused()` (focus problem) or at `toHaveCount(0)` with Continue focused (Enter really lost), which narrows
  the cause.

## 12. Clarifications log
See `doit/TASK-1.19/qa.md`.
