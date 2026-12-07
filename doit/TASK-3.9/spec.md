# Spec: TASK-3.9 — Open the Basic and Advanced drills without doing any lesson

Status: READY (approved 2026-12-07)
Task: TASK-3.9 · Parent/epic: TASK-3 (Learn the chart) · Requirements: REQ-014.1, REQ-010.4 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
A guard story with no production change. The app already lets a fresh install open both drills (nothing in
`src/ui/BasicDrill.tsx`, `src/ui/AdvancedDrill.tsx` or `src/ui/App.tsx` reads lesson ticks). This task adds one
e2e journey, run in Chromium and WebKit, that would fail if a lesson lock, gate or prompt were ever put in front of
the Basic or Advanced drill. The journey starts on a fresh install with Learn marked "Start here", answers a Basic
card, goes back, and answers a level-1 Advanced card.

## 2. Scope
- In scope:
  - New e2e journey `e2e/drills-without-lessons.spec.ts` (one `test`), covering AC#1, AC#2 and AC#3.
- Not doing:
  - Any change under `src/`, `README.md`, CSS, routes, storage or CI config. No production change is expected.
    If the journey fails on the current app, that is a real bug: report it, and don't widen this task.
  - Focus drill guard (REQ-014.1 Focus part) [E03-S11, ships in M3].
  - New `SWEEP_STATES` entries or axe and layout checks. No screen or control is new or changed. The drill
    screens are already swept: "Advanced drill card" and "Advanced drill answered"
    (`e2e/layout-sweep.spec.ts:671-703`), plus the existing Basic drill states.
  - Any edit to a locked test (`e2e/start-here.spec.ts`, `e2e/smoke.spec.ts`, `e2e/deck-storage.spec.ts`,
    `e2e/deck-end.spec.ts`, `e2e/layout-sweep.spec.ts` and others).
  - A second journey, a new npm script, a CI job, a slow test or a dependency.
- Scope budget: files=1, lines=90   (the new e2e spec, ~70 lines)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The Advanced leg runs in the same journey, after the Basic answer, so the store holds one `basic` answer record. That still counts as "fresh install, no lesson completed" for AC#2: no lesson tick exists, and levels ignore answers whose mode isn't `advanced` or `focus` (`src/core/level/level.ts:52`), so only level 1 is unlocked. A truly fresh Advanced open from Home is also exercised by the locked sweep state "Advanced drill answered" (`e2e/layout-sweep.spec.ts:688-703`; each Playwright test gets a new context) | yes | One journey under Lean CI, as briefed | A second `test` that opens Advanced first on its own fresh context (~+20 lines, one more browser start per project) |
| A-2 | "No prompt or block about lessons" is asserted as follows. After one click on the Home link, the drill's card is the screen shown: URL hash `#/basic` or `#/advanced`, h1 "Basic drill" or "Advanced drill", 2 hole cards, and every answer button enabled. There is no element with role `dialog` or `alertdialog` and no `<dialog>` element. `#app-root` text doesn't match `/lesson/i`. Learn is never opened. A lock, gate, interstitial, modal or "do a lesson first" message would break at least one of these | yes | Observable, browser-independent, and no current drill text contains "lesson" (grep of `src/ui/BasicDrill.tsx`, `AdvancedDrill.tsx`, `Feedback.tsx`, `deck-view.tsx`, `TableDiagram.tsx` and `src/core/reason/` finds only the `lessonId: null` record field, which isn't rendered) | Also match `/lock/i`. Rejected: it's fragile and adds nothing the role and URL checks don't already catch |
| A-3 | A "level 1 Advanced card" is shown by its unopened situation. The action line (`[data-part="action-line"]`) matches `/^(You're first to act|Folded to you)\. You're on the (UTG|UTG\+1|MP|LJ|HJ|CO|BTN|SB)\.$/`, and no `[data-action]` marker other than `fold` exists. Level 1 = `unopened` only (`src/core/level/level.ts:8-15`); an unopened prior is folds only, so `actionLine` returns one of those two openers (`src/core/prior-action/action-line.ts:13-23`); BB is not an unopened spot (`src/core/deal/advanced-card.ts:20`) | yes | Uses only rendered text and attributes; holds for any random seed, so the clock doesn't need fixing | Fix the clock and assert one exact card (brittle against deal changes) |

## 3. Current system
- Playwright runs every `e2e/*.spec.ts` at 375×667 in Chromium and WebKit, and only smoke and the sweep at the
  other viewports (`playwright.config.ts:3-33`). `use.baseURL` is `http://localhost:4173` and service workers
  are blocked (`playwright.config.ts:41-44`). Each test gets a new browser context, which is a fresh install: an
  empty IndexedDB.
- Routes: Learn `#/learn`, Basic drill `#/basic`, Advanced drill `#/advanced` (`src/ui/routes.ts:17-21`). Home is
  `nav[aria-label="Activities"]` with those three links. The Learn link's description is "Start here" on a fresh
  install (TASK-3.5).
- Basic card: h1 "Basic drill" (`src/ui/BasicDrill.tsx:89`), `ul[aria-label="Hole cards"]`, and a `role="group"`
  labelled "Which tier is this hand?" with 5 buttons Premium, Strong, Playable, Speculative, Trash
  (`src/ui/BasicDrill.tsx:155-167`, `src/core/tier/tier.ts:10-16`). Answering shows `role="status"` feedback.
- Advanced card: h1 "Advanced drill", a group "Your action" with the legal answers (3 for an unopened spot:
  Fold, Call, Raise), and `[data-part="action-line"]` (`src/ui/AdvancedDrill.tsx:53-87`). The first card is
  `dealLevelCard(random, unlockedLevels(answers))` (`src/ui/AdvancedDrill.tsx:229`).
- The back link "Back to Home" is in `src/ui/App.tsx:25`.
- Existing coverage, cited rather than duplicated:
  - AC#1 (partly): `e2e/start-here.spec.ts:18-46` (locked, TASK-3.5). A fresh install shows "Start here"; it
    opens Basic drill from Home and answers Premium with `press('Enter')`, and feedback shows. It does not assert
    that no lesson prompt appears.
  - AC#2 (partly): `e2e/layout-sweep.spec.ts:671-703` (locked). Fresh context; it opens Advanced drill from Home,
    sees 3 answer buttons and answers Raise. It doesn't check the level or the absence of a prompt, and it is a
    layout state, not a behaviour guard.
  - `e2e/deck-storage.spec.ts`, `e2e/deck-end.spec.ts` and `e2e/smoke.spec.ts` open Basic from Home or check Home
    links, but they assert nothing about lessons.
  - None proves AC#3. So the new journey restates AC#1 and AC#2 next to AC#3 as one explicit guard: about 15
    lines of overlap.
- Existing code to reuse:
  - `e2e/support/layout.ts:123-135` `recordRequestOrigins` / `expectOnlyOrigin` → the same-origin check (DoD#6).
  - `e2e/start-here.spec.ts:7-10` → the locator pattern for the Activities nav, the Learn item and "Start here"
    (copy the pattern; don't import from a spec file).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Test-only. One new e2e file with one journey; no production change | Unit tests on `App`; editing `start-here.spec.ts` | Lean CI; the ACs ask for e2e in both browsers; locked files stay untouched | no | n/a |
| D-2 | Answers are given with `locator.press('Enter')` | `click()` | Matches `e2e/start-here.spec.ts:31` and `e2e/deck-storage.spec.ts:45`, and works around tap guards | no | n/a |

## 5. Design

### Files to create / modify
- `e2e/drills-without-lessons.spec.ts` — create: SPEC-01 (acceptance; locked after the first green build).

### Components, interfaces and data
One `test('a fresh install opens Basic and Advanced drills from Home with no lesson prompt, and both cards can be answered', …)`.
A local helper `expectNoLessonGate(page, name)` asserts the A-2 checks:
- `page.getByRole('dialog')` and `page.getByRole('alertdialog')` have count 0;
- `page.locator('dialog')` has count 0;
- `page.locator('#app-root')` does not have text matching `/lesson/i`.

Each check carries `name` as its message. Journey steps:
1. `recordRequestOrigins(page)`, then `page.goto('/')`. The h1 "LimitFlash" is visible. In the Activities nav,
   the Learn list item shows "Start here" (exact) and the Learn link's accessible description is "Start here".
2. Click the "Basic drill" link. The URL ends with `#/basic`; the h1 is "Basic drill"; there are 2
   `ul[aria-label="Hole cards"] [data-card]`; the tier group has 5 buttons, each enabled. Then
   `expectNoLessonGate(page, 'Basic drill first card')`.
3. Press Enter on the "Premium" button. `role="status"` is visible. Then `expectNoLessonGate` again.
4. Click "Back to Home"; the h1 "LimitFlash" is visible.
5. Click the "Advanced drill" link. The URL ends with `#/advanced`; the h1 is "Advanced drill"; there are 2 hole
   cards; the "Your action" group has 3 enabled buttons. The action line matches the A-3 regex, and
   `[data-action]:not([data-action="fold"])` has count 0. Then `expectNoLessonGate(page, 'Advanced drill first card')`.
6. Press Enter on the "Raise" button. Raise has `aria-pressed="true"` and `role="status"` is visible.
7. `expectOnlyOrigin(origins, 'http://localhost:4173', 'drills without lessons journey')`.

### Rules and algorithms
N/A. There is no logic, only assertions.

### Error handling and configuration
N/A.

## 6. Behaviour specification

### SPEC-01: E2E — on a fresh install with Learn marked "Start here", Basic and level-1 Advanced cards open from Home with no lesson gate and can be answered
- Verifies: AC#1, AC#2, AC#3, DoD#1, DoD#6
- Behaviour: Given a fresh browser context (empty IndexedDB, no lesson tick) in Chromium and in WebKit at
  375×667, When the learner opens Home, Then Learn shows "Start here". When they then pick Basic drill, Then the
  next screen is the Basic card (`#/basic`, h1 "Basic drill", 2 hole cards, 5 enabled tier buttons) with no
  dialog or alertdialog, no `<dialog>`, and no text matching `/lesson/i`. When they press Enter on Premium, Then
  feedback (`role="status"`) shows. When they go Back to Home and pick Advanced drill, Then the next screen is a
  level-1 Advanced card: `#/advanced`; h1 "Advanced drill"; 2 hole cards; 3 enabled buttons in "Your action";
  an action line matching `/^(You're first to act|Folded to you)\. You're on the (UTG|UTG\+1|MP|LJ|HJ|CO|BTN|SB)\.$/`;
  no non-fold action marker; and the same no-gate checks. When they press Enter on Raise, Then Raise is pressed
  and feedback shows. All requests go to `http://localhost:4173` only.
- Verification: acceptance `e2e/drills-without-lessons.spec.ts::a fresh install opens Basic and Advanced drills from Home with no lesson prompt, and both cards can be answered`

### SPEC-02: Static checks, coverage, and no production, screen or README change
- Verifies: DoD#2, DoD#3, DoD#4, DoD#5, DoD#7, DoD#8
- Behaviour: Given the finished change, When the checks run, Then:
  - `npm run lint` and `npm run typecheck` exit 0 with zero warnings;
  - `npm test` passes with the coverage thresholds unchanged (pure modules ≥ 90 % lines, overall ≥ 70 %);
  - `npm run e2e` passes, including the unchanged smoke axe scan and layout sweep;
  - `git diff --quiet <base_commit> -- src README.md e2e/layout-sweep.spec.ts e2e/support` exits 0. No screen,
    control or user-visible behaviour changes, so DoD#4, #5, #7 and #8 need no new sweep entry, axe scan or
    README text.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e && git diff --quiet 3b79e85ca5c818ea9a3bd70ae38669be5bc518fb -- src README.md e2e/layout-sweep.spec.ts e2e/support`

## 7. Edge cases
- Random first card: any Basic hand is fine. Any Advanced level-1 spot satisfies the A-3 regex, so there's no
  seed dependence.
- Tap guard on the first card: answers aren't guarded before the first Continue
  (`src/ui/BasicDrill.tsx:129`), and `press('Enter')` is used anyway (D-2).
- Storage unavailable or unreadable: not a fresh install, so out of scope (TASK-2.7 covers it).
- Concurrency and permissions: N/A.

## 8. Security considerations
N/A. Test-only: no new input, dependency, origin or stored data. The journey asserts same-origin requests.

## 9. Non-functional
The new journey adds 2 tests in total (Chromium and WebKit, 375×667 only), each under 10 s. It is not a slow
test and needs no opt-in.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npx playwright test e2e/drills-without-lessons.spec.ts` (builds and serves the app on port 4173)
- New tests: `e2e/drills-without-lessons.spec.ts` → SPEC-01.
- Judge scenario: run `npm run build && npm run preview -- --port 4173` and open
  `http://localhost:4173/limitflash/` in a private window. Check that Learn shows "Start here". Tap Basic drill:
  a card shows straight away, with no lesson message. Answer it, go Back to Home, tap Advanced drill: an
  unopened card ("You're first to act" or "Folded to you") shows straight away. Answer it.

## 11. Open questions
(none)

## 12. Clarifications log
See `doit/TASK-3.9/qa.md`.
