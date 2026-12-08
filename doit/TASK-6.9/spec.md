# Spec: TASK-6.9 — Keep card and feedback motion short and off when I ask for reduced motion

Status: READY (approved 2026-12-08)
Task: TASK-6.9 · Parent/epic: TASK-6 · Requirements: REQ-050 (REQ-050.4) · Dream: limit-flash

## 1. Summary
The app has no motion today: `src/ui/app.css` has no `transition`, `animation`, `@keyframes` or
`prefers-reduced-motion` rule. This story adds one short fade for a dealt card's hole cards and one for the
feedback block. Both use a single duration token of at most 200 ms and exist only under
`prefers-reduced-motion: no-preference`. It also adds a check to the shared layout sweep that fails on any other
motion on any swept screen.

## 2. Scope
- In scope: the deal and feedback fade in `app.css`; a motion check in `e2e/support/layout.ts` called from the
  shared sweep loop; one drill-flow motion test and one probe in `e2e/layout-sweep.spec.ts`; axe waits for running
  animations to finish; a README sentence.
- Not doing: motion on any other element (answer buttons, Continue, chart, Home, lessons, deck screens); an in-app
  motion setting (the system setting only); JS-driven animation; changes to `Feedback.tsx`, `BasicDrill.tsx` or
  `AdvancedDrill.tsx`; a new e2e file; changes to existing sweep assertions; the Home snapshot (unchanged, see D-2).
- Scope budget: files=5, lines=170

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | AC#3's "every screen" means every state in `SWEEP_STATES`. Those include Home and every route screen, the lesson pages and the deck screens. | yes | The sweep is the registry of screens and states (DoD#5, `e2e/layout-sweep.spec.ts:60-67`). | Also loop over `routeScreens(ROUTES)`. |
| A-2 | The motion check reads computed `animation-*`/`transition-*` on every element plus `document.getAnimations()`, not only the running list. | yes | A 150 ms fade often finishes before the check runs, and hover transitions are not "running" at load. Computed styles catch both. | Only `getAnimations()`, which can pass by timing luck. |
| A-3 | `expectNoAxeViolations` first waits for all running animations to finish. | yes | Axe's contrast rule would sample text mid-fade, which makes it flaky. `checkFeedbackGrades` (`e2e/layout-sweep.spec.ts:235-261`) re-renders feedback before each scan. | Run the whole sweep under reduced motion, which hides motion from AC#3's check. |

## 3. Current system
- Gap, per AC:
  - AC#1 and AC#2: nothing to measure yet. `grep -nE "transition|animation|keyframes|motion" src/ui/app.css`
    finds nothing.
  - AC#3: no check exists. `grep -rn "getAnimations|reducedMotion" e2e` finds nothing.
- Card deal: both drills render `ul.hole-cards` with `hidden` once answered (`src/ui/BasicDrill.tsx:204`,
  `src/ui/AdvancedDrill.tsx:96`). Continue un-hides it for the next card. `display:none` to shown restarts a CSS
  animation, so every dealt card (first or after Continue) replays it. `.hole-cards[hidden]` is at
  `src/ui/app.css:180`.
- Feedback: `<section className="feedback">` (`src/ui/Feedback.tsx:130-134`) mounts fresh on each answer. It is
  used by Basic, Advanced (`AdvancedFeedback`) and lesson practice. Its rule is at `src/ui/app.css:241`.
- Palette guard: `src/ui/palette.acceptance.test.tsx:63-80` (TASK-2.15) requires every `:root` custom property to
  be `#rrggbb`, so the duration token cannot live in `:root`. The Home snapshot (`:127-157`) keeps only top-level
  rules that match Home and drops `@media` blocks (`:25-27`).
- Sweep: `SweepState` (`e2e/layout-sweep.spec.ts:148-153`). The shared loop is at `:2947-2966`. Probes and
  `skipOutsideProbeProjects` are at `:2967-2975`. `layout-sweep.spec.ts` runs in every project
  (`playwright.config.ts:4`).
- Existing code to reuse:
  - `e2e/support/layout.ts` → helper style: collect failures, throw one message naming each element.
  - `e2e/layout-sweep.spec.ts` 'Basic drill graded' and 'Advanced drill card' open steps (`:666-675`, `:862-875`)
    → the drill-flow navigation.
  - `page.emulateMedia` usage (`e2e/layout-sweep.spec.ts:2387`) → the reduced-motion emulation.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | One shared `@keyframes lf-fade-in { from { opacity: 0; } }`. It applies to `.hole-cards li` and `.feedback` as `animation: lf-fade-in var(--motion-duration) ease-out`, with `--motion-duration: 150ms`. | Slide plus fade; 200 ms; CSS `transition` with `@starting-style` | Approved by Q-1 (auto-accepted, recommended) | yes | pending Q-1 |
| D-2 | All motion rules (token included) sit inside `@media (prefers-reduced-motion: no-preference) { … }`. `@keyframes` stays top-level. Reduced motion has no animation at all (computed `animation-name: none`, durations `0s`). | Token in `:root`, which the palette test forbids; a `reduce` block that resets to `0s` | Opt-in motion is off by default. It keeps the palette test and the Home snapshot unchanged. | no | n/a |
| D-3 | AC#2 and AC#3 are checked inside `e2e/layout-sweep.spec.ts`: one call in the shared loop, one drill-flow test and one probe. No new e2e file. | New `e2e/motion.spec.ts` | Approved by Q-2 (auto-accepted, recommended) | yes | pending Q-2 |

## 5. Design

### Files to create / modify
- `src/ui/app.css` — `@keyframes lf-fade-in` and the `no-preference` media block (D-1, D-2).
- `e2e/support/layout.ts` — `expectOnlyDrillMotion(page, label)` and `MOTION_ALLOWED`.
- `e2e/support/axe.ts` — await running animations before `analyze()` (A-3).
- `e2e/layout-sweep.spec.ts` — call the helper in the shared loop before axe; one motion flow test; one probe.
- `README.md` — "Look and feel": one or two sentences on motion and reduced motion.

### Components, interfaces and data
- `export const MOTION_ALLOWED = '.hole-cards > li, .feedback'` and `export const MAX_MOTION_MS = 200`.
- `expectOnlyDrillMotion(page: Page, label: string): Promise<number>` returns the number of allowed elements that
  have motion. It throws one error, `Motion on <label>:` followed by `- <tag>.<class> "<text≤30>": <reason>` lines,
  when any of these holds:
  - an element not matching `MOTION_ALLOWED` has a non-`none` `animation-name` or a non-zero transition duration;
  - an allowed element's (delay + duration) for any animation or transition is greater than 200 ms;
  - a `document.getAnimations()` entry targets an element outside `MOTION_ALLOWED`.

  On success it awaits `Promise.all(document.getAnimations().map(a => a.finished))` and then returns.

### Rules and algorithms
- Times parse from computed lists (`"0.15s, 0s"`): `s` × 1000 or `ms`. Each index pairs duration with
  delay, and a shorter delay list repeats per CSS rules.
- The shared loop order is `open`, then the origin check, then `expectOnlyDrillMotion`, then axe and the rest.

### Error handling and configuration
- No runtime error paths. The only configuration is the `--motion-duration` token.

## 6. Behaviour specification

### SPEC-01: Dealt card and feedback fade within 200 ms by default
- Verifies: AC#1, DoD#1
- Behaviour: Given the default `reducedMotion: 'no-preference'`, When a Basic card and then an Advanced card are
  dealt (from Home, and again after Continue), and each is answered, Then:
  - `.hole-cards > li` and `.feedback` each have `animation-name` ≠ `none`;
  - (delay + duration) is > 0 and ≤ 200 ms;
  - the transition total is 0.
- Verification: acceptance `e2e/layout-sweep.spec.ts::motion: dealt cards and feedback fade within 200 ms, and not at all under reduced motion`

### SPEC-02: Reduced motion turns both off
- Verifies: AC#2, DoD#1
- Behaviour: Given `page.emulateMedia({ reducedMotion: 'reduce' })`, When the same flow runs, Then:
  - `.hole-cards > li` and `.feedback` have `animation-name` `none`;
  - every animation and transition duration and delay is `0s`;
  - `document.getAnimations().length` is 0 right after each deal and each answer.
- Verification: acceptance `e2e/layout-sweep.spec.ts::motion: dealt cards and feedback fade within 200 ms, and not at all under reduced motion`

### SPEC-03: No other swept screen or state has motion
- Verifies: AC#3, DoD#1, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Given any `SWEEP_STATES` entry, When it is opened, Then `expectOnlyDrillMotion` passes. That means
  no element outside `.hole-cards > li` and `.feedback` animates or transitions. Axe, origin, touch-target and
  scroll checks still pass for every state with the fades on.
- Verification: acceptance `e2e/layout-sweep.spec.ts::<state> passes the layout sweep` (all states)

### SPEC-04: The motion check catches stray or long motion
- Verifies: AC#3, AC#1
- Behaviour: Given a probe page, When it holds `<button style="transition: opacity 1s">Go</button>`, Then
  `expectOnlyDrillMotion` rejects with a message containing `button "Go"`. When it holds
  `<section class="feedback" style="animation: x 300ms">Fb</section>`, Then it rejects with a message containing
  `300`. When it holds plain `<p>Ok</p>`, Then it resolves to 0. The probe runs only in the 375 × 667 projects.
- Verification: acceptance `e2e/layout-sweep.spec.ts::motion check fails on motion outside the drill card and feedback and on motion over 200 ms`

### SPEC-05: Lint, typecheck, format and coverage stay green
- Verifies: DoD#2, DoD#3
- Behaviour: Given the change, When the gates run, Then lint and Prettier report 0 warnings, tsc reports 0
  errors, and coverage stays at or above 90% for pure modules and 70% overall (no `src/core` change).
- Verification: command `npm run lint && npm run typecheck && npm test`

### SPEC-06: README states the motion rule
- Verifies: DoD#7
- Behaviour: Given README "Look and feel", Then it says that dealt cards and feedback fade in for at most
  200 ms, that nothing else animates, and that the fade is off when the system asks for reduced motion.
- Verification: command `grep -n "reduced motion" README.md`

## 7. Edge cases
- Next card after Continue: hole cards go from `hidden` to shown, so the animation replays. Covered by SPEC-01/02.
- Same card string twice in a row (`li` reused by key): the `hidden` toggle still restarts the animation. Covered
  by SPEC-01.
- Lesson practice feedback and cards: same classes, so the same motion applies. Covered by SPEC-03 sweep states.
- Forced colours: an opacity fade has no colour effect. N/A.
- Interruption: answering during the 150 ms card fade is unchanged. The tap guards are timer-based, not
  animation-based (`src/ui/Feedback.tsx:97-103`). N/A.

## 8. Security considerations
N/A: CSS and test-only changes, no input, no new dependency, no new request (sweep origin check).

## 9. Non-functional
- Each fade has (delay + duration) ≤ 200 ms (150 ms recommended), measured by SPEC-01.
- The sweep cost is one `querySelectorAll('*')` computed-style pass per state.

## 10. Test plan
- Test command: `npm test && npm run e2e`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then open Basic drill: the cards fade in, and the feedback fades in after an answer.
  With the OS "Reduce motion" setting on, both appear instantly.
- New tests: `e2e/layout-sweep.spec.ts` → SPEC-01, SPEC-02 (one test, looping `no-preference`/`reduce` × Basic/
  Advanced, probe projects only), SPEC-03 (shared loop), SPEC-04 (probe).
- Judge scenario: run `npx playwright test e2e/layout-sweep.spec.ts --project=chromium-375x667`. Then in
  `npm run dev`, use DevTools "Emulate prefers-reduced-motion: reduce" and confirm the card and feedback appear
  without a fade.

## 11. Open questions
None — Q-1, Q-2 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-6.9/qa.md`.
