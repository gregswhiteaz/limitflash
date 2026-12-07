---
id: doc-89
title: 'TASK-2.15: See LimitFlash in TLH Trainer''s colours and type'
type: other
created_date: '2026-12-07T21:47:00Z'
updated_date: '2026-12-07T21:47:00Z'
---
# TASK-2.15: See LimitFlash in TLH Trainer's colours and type

Status: Done (user visual approval of the Home snapshot still pending) · Completed: 2026-12-07 · Epic: TASK-2 — Launch and choose · Milestone: m-1 · Requirements: REQ-050.1, REQ-049.1 · Branch: doit/TASK-2.15

## What was asked
As a learner, I want LimitFlash to look like TLH Trainer: its dark palette (#0e0f12 background, #f2f3f5 text, #a7aeb8 muted, #1a1d22 surface, #343a43 border, felt #2F6B4F, rail #24543E) and `system-ui, sans-serif`, with palette tokens in one CSS file and no web font loaded. Spec: doit/TASK-2.15/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The token file is `src/ui/app.css`: one `:root` block, merging the two old ones | yes | It is the only CSS file, and the locked TASK-8.1 test and the e2e fixtures read it | Add `palette.css` and re-pin the fixtures and test |
| A-2 | Token names: `--bg --text --text-muted --surface --border --felt --rail`, plus control, link, chart, ink and grade tokens. `--action-*` and `--tier-*` are unchanged | yes | Short names. Existing names are pinned by locked tests | Rename, with a `--tlh-*` prefix |
| A-3 | The body-style check is a new test appended to `e2e/smoke.spec.ts` (all six projects) | yes | Avoids a new e2e file | Add a check to the layout sweep |
| A-4 | The font scan is one new `it` in the privacy build test, reusing its single build | yes | A second build would add about 30 s to `npm test` | A separate test file with its own build |
| A-5 | The Home snapshot holds Home markup plus only the app.css rules that apply to Home | yes | Keeps other screens' CSS from breaking it | Embed all of app.css |
| A-6 | Disabled buttons use `--text-muted` text (7.56:1) | yes | Explicit button colours would hide the disabled state | `opacity: 0.6` |
| A-7 | Contrast is computed with the WCAG 2.x formula in a helper local to the test file | yes | No weight added to `src` | A `src/ui/contrast.ts` module |

## Clarifications and decisions
Q-1 to Q-3 were auto-accepted at the recommended answer (qa.md).
- Q-1: the Home snapshot is a Vitest file snapshot, `src/ui/__snapshots__/home.html`. **The user's visual approval is still pending.**
- Q-2: grade, action and tier hues are unchanged. Links are #f2f3f5 and underlined. Buttons and selects are #1a1d22 with a 1px #4a515c border.
- Q-3: the deck chart uses TLH's trend colours, gridlines #343a43 and line and dots #6ea8ff.
- Locked tests were re-pinned under their owners and nothing was dropped:
  - TASK-6.2, grade badges: hex values became `var(--grade-*)`, plus a token-value assertion.
  - TASK-6.4 and 1.17, highlight outline: `#14171c` became `var(--ink-dark)`, plus a token-value assertion.
  - TASK-2.8: one appended font-scan `it`.
  - TASK-1.1, 2.2, 3.1, 4.1 and 5.8 (smoke): one appended test.
- Recorded deviation: the Chart select has `height: 44px`, because WebKit ignores `min-height` on selects.

## What was built
- `src/ui/app.css`: a single `:root` token block with `color-scheme: dark`. Every colour goes through `var(--…)`. New rules for body, links, buttons/selects and disabled buttons.
- `src/ui/DeckChart.tsx`: gridlines use `var(--border)` and the line and dots use `var(--chart-line)`.
- `src/ui/palette.acceptance.test.tsx` (new): token file, snapshot, badge contrast, chart cells, text contrast, deck chart.
- `src/ui/__snapshots__/home.html` (new): the Home snapshot. `.prettierignore` skips it.
- `README.md`: a "Look and feel" section, including how to approve the snapshot.
- No new dependencies and no fonts loaded.

## How it was verified
| SPEC item | Verification | Result |
|---|---|---|
| 01 tokens (TLH values) | palette test with failing probes. Judge checked values against the TLH source | PASS |
| 02 body colours, font, no font request | smoke test in 6 projects. Judge checked Chromium and WebKit | PASS |
| 03 Home snapshot | file snapshot, run with CI=1 so it is not rewritten | PASS |
| 04–07 badges, chart cells, text AA, deck chart | palette test, plus axe on 11 screens (0 violations) | PASS |
| 08 no web font in the build | privacy build test | PASS |
| 09 gates, 10 README | gates and readme test | PASS |

- `npm test`: 175 files, 779 tests, 99.2% statement coverage. The full Playwright run had 488 passed, 28 skipped (deployed or slow specs) and 0 failed.
- Judge round 1 passed 10/10. Computed styles match TLH in Chromium and WebKit. No text is below 4.5:1 and there are no light-theme leftovers.
- The judge saved PNG previews in `doit/TASK-2.15/judge/` (`home-snapshot-*.png`, `home-live-*.png`).
- Branch CI run 47922099280 passed. Gate runs: 2.

## Review
Review round 1 had no blocking findings.

### Non-blocking review notes (deliberately not fixed)
- MINOR: scope was 519 lines against a 420 budget.
- MINOR: the disabled-button colour is not asserted by a test. This is below the tracking bar.
- NIT: redundant `min-height`.

## How to try it
`npm test`; `npx playwright test e2e/smoke.spec.ts`; `npm run build && npm run preview`. To re-approve the snapshot, follow the README: `npx vitest run src/ui/palette -u`.

## Run metrics
Questions 0 asked (3 auto-accepted) · assumptions 7 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines about 519 against a 420 budget.

## Known limitations and follow-ups
- [trainer] TASK-2.17 (already created from judge J-1-01): the unselected deck-size radios have weak contrast in Chromium on the dark theme.
- TASK-1.18 (already created, [infra]): a Tooling-workflow timeout that was already there. This story did not cause it.
- The user still has to approve the Home snapshot visually (Q-1).

## Lessons for the factory (proposals — not applied)
- The scope budget was missed by about 100 lines. Test and snapshot lines should be estimated more carefully in the spec, because the palette test and snapshot were the big items.
- The judge found the weak unselected-radio contrast only in the live Chromium walk. A per-control contrast check for native inputs in the spec test plan would catch this earlier.
