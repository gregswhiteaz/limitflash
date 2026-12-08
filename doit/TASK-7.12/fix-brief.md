# Fix brief — TASK-7.12 (from branch CI run 47971166771, Linux fonts)

## F-1 (BLOCKER) — Focus card no longer fits the locked TASK-10.1 sweep limit on CI
The locked TASK-10.1 sweep entry "Focus drill card, Late + Level 2" asserts content bottom at 375x667 <= **625** (its own limit, stricter than the project's 659). On CI it failed in webkit-390x844 and chromium-1280x800 with Received **626.4375** (the deal varies per project; these got the two-line action line). Locally the worst case measured 611.4, so CI adds ~15 px here.

Fix (recorded deviation, approved by the orchestrator; judge on substance): reclaim at least **12 px more** on the Focus/Advanced deck card at narrow widths so the worst case (two-line action line, progress line present) is <= 613 locally in both Chromium and WebKit, giving >= 12 px CI headroom under 625. Options: shrink the deck-progress line's own margins/line-height, the gap between progress and hole cards, or other vertical spacing on the deck card below 560 px. Keep text sizes >= current minimums and every touch target >= 44 px. Do not loosen or edit the TASK-10.1 limit (locked; never weaken). Keep every existing assertion; all locked tests must pass unchanged.

Measure and report the worst-case bottom locally (force a two-line action line, e.g. by finding a seed or by checking the longest Late limpers line) in both engines, plus Basic and Advanced deck card bottoms at 375x667 to show they still fit.
