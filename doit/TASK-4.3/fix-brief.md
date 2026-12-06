# TASK-4.3 fix brief (orchestrator: builder BLOCKED resolved)

1. [BLOCKER, recorded deviation from SPEC-07, approved as Q-3 in qa.md] src/ui/BasicDrill.test.tsx:125 is unlocked for exactly this edit. Replace
   `expect(el.querySelectorAll('svg, img, canvas')).toHaveLength(0);`
   with two assertions in the same place:
   - `expect(el.querySelectorAll('img, canvas')).toHaveLength(0);`
   - every `svg` in `el` has `closest('[data-card]')` (e.g. `expect([...el.querySelectorAll('svg')].every((n) => n.closest('[data-card]') !== null), \`seed ${seed}\`).toBe(true);`)
   Change no other line of that file. Then `npm test` must be fully green.
