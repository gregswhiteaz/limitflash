import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CONFIG_DIRS, REPO_ROOT, runInSandbox, TOOLING_TIMEOUT_MS } from './support/sandbox';

const TYPE_ERROR = { 'src/ui/probe.ts': "export const n: number = 'x';\n" };
const UNFORMATTED = { 'src/ui/probe.ts': 'export const x = {a:1}\n' };

function unitTest(title: string, actual: number): string {
  return [
    "import { expect, it } from 'vitest';",
    '',
    `it('${title}', () => expect(${actual}).toBe(1));`,
    '',
  ].join('\n');
}

describe('npm commands', () => {
  it(
    'each command runs only its own check',
    () => {
      const lint = runInSandbox(TYPE_ERROR, 'lint');
      expect(lint.exitCode, lint.output).toBe(0);

      const typecheckUnformatted = runInSandbox(UNFORMATTED, 'typecheck');
      expect(typecheckUnformatted.exitCode, typecheckUnformatted.output).toBe(0);

      const typecheckFailingTest = runInSandbox(
        { 'tests/probe.test.ts': unitTest('probe fails', 2) },
        'typecheck',
      );
      expect(typecheckFailingTest.exitCode, typecheckFailingTest.output).toBe(0);
    },
    TOOLING_TIMEOUT_MS,
  );

  it(
    'lint fails on an ESLint error and passes when it is fixed',
    () => {
      const broken = runInSandbox({ 'src/ui/probe.ts': 'export const x: any = 1;\n' }, 'lint');
      expect(broken.output).toContain('@typescript-eslint/no-explicit-any');
      expect(broken.exitCode).not.toBe(0);

      const fixed = runInSandbox({ 'src/ui/probe.ts': 'export const x = 1;\n' }, 'lint');
      expect(fixed.exitCode, fixed.output).toBe(0);
    },
    TOOLING_TIMEOUT_MS,
  );

  it(
    'typecheck fails on a type error and on an implicit any',
    () => {
      const typeError = runInSandbox(TYPE_ERROR, 'typecheck');
      expect(typeError.output).toContain('TS2322');
      expect(typeError.output).toContain('src/ui/probe.ts');
      expect(typeError.exitCode).not.toBe(0);

      const implicitAny = runInSandbox(
        { 'src/ui/probe.ts': 'export function f(a) { return a; }\n' },
        'typecheck',
      );
      expect(implicitAny.output).toContain('TS7006');
      expect(implicitAny.exitCode).not.toBe(0);
    },
    TOOLING_TIMEOUT_MS,
  );

  it(
    'npm test fails when a unit test fails',
    () => {
      const failing = runInSandbox(
        { 'tests/probe.test.ts': unitTest('probe fails', 2) },
        'test',
        undefined,
        {},
        CONFIG_DIRS,
      );
      expect(failing.output).toContain('probe fails');
      expect(failing.exitCode).not.toBe(0);

      const passing = runInSandbox(
        { 'tests/probe.test.ts': unitTest('probe fails', 1) },
        'test',
        undefined,
        {},
        CONFIG_DIRS,
      );
      expect(passing.exitCode, passing.output).toBe(0);
    },
    TOOLING_TIMEOUT_MS,
  );

  it(
    'npm run e2e fails when an e2e spec fails',
    () => {
      const probe = [
        "import { expect, test } from '@playwright/test';",
        '',
        "test('probe fails', async ({ page }) => {",
        "  await page.goto('/');",
        "  await expect(page.locator('#app-root')).toHaveText('not the app', { timeout: 2_000 });",
        '});',
        '',
      ].join('\n');
      const result = runInSandbox({ 'e2e/probe.spec.ts': probe }, 'e2e', [
        '--project=chromium-375x667',
        'e2e/probe.spec.ts',
      ]);

      expect(result.output).toContain('probe fails');
      expect(result.output).toContain('1 failed');
      expect(result.exitCode).not.toBe(0);
    },
    TOOLING_TIMEOUT_MS,
  );

  it(
    'lint fails on one warning and on one unformatted line',
    () => {
      const warning = runInSandbox(
        { 'src/ui/probe.ts': `/* eslint no-console: "warn" */\nconsole.log('x');\n` },
        'lint',
      );
      expect(warning.output).toContain('no-console');
      expect(warning.output).toContain('too many warnings');
      expect(warning.exitCode).not.toBe(0);

      const unformatted = runInSandbox(UNFORMATTED, 'lint');
      expect(unformatted.output).toContain('src/ui/probe.ts');
      expect(unformatted.output).toContain('Code style issues found');
      expect(unformatted.exitCode).not.toBe(0);
    },
    TOOLING_TIMEOUT_MS,
  );

  it('tsconfig turns on strict mode', () => {
    const tsconfig = JSON.parse(readFileSync(join(REPO_ROOT, 'tsconfig.json'), 'utf8')) as {
      compilerOptions: Record<string, unknown>;
    };
    expect(tsconfig.compilerOptions.strict).toBe(true);
    expect(tsconfig.compilerOptions.noUncheckedIndexedAccess).toBe(true);
  });

  it(
    'npm test excludes tooling and slow tests and test:slow runs only slow tests',
    () => {
      const probes = {
        'tests/probe.test.ts': unitTest('unit probe', 1),
        'tests/tooling/probe.test.ts': unitTest('tooling probe', 2),
        'tests/probe.slow.test.ts': unitTest('slow probe', 2),
      };

      const test = runInSandbox(probes, 'test', undefined, {}, CONFIG_DIRS);
      expect(test.exitCode, test.output).toBe(0);
      expect(test.output).not.toContain('tooling probe');
      expect(test.output).not.toContain('slow probe');

      const slow = runInSandbox(probes, 'test:slow', undefined, {}, CONFIG_DIRS);
      expect(slow.output).toContain('slow probe');
      expect(slow.output).not.toContain('tooling probe');
      expect(slow.exitCode).not.toBe(0);

      const noSlowTests = runInSandbox({}, 'test:slow', undefined, {}, CONFIG_DIRS);
      expect(noSlowTests.exitCode, noSlowTests.output).toBe(0);
    },
    TOOLING_TIMEOUT_MS,
  );
});
