# Fix brief — TASK-6.13 (from branch CI run 47948428359, Linux fonts)

## F-1 (BLOCKER) — Basic feedback no longer fits at 375x667 on CI
Two sweep states fail in all 6 projects on CI with `content bottom at 375 x 667`: Received 667.375, limit 659:
- "Basic drill feedback with tier grid, storage notice, deck progress and End deck, longest reason" (TASK-6.7's tallest state)
- the new "Basic drill feedback tier grid, hand label clear of the marker"
CI's Linux fonts render ~31 px taller than macOS: local tallest state 626 (before) → 636 (after) ≈ CI 657 → 667. Before this story the CI headroom was only ~2 px, so the fix may add **no net height** (target: local tallest state ≤ 625 at 375x667, leaving margin on CI).

The `padding: 5px 0` on the highlighted compact cell adds ~10 px to its row. Fix (recorded deviation from spec A-1/§5 — approved by the orchestrator; behaviour still meets AC#1/AC#2 and Q-1's look of two 3px bars above and below the label):
- Draw the marker so that the dealt cell's row does not grow. E.g. keep the cell's normal height and instead reclaim the room elsewhere in the compact grid below 560 px (such as smaller vertical padding/line-height on all compact rows, or shaving margins/gaps elsewhere in Basic feedback below 560 px), or another approach that keeps every label ≥ 1 px clear of the bars for all 169 cells at 320 and 375 in both browsers.
- Keep every existing sweep assertion (including the TASK-6.7 re-pin and the new 169-cell geometry state). Do not loosen the 659 limit.
- Measure locally and report the tallest-state bottom at 375x667 in Chromium and WebKit (must be ≤ 625).
