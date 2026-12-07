import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { installPlugin } from './tools/pwa/install-plugin';
import { precachePlugin } from './tools/pwa/precache-plugin';
import { cspPlugin } from './tools/privacy/csp-plugin';

// Test groups (README): SLOW_TESTS=1 runs only *.slow.test files, TOOLING_TESTS=1 only tests/tooling.
const slow = process.env.SLOW_TESTS === '1';
const tooling = process.env.TOOLING_TESTS === '1';

function groupOptions() {
  if (tooling) {
    // Tooling tests spawn npm, Vite and Playwright, so they run one file at a time.
    return {
      include: ['tests/tooling/**/*.test.ts'],
      fileParallelism: false,
      testTimeout: 180_000,
    };
  }
  if (slow) {
    return { include: ['src/**/*.slow.test.{ts,tsx}', 'tests/**/*.slow.test.{ts,tsx}'] };
  }
  return {
    include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}'],
    exclude: ['**/node_modules/**', 'tests/tooling/**', '**/*.slow.test.{ts,tsx}'],
  };
}

export default defineConfig({
  // GitHub Pages serves the app at https://gregswhiteaz.github.io/limitflash/.
  base: '/limitflash/',
  // cspPlugin edits index.html before precachePlugin hashes the output, so the cached copy has the CSP too.
  plugins: [react(), installPlugin(), cspPlugin(), precachePlugin()],
  test: {
    environment: 'node',
    reporters: ['verbose'],
    ...groupOptions(),
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/main.tsx'],
      reporter: ['text'],
      thresholds: {
        lines: 70,
        'src/core/**': { lines: 90 },
      },
    },
  },
});
