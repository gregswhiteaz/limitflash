import { stripVTControlCharacters } from 'node:util';
import { describe, expect, it } from 'vitest';
import { CONFIG_DIRS, runInSandbox, TOOLING_TIMEOUT_MS } from './support/sandbox';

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

// The sandbox holds only the project config and these probes; each probe function adds 2 coverage lines.
// coreLow: src/core 50%, overall 90%. overallLow: src/core 100%, overall 45.45%. met: 100% and 100%.
const CORE_FUNCTIONS = 10;
const FILLER_FUNCTIONS = 40;
const GAP_FUNCTIONS = 60;

const CORE_HALF = {
  'src/core/probe.ts': module(CORE_FUNCTIONS),
  'tests/core.test.ts': moduleTest('../src/core/probe', 5),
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
      // src/core 10 / 20 = 50%; overall 90 / 100 = 90%.
      const coreLow = runInSandbox(
        { ...CORE_HALF, ...UI_FILLER },
        'test',
        undefined,
        {},
        CONFIG_DIRS,
      );
      expect(coreLow.output).toContain('src/core/**');
      expect(coreLow.output).not.toContain('global threshold');
      expect(coreLow.exitCode).not.toBe(0);

      // src/core 20 / 20 = 100%; overall 100 / 220 = 45.45%.
      const overallLow = runInSandbox(
        { ...CORE_FULL, ...UI_FILLER, 'src/ui/gap.ts': module(GAP_FUNCTIONS) },
        'test',
        undefined,
        {},
        CONFIG_DIRS,
      );
      expect(overallLow.output).toContain('70%');
      expect(overallLow.output).toContain('global threshold');
      expect(overallLow.output).not.toContain('src/core/**');
      expect(overallLow.exitCode).not.toBe(0);

      // src/core 20 / 20 = 100%; overall 100 / 100 = 100%.
      const met = runInSandbox({ ...CORE_FULL, ...UI_FILLER }, 'test', undefined, {}, CONFIG_DIRS);
      expect(met.exitCode, met.output).toBe(0);
      expect(stripVTControlCharacters(met.output)).toContain('Test Files  2 passed (2)');
      expect(met.output).not.toContain('ERROR: Coverage');
    },
    TOOLING_TIMEOUT_MS,
  );
});
