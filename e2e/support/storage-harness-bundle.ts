import { fileURLToPath } from 'node:url';
import { build, type Rolldown } from 'vite';

const HARNESS_ENTRY = fileURLToPath(new URL('./storage-harness.ts', import.meta.url));

/** Builds the test-only storage harness (storage-harness.ts) as one IIFE script for page.addScriptTag. */
export async function buildStorageHarness(): Promise<string> {
  const result = await build({
    configFile: false,
    logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"production"' },
    build: {
      write: false,
      minify: false,
      lib: { entry: HARNESS_ENTRY, formats: ['iife'], name: 'limitflashStorageHarness' },
    },
  });
  const outputs = (Array.isArray(result) ? result : [result]) as Rolldown.RolldownOutput[];
  const chunk = outputs
    .flatMap((output) => output.output)
    .find((file) => file.type === 'chunk' && file.isEntry);
  if (!chunk || chunk.type !== 'chunk') throw new Error('Vite produced no JavaScript chunk');
  return chunk.code;
}
