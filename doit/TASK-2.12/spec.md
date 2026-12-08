# Spec: TASK-2.12 — Tap every control comfortably on an iPhone

Status: READY (approved 2026-12-07)
Task: TASK-2.12 · Parent/epic: TASK-2 · Requirements: REQ-046.4 (REQ-046) · Dream: limit-flash

## 1. Summary
Most of this story already exists. The shared layout sweep runs the 44 × 44 CSS px check (`expectTouchTargets`) on
about 80 hand-registered states, including real drill-card, feedback, summary and resume states. A probe already
shows that a 40 × 40 button fails. What is missing: the sweep's list is hand-written, so nothing visits each
`ROUTES` screen automatically, and no state shows the BB limpers card with Check and Raise. This story adds a small
helper that takes a route table and visits Home plus each screen at 375 × 667. It is proven on the real `ROUTES` and
on stub tables. It also adds the missing Check/Raise state and a guard test listing the AC#4 states.

## 2. Scope
- In scope:
  - `e2e/support/layout.ts`: `expectTouchTargets` returns how many targets it measured. New `routeScreens` and
    `expectTouchTargetsOnScreens` helpers (§5).
  - `e2e/layout-sweep.spec.ts` (LOCKED, 25 owners; additive only): one new `SWEEP_STATES` entry (BB limpers card),
    four new tests (§6), and one line in the header comment.
  - `README.md`: one sentence in "Screens and the layout sweep".
- Not doing:
  - No new e2e file (Lean CI). Everything goes in the shared sweep.
  - No change to any existing `SWEEP_STATES` entry, probe or assertion. No assertion is dropped.
  - No change to `CHART_CELL_EXEMPTION` (TASK-8.2 Q-1, still waiting for the user). See A-1.
  - No new exemption for inline text links. No inline link is under 44 px today (every sweep state passes), so
    the Notes' WCAG 2.5.8 question does not come up.
  - No axe, scroll or fit checks in the route-driven test. `SWEEP_STATES` already runs those on every screen.
  - No app or CSS change. No `src/` change.
- Scope budget: files=3, lines=220   (layout.ts ~55, layout-sweep.spec.ts ~150, README ~4)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The route-driven check keeps TASK-8.2's `CHART_CELL_EXEMPTION`, so `#/chart` passes AC#1 with its grid body cells exempt. If the user rejects TASK-8.2 Q-1, the exemption goes and this test fails on `#/chart` until the grid is redesigned. That belongs to TASK-8.2's follow-up, not this story. | yes | It reuses `expectTouchTargets` unchanged (AC#3 "without any change to the check"). The exemption decision is already open for the user, so it is not asked again. | Fail `#/chart` now (red CI until a redesign); exclude Chart from the route test (breaks AC#1). |
| A-2 | "Home included": the route-driven list is Home (`#/`) followed by every `ROUTES` entry in table order. `RESUME_HREF` (`#/resume`) is not a `ROUTES` entry. Without a stored deck it shows Home. Its real states are already in the sweep ("Home, Resume deck" and "Discard the unfinished deck? question"). | yes | `src/ui/routes.ts:20-29,33`; `src/ui/ResumeDeck.tsx:11-14`. | Add `#/resume` as an extra fixed screen. |
| A-3 | Each real screen is opened with a full page load (`about:blank`, then `<app URL><href>`), and the test waits for the first `#app-root h1` to be visible. | yes | A hash-only change would leave the previous screen's h1 on screen (race). Every route screen renders an h1 once storage loads (`Learn.tsx:44`, `BasicDrill.tsx:138`, `AdvancedDrill.tsx:283`, `FocusDrill.tsx:49`, `Chart.tsx:48`, `Progress.tsx:35`, `Settings.tsx:10`, `Home.tsx:23`). | Wait for the h1 named after the route label (ties labels to headings). |
| A-4 | The route-driven test, the stub-table tests and the registry guard run only in the `chromium-375x667` and `webkit-375x667` projects (`skipOutsideProbeProjects`, `layout-sweep.spec.ts:2822-2829`). | yes | The AC says 375 × 667. It keeps CI lean. | Run them at every sweep width. |
| A-5 | AC#4's "stub states" are met by the real fixture states that later stories already registered (the task Notes say they replace the stubs). The only missing state, a BB limpers card with Check and Raise, is added. A guard test names the AC#4 states so that removing one fails CI. | yes | Real states are stronger than stubs. Adding stub duplicates would cost CI time for no extra proof. | Add separate stub states (duplicates). |

## 3. Current system
- Sweep: `e2e/layout-sweep.spec.ts:143-148` `SweepState`. `:612` `SWEEP_STATES` is a **hand-written** list. No
  entry is derived from `ROUTES`, which is imported only for one Home fixture (`:1364`). `:2805-2821`: each state
  runs origin, axe, `expectTouchTargets`, horizontal-scroll and (if `drillCard`) fit checks, in every project.
- The touch check is `e2e/support/layout.ts:76-109` `expectTouchTargets(page, label)`. It looks at visible elements
  matching `INTERACTIVE_SELECTOR` (`:7-22`), allows a 43.99 tolerance and skips `CHART_CELL_EXEMPTION` (`:28`). Its
  error starts `Touch targets under 44 x 44 CSS px on <label>:` and then lists one `- <tag> "<name>" (<w> x <h>)`
  line per element.
- Existing 40 × 40 probe: `layout-sweep.spec.ts:2853-2868`. It is a single page, not a route table, so it does not
  prove AC#2 by itself. The exemption probe is at `:2930-2951`.
- Probe projects: `layout-sweep.spec.ts:2822-2829` (`chromium-375x667`, `webkit-375x667`). `playwright.config.ts:27-31`
  builds the projects. `:47` sets baseURL `http://localhost:4173`, and the app is served under `/limitflash/`
  (`vite.config.ts:31`).
- The route table is `src/ui/routes.ts:10-29` (`RouteEntry`, `ROUTES`, 7 entries). `hrefFor` is at `:35-37`.
- Stub screens: `src/ui/stub-routes.tsx:4-10` (`SEVEN_STUB_ROUTES`). `e2e/support/home-fixture.ts:10-24` provides
  `screenFixtureHtml` and `homeFixtureHtml`, which server-render with the real app.css.
- AC#4 states already registered (all pass `expectTouchTargets`):
  - Basic card with its 5 answer buttons: "Basic drill card" (`:652`).
  - Advanced card with Fold, Call and Raise: "Advanced drill card" (`:857`, asserts 3 answers) and "Advanced drill
    raise card, longest line".
  - Feedback with Continue: "Basic drill graded" (`:661`) and "Advanced drill answered".
  - Deck summary with its actions: "Deck summary, 20 Wrong Advanced cards, longest rows" (Another deck and Home).
  - Resume prompt with its actions: "Home, Resume deck" (`:1326`) and "Discard the unfinished deck? question"
    (`:1572`, with No, keep it and Yes, discard it).
  - **Missing:** a BB limpers card with Check and Raise. `LAYOUT_FIXTURES['BB limpers']`
    (`src/ui/advanced-fixtures.ts:84`) has Check and Raise (`e2e/advanced-answers.spec.ts:7-21`), but it is not in the
    sweep. `openAdvancedFixture` (`:151-174`) can't be used because it expects 3 answers.
- Tests: `npm run e2e` (Playwright, Chromium and WebKit × 7 viewports for the sweep). `npm test` runs Vitest with
  coverage.
- Existing code to reuse:
  - `e2e/support/layout.ts::expectTouchTargets` → the single measuring rule. The new helper only calls it.
  - `src/ui/routes.ts::hrefFor`, `RouteEntry` → screen URLs and the shape of the stub tables.
  - `e2e/support/home-fixture.ts::screenFixtureHtml/homeFixtureHtml` → render stub screens and the stub Home.
  - `layout-sweep.spec.ts::skipOutsideProbeProjects` → limits the new tests to 375 × 667.
  - `LAYOUT_FIXTURES`, `AdvancedCardView` (already imported, `:24-25`) → the BB limpers state.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Add the route-driven helper to `e2e/support/layout.ts` and its tests to the existing sweep file. | A new `touch-targets.spec.ts` | Lean CI: one shared sweep. | no | n/a |
| D-2 | The helper takes a `visit(page, screen)` callback. The real app opens URLs, and stub tables set server-rendered content. The measuring call never changes. | Render real screens server-side too | Real screens need storage and the router. Stubs aren't in the app bundle. | no | n/a |
| D-3 | The helper visits every screen even after a failure, then throws one error that lists each failing screen. | Stop at the first failure | One CI run names every screen to fix. | no | n/a |
| D-4 | Edits to the locked `e2e/layout-sweep.spec.ts` are additive only (new state, new tests, one comment line). The orchestrator unlocks it under each owner (TASK-10.1, 2.1, 2.10, 2.17, 2.7, 2.9, 3.1, 3.3, 3.5, 3.6, 3.7, 3.8, 4.1, 4.4, 5.8, 6.1, 6.14, 6.2, 6.3, 6.5, 6.6, 7.12, 8.2, 8.3, 8.4) and under TASK-2.12. | — | Established practice for sweep states. No re-pin, and no assertion changes. | no | n/a |

## 5. Design

### Files to create / modify
- `e2e/support/layout.ts` — `expectTouchTargets` returns a count. New `SweepScreen`, `routeScreens`,
  `expectTouchTargetsOnScreens`.
- `e2e/layout-sweep.spec.ts` — BB limpers state, the route-driven test, two stub-table tests, the AC#4 registry
  guard, and a header comment line.
- `README.md` — "Screens and the layout sweep": a new `ROUTES` screen is touch-checked automatically.

### Components, interfaces and data
In `e2e/support/layout.ts`:
```ts
import { hrefFor, type RouteEntry } from '../../src/ui/routes';

export interface SweepScreen { readonly label: string; readonly href: string }
export interface MeasuredScreen extends SweepScreen { readonly targets: number }

/** Home ('#/') first, then each entry in table order: { label: entry.label, href: hrefFor(entry) }. Pure. */
export function routeScreens(routes: readonly Pick<RouteEntry, 'label' | 'path'>[]): SweepScreen[];

/** Returns the number of visible, non-exempt interactive elements measured; throws as today. */
export async function expectTouchTargets(page: Page, label: string): Promise<number>;

/**
 * For each screen in order: await visit(page, screen), then expectTouchTargets(page, `${label} (${href})`).
 * Collects every failure and keeps going. Throws one Error with the failure messages joined by '\n' when any
 * failed; otherwise returns one MeasuredScreen per screen, in order.
 */
export async function expectTouchTargetsOnScreens(
  page: Page,
  screens: readonly SweepScreen[],
  visit: (page: Page, screen: SweepScreen) => Promise<void>,
): Promise<MeasuredScreen[]>;
```
- The Home entry is `{ label: 'Home', href: '#/' }` (`HOME_HREF`, `routes.ts:31`).
- `expectTouchTargets`: the selector, exemption, tolerance and message stay unchanged. Only the return value is
  added. Existing callers ignore it.

### Rules and algorithms
- Real app visit (spec-local `visitApp`): once per test, run `page.goto('/')` and take `appUrl = page.url()`. This
  resolves `/limitflash/`. For each screen: `page.goto('about:blank')`, then `page.goto(new URL(screen.href,
  appUrl).href)`, then `expect(page.locator('#app-root h1').first()).toBeVisible()`.
- Stub visit (spec-local): `href === '#/'` → `page.setContent(homeFixtureHtml(stubTable))`. Any other href →
  `page.setContent(screenFixtureHtml(createElement(entry.Screen)))`, where `entry` is the stub with
  `hrefFor(entry) === href`.
- Stub screens are defined inline in the spec with `createElement`. For example, "Tiny stub" at `/tiny` renders
  `<button style="width:40px;height:40px;padding:0">Tap</button>`. "Stub A" at `/stub-a` renders a 44 × 44 button
  "A". "Stub B" at `/stub-b` renders a `display:block` 48 × 48 link "B".
- Worked example (AC#2): table [Tiny stub] → the screens are Home `#/` and Tiny stub `#/tiny`. Home passes. Tiny
  fails, and the thrown message contains
  `Touch targets under 44 x 44 CSS px on Tiny stub (#/tiny):` and `- button "Tap" (40 x 40)`.
- New state "Advanced drill BB limpers card, Check and Raise" (`drillCard: true`): `setContent(screenFixtureHtml(
  Fragment[back link, AdvancedCardView{card: LAYOUT_FIXTURES['BB limpers']}]))`. It waits for h1 "Advanced drill",
  then asserts that the "Your action" group's buttons have text `['Check', 'Raise']` and that each is visible.

### Error handling and configuration
- A visit that throws (for example, no h1 appears) fails the test with Playwright's error. Wrap it so the message
  starts `Could not open <label> (<href>):` and names the screen.
- There are no new settings.

## 6. Behaviour specification

### SPEC-01: Home and every ROUTES screen meet 44 × 44 at 375 × 667
- Verifies: AC#1, DoD#1, DoD#8
- Behaviour: Given the real app and `ROUTES` (7 entries), When the touch-target e2e runs in a 375 × 667 project,
  Then it visits `['#/', '#/learn', '#/basic', '#/advanced', '#/focus', '#/chart', '#/progress', '#/settings']`
  (derived from `routeScreens(ROUTES)`, not hard-coded), measures at least one target on each, and no visible
  interactive element is under 44 × 44 CSS px (chart-grid body cells exempt, A-1). The test asserts
  `page.viewportSize()` equals `{width: 375, height: 667}`, and that the visited hrefs equal
  `routeScreens(ROUTES).map(s => s.href)`.
- Verification: acceptance `e2e/layout-sweep.spec.ts::touch targets: Home and every route-table screen measure at least 44 x 44 at 375 x 667`

### SPEC-02: A 40 × 40 control on a stub route fails and names the screen and the element
- Verifies: AC#2
- Behaviour: Given a test route table `[Tiny stub (/tiny)]` whose screen has one 40 × 40 button "Tap", When
  `expectTouchTargetsOnScreens(page, routeScreens(table), stubVisit)` runs, Then it rejects with a message
  containing `on Tiny stub (#/tiny)` and `button "Tap" (40 x 40)`, the message does not contain `on Home`, and
  the visit log shows that both `#/` and `#/tiny` were visited.
- Verification: acceptance `e2e/layout-sweep.spec.ts::touch-target route check fails on a 40 x 40 stub control and names the screen and the element`

### SPEC-03: A newly registered stub screen is visited and measured with no change to the check
- Verifies: AC#3
- Behaviour: Given a test route table `[Stub A (/stub-a), Stub B (/stub-b)]` of compliant stubs, When the same
  `expectTouchTargetsOnScreens` and `routeScreens` used by SPEC-01 run, Then it resolves to three entries with hrefs
  `['#/', '#/stub-a', '#/stub-b']` and labels `['Home', 'Stub A', 'Stub B']`, and Stub A and Stub B each report
  `targets === 1` and Home reports `targets >= 2`. Stub A has `order: 2` and Stub B `order: 1`, so the result also
  shows that screens follow table order (Home first), not `order`.
- Verification: acceptance `e2e/layout-sweep.spec.ts::touch-target route check visits and measures every screen in a stub route table`

### SPEC-04: BB limpers card with Check and Raise passes the sweep
- Verifies: AC#4, DoD#5, DoD#8
- Behaviour: Given the fixture BB limpers card (SB completes), When the sweep runs at every project width, Then
  the "Your action" group shows exactly Check and Raise, each visible. Axe reports no violations, every target is
  at least 44 × 44, there is no horizontal scroll, and the card fits 375 × 667.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Advanced drill BB limpers card, Check and Raise passes the layout sweep`

### SPEC-05: Every AC#4 fixture state is registered in the sweep
- Verifies: AC#4
- Behaviour: Given `SWEEP_STATES`, When the guard runs, Then its names include all of: "Basic drill card",
  "Advanced drill card", "Advanced drill raise card, longest line", "Advanced drill BB limpers card, Check and
  Raise", "Basic drill graded", "Advanced drill answered", "Deck summary, 20 Wrong Advanced cards, longest rows",
  "Home, Resume deck" and "Discard the unfinished deck? question". Each of these already runs `expectTouchTargets`
  through the `SWEEP_STATES` loop (`:2805-2821`) at 375 × 667 and the other widths. Any name that is missing is
  listed in the failure.
- Verification: acceptance `e2e/layout-sweep.spec.ts::the drill card, feedback, deck summary and resume states are registered in the sweep`

### SPEC-07: Gates, axe, origins and coverage stay green
- Verifies: DoD#1, DoD#2, DoD#3, DoD#4, DoD#6
- Behaviour: Given the change, When lint, typecheck, unit tests with coverage and the full e2e suite run, Then
  each exits 0 with zero warnings. Coverage thresholds stay as they are (no `src/` change). The only new screen
  state (SPEC-04) passes axe and the origin check in the `SWEEP_STATES` loop. No new request leaves the origin,
  because stub pages are `setContent` without external URLs.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e`

### SPEC-08: README says route screens are touch-checked automatically
- Verifies: DoD#7
- Behaviour: Given README "Screens and the layout sweep", Then it says that the layout sweep opens Home and every
  `ROUTES` screen at 375 × 667 and checks that every control is at least 44 × 44 CSS px, so a new `ROUTES` line is
  covered without editing the sweep.
- Verification: command `grep -n "44 × 44 CSS px" README.md && grep -n "every \`ROUTES\` screen" README.md`

## 7. Edge cases
- A route screen that fails to load or has no h1: the visit error names the screen (§5 Error handling).
- Several failing screens: all are listed in one error (D-3; SPEC-02's visit log shows the run continues past a failure).
- Hidden or zero-size controls are skipped, as today. The existing probe at `:2853` covers this.
- Chart grid cells are exempt (A-1). The existing exemption probe at `:2930` covers this.
- An empty route table gives Home only. This can't occur in the app (`route-table.test.ts`), so it is N/A.
- Duplicate paths are rejected by `routeTableErrors` (`routes.ts:66-92`), so N/A.

## 8. Security considerations
Test-only code. No new input, storage, network or dependency. The stub pages are static `setContent` HTML. N/A.

## 9. Non-functional
- CI cost: three new tests run in 2 projects only (about 8 page loads plus 2 `setContent` runs). The new state
  runs in every sweep project like any other state. The target is under +15 s of e2e wall time.

## 10. Test plan
- Test command: `npm test && npm run e2e`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npx playwright test e2e/layout-sweep.spec.ts --project=chromium-375x667 -g "touch"`
- New tests (all in `e2e/layout-sweep.spec.ts`): the route-table test → SPEC-01; the 40 × 40 stub test → SPEC-02;
  the stub-table visit test → SPEC-03; the BB limpers state → SPEC-04; the registry guard → SPEC-05.
- Judge scenario: run the Run command and see all touch tests pass. Then temporarily cap the Basic drill answer buttons at 30 px high in `src/ui/app.css`, run again, and
  see the route test fail naming `Basic drill (#/basic)` and a `button`. Revert afterwards.

## 11. Open questions
- None.

## 12. Clarifications log
See `doit/TASK-2.12/qa.md`.

### Locked-test edits
`e2e/layout-sweep.spec.ts` is additive only (D-4). There is no re-pin, and no existing assertion changes.
