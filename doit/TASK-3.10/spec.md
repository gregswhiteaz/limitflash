# Spec: TASK-3.10 — Open the Focus drill without doing any lesson

Status: READY (approved 2026-12-08)
Task: TASK-3.10 · Parent/epic: TASK-3 (Learn the chart) · Requirements: REQ-014.1 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
This is a guard story with no production change. It completes REQ-014.1 for the Focus drill, as TASK-3.9 did for
Basic and Advanced. Nothing in the Focus path reads lesson ticks: `src/ui/FocusDrill.tsx:1-17` imports no lesson
module, and Start is gated only by `hasFocusSpots(unlockedLevels(answers), filter)` (`src/ui/FocusDrill.tsx:83`).
This task adds one e2e journey, run in Chromium and WebKit, that would fail if a lesson lock, gate or prompt were
ever put in front of the Focus chooser or a Focus deck.

## 2. Scope
- In scope:
  - One new `test` appended to `e2e/drills-without-lessons.spec.ts`, the TASK-3.9 REQ-014.1 guard file. It reuses
    that file's helpers. The existing test is left byte-for-byte unchanged (Q-1). It covers AC#1 and AC#2.
- Not doing:
  - Any change under `src/`, `README.md`, CSS, routes, storage or CI config. If the journey fails on the current
    app, that is a real bug: report it, and don't widen this task.
  - Disabling locked levels or showing "No spots" notes. TASK-10.6 owns that, and this test must stay green after it
    ships (A-1).
  - New `SWEEP_STATES` entries, axe or layout checks. No screen or control is new or changed. The chooser and Focus
    card are already swept: "Focus drill chooser", "Focus drill chooser with Start", "Focus drill card, Late +
    Level 2" and "Focus drill feedback, Late + Level 2" (`e2e/layout-sweep.spec.ts:2622-2778`).
  - Any edit to, or dropped assertion in, the existing TASK-3.9 test or any other locked test.
  - A new e2e file, npm script, CI job, slow test or dependency.
- Scope budget: files=1, lines=55   (one appended `test`, about 45 lines)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | AC#2 ("no choice disabled or prompted because of lessons") is asserted only on choices that stay available after TASK-10.6. These are all 5 seat-group radios, "Any unlocked level" and "Level 1", all enabled, and Start enabled for the defaults and for Late + Level 1. On a fresh install level 1 is the only unlocked level, and every group has a level-1 spot. TASK-10.6 only disables locked levels (2-6 here) and the 6 empty combinations, none of which is level 1 (TASK-10.6 description, AC#6). The test also finds no `dialog`/`alertdialog`/`<dialog>` and no text matching `/lesson/i` on the chooser. Levels 2-6 are deliberately not asserted, because their disabling is about levels, not lessons | yes | Robust to TASK-10.6 without a re-pin. A lesson gate would have to disable a level-1 choice or Start, or add a prompt or lesson text, and each of these fails the test | Assert all 7 level radios enabled (breaks when TASK-10.6 ships). Check reason text for levels 2-6 (that text doesn't exist yet) |
| A-2 | "A Focus card is dealt" for Late + Level 1 is shown as follows. h1 is "Focus drill". `.deck-progress` reads "0 / 20". `[data-part="your-seat"]` is "CO (Late)" or "BTN (Late)". The action line matches `/^(You're first to act|Folded to you)\. You're on the (CO|BTN)\.$/`. No `[data-action]` other than `fold` exists. "Your action" has 3 enabled buttons. Level 1 = `unopened` (`src/core/level/level.ts:9-16`), and the openers come from `src/core/prior-action/action-line.ts:22`. Late = CO, BTN (selectors as in `e2e/layout-sweep.spec.ts:2726-2729`) | yes | Rendered text only. Holds for any seed, so the clock isn't fixed | Read the stored answer's `mode: 'focus'` with `readStoredAnswers` (already proven by the TASK-10.1 sweep state) |
| A-3 | "Fresh install with no lesson completed" is proven as TASK-3.9 did it. A new Playwright context, and Learn shows "Start here" on Home (`e2e/drills-without-lessons.spec.ts:33-38`) | yes | Same evidence as the sibling guard | Read IndexedDB for zero ticks |

## 3. Current system
- Playwright runs every non-matrix `e2e/*.spec.ts` at 375×667 in Chromium and WebKit (`playwright.config.ts:4,13-33`).
  Each test gets a new context, which is a fresh install. `baseURL` is `http://localhost:4173` (`playwright.config.ts:47`).
- REQ-014.1 pattern for Basic and Advanced: `e2e/drills-without-lessons.spec.ts:13-18` (`expectNoLessonGate`),
  `:20-25` (`expectAllEnabled`), `:10-11` (`LEVEL_1_LINE`) and `:27-72` (the journey). The search for "lesson" and
  REQ-014 in tests finds no Focus coverage of REQ-014.1. The other REQ-014 hits are REQ-014.3 counting tests.
- AC#1 mapping: the Home link "Focus drill" opens `#/focus`. The chooser has radios named `focus-group` and
  `focus-level`, and a Start button (`src/ui/FocusDrill.tsx:47-88`). Start mounts `AdvancedDecks` with the filter
  (`src/ui/FocusDrill.tsx:46,84`); its h1 is "Focus drill" (see `e2e/layout-sweep.spec.ts:2809-2812`). On a fresh
  install there's no unfinished deck, so there's no discard question. Existing Focus e2e coverage always seeds 50
  Advanced answers and uses Late + **Level 2** (`e2e/layout-sweep.spec.ts:2684-2711`), so no test opens Focus on a
  fresh install. That is the gap.
- AC#2 mapping: all radios render enabled (TASK-10.7 A-3). Start's `disabled` depends only on levels and spots
  (`src/ui/FocusDrill.tsx:83`, `src/core/focus/focus-filter.ts:50-52`). No lesson input exists, and no test
  asserts it.
- Existing code to reuse:
  - `e2e/drills-without-lessons.spec.ts` → `activities`, `homeHeading`, `holeCards`, `expectNoLessonGate`,
    `expectAllEnabled`, and the "Start here" locators (`:7-9,13-25,33-38`).
  - `e2e/support/layout.ts` `recordRequestOrigins` / `expectOnlyOrigin` → the same-origin check (DoD#6). It's
    already imported in the file.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Test-only: a second `test` in the existing REQ-014.1 guard file, which is the story's one journey | (a) Append a Focus leg to the TASK-3.9 test (an edit to a locked test, and the leg would hit the discard question because the Advanced deck is unfinished); (b) a new `e2e/focus-without-lessons.spec.ts` (copies about 25 lines of helpers); (c) a sweep state (runs in 6 projects instead of 2, and the sweep is for layout, not behaviour guards) | The cheapest option: 2 test runs and no copied helpers. All REQ-014.1 guards stay in one file | yes | pending Q-1 |
| D-2 | Answers use `locator.press('Enter')` | `click()` | Matches `e2e/drills-without-lessons.spec.ts:48,67` | no | n/a |

## 5. Design

### Files to create / modify
- `e2e/drills-without-lessons.spec.ts` — modify. Append one `test` (SPEC-01) and a one-line `// TASK-3.10` header
  comment, plus a `LATE_LEVEL_1_LINE` constant. Lines 1-72 stay unchanged apart from the comment.

### Components, interfaces and data
`test('a fresh install opens Focus drill from Home with no lesson prompt, and a Late + Level 1 card can be answered', …)`:
1. `recordRequestOrigins(page)`, then `page.goto('/')`. Home h1 is visible, and Learn shows "Start here" (exact) as
   its text and its accessible description.
2. Click the "Focus drill" link (exact). The URL ends with `#/focus`, and the h1 is "Focus drill".
   `expectNoLessonGate(page, 'Focus drill chooser')`.
3. AC#2 checks: each of `radio` Any, Early, Middle, Late, Blinds (exact), "Any unlocked level" and "Level 1" (exact)
   is enabled. The Start button is enabled with the defaults.
4. Check Late, then Level 1. Start is still enabled; `expectNoLessonGate(page, 'Focus drill chooser, Late + Level 1')`.
5. Press Enter on Start. The h1 is "Focus drill" and `fieldset` has count 0. `.deck-progress` reads "0 / 20". There
   are 2 hole cards. `[data-part="your-seat"]` text is "CO (Late)" or "BTN (Late)". `[data-part="action-line"]`
   matches `LATE_LEVEL_1_LINE`, and `[data-action]:not([data-action="fold"])` has count 0. `expectAllEnabled` runs on
   the "Your action" buttons with count 3. Then `expectNoLessonGate(page, 'Focus drill first card')`.
6. Press Enter on "Raise". It has `aria-pressed="true"`, and `role="status"` is visible.
7. `expectOnlyOrigin(origins, 'http://localhost:4173', 'Focus drill without lessons journey')`.

### Rules and algorithms
N/A. There is no logic, only assertions.

### Error handling and configuration
N/A.

## 6. Behaviour specification

### SPEC-01: E2E — on a fresh install, Focus drill opens with no lesson gate, Late + Level 1 deals a level-1 Late card, and it can be answered
- Verifies: AC#1, AC#2, DoD#1, DoD#6
- Behaviour: Given a fresh browser context (Learn shows "Start here"; there are no lesson ticks and no answers), in
  Chromium and in WebKit at 375×667, When the learner opens Focus drill from Home, Then the chooser (`#/focus`, h1
  "Focus drill") has no dialog, no alertdialog, no `<dialog>` and no text matching `/lesson/i`. All 5 seat-group
  radios, "Any unlocked level", "Level 1" and Start are enabled. When they choose Late and Level 1 and press Start,
  Then a Focus deck card shows: h1 "Focus drill", "0 / 20", 2 hole cards, seat "CO (Late)" or "BTN (Late)", and an
  action line matching `/^(You're first to act|Folded to you)\. You're on the (CO|BTN)\.$/`. There is no non-fold
  marker, there are 3 enabled answers, and there is no lesson gate. When they press Enter on Raise, Then Raise is
  pressed and feedback (`role="status"`) shows. All requests go to `http://localhost:4173` only. Levels 2-6 are not
  asserted (A-1).
- Verification: acceptance `e2e/drills-without-lessons.spec.ts::a fresh install opens Focus drill from Home with no lesson prompt, and a Late + Level 1 card can be answered`

### SPEC-02: Static checks, coverage, and no production, screen or README change
- Verifies: DoD#2, DoD#3, DoD#4, DoD#5, DoD#7, DoD#8
- Behaviour: Given the finished change, When the checks run, Then:
  - lint and typecheck exit 0 with zero warnings;
  - `npm test` passes with the coverage thresholds unchanged;
  - `npm run e2e` passes, including the unchanged smoke axe scan and layout sweep;
  - nothing under `src`, `README.md`, `e2e/layout-sweep.spec.ts` or `e2e/support` changes. No screen, control or
    user-visible behaviour changes, so there is no new sweep entry, axe scan or README text.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e && git diff --quiet fd29124af1d47dc684caf863c17f250a32e5be8a -- src README.md e2e/layout-sweep.spec.ts e2e/support`

## 7. Edge cases
- Random card: any Late level-1 spot (CO or BTN, unopened) satisfies A-2, so there's no seed dependence.
- Discard question: none on a fresh install (no unfinished deck). The new test runs in its own context, so the
  TASK-3.9 test's Advanced deck never reaches it.
- TASK-10.6 shipping later: covered by A-1. Only level-1 and Any choices are asserted.
- Storage unavailable, concurrency, permissions: N/A (not a fresh install, or not reachable).

## 8. Security considerations
N/A. This is test-only, with no new input, dependency, origin or stored data. The journey asserts same-origin
requests.

## 9. Non-functional
This adds 2 test runs (Chromium and WebKit, 375×667 only), each under 10 s. It is not a slow test.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npx playwright test e2e/drills-without-lessons.spec.ts` (builds and serves the app on port 4173)
- New tests: `e2e/drills-without-lessons.spec.ts` (second test) → SPEC-01.
- Judge scenario: run `npm run build && npm run preview -- --port 4173`, then open `http://localhost:4173/limitflash/`
  in a private window. Learn shows "Start here". Tap Focus drill: the chooser shows with no lesson message, and
  Level 1 and Start are enabled. Choose Late and Level 1, then Start. A CO or BTN unopened card shows, with "0 / 20".
  Answer it.

## 11. Open questions
None — Q-1 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-3.10/qa.md`.
