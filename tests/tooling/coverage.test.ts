import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT, runInSandbox, TOOLING_TIMEOUT_MS } from './support/sandbox';

/** A module of `count` functions `f0` … `f<count-1>`; a function's lines count only when it is called. */
function module(count: number): string {
  return Array.from(
    { length: count },
    (_, i) => `export function f${i}(): number {\n  const n = ${i};\n  return n;\n}\n`,
  ).join('');
}

/** A test that calls `f0` … `f<called-1>` from the module at `path`. */
function moduleTest(path: string, called: number): string {
  const names = Array.from({ length: called }, (_, i) => `f${i}`);
  return [
    "import { expect, it } from 'vitest';",
    `import { ${names.join(', ')} } from '${path}';`,
    '',
    `it('${path} runs', () => {`,
    ...names.map((name, i) => `  expect(${name}()).toBe(${i});`),
    '});',
    '',
  ].join('\n');
}

/**
 * Physical lines of the app's `src/ui` and `src/core` sources (tests excluded): an upper bound on the
 * coverage lines, covered or not, that the copied app adds to every sandbox run.
 */
const APP_LINES = ['src/ui', 'src/core']
  .flatMap((dir) =>
    readdirSync(join(REPO_ROOT, dir), { recursive: true, encoding: 'utf8' })
      .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
      .map((file) => join(REPO_ROOT, dir, file)),
  )
  .reduce((sum, path) => sum + readFileSync(path, 'utf8').split('\n').length, 0);

// Each probe function adds 2 coverage lines and the app adds at most APP_LINES (A), of which the real
// src/core is at least 90% covered (npm test enforces it). For any app size and app coverage:
// coreLow src/core < 60% and overall >= 82%; overallLow overall < 46% with src/core >= 90%;
// met src/core >= 90% and overall >= 94%.
const CORE_FUNCTIONS = 10 + 2 * APP_LINES;
const FILLER_FUNCTIONS = 40 + 6 * APP_LINES;
const GAP_FUNCTIONS = 60 + 11 * APP_LINES;

const CORE_HALF = {
  'src/core/probe.ts': module(CORE_FUNCTIONS),
  'tests/core.test.ts': moduleTest('../src/core/probe', 5 + APP_LINES),
};
const CORE_FULL = {
  'src/core/probe.ts': module(CORE_FUNCTIONS),
  'tests/core.test.ts': moduleTest('../src/core/probe', CORE_FUNCTIONS),
};
const UI_FILLER = {
  'src/ui/filler.ts': module(FILLER_FUNCTIONS),
  'tests/filler.test.ts': moduleTest('../src/ui/filler', FILLER_FUNCTIONS),
};

describe('coverage thresholds via npm test', () => {
  it(
    'npm test enforces 90% lines in src/core and 70% overall',
    () => {
      // src/core <= (3A + 10) / (5A + 20) < 60%; overall >= (90 + 14A) / (100 + 17A) >= 82% (worst case).
      const coreLow = runInSandbox({ ...CORE_HALF, ...UI_FILLER }, 'test');
      expect(coreLow.output).toContain('src/core/**');
      expect(coreLow.output).not.toContain('global threshold');
      expect(coreLow.exitCode).not.toBe(0);

      // src/core >= 90%; overall <= (100 + 17A) / (220 + 39A) < 46% (worst case: app fully covered).
      const overallLow = runInSandbox(
        { ...CORE_FULL, ...UI_FILLER, 'src/ui/gap.ts': module(GAP_FUNCTIONS) },
        'test',
      );
      expect(overallLow.output).toContain('70%');
      expect(overallLow.output).toContain('global threshold');
      expect(overallLow.output).not.toContain('src/core/**');
      expect(overallLow.exitCode).not.toBe(0);

      // src/core >= 90%; overall >= (100 + 16A) / (100 + 17A) >= 94% (worst case).
      const met = runInSandbox({ ...CORE_FULL, ...UI_FILLER }, 'test');
      expect(met.exitCode, met.output).toBe(0);
      expect(met.output).not.toContain('ERROR: Coverage');
    },
    TOOLING_TIMEOUT_MS,
  );
});
