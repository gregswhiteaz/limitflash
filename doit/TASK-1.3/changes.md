# Changes — TASK-1.3

## Created
- `src/core/tier/tier.ts` — `Tier`, `TIERS`, `TIER_NAMES`, `TIER_DEFINITIONS`, rule table, `TIER_SETTING_SPOTS`, `tierOf`, `computeTiers`
- `src/core/tier/full-ring.tiers.tsv` — golden tier table for chart v1 (170 lines), generated once by the spec §5 Python script from `src/core/chart/full-ring.expected.tsv` (script not committed, D-3)
- `src/core/tier/tier.test.ts` — acceptance SPEC-01..SPEC-07
- `src/core/tier/tier-rules.test.ts` — unit SPEC-08..SPEC-16

## Modified
- None.

## Deleted
- None.

## New dependencies
- None.

## SPEC-17 CI (orchestrator)
- Build commit 2f8522e on doit/TASK-1.3; CI run 47620216632: success.
