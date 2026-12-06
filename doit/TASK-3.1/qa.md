# TASK-3.1 Q&A (autopilot: /doit auto 500)

## Q-1 User-visible text for lesson references and the Learn screens
Recommended: tier example "AKs is Premium"; action example "AQs at UTG, unopened: Raise"; definition "Strong: opens from under the gun" (REQ-022.2 pattern). Learn list h1 "Learn" with one button per lesson ("1 Hand tiers"); lesson h1 "Hand tiers", position "1 / 4"; Previous hidden on page 1, Next hidden on the last page; an "All lessons" button returns to the list.
**Answer: auto-accepted (recommended).** Flag for user review: user-visible text.

## Q-2 Meaning of "no chart action or tier typed as free text" (AC#3)
Recommended: in lesson 1's text runs, ban as whole words the five tier names (case-insensitive), fold/call/raise and word forms (case-insensitive; "re-raise" counts as raise), and the 169 hand-class names (case-sensitive). Definitions pass because they are `definition` references.
**Answer: auto-accepted (recommended).**

## Q-3 Cross-story locked-test edits
Recommended: unlock under each owner with reason "TASK-3.1 Q-3", for the exact edits in the spec's "Locked files" table: e2e/layout-sweep.spec.ts (append 4 states), e2e/smoke.spec.ts (Home now lists Learn + Basic drill), src/ui/BasicDrill.test.tsx (expected entries/ROUTES gain Learn; click the Basic drill entry by index 1). No assertion removed or loosened; check counts kept.
**Answer: auto-accepted (recommended)** under the autopilot unattended-approvals rule.

## Q-4 Lesson id format
Recommended: `lesson-<number>` (lesson 1 = `lesson-1`), matching src/storage/app-storage.acceptance.test.ts:109.
**Answer: auto-accepted (recommended).** Flag for user review: persisted data (stored by TASK-3.2/3.3).

## Q-5 DoD#1 (user sign-off of lesson 1 prose) in autopilot
Recommended: build with the builder's draft prose, show the full lesson text in the story document, and leave DoD#1 unchecked and the task not Done until the user signs off.
**Answer: auto-accepted (recommended).** Orchestrator note: the branch is still merged to main after the judge passes (the lesson is usable; the prose can be revised later); the task stays In Progress with DoD#1 unchecked, listed in the final report for sign-off.
