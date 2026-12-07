# Spec: TASK-2.15 — See LimitFlash in TLH Trainer's colours and type

Status: READY (approved 2026-12-07)
Task: TASK-2.15 · Parent/epic: TASK-2 (Launch and choose) · Requirements: REQ-050.1, REQ-049.1 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4) · Dream: limit-flash

## 1. Summary
Every screen switches from the browser's default light look to TLH Trainer's dark palette and `system-ui, sans-serif`
font stack. Every colour in the app becomes a named token in one `:root` block at the top of `src/ui/app.css`. That
includes the TLH palette, the grade badges (TASK-6.2), the chart action colours (TASK-8.1) and the tier colours
(TASK-8.4). Every rule then refers to colours only through `var(--…)`. The badge, action and tier hues stay as they
are because they already pass AA on their own cells. A Home file snapshot, contrast checks and a font scan of the
production build make the change verifiable.

## 2. Scope
- In scope: the `:root` token block; dark page background, text colour and `color-scheme: dark`; controls, links,
  the table diagram, the chart grid marks, the tier swatches, the mastery table and the deck chart restyled through
  tokens; a Home snapshot; a font scan of the build; README.
- Not doing: a light mode or theme toggle (TLH is dark-only); new hues for the grade badges, action cells or tiers
  (unchanged values, see Q-2); the logo (REQ-050.3) and motion (REQ-050.4); the card art in `src/ui/cards/card-art.ts`
  (TLH's own card colours, pinned by TASK-4.3's snapshot); TLH's layout, spacing or font sizes; a CSP `font-src`
  change (`default-src 'self'` already blocks fonts from other origins, `tools/privacy/csp-plugin.ts`); new e2e
  files; layout-sweep edits; Playwright PNG baselines or CI/workflow changes (unless Q-1 picks them).
- Scope budget: files=10, lines=420   (app.css ~90 changed; DeckChart.tsx ~3; palette.acceptance.test.tsx ~190; home.html snapshot ~60; Feedback.grades.test.tsx ~8; AdvancedDrill.chart.acceptance.test.tsx ~4; privacy-build.acceptance.test.ts ~25; smoke.spec.ts ~22; README ~14; .prettierignore 1)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The "palette token file" is `src/ui/app.css`. Every token sits in one `:root` block, the first rule after the `*` box-sizing rule. The two existing `:root` blocks (`app.css:9-13`, `16-22`) merge into it | yes | It is the only CSS file. The e2e fixtures inline only app.css (`e2e/support/home-fixture.ts:7-17`). The locked TASK-8.1 test reads the first `:root` block (`src/ui/Chart.acceptance.test.tsx:206`). A separate `palette.css` would break both and need sweep edits | New `src/ui/palette.css` imported by `main.tsx` plus fixture and test re-pins |
| A-2 | Token names: `--bg --text --text-muted --surface --border --felt --rail` (TLH palette), plus `--control-border --link --chart-line --ink-light --ink-dark --cell-focus --grade-correct --grade-acceptable --grade-wrong`. The `--action-*` and `--tier-*` names stay | yes | Short and semantic. TLH has no named tokens (`limitholdem/src/ui/styles.css:1-6` uses raw values). Existing names are pinned by locked tests | TLH-style `--tlh-*` prefix |
| A-3 | The AC#2 check is a new test appended to `e2e/smoke.spec.ts`, which runs in all six projects (`playwright.config.ts:4`). It reads `getComputedStyle(document.body)` | yes | No new e2e file. Smoke already owns the "app shell" checks (`e2e/smoke.spec.ts:6-37`) | A `check` added to the sweep's Home state |
| A-4 | The AC#4 build scan is a new `it` appended to the existing `describe` in `tests/privacy/privacy-build.acceptance.test.ts`. It reuses that file's single production build | yes | A second build would add ~30 s to every `npm test` (slow-tests rule) | A new test file with its own build |
| A-5 | The Home snapshot keeps only the app.css rules that apply to Home: `:root`, plus any rule with a selector that matches an element of the rendered Home. `@media` blocks are left out because Home has none | yes | Embedding all of app.css would break the snapshot whenever any other screen's CSS changes | Embed all of app.css (churn); markup only (no colours) |
| A-6 | Disabled buttons (StorageGate, `src/ui/StorageGate.tsx:112`) show `--text-muted` text | yes | Explicit button colours would otherwise hide the disabled state. #a7aeb8 on #1a1d22 is 7.56:1 | `opacity: 0.6` |
| A-7 | Contrast is computed in the test with the WCAG 2.x relative-luminance formula, in a helper local to the test file | yes | Only tests need it, so it adds no coverage weight to `src`. axe in the sweep checks the rendered result as well | A `src/ui/contrast.ts` module |

## 3. Current system
- Styles: one stylesheet, `src/ui/app.css` (821 lines), imported by `src/main.tsx:8`. Today only the grade badges
  (`app.css:192-205`), the chart actions (`:9-13`, `:586-600`) and the tiers (`:16-22`, `:602-631`) are coloured.
  Every other screen uses browser defaults (white page, black text, blue links, light native buttons). `body` already
  sets `font-family: system-ui, sans-serif` (`app.css:24-27`).
- Every hard-coded colour today (all of them must become `var(--…)`):
  - app.css: `#b42318 #1d6b3a #dfe2e6` (:10-12); tiers (:17-21); badge `#ffffff` text (:192) and backgrounds
    (:196, :200, :204); `.seat` `Canvas`/`CanvasText` (:469-470); cell border `#ffffff` (:572); action text
    `#ffffff #ffffff #14171c` (:588, :594, :599); tier text (:606, :612, :618, :624, :630); swatch border `#14171c`
    (:697); highlight outline `#14171c` (:702); selected ring `#14171c` (:740); cell focus `#1a5fb4` (:744);
    mastery border `#dfe2e6` (:775).
  - `src/ui/DeckChart.tsx:40` gridline `stroke="#dfe2e6"`; `:53,:58` line and dots `var(--tier-strong)`.
  - Unchanged on purpose: `src/ui/cards/card-art.ts:8-9,52` (card art, see Not doing); `tools/pwa/install-plugin.ts:7-9`
    (icon colours, already TLH: `#2f6b4f`, `#f2f3f5`, manifest `#0e0f12`).
- TLH source: `limitholdem/src/ui/styles.css:1-6` (`color-scheme: dark; background #0e0f12; color #f2f3f5;
  font-family system-ui, sans-serif`), surface `#1a1d22` with border `#343a43` (`:84-86`), muted `#a7aeb8` (`:58`),
  outline button border `#4a515c` (`:626-633`), trend chart baseline `#343a43` and line `#6ea8ff` (`:2025-2039`). TLH
  uses the same review badge fills `#a3151c #9a5b00 #2f6fe0` with white text (`:1490-1499`). `src/ui/theme.ts:4-6`
  has felt `#2F6B4F` and rail `#24543E`.
- Locked tests that read app.css colours:
  - `src/ui/Feedback.grades.test.tsx:131-142` (TASK-6.2) pins the literal badge hexes → re-pin.
  - `src/ui/AdvancedDrill.chart.acceptance.test.tsx:159-166` (TASK-6.4, TASK-1.17) pins `outline: 3px solid #14171c` → re-pin.
  - `src/ui/Chart.acceptance.test.tsx:190-211` (TASK-8.1) reads `background: var(--action-*)` and the first
    `:root` block. Under A-1 it passes unchanged.
  - `src/ui/Chart.tiers.acceptance.test.tsx:104-148,183` (TASK-8.4) reads `var(--tier-*)` and any `:root`. Passes unchanged.
  - `e2e/layout-sweep.spec.ts` resolves the action and tier tokens against cell backgrounds (`:1502-1520`,
    `:1845-1870`, `:1941-1965`) and checks three distinct badge backgrounds (`:226-252`). Passes unchanged.
- Layout sweep: every screen and state is already registered (`e2e/layout-sweep.spec.ts:537` onward, Home at `:539`).
  It runs axe (including `color-contrast`) in Chromium and WebKit at three viewports (`playwright.config.ts:13-33`).
  That makes it the contrast safety net for every state the restyle touches.
- Snapshot precedent: TASK-4.3 D-2/Q-2 (`doit/TASK-4.3/spec.md:88`, `doit/TASK-4.3/qa.md`) chose a Vitest
  `toMatchFileSnapshot` of an SVG (`src/ui/cards/PlayingCard.test.tsx:111-121`) over Playwright PNGs. The SVG is the
  same on every OS, `npm test` checks it in CI, and the user's approval is recorded as pending. Docker is not
  installed on the dev Mac (checked: `which docker` finds nothing), so Linux PNG baselines can't be made locally.
- Tests: `npm test` = Vitest with coverage, node environment by default, happy-dom per file through the
  `// @vitest-environment happy-dom` docblock (`src/ui/Feedback.grades.test.tsx:1`). happy-dom's `import.meta.url` is
  not a file URL (`Feedback.grades.test.tsx:130`), so read `src/ui/app.css` with `readFileSync` from the repo root.
- Existing code to reuse:
  - `src/ui/routes.ts:20` `ROUTES` and `src/ui/Home.tsx:12` `Home` → the snapshot's Home.
  - `tools/pwa/precache-plugin.ts:12` `listOutputFiles` → the font scan (already imported by the privacy test).
  - The rule-parsing regex `([^{}]+)\{([^}]*)\}` used in `src/ui/Chart.tiers.acceptance.test.tsx:108-116`.
  - `e2e/support/axe.ts` and the sweep → contrast on rendered screens (no new code).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | All colours are tokens in one `:root` in app.css; no colour literal anywhere else in app.css or DeckChart.tsx (A-1) | Separate palette.css | Fewest locked-test and fixture changes | no | n/a (A-1) |
| D-2 | AC#3 snapshot (pending Q-1): the draft assumes the recommended Vitest file snapshot `src/ui/__snapshots__/home.html` | Playwright PNGs | See Q-1 | yes | user (Q-1) |
| D-3 | Dark-theme colours the ACs don't fix (pending Q-2): the values in section 5's token block and rule table | See Q-2 | User-visible | yes | user (Q-2) |
| D-4 | Deck chart SVG colours (pending Q-3): gridlines `--border` #343a43, line and dots `--chart-line` #6ea8ff | See Q-3 | User-visible; `--tier-strong` #1d4ed8 is only 2.86:1 on #0e0f12 | yes | user (Q-3) |
| D-5 | Locked-test re-pins: exactly two value re-pins plus two additive appends (section 5, "Re-pins") | Leave literals in place | Required by AC#5 and the all-tokens rule. No assertion is dropped | no | n/a |

## 5. Design

### Files to create / modify
- `src/ui/app.css` — the single `:root` token block; every colour through `var(--…)`; body/link/control rules.
- `src/ui/DeckChart.tsx` — gridline `stroke="var(--border)"`; line and dots `var(--chart-line)` (Q-3).
- `src/ui/palette.acceptance.test.tsx` — create: SPEC-01, 03, 04, 05, 06, 07.
- `src/ui/__snapshots__/home.html` — create: written by the first `npx vitest run src/ui/palette -u`, then approved.
- `.prettierignore` — add `src/ui/__snapshots__/home.html` (generated HTML must not be reformatted).
- `src/ui/Feedback.grades.test.tsx` — re-pin (TASK-6.2), SPEC-04.
- `src/ui/AdvancedDrill.chart.acceptance.test.tsx` — re-pin (TASK-6.4/TASK-1.17), SPEC-06.
- `tests/privacy/privacy-build.acceptance.test.ts` — append one `it` (TASK-2.8), SPEC-08.
- `e2e/smoke.spec.ts` — append one test (TASK-1.1, 2.2, 3.1, 4.1, 5.8), SPEC-02.
- `README.md` — new "Look and feel" section, SPEC-10.

### Components, interfaces and data
The `:root` block (values for Q-2 and Q-3 rows are the recommendations):
```css
:root {
  color-scheme: dark;
  /* TLH Trainer palette (REQ-050.1) */
  --bg: #0e0f12; --text: #f2f3f5; --text-muted: #a7aeb8; --surface: #1a1d22; --border: #343a43;
  --felt: #2f6b4f; --rail: #24543e;
  --control-border: #4a515c; --link: #f2f3f5; --chart-line: #6ea8ff;
  /* Ink on coloured cells and badges; marks inside chart cells */
  --ink-light: #ffffff; --ink-dark: #14171c; --cell-focus: #1a5fb4;
  /* Grade badges (TASK-6.2) */
  --grade-correct: #2f6fe0; --grade-acceptable: #9a5b00; --grade-wrong: #a3151c;
  /* Chart actions (TASK-8.1); K uses the call token */
  --action-raise: #b42318; --action-call: #1d6b3a; --action-fold: #dfe2e6;
  /* Basic tiers (TASK-8.4) */
  --tier-premium: #6d28d9; --tier-strong: #1d4ed8; --tier-playable: #0f766e; --tier-speculative: #f2c94c; --tier-trash: #dfe2e6;
}
```
(Prettier puts one declaration per line.) Rule mapping:
| Where | Today | Becomes |
|---|---|---|
| `body` | font only | `background: var(--bg); color: var(--text); font-family: system-ui, sans-serif` |
| `a` (new rule) | UA blue | `color: var(--link)` (underline unchanged) |
| `button, select` (new rule) | native light | `background-color: var(--surface); color: var(--text); border: 1px solid var(--control-border); border-radius: 8px` |
| `button:disabled` (new) | native | `color: var(--text-muted)` (A-6) |
| `.home-entries a`, `.resume-deck a`, `.settings-options` | `border: 1px solid` (currentColor) | add `border-color: var(--control-border)` |
| `.seat` | `Canvas` / `CanvasText` | `var(--surface)` / `var(--text)` |
| `.table-felt` | `2px solid` currentColor | `background: var(--felt); border-color: var(--rail)` |
| `.feedback-grade` | `#ffffff`, three hexes | `var(--ink-light)`, `var(--grade-*)` |
| `.chart-grid td` border | `#ffffff` | `var(--bg)` |
| action/tier cell text | `#ffffff` / `#14171c` | `var(--ink-light)` / `var(--ink-dark)` |
| `.tier-swatch` border | `#14171c` | `var(--text-muted)` |
| `td[data-highlight]` outline, `td[aria-selected]` ring | `#14171c` | `var(--ink-dark)` |
| `td:focus-visible` | `#1a5fb4` | `var(--cell-focus)` |
| `.mastery-table` rule | `#dfe2e6` | `var(--border)` |
Browser-default focus rings for links and buttons stay as they are. With `color-scheme: dark`, they draw for a dark page.

### Rules and algorithms
- All-tokens invariant (SPEC-01): with comments stripped, app.css has exactly one `:root {…}` block. Outside it,
  there is no `#[0-9a-f]{3,8}` literal, no `rgb(`/`rgba(`/`hsl(`, and no `Canvas`/`CanvasText`. Inside it, every
  colour value is a 6-digit lowercase hex. `src/ui/DeckChart.tsx` source contains no `#` hex literal. Exactly one
  `.css` file exists under `src/`.
- Contrast (A-7): `L = 0.2126R + 0.7152G + 0.0722B` over linearised channels (`c ≤ 0.03928 ? c/12.92 :
  ((c+0.055)/1.055)^2.4`); ratio `(L1+0.05)/(L2+0.05)`. Worked: #ffffff/#000000 = 21; #f2f3f5/#0e0f12 = 17.26.
  Pairs the test asserts ≥ 4.5: text/bg 17.26, text/surface 15.22, muted/bg 8.57, muted/surface 7.56, link/bg
  17.26, text/felt 5.67 (`.table-you`), ink-light on grade-correct 4.70, grade-acceptable 5.43, grade-wrong 7.83,
  ink-light on action-raise 6.57, action-call 6.53, ink-dark on action-fold 13.82.
- Home snapshot (A-5): render `renderToStaticMarkup(<Home routes={ROUTES} />)` into happy-dom as
  `<div id="root"><main id="app-root">…</main></div>` (the same wrapper as `e2e/support/home-fixture.ts:16`). Parse
  app.css (comments stripped) with the rule regex. Keep a rule if its selector list includes `:root`, or if any one
  selector, with `::before`/`::after` removed, gives `document.querySelector(sel) !== null`. A selector that throws
  counts as no match. The document is `<!doctype html>`, `lang="en"`, charset, viewport meta and
  `<title>LimitFlash</title>`. Then `<style>` holds the kept rules verbatim (`selectors{body}`), one per line, in file
  order. Then the body with the same wrapper and markup, ending with `\n`. It is compared with
  `toMatchFileSnapshot('./__snapshots__/home.html')`. The page is first-run Home: Start here is shown and there is no
  Resume deck.

### Re-pins (locked tests; nothing is dropped)
1. `src/ui/Feedback.grades.test.tsx:141` (owner TASK-6.2): `toEqual(['#2f6fe0','#9a5b00','#a3151c'])` becomes
   `toEqual(['var(--grade-correct)','var(--grade-acceptable)','var(--grade-wrong)'])`. Add a read of those three tokens
   from `:root`, which must equal `['#2f6fe0','#9a5b00','#a3151c']`. The `distinct(...)` check stays.
2. `src/ui/AdvancedDrill.chart.acceptance.test.tsx:165` (owners TASK-6.4, TASK-1.17): `#14171c` becomes
   `var\(--ink-dark\)`. Add an assertion that `:root` `--ink-dark` is `#14171c`. The `outline-offset` check stays.
3. `tests/privacy/privacy-build.acceptance.test.ts` (owner TASK-2.8): append-only, one new `it`.
4. `e2e/smoke.spec.ts` (owners TASK-1.1, 2.2, 3.1, 4.1, 5.8): append-only, one new test.
These must pass unchanged: `Chart.acceptance` (8.1), `Chart.tiers.acceptance` (8.4), `PlayingCard.test` (4.3),
`e2e/layout-sweep.spec.ts` (all owners). The builder uses `doit.py unlock` with the reason "TASK-2.15 re-pin" for
1–4 only.

### Error handling and configuration
None at runtime (CSS only). If a token is missing, the property falls back to its initial value. SPEC-01 and the
axe sweep catch that.

## 6. Behaviour specification

### SPEC-01: The token file holds TLH's palette and every colour
- Verifies: AC#1, DoD#1
- Behaviour: Given `src/ui/app.css`, When the unit test reads its single `:root` block, Then `--bg` is #0e0f12,
  `--text` #f2f3f5, `--text-muted` #a7aeb8, `--surface` #1a1d22, `--border` #343a43, `--felt` #2f6b4f and `--rail`
  #24543e (compared case-insensitively with TLH's #2F6B4F/#24543E), and `color-scheme` is `dark`. The all-tokens
  invariant of section 5 holds. A probe with `.x{color:#fff}` outside `:root` fails the invariant check.
- Verification: acceptance `src/ui/palette.acceptance.test.tsx::the token file holds TLH Trainer's palette and every colour in app.css`

### SPEC-02: Home renders on TLH's background, text colour and font, and loads no font
- Verifies: AC#2, AC#4, DoD#6
- Behaviour: Given the built app at `/`, When Home's heading is visible and the computed styles of `document.body`
  are read, Then `backgroundColor` is `rgb(14, 15, 18)`, `color` is `rgb(242, 243, 245)` and `fontFamily` is
  `system-ui, sans-serif`. No request with `resourceType() === 'font'` was made during the load. Runs in all six projects.
- Verification: acceptance `e2e/smoke.spec.ts::Home uses TLH Trainer's background, text colour and font with no font request`

### SPEC-03: Home matches the approved snapshot
- Verifies: AC#3
- Behaviour: Given first-run Home with `ROUTES`, When the snapshot document is built as in section 5 and compared,
  Then it equals `src/ui/__snapshots__/home.html` exactly. The kept CSS contains the `:root` block, the `body` rule
  and the `.home-entries a` rule, and the document has no `<link`, `<script` or `url(`. In CI a missing or different
  file fails, because Vitest does not write snapshots when `CI` is set. The user approves the file by opening it at
  375 × 667 and 1280 × 800 (pending, per Q-1).
- Verification: acceptance `src/ui/palette.acceptance.test.tsx::Home matches the approved snapshot`

### SPEC-04: Grade badges take their colours from tokens and keep AA with white text
- Verifies: AC#5
- Behaviour: Given app.css, When the `.feedback-grade[data-grade=g]` rules are read, Then their backgrounds are
  `var(--grade-correct|acceptable|wrong)`. Those tokens are #2f6fe0, #9a5b00 and #a3151c. `.feedback-grade` `color`
  is `var(--ink-light)` = #ffffff. Each contrast is ≥ 4.5 (4.70, 5.43, 7.83).
- Verification: acceptance `src/ui/palette.acceptance.test.tsx::grade badges take token colours and keep AA contrast with white text`;
  unit `src/ui/Feedback.grades.test.tsx` (re-pin 1)

### SPEC-05: Chart action cells keep 4.5:1 letters and stay distinct on the dark page
- Verifies: AC#6
- Behaviour: Given app.css, When the action cell rules are read, Then raise and call/check use `color:
  var(--ink-light)` and fold uses `var(--ink-dark)`. Contrast on their action tokens is ≥ 4.5 (6.57, 6.53, 13.82). The
  three action tokens are pairwise different and each differs from `--bg`.
- Verification: acceptance `src/ui/palette.acceptance.test.tsx::chart action letters keep 4.5:1 and the action colours stay distinct from each other and the page`

### SPEC-06: Text and marks keep AA contrast on the dark palette
- Verifies: DoD#4
- Behaviour: Given the tokens, When the section 5 pairs are computed, Then each is ≥ 4.5 and the helper returns 21
  for #ffffff/#000000. The highlight outline is `3px solid var(--ink-dark)` with `--ink-dark` #14171c (re-pin 2).
  Every registered sweep state passes axe with zero violations in Chromium and WebKit at all three viewports.
- Verification: acceptance `src/ui/palette.acceptance.test.tsx::text, muted text, links and table labels keep AA contrast on the palette`;
  command `npm run e2e -- e2e/layout-sweep.spec.ts`

### SPEC-07: The deck chart draws with palette tokens
- Verifies: DoD#1
- Behaviour: Given `<DeckChart chart={{ slots: 2, points: [two points] }} />` rendered to static markup, When its SVG
  is read, Then the gridlines have `stroke="var(--border)"`, the polyline has `stroke="var(--chart-line)"`, each
  circle has `fill="var(--chart-line)"`, and there is no `#` hex in the markup. `--chart-line` is ≥ 3:1 against
  `--bg` (7.95).
- Verification: unit `src/ui/palette.acceptance.test.tsx::the deck chart draws with palette tokens`

### SPEC-08: The production build ships no web font
- Verifies: AC#4, DoD#6
- Behaviour: Given the production build from the file's `beforeAll`, When every output file is listed and the
  `.css/.js/.html` files are read, Then no file ends in `.woff`, `.woff2`, `.ttf`, `.otf` or `.eot`. No file contains
  `@font-face`. The built CSS contains `font-family:system-ui,sans-serif` (minified form). The existing third-party
  URL scan covers fonts from other origins. A probe file list with `a.woff2` and a probe CSS with `@font-face{}`
  each yield a finding.
- Verification: acceptance `tests/privacy/privacy-build.acceptance.test.ts::the build loads no web font file and no font from another origin`

### SPEC-09: Quality gates
- Verifies: DoD#2, DoD#3, DoD#5, DoD#8
- Behaviour: Given the change, When lint, typecheck, unit tests with coverage and the e2e suite run, Then all pass
  with zero warnings. Coverage stays ≥ 90% for `src/core/**` and ≥ 70% overall. The unchanged sweep passes its
  no-horizontal-scroll check (320–1440), its 375 × 667 drill-card fit and its 44 × 44 control checks for every
  registered state, now with the restyled buttons and links.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e`

### SPEC-10: README describes the look and how to approve the snapshot
- Verifies: DoD#7
- Behaviour: Given README.md, When read, Then a "Look and feel" section says that colours follow TLH Trainer's dark
  palette and `system-ui, sans-serif`. It says that all colours are tokens in the `:root` block of `src/ui/app.css`
  and that no web fonts are loaded. It names `src/ui/__snapshots__/home.html` as the approved Home snapshot, with the
  update command `npx vitest run src/ui/palette -u` and the need for re-approval. `tests/readme.test.ts` still passes.
- Verification: command `npx vitest run tests/readme.test.ts && grep -n "Look and feel" README.md`

## 7. Edge cases
- Light-mode OS preference: the app stays dark (no `prefers-color-scheme` rule), as TLH does. N/A for tests.
- Forced colours / high contrast: the browser overrides colours. N/A.
- Disabled buttons: A-6, checked by axe in the "storage failed" sweep states (axe skips disabled controls).
- Light cells on the dark page (fold, trash, speculative) and dark cells (raise, call, premium): cells are separated
  by `--bg` gaps, and the letters have their own AA ink (SPEC-05). Raise and call are 1.01:1 against each other, as
  they were before. They differ by hue and letter, which TASK-8.1 already accepted, and the hues are unchanged.
- Missing token (typo): SPEC-01 and the axe sweep.
- No other edge cases apply (no input, storage, concurrency or network).

## 8. Security considerations
No new input, storage, dependency or randomness. Fonts: none bundled. Other-origin fonts are blocked by the CSP's
`default-src 'self'` and checked by SPEC-08. No new request (SPEC-02, smoke origin test).

## 9. Non-functional
- No new production build in `npm test` (A-4). The palette test runs in under 2 s.
- No CI or workflow change. Snapshots run in one place, the unit job, OS-independently (Q-1 recommendation).
- Bundle: CSS grows by under 1 KB.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview` then open `http://localhost:4173/limitflash/`
- New tests: `src/ui/palette.acceptance.test.tsx` → SPEC-01, 03, 04, 05, 06, 07; `e2e/smoke.spec.ts` (appended) →
  SPEC-02; `tests/privacy/privacy-build.acceptance.test.ts` (appended) → SPEC-08. Re-pins 1–2 → SPEC-04, SPEC-06.
- Heavy loops: none new. Any per-token or per-file loop that needs a timeout ends with a bare `}, 30_000);`.
- Judge end-to-end: run the preview. Walk Home, Learn (a lesson page with the table diagram), Basic drill (answer,
  see a badge), Advanced drill (answer, see the feedback grid), Chart (spot view and Tiers view, focus and select a
  cell), Progress (finish a deck to see the chart) and Settings. Everything is dark #0e0f12 with light text, with no
  unreadable text or invisible controls. For the user's pending approval, make PNG previews with
  `npx playwright screenshot --viewport-size "375, 667" file://$PWD/src/ui/__snapshots__/home.html <scratch>/home-375.png`
  and again with `"1280, 800"`.

## 11. Open questions
None — Q-1..Q-3 auto-accepted (recommended), see qa.md. User visual approval of the Home snapshot is pending (TASK-4.3 precedent).

## 12. Clarifications log
See `doit/TASK-2.15/qa.md`.
