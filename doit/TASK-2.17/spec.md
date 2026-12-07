# Spec: TASK-2.17 — See the unselected deck-size choices clearly on the dark theme

Status: READY (approved 2026-12-07)
Task: TASK-2.17 · Parent/epic: TASK-2 · Requirements: n/a (follow-up to TASK-2.15 J-1-01) · Dream: limit-flash

## 1. Summary
On the dark page (#0e0f12) the native deck-size radios on Settings show only a 1 px grey edge around a dark disc. This
task draws the radios with CSS so that each has a ring at least 2 CSS px wide at 3:1 or better against the page, in
Chromium and WebKit alike. The selected radio also shows a filled centre dot, and the 44 × 44 targets stay. The proof
is a pixel sample added to the layout sweep as a new state.

## 2. Scope
- In scope: the `.settings-options input[type='radio']` rules in `src/ui/app.css`, a forced-colors fallback to the
  native radio, and one new `SWEEP_STATES` entry (plus a local pixel helper) in `e2e/layout-sweep.spec.ts`.
- Not doing: no change to `Settings.tsx` markup, `:root` tokens (so the Home snapshot, `src/ui/__snapshots__/home.html`,
  and its pending approval are untouched), other radios/checkboxes (there are none), hover styling, the README, or any
  locked test (the TASK-10.2 "Settings" sweep states and `Settings.acceptance.test.tsx` stay byte-identical). No new
  e2e file and no new dependency.
- Scope budget: files=2, lines=80

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Reuse existing tokens: unselected ring `--text-muted` (#a7aeb8, 8.57:1 on `--bg`), selected ring and dot `--chart-line` (#6ea8ff, 7.95:1). No new token | yes | A new `:root` token would change the Home snapshot and re-open its approval (`src/ui/palette.acceptance.test.tsx:127-157`) | New `--radio-ring` token + snapshot re-approval |
| A-2 | Under `forced-colors: active` the radios fall back to `appearance: auto` | yes | With `appearance: none` Windows high-contrast drops the background dot, so the selected state would vanish (measured in Chromium) | `forced-color-adjust: none` (overrides the user's colours) |
| A-3 | The pixel helper decodes the `locator.screenshot()` PNG in the page with `<canvas>`; no PNG library | yes | Works in both browsers, no new dependency | Add `pngjs` |

## 3. Current system
- `src/ui/Settings.tsx:11-23`: `<fieldset class="settings-options">` with four `<label><input type="radio" name="deck-size">… cards</label>`.
- `src/ui/app.css:8-9`: one `:root` block with `color-scheme: dark`; `:root` tokens at `:10-40`. `src/ui/app.css:842-863`: the `.settings-options` rules; radios are `width: 44px; height: 44px; margin: 0`.
- Measured at 375×667 with the Playwright `Desktop Chrome` (DPR 1) and `Desktop Safari` (DPR 2) devices, sampling the horizontal and vertical mid-lines of each radio at CSS offsets 0.5 and 1.5 px from each edge (contrast vs #0e0f12):
  | Render | unselected, outer px | unselected, 2nd px | unselected centre | selected centre |
  |---|---|---|---|---|
  | Chromium native (today) | 4.85 (#808080) | 1.79 | 1.71 (#3b3b3b disc) | 11.01 |
  | WebKit native (today) | 6.73 | 1.18 | 1.15 | 19.17 |
  | `accent-color: var(--chart-line)` | unchanged in both (affects only the checked fill) | | | |
  | Proposed custom ring (D-1), both browsers | 7.7–8.57 | 8.57 | 1.00 | 7.95 |
  So today's boundary is a 1 px line in both browsers (≥3:1 only on that single pixel); the 2nd pixel fails in both.
- `src/ui/palette.acceptance.test.tsx:63-80` (locked, TASK-2.15): no colour literal outside `:root`, `@media` rules included; `:root` values must be `#rrggbb`. The new rules use only `var(--…)`.
- `e2e/layout-sweep.spec.ts:140-145`: `SweepState { name, open, drillCard?, check? }`; `:2208-2225`: every state runs origin, axe, `expectTouchTargets` (44 × 44), no-horizontal-scroll, then `check`. Full matrix: 2 browsers × 3 viewports (`playwright.config.ts:4,8-17`).
- `e2e/layout-sweep.spec.ts:2148-2185`: TASK-10.2's two Settings states (locked; not edited).
- Existing code to reuse:
  - `e2e/layout-sweep.spec.ts:2149-2155` → the "open Settings from Home" steps, copied into the new state's `open`.
  - `e2e/support/layout.ts:71` `expectTouchTargets` → 44 × 44 check, already run by the sweep loop.
  - `src/ui/palette.acceptance.test.tsx:83-93` → the WCAG 2.x luminance formula (re-implemented in the page-side helper; the test file is locked and not importable from e2e).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Custom-drawn radios: `appearance: none; border-radius: 50%; border: 2px solid var(--text-muted); background: var(--bg)`; `:checked` → `border-color: var(--chart-line); background: var(--chart-line); box-shadow: inset 0 0 0 8px var(--bg)` (24 px dot inside a dark gap) | `accent-color` (no effect on unselected, measured); `color-scheme: light` on radios (white discs, 19:1, but glaring on the dark theme); keep native and close the task (1 px ring already ≥3:1) | Only option that gives a ≥2 px ring in both browsers and looks the same in both; focus ring stays the UA `outline: auto` (measured) | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-2 | "Boundary ≥ 3:1" is checked as: on each unselected radio, the pixels at CSS offsets 0.5 and 1.5 px in from all four mid-line edges are each ≥ 3:1 against #0e0f12 | Only the outermost pixel (passes today, so the test could not fail) | Makes the AC testable and red before the fix in both browsers | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-3 | Proof lives in a new, appended `SWEEP_STATES` entry, so it runs in all 6 projects | A new e2e file (forbidden by caller); editing TASK-10.2's state (locked) | Additive, inherits axe/targets/scroll checks | no | n/a |

## 5. Design

### Files to create / modify
- `src/ui/app.css` — extend `.settings-options input[type='radio']`, add `:checked` rule and an `@media (forced-colors: active)` fallback (~15 lines, comment cites TASK-2.17).
- `e2e/layout-sweep.spec.ts` — append one `SWEEP_STATES` entry "Settings, deck-size radio rings" and a hoisted `radioPixels` helper appended at file end (~60 lines).

### Components, interfaces and data
- CSS (exact):
  ```css
  /* TASK-2.17: drawn radios so the unselected ring is 2 px at 8.57:1 in every browser; the selected one adds a dot. */
  .settings-options input[type='radio'] { flex: none; width: 44px; height: 44px; margin: 0;
    appearance: none; border: 2px solid var(--text-muted); border-radius: 50%; background: var(--bg); }
  .settings-options input[type='radio']:checked { border-color: var(--chart-line);
    background: var(--chart-line); box-shadow: inset 0 0 0 8px var(--bg); }
  @media (forced-colors: active) { .settings-options input[type='radio'] { appearance: auto; } }
  ```
- `async function radioPixels(page: Page, radio: Locator): Promise<{ ring: number[]; centre: number; scale: number }>`:
  takes `radio.screenshot()`, decodes it in the page (`Image` + `<canvas>`), `scale = imageWidth / 44`, `m = floor(22·scale)`;
  `ring` = contrast vs #0e0f12 at device pixels `floor(o·scale)` and `width-1-floor(o·scale)` on row `m` and column `m`,
  for o ∈ {0.5, 1.5} (8 values); `centre` = contrast at (m, m). Contrast is WCAG 2.x, rounded to 2 dp.

### Rules and algorithms
- Worked example (Chromium today, 10-card radio): ring = [4.85×4, 1.79×4] → fails (1.79 < 3). After D-1: [7.81, 7.81, 7.71, 7.71, 8.57×4] → passes.

### Error handling and configuration
- N/A — pure CSS; the helper throws if the screenshot cannot be decoded (test fails).

## 6. Behaviour specification

### SPEC-01: Unselected radios have a ≥ 2 px ring at ≥ 3:1
- Verifies: AC#1
- Behaviour: Given a fresh install, When Settings is opened from Home (20 selected) in any of the 6 projects, Then for each of the 10, 30 and 50 radios all 8 `ring` samples are ≥ 3 and `centre` is < 1.5 (empty disc on the page colour); the state also passes the sweep's axe, 44 px, origin and scroll checks.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Settings, deck-size radio rings passes the layout sweep`

### SPEC-02: Selected radio is marked by a filled dot, not colour alone, and keeps 44 × 44
- Verifies: AC#2
- Behaviour: Given the same screen, Then the 20 radio's `centre` is ≥ 3 while every unselected radio's `centre` is < 1.5, all 8 of its `ring` samples are ≥ 3, and every radio's bounding box is 44 × 44 (±0.5). When the 50 radio is clicked, Then 50's `centre` is ≥ 3 and 20's is < 1.5.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Settings, deck-size radio rings passes the layout sweep`

### SPEC-03: Forced-colors keeps the native radio
- Verifies: AC#2
- Behaviour: Given a Chromium project, When `page.emulateMedia({ forcedColors: 'active' })`, Then each radio's computed `appearance` is `auto` (and `none` after `forcedColors: 'none'`). Skipped in WebKit projects (branch inside `check` on `test.info().project.name`).
- Verification: acceptance `e2e/layout-sweep.spec.ts::Settings, deck-size radio rings passes the layout sweep`

### SPEC-04: Gates and locked tests
- Verifies: AC#1, AC#2
- Behaviour: Lint, typecheck, unit (incl. locked `palette.acceptance.test.tsx`: no colour literal, snapshot unchanged) and the full e2e pass; `git diff` shows only additions in `e2e/layout-sweep.spec.ts`.
- Verification: command `npm run lint && npm run typecheck && npm test && npx playwright test e2e/layout-sweep.spec.ts e2e/smoke.spec.ts && test "$(git diff main -- e2e/layout-sweep.spec.ts | grep -c '^-[^-]')" = 0`

## 7. Edge cases
- Keyboard focus: UA `outline: auto` still applies with `appearance: none` (measured: Chromium 1px auto, WebKit 3px auto); covered by axe in SPEC-01, no extra item.
- Windows high contrast: SPEC-03. Device pixel ratio 1 and 2: the helper scales (SPEC-01). Viewports 320–1440: sweep loop.
- Empty / invalid input, concurrency, storage failure: N/A — CSS only; storage paths unchanged.

## 8. Security considerations
N/A — CSS and a test; no input, no dependency, no network.

## 9. Non-functional
- Contrast: unselected ring 8.57:1, selected ring/dot 7.95:1 vs `--bg` (target ≥ 3:1, WCAG 1.4.11). Targets 44 × 44 CSS px. The new sweep state adds 4 element screenshots per project (light; no `30_000` timeout needed).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview`, open `/limitflash/#/settings` in Chromium and WebKit
- New tests: `e2e/layout-sweep.spec.ts` state "Settings, deck-size radio rings" → SPEC-01, 02, 03. Red first: before the CSS change the 1.5 px samples are 1.79 (Chromium) and 1.18 (WebKit).
- Judge scenario: build + preview; in Chromium and WebKit at 375×667 open Home → Settings; the three unselected radios show a clear grey ring, 20 shows a blue ring with a blue dot; click 50 and the dot moves; Tab to the group and see a focus ring.

## 11. Open questions
None — Q-1 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-2.17/qa.md`.
