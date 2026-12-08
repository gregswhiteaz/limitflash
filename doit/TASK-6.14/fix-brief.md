# Fix brief — TASK-6.14 (review round 1)

Fix exactly these items. Nothing else: no MINOR/NIT changes, no refactors, no new features.
Acceptance tests and the spec are locked. If an item is wrong or impossible, write blocked.json and stop.

## 1. [MAJOR] e2e/layout-sweep.spec.ts:duplicate-unclear-logic-in-6.13-entry (code review)
- Where: e2e/layout-sweep.spec.ts:2455
- Problem: The TASK-6.13 entry still carries an inline copy of the same page.evaluate (unclear(), real-cell check, all-169 loop, restore, bottom) that markerAt now provides, about 45 duplicated lines. This is also why the change is 218 lines against 170.
- Evidence: Lines 2455-2512 repeat markerAt (lines 537-607) with the same unclear body. The loop over [320, 375] there is markerAt(page, w, ['.chart-hand','.chart-tier']) with the dealt/hands/bottom fields renamed.
- Expected fix: Replace the inline evaluate in the 6.13 entry with markerAt(page, w, ['.chart-hand', '.chart-tier']), reading result.dealt, result.hands and result.bottom. Keep the existing assertion messages and the final data-hand check. That removes the duplicate and brings the diff back near budget.

