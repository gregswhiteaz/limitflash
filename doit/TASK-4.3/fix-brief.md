# Fix brief — TASK-4.3 (review round 1)

Fix exactly these items. Nothing else: no MINOR/NIT changes, no refactors, no new features.
Acceptance tests and the spec are locked. If an item is wrong or impossible, write blocked.json and stop.

## 1. [MAJOR] e2e/support/layout.ts:project-viewport-branch-has-no-failing-probe (code review)
- Where: e2e/support/layout.ts:96
- Problem: SPEC-06's new behaviour (measure at the project viewport too and name each size that scrolls) has no test that fails if it is broken. The only drill-card probe (locked e2e/layout-sweep.spec.ts:240-255) runs in the 375x667 projects, where `sizes` is just [DRILL_CARD_VIEWPORT]. If the `original` entry were dropped from `sizes` (reverting to 375-only), every test still passes, because all drill states also fit 390x844 and 1280x800.
- Evidence: Ran `npx playwright test e2e/hole-cards.spec.ts e2e/layout-sweep.spec.ts -g 'Basic drill|As Kh'`: 20 passed. The 390x844 and 1280x800 runs only show that the states fit; nothing shows the helper reports a scroll at a non-375 size. `skipOutsideProbeProjects()` keeps the probe at 375x667.
- Expected fix: Add a negative check for the second size. The natural place is the locked sweep probe, which needs an unlock ask: in the drill-card probe, setViewportSize(1280x800), setContent('<!doctype html><style>@media (min-width:1000px){div{height:900px}}</style><div style="height:300px"></div>'), expect rejects.toThrow('Drill card does not fit 1280 x 800 on probe'), check the message does not mention 375 x 667, and check the viewport is restored. If the sweep stays locked, put the same assertions at the end of the existing hole-cards journey so no new e2e test is added. That file is also locked, so this is an ask too. The orchestrator can choose to accept the gap instead: the branch is a short, readable loop.


## Orchestrator instructions for item 1
e2e/hole-cards.spec.ts is unlocked (this story's own lock, strengthen-only). Add the negative probe at the END of the existing journey test, not as a new test(), and remove no existing assertion. Don't edit e2e/layout-sweep.spec.ts. The probe must fail if expectDrillCardFits measures only 375x667, so check that by a temporary mutation and record it in build-log.md.
