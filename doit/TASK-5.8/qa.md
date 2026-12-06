# TASK-5.8 Q&A (autopilot: /doit auto 500)

## Q-1 Advanced card look and text (D-1)
Recommended: learner at bottom centre, other seats clockwise in acting order; outlined oval felt 184 px tall with 9 small seat boxes showing seat names; round "D" dealer button on the BTN; blind chips "½ BB" (SB) and "1 BB" (BB); felt centre "Your seat" above bold "<seat> (<group>)"; highlight = 3 px border + bold text via aria-current="true", no colour (palette is TASK-2.15). No TLH art copied.
**Answer: auto-accepted (recommended).** Flag for user review: user-visible look and text.

## Q-2 Cross-story locked-test edits (D-2)
Recommended: unlock under each owner with reason "TASK-5.8 Q-2" for add-only edits: e2e/layout-sweep.spec.ts (append one state), e2e/smoke.spec.ts:44-47 (counts 2→3, links gain 'Advanced drill'), src/ui/BasicDrill.test.tsx:155-162 (expected entries/ROUTES gain advanced), src/ui/Learn.test.tsx:68-71,86-89 (both Home lists gain Advanced drill). No assertion removed or loosened; counts and lists stay exact.
**Answer: auto-accepted (recommended)** under the autopilot unattended-approvals rule.

## Orchestrator note (scope)
Registering Advanced drill on the shipped Home means users of the deployed site see a card with no answers and no next card until TASK-5.10. The story asks for this; accepted, and flagged in the final report.
