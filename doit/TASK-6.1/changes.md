# Changes — TASK-6.1

- `src/ui/Feedback.tsx` — created: reusable feedback block (grade line, labelled answer lines, Continue; tap and Enter/Space handling; focus on Continue). `gradeText` moved here from BasicDrill.
- `src/ui/Feedback.test.tsx` — created: unit tests SPEC-11, SPEC-12 (happy-dom).
- `src/ui/BasicDrill.tsx` — modified: one seeded stream per open; after a pick renders `Feedback` with "Your pick" and "Hand's tier"; Continue deals the next card from the same stream.
- `src/ui/BasicDrill.feedback.test.tsx` — created: acceptance tests SPEC-01 … SPEC-08 (happy-dom).
- `src/ui/BasicDrill.test.tsx` — modified (re-pin, owner TASK-4.1): after the pick the only button is Continue (SPEC-09); test count 5 → 5.
- `src/ui/app.css` — modified: `.feedback`, `.feedback-grade`, `.feedback-lines`, `.feedback-continue` layout.
- `e2e/pages-base-path.spec.ts` — modified (re-pin, owners TASK-2.2 and TASK-4.1): test 2 checks Hand's tier, Continue by click and by Enter (SPEC-10); test count 2 → 2.
- `e2e/layout-sweep.spec.ts` — modified (owners TASK-2.1 and TASK-4.1): `Basic drill graded` also waits for Continue (SPEC-13); states 7 → 7.
- `README.md` — modified: feedback/Continue paragraph and the Home → Basic drill → Continue → Home journey (SPEC-15).

No new dependencies.
- CI run 47632155851 on 398d191
