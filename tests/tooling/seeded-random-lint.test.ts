import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SEEDED_RANDOM_FILE } from '../../eslint.config.js';
import { REPO_ROOT, runInSandbox, TOOLING_TIMEOUT_MS } from './support/sandbox';

const MESSAGE = 'Use the seeded random source in src/core/random/random.ts';
const MATH_RANDOM = "'Math.random' is restricted from being used";
const GET_RANDOM_VALUES = "'getRandomValues' is restricted from being used";

const ALLOWED_SOURCE = [
  'export function probe(): number {',
  '  return Math.random() + crypto.getRandomValues(new Uint32Array(1)).length;',
  '}',
  '',
].join('\n');

const PROBES: { path: string; source: string; expected: string }[] = [
  {
    path: 'src/core/probe-math.ts',
    source: 'export const r = (): number => Math.random();\n',
    expected: MATH_RANDOM,
  },
  { path: 'src/core/random/helper.ts', source: ALLOWED_SOURCE, expected: MATH_RANDOM },
  {
    path: 'src/ui/probe-crypto.ts',
    source: 'export const v = (): Uint32Array => crypto.getRandomValues(new Uint32Array(1));\n',
    expected: GET_RANDOM_VALUES,
  },
  {
    path: 'src/ui/probe-global.ts',
    source:
      'export const v = (): Uint32Array => globalThis.crypto.getRandomValues(new Uint32Array(1));\n',
    expected: GET_RANDOM_VALUES,
  },
  {
    path: 'src/ui/probe-destructure.ts',
    source: 'const { random } = Math;\nexport const r = random;\n',
    expected: MATH_RANDOM,
  },
  {
    path: 'tests/probe.test.ts',
    source: 'export const r = (): number => Math.random();\n',
    expected: MATH_RANDOM,
  },
];

/** The stylish-output lines for one file: from the line ending with its path to the next blank line. */
function sectionFor(output: string, path: string): string {
  const lines = output.split('\n');
  const start = lines.findIndex((line) => line.trimEnd().endsWith(path));
  if (start === -1) return '';
  const end = lines.findIndex((line, i) => i > start && line.trim() === '');
  return lines.slice(start, end === -1 ? undefined : end).join('\n');
}

describe('seeded random source lint rule', () => {
  it(
    'lint fails on Math.random or getRandomValues in any file other than the seeded random source',
    () => {
      const result = runInSandbox(
        Object.fromEntries(PROBES.map(({ path, source }) => [path, source])),
        'lint',
      );
      expect(result.exitCode, result.output).not.toBe(0);
      for (const { path, expected } of PROBES) {
        const section = sectionFor(result.output, path);
        expect(section, `${path}: ${result.output}`).toContain('no-restricted-properties');
        expect(section, `${path}: ${result.output}`).toContain(expected);
        expect(section, `${path}: ${result.output}`).toContain(MESSAGE);
      }
    },
    TOOLING_TIMEOUT_MS,
  );

  it(
    'the seeded random source file may call Math.random and getRandomValues',
    () => {
      expect(SEEDED_RANDOM_FILE).toBe('src/core/random/random.ts');
      expect(existsSync(join(REPO_ROOT, SEEDED_RANDOM_FILE))).toBe(true);
      const result = runInSandbox({ [SEEDED_RANDOM_FILE]: ALLOWED_SOURCE }, 'lint');
      expect(result.exitCode, result.output).toBe(0);
    },
    TOOLING_TIMEOUT_MS,
  );
});
