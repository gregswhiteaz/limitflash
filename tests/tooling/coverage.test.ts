import { describe, expect, it } from 'vitest';
import { runInSandbox, TOOLING_TIMEOUT_MS } from './support/sandbox';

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

// Probe sizes keep every margin at least 10 points away from a threshold, whatever the App lines add.
const CORE_HALF = {
  'src/core/probe.ts': module(10),
  'tests/core.test.ts': moduleTest('../src/core/probe', 5),
};
const CORE_FULL = {
  'src/core/probe.ts': module(10),
  'tests/core.test.ts': moduleTest('../src/core/probe', 10),
};
const UI_FILLER = {
  'src/ui/filler.ts': module(40),
  'tests/filler.test.ts': moduleTest('../src/ui/filler', 40),
};

describe('coverage thresholds via npm test', () => {
  it(
    'npm test enforces 90% lines in src/core and 70% overall',
    () => {
      // src/core 50%; overall (5 + 40 + App) / (10 + 40 + App) > 85%.
      const coreLow = runInSandbox({ ...CORE_HALF, ...UI_FILLER }, 'test');
      expect(coreLow.output).toContain('src/core/**');
      expect(coreLow.output).not.toContain('global threshold');
      expect(coreLow.exitCode).not.toBe(0);

      // src/core 100%; overall (10 + 40 + App) / (10 + 120 + App) < 45%.
      const overallLow = runInSandbox(
        { ...CORE_FULL, ...UI_FILLER, 'src/ui/gap.ts': module(80) },
        'test',
      );
      expect(overallLow.output).toContain('70%');
      expect(overallLow.output).toContain('global threshold');
      expect(overallLow.output).not.toContain('src/core/**');
      expect(overallLow.exitCode).not.toBe(0);

      const met = runInSandbox({ ...CORE_FULL, ...UI_FILLER }, 'test');
      expect(met.exitCode, met.output).toBe(0);
      expect(met.output).not.toContain('ERROR: Coverage');
    },
    TOOLING_TIMEOUT_MS,
  );
});
