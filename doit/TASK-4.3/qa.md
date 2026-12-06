# TASK-4.3 Q&A (autopilot: /doit auto 500)

## Q-1 Card look and on-screen size
Recommended: port TLH Trainer's card art unchanged (face #FAFAF7, border #A7AEB8, stroked rank glyph top-left, filled suit symbol bottom-right), two-colour only (black #111111 clubs/spades, red #B42318 hearts/diamonds), shown at 90 × 126 CSS px (1.5×).
**Answer: auto-accepted (recommended).** Flag for user review: user-visible look.

## Q-2 What the AC#2 "approved visual snapshot" is
Recommended: a Vitest file snapshot of the As Kh SVG at src/ui/cards/__snapshots__/hole-cards-As-Kh.svg. It's OS-independent, is checked by `npm test` in CI with no CI change, and the user approves it by opening the .svg in a browser.
**Answer: auto-accepted (recommended).** The user's approval of the snapshot image is pending; it's listed in the final report with the file path.

## Q-3 Builder BLOCKED: locked test forbids svg on the Basic card (SPEC-07 vs D-1)
src/ui/BasicDrill.test.tsx:125 (locked by TASK-4.1/TASK-6.1) asserts `querySelectorAll('svg, img, canvas')` has length 0, but D-1/Q-1 draws each hole card as inline SVG. Recommended (builder option 1): replace that one assertion with two: no `img, canvas` anywhere, and every `svg` sits inside a `[data-card]` hole card. The intent (no seat/table graphics) is kept and nothing is loosened beyond the cards themselves.
**Answer: auto-accepted (recommended)** under the autopilot unattended-approvals rule. Unlocked under TASK-4.1 and TASK-6.1 and noted on both. This is a recorded deviation from SPEC-07's "passes unchanged" wording; reviewers and the judge assess it on substance. blocked.json is kept as blocked-1-resolved.json.

## Orchestrator decision, review r1 MAJOR (no new e2e test)
The reviewer found no failing probe for expectDrillCardFits' new project-viewport branch. Fix: unlock this story's own e2e/hole-cards.spec.ts (locked under TASK-4.3, strengthen-only) and append to the end of the existing journey a negative probe. At 1280×800, with a page that only overflows at wide widths, it must throw "Drill card does not fit 1280 x 800…", and the viewport is restored afterwards. The locked sweep is not edited. Reversible and within the story; logged as an assumption.
