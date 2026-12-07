# Spec: TASK-9.7 — See my current rank on Home

Status: READY (approved 2026-12-07)
Task: TASK-9.7 · Parent/epic: TASK-9 (Track mastery and rank) · Requirements: REQ-010.2 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
Home shows the learner's current readiness rank (Novice … Casino-ready) as one line of text. The rank comes from
the existing `rankOf` over the session's stored answers, the same input and function Progress uses. A fresh
install shows Novice. The rank updates as soon as an answer is recorded in the session, so it is current when the
learner returns Home after a deck.

## 2. Scope
- In scope:
  - `src/ui/Home.tsx`: one non-interactive rank paragraph (placement and wording per Q-1/Q-2).
  - New acceptance file `src/ui/Home.rank.acceptance.test.tsx` (AC#1–AC#3).
  - `e2e/layout-sweep.spec.ts`: additive `check` lines on existing Home states (AC#4, fit-criterion "rank Novice").
  - Re-pin of the unlocked `src/ui/App.test.tsx` exact-markup assertion (§10). README Home paragraph.
- Not doing:
  - Best rank beside the current rank [TASK-9.8]. What the next rank needs [TASK-9.9]. Reset [TASK-9.12].
  - No change to `src/core/rank/rank.ts`, Progress, storage, routes, dependencies, npm scripts or CI.
  - No rename of `data-part="rank"`; no edit to the locked `Progress.rank` / `Progress.casino-ready` /
    `rank-casino-ready` acceptance files (D-2).
  - No new e2e file (Lean CI). No new sweep state and no vertical-fit claim for Home (§3, D-4).
  - The rank is not a link and gets no CSS rule unless the sweep needs one (A-2).
- Scope budget: files=5, lines=230

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Home computes the rank with `useMemo(() => rankOf(answers), [answers])`, like Progress. | yes | Same input and memoisation as `src/ui/Progress.tsx:19,22`. | Lift the rank into a shared context. |
| A-2 | No new CSS. The paragraph inherits the body text style; a `home-rank` class is set as a hook only. | yes | A plain `<p>` already wraps at 320 px; Progress uses an unstyled `<p>` too (`src/ui/Progress.tsx:34-36`). | A badge style. |
| A-3 | The rank is shown in every StorageGate state that renders Home, including "Progress won't be saved". | yes | Home reads the session answers there too (`src/ui/StorageGate.tsx:83-91`). | Hide it when nothing is saved. |

## 3. Current system
- React 19 + Vite + TS; vitest (happy-dom per file), Playwright e2e. `npm test` = `vitest run --coverage`
  (`package.json` scripts).
- Home: `src/ui/Home.tsx:11-52` — h1 "LimitFlash", optional `.resume-deck` paragraph (TASK-7.6), then
  `nav[aria-label="Activities"]`. It already reads `StoredAnswersContext` (`Home.tsx:13`).
- Session answers: `StoredProgressProvider` holds `session.answers`, appends every recorded answer
  (`src/ui/stored-progress.tsx:63-71`) and provides them through `StoredAnswersContext` (`:88`). Default outside a
  provider is `[]` (`src/ui/stored-answers.ts:6`). So Home re-renders with the 100th answer as soon as the drill
  records it; no extra wiring is needed for AC#2.
- Rank: `rankOf`, `RANK_NAMES` (`src/core/rank/rank.ts:18-24,211-213`). Level unlocks are cumulative
  (`src/core/level/level.ts:78-80`), so a later accuracy drop takes Regular back to Apprentice but keeps the levels.
- Progress renders `Current rank: <strong data-part="rank">…</strong>` (`src/ui/Progress.tsx:33-36`).
  `PlayingCard` also uses `data-part="rank"` on an SVG `<g>` (`src/ui/cards/PlayingCard.tsx:62`). Every rank test
  already scopes it as `strong[data-part="rank"]` (`src/ui/Progress.rank.acceptance.test.tsx:117,136`,
  `src/ui/Progress.casino-ready.acceptance.test.tsx:94`). Home renders no PlayingCard.
- In-session deck end: the summary's "Home" link returns Home (`src/ui/deck-end-early.acceptance.test.tsx:338-358`);
  "End deck" is on every card and feedback screen (README "End deck" paragraph).
- Layout sweep (`e2e/layout-sweep.spec.ts`): Home states "Home" (`:538`), "Home, Start here" (`:545`), "Home with
  seven stub activities" (`:586`, server-rendered Home with no provider → rank Novice), "Home, progress won't be
  saved" (`:628`), "Home, Resume deck" (`:1234`). None sets `drillCard`; the only vertical checks are drill states,
  the deck summary actions (`:122-134`) and two Chart states (`:1685-1692`, `:1942-1949`). **There is no
  no-scroll/fit claim for Home at 375×667**, and REQ-010's fit criterion has none either
  (`dreams/limit-flash/requirements.md:203`). Horizontal: `expectNoHorizontalScroll` at 320…1440 runs for every
  state (`:1970`); `expectInView` checks a selector is inside the viewport at every width (`e2e/support/layout.ts`).
- Empirical check (scratch worktree, rank `<p>` added between h1 and Resume deck): `vitest run src tests` → 1
  failure, `src/ui/App.test.tsx` only; Playwright chromium-375x667 smoke, start-here, deck-resume and all five Home
  sweep states → 11/11 pass.
- Existing code to reuse:
  - `src/core/rank/rank.ts` → `rankOf`, `RANK_NAMES`.
  - `src/ui/Progress.rank.acceptance.test.tsx:62-117` → `settle`, `seedsOf`, `cardsOf`, `record`, `basicCorrect`,
    `advanced`, `times`, `rankText` patterns (copy; that file is locked).
  - `src/ui/deck-end-early.acceptance.test.tsx:321-325` → `routesWith(seeds)` to fix the Basic drill seed under
    `<App routes=…>`.
  - `e2e/support/layout.ts` → `expectInView`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Placement and wording follow Q-1/Q-2 (recommended: directly under the h1, above Resume deck, text `Current rank: <strong data-part="rank">Novice</strong>`). | See Q-1/Q-2. | User-visible. | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-2 | Keep `data-part="rank"` on the `<strong>`; tests select `strong[data-part="rank"]`. | Rename to `data-part="readiness-rank"`: would re-pin `src/ui/Progress.tsx:35`, locked `src/ui/Progress.rank.acceptance.test.tsx:117,136` [TASK-9.2] and locked `src/ui/Progress.casino-ready.acceptance.test.tsx:94` [TASK-9.3]. | Home has no PlayingCard, every existing rank test already scopes by `strong`, and the scoped selector cannot match the SVG `<g>`. Zero re-pins of locked files. | no | n/a |
| D-3 | AC#2 is tested through the real App in a `StoredProgressProvider` seeded with 99 Correct Basic answers: Home → Basic drill → answer → End deck → summary "Home". | Seed 100 answers and just open Home. | AC#2 is the in-session path; it proves Home reads the session answers, not the launch load. | no | n/a |
| D-4 | AC#4 is checked by additive `check` lines in existing Home sweep states; no new state. | A new "Home, Apprentice" state. | Every rank name renders the same element; "Casino-ready" is 12 chars and wraps freely. The 7-entry stub Home is the widest Home. | no | n/a |

## 5. Design

### Files to create / modify
- `src/ui/Home.tsx` — rank paragraph.
- `src/ui/Home.rank.acceptance.test.tsx` — new; SPEC-01–SPEC-03.
- `e2e/layout-sweep.spec.ts` — additive checks; SPEC-04, SPEC-05.
- `src/ui/App.test.tsx` — re-pin (§10).
- `README.md` — Home paragraph.

### Components, interfaces and data
- `Home` keeps its props. New markup (recommended option), between `<h1>` and the Resume deck paragraph:
  `<p className="home-rank">Current rank: <strong data-part="rank">{RANK_NAMES[rank]}</strong></p>` where
  `rank = useMemo(() => rankOf(answers), [answers])`.
- Not interactive: no link, button or tabindex (keeps `e2e/smoke.spec.ts:39-53` at 5 controls). No new heading
  (keeps every `h1`-only `headings()` helper at `['LimitFlash']`).

### Rules and algorithms
- Rank = `rankOf(StoredAnswersContext)`; displayed text = `RANK_NAMES[rank]`.
- AC#3 history (oldest first): 100 Basic Correct AA; 50 Advanced Correct UTG unopened; 50 CO limpers Correct;
  15 BTN raise Wrong; 85 BTN raise Correct (= Regular, as `Progress.rank.acceptance.test.tsx:181-200`); then 20 BTN
  raise Wrong. Last 100 Advanced = 80 Correct + 20 Wrong = 80.0% < 85% → Apprentice (Basic rule still met).

### Error handling and configuration
- None. Unreadable storage shows no Home (`StorageGate.tsx:94-113`), so no rank there.

## 6. Behaviour specification

### SPEC-01: Fresh install shows Novice
- Verifies: AC#1, DoD#1
- Behaviour: Given no stored answers (`<App />` at `/`, no provider), When Home renders, Then
  `strong[data-part="rank"]` text is `Novice`, its paragraph text is `Current rank: Novice` (per Q-2), it sits after
  the h1 and before `nav[aria-label="Activities"]` (per Q-1), and the h1 list is still `['LimitFlash']`.
- Verification: acceptance `src/ui/Home.rank.acceptance.test.tsx::a fresh install shows the rank Novice on Home`

### SPEC-02: The 100th Correct Basic answer in session shows Apprentice on Home
- Verifies: AC#2, DoD#1
- Behaviour: Given `<StoredProgressProvider answers={99 × basicCorrect}>` around `<App routes={routesWith(seedsOf(B))}>`
  at `/`, Home shows `Novice`. When the learner clicks "Basic drill", answers the first card with its tier (graded
  Correct), clicks "End deck", then the summary's "Home" link, Then the h1 is `LimitFlash`, the session holds 100
  answers with the last Correct, and `strong[data-part="rank"]` text is `Apprentice`. Ends `}, 30_000);`.
- Verification: acceptance `src/ui/Home.rank.acceptance.test.tsx::the 100th Correct Basic answer then End deck shows Apprentice on Home`

### SPEC-03: Regular falling to 80.0% shows Apprentice
- Verifies: AC#3, DoD#1
- Behaviour: Given the §5 history without its last 20 answers, `rankOf` is `regular`; with them it is `apprentice`
  and the last 100 Advanced are 80 of 100 Correct. When Home opens on the full history (in a
  `StoredProgressProvider`), Then `strong[data-part="rank"]` text is `Apprentice`. Ends `}, 30_000);`.
- Verification: acceptance `src/ui/Home.rank.acceptance.test.tsx::Home shows Apprentice when a Regular learner's last 100 Advanced cards fall to 80.0%`

### SPEC-04: Rank and entries in view at 320 px (layout sweep)
- Verifies: AC#4, DoD#4, DoD#5, DoD#8
- Behaviour: Given the existing sweep states "Home", "Home with seven stub activities" and "Home, Resume deck",
  When the shared checks run (axe, 44×44 targets, no horizontal scroll at 320…1440), Then they pass, and the added
  `expectInView(page, 'strong[data-part="rank"]', name)` and `expectInView(page, 'nav[aria-label="Activities"] a', name)`
  pass at every sweep width including 320. Existing `check` bodies keep every line; new lines are appended.
- Verification: integration `e2e/layout-sweep.spec.ts::Home with seven stub activities passes the layout sweep`

### SPEC-05: Real fresh install in the browser shows Novice (REQ-010 fit criterion)
- Verifies: AC#1, DoD#6
- Behaviour: Given the "Home" sweep state (real app, fresh browser storage), When its new `check` runs, Then
  `page.locator('strong[data-part="rank"]')` has text `Novice` and is visible; the shared origin check still passes.
- Verification: integration `e2e/layout-sweep.spec.ts::Home passes the layout sweep`

### SPEC-06: Quality gates and re-pin
- Verifies: DoD#2, DoD#3, DoD#7
- Behaviour: Given the re-pinned `src/ui/App.test.tsx` (§10), When the full suite, lint, typecheck and coverage
  run, Then all pass with zero warnings, pure coverage ≥ 90% lines and overall ≥ 70%, and README's Home paragraph
  names the rank line.
- Verification: command `npm test && npm run lint && npm run typecheck`

## 7. Edge cases
- Empty history → Novice (SPEC-01). Rank boundary at exactly 100 Basic / 85% → SPEC-02 (100/100). Drop below a
  threshold → SPEC-03. Longest name "Casino-ready" at 320 px: no horizontal-scroll risk (plain wrapping text, D-4).
- Retried/practice answers: `rankOf` already applies `countedAnswers`; not re-tested here.
- Unreadable storage: Home not shown. Concurrency/permissions: N/A (client-only, single tab state).

## 8. Security considerations
- No new input, request, dependency or randomness. Rendered text comes from the fixed `RANK_NAMES` table. N/A.

## 9. Non-functional
- `rankOf` is memoised on the answers array, as on Progress; no new cost beyond one evaluation per recorded answer.
- No vertical fit target for Home (none exists, §3). The sweep's horizontal checks at 320…1440 apply.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, open `/` — Home shows "Current rank: Novice"; play 100 Correct Basic cards, return
  Home: "Current rank: Apprentice".
- New tests: `src/ui/Home.rank.acceptance.test.tsx` → SPEC-01–03. `e2e/layout-sweep.spec.ts` additive checks →
  SPEC-04, SPEC-05 (run: `npm run e2e -- e2e/layout-sweep.spec.ts -g Home`).
- Re-pins (lock owner from `doit/*/state.json` `locked_tests`; list confirmed by the scratch run in §3):
  - `src/ui/App.test.tsx:5,7` [unlocked]: insert
    `<p class="home-rank">Current rank: <strong data-part="rank">Novice</strong></p>` right after
    `<h1>LimitFlash</h1>` in the expected string (exact text per Q-1/Q-2); add "the rank Novice" to the test title.
    No other part of the string changes.
  - Unchanged and passing (verified): `e2e/smoke.spec.ts` [TASK-1.1/2.2/3.1/4.1/5.8], `Learn.test.tsx` [TASK-3.1],
    `BasicDrill.test.tsx` [TASK-4.1/6.1], `AdvancedDrill.test.tsx` [TASK-5.8], `Chart.acceptance.test.tsx`
    [TASK-8.1], `deck-resume.acceptance.test.tsx` [TASK-7.6], `Home.activities.test.tsx` [TASK-2.9],
    `Home.start-here.test.tsx` [TASK-3.5], `deck-end-early.acceptance.test.tsx` [TASK-7.7], `App.routing.test.tsx`,
    `StorageGate.test.tsx`, `deck-drill.test.tsx`. They select links/nav/h1 only.
  - Layout sweep [locked TASK-2.1…8.4]: additive only — append lines to the "Home" (new `check`), "Home with seven
    stub activities" and "Home, Resume deck" `check` bodies; no existing line edited or removed.
- End-to-end scenario for the Judge: `npm run dev`, fresh profile: Home shows "Current rank: Novice" under the
  title. Play Basic cards to 100 Correct, End deck, Home: "Apprentice". Narrow to 320 px: the rank and all entries
  visible, no horizontal scroll.

## 11. Open questions
None — Q-1..Q-2 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-9.7/qa.md`.
