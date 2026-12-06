# Changes: TASK-2.3

- `tools/pwa/app-icons.ts` (new): `ICONS` table, "LF" placeholder renderer on a 20 × 20 grid (`renderPlaceholder`) and deterministic 8-bit RGB PNG encoder (`encodePng`, `node:zlib` only), ported from TLH Trainer.
- `tools/pwa/install-plugin.ts` (new): `appManifest(base)`, `installHeadTags(base)` and the build-only Vite plugin `installPlugin()` that emits `manifest.webmanifest` and the three icons and injects the manifest and apple-touch-icon links; every URL comes from Vite's `base`.
- `vite.config.ts`: registers `installPlugin()` after `react()`.
- `tsconfig.json`: adds `tools` to `include` so typecheck covers the plugin.
- `tests/tooling/support/sandbox.ts`: copies `tools/pwa` into the sandbox (the copied `vite.config.ts` imports it) and exports `sandboxEnv` so the build test reuses its env scrubbing.
- `tests/tooling/install-build.test.ts` (new, acceptance SPEC-01..04): real production build into a temp dir; checks manifest, icon files, pixels and head links.
- `tests/tooling/install-plugin.test.ts` (new, unit SPEC-05, SPEC-06): plugin follows `base` and emits exactly four files; renderer pixel map, argument errors, PNG structure, CRCs and determinism.
- `README.md`: "Install as an app" paragraph at the end of `## Deployment` (SPEC-10).

New dependencies: none.
- CI run 47645442829 on 9249f47
- Tooling run 47645442849 on 9249f47

## SPEC-07 live evidence (orchestrator, post-merge, 2026-12-06T11:54Z)
- Main at 45e03e7 is deployed. Main CI 47646057545 is green, with all 6 jobs passing (deploy and deployed smoke included). Tooling run 47646057549 is green.
- The spec's command `curl -fsS …/manifest.webmanifest | node -e "…start_url/scope/id === '/limitflash/'…"` exits 0.
- `curl -fsS -o /dev/null -w '%{http_code} %{content_type}' …/icons/icon-512.png` returns `200 image/png`.
- These files also return 200: manifest.webmanifest (application/manifest+json, 516 B), icon-192.png (555 B), apple-touch-icon-180.png (501 B).
- The live index.html contains `<link rel="manifest" href="/limitflash/manifest.webmanifest">` and `<link rel="apple-touch-icon" href="/limitflash/icons/apple-touch-icon-180.png">`.
