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
