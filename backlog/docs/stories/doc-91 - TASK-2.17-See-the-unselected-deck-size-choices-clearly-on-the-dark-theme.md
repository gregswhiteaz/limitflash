---
id: doc-91
title: 'TASK-2.17: See the unselected deck-size choices clearly on the dark theme'
type: other
created_date: '2026-12-07T22:51:00Z'
updated_date: '2026-12-07T22:51:00Z'
---
# TASK-2.17: See the unselected deck-size choices clearly on the dark theme

Status: Done · Completed: 2026-12-07 · Epic: TASK-2 · Requirements: n/a (follow-up to TASK-2.15 J-1-01) · Branch: doit/TASK-2.17

## What was asked
On the dark theme the deck-size radios on Settings showed only a 1 px grey edge around a dark disc. They should show a clear ring (at least 2 CSS px, 3:1 or better against the page) in Chromium and WebKit. The selected radio should show a filled centre dot, and the 44x44 targets should stay. Spec: doit/TASK-2.17/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Reuse existing tokens: unselected ring `--text-muted` (8.57:1), selected ring and dot `--chart-line` (7.95:1); no new token | yes | A new `:root` token would change the Home snapshot and re-open its approval | Add a `--radio-ring` token and re-approve the snapshot |
| A-2 | Under `forced-colors: active` the radios fall back to native (`appearance: auto`) | yes | With `appearance: none`, Windows high-contrast drops the dot, so the selected state would vanish | Use `forced-color-adjust: none` (overrides user colours) |
| A-3 | The pixel helper decodes the element screenshot with `<canvas>` in the page; no PNG library | yes | Works in both browsers, no new dependency | Add `pngjs` |

Recorded deviation: the test helper uses a whole-pixel page clip.

## Clarifications and decisions
- Q-1 (custom ring look and the 2 px ring test rule): auto-accepted with the recommended answer.
- D-1: custom-drawn radios (2 px ring, 24 px dot inside a dark gap when selected). `accent-color`, `color-scheme: light` and "keep native" were rejected (no effect on unselected, glaring, or the ring already failing at the 2nd pixel).
- D-2: "boundary at least 3:1" is tested at CSS offsets 0.5 and 1.5 px in from all four mid-line edges, so the test can fail before the fix.

## What was built
- `src/ui/app.css` → `.settings-options input[type='radio']` uses `appearance: none`, a 2 px `--text-muted` ring on `--bg` and a 50% radius. `:checked` adds a `--chart-line` ring and a 24 px dot with an inset `--bg` gap. `@media (forced-colors: active)` restores native radios. Only `var(--...)` values are used.
- `e2e/layout-sweep.spec.ts` → additive only: a new sweep state "Settings, deck-size radio rings" and a `radioPixels` helper. No existing line changed.
- No markup, token or dependency changes.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | Unselected ring at least 2 px, 3:1 | layout-sweep state, pixel sample | pass | Base fails (1.79 Chromium, 1.18 WebKit); HEAD 7.7-8.57 |
| SPEC-02 | Selected dot, 44x44 kept | same state | pass | Dot 7.95:1, targets 44x44 |
| SPEC-03 | Forced colors keeps native | same state | pass | after-chromium-forced-colors.png |
| SPEC-04 | Lint, typecheck, tests, sweep, smoke, no removed sweep lines | command | pass | gate runs: 2 |

- Judge r1 PASS (4/4). Keyboard focus and arrow keys work; axe reports 0. Branch CI run 47936826493 is green.
- Before/after screenshots: doit/TASK-2.17/judge/ (before-*.png, after-*.png).

## Review
No blocking findings (1 review round).

### Non-blocking review notes (deliberately not fixed)
- MINOR: the helper returns an unused `scale` value.
- NIT: scope was 128 lines against a budget of 80.
- Known: half-pixel anti-aliasing at the 45 degree points on Chromium DPR 1.

## How to try it
`npx playwright test e2e/layout-sweep.spec.ts`, or open Settings at 375x667 in the dark theme.

## Run metrics
Questions 1 (auto-accepted) · assumptions 3 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 128 added in 2 files.

## Known limitations and follow-ups
None. Hover styling and Home snapshot changes were out of scope. The MINOR and NIT above are below the value bar and not tracked.

## Lessons for the factory (proposals — not applied)
None; the run was clean. The line budget (80) was underestimated for a test plus helper.
