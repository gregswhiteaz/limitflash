import { describe, expect, it } from 'vitest';
import config from '../../playwright.config';
import { runInSandbox, TOOLING_TIMEOUT_MS } from './support/sandbox';

const ALL_PROJECTS = [
  'chromium-375x667',
  'webkit-375x667',
  'chromium-390x844',
  'webkit-390x844',
  'chromium-1280x800',
  'webkit-1280x800',
];
const SMALL_PROJECTS = ['chromium-375x667', 'webkit-375x667'];

function trivialSpec(title: string): string {
  return [
    "import { expect, test } from '@playwright/test';",
    '',
    `test('${title}', () => expect(1).toBe(1));`,
    '',
  ].join('\n');
}

/** Projects under which `--list` shows a test from `file`, e.g. `[chromium-375x667] › smoke.spec.ts:…`. */
function projectsListing(output: string, file: string): string[] {
  const projects = [...output.matchAll(/^\s*\[([\w-]+)\] › (\S+?):\d+/gm)]
    .filter((match) => match[2] === file)
    .map((match) => match[1] ?? '');
  return [...new Set(projects)].sort();
}

describe('Playwright project matrix', () => {
  it(
    'smoke and layout sweep run in six projects, other specs in two',
    () => {
      const result = runInSandbox(
        {
          'e2e/other.spec.ts': trivialSpec('other'),
          'e2e/layout-sweep.spec.ts': trivialSpec('layout sweep'),
        },
        'e2e',
        ['--list'],
      );
      expect(result.exitCode, result.output).toBe(0);
      expect(projectsListing(result.output, 'smoke.spec.ts')).toEqual([...ALL_PROJECTS].sort());
      expect(projectsListing(result.output, 'layout-sweep.spec.ts')).toEqual(
        [...ALL_PROJECTS].sort(),
      );
      expect(projectsListing(result.output, 'other.spec.ts')).toEqual([...SMALL_PROJECTS].sort());

      const projects = config.projects ?? [];
      expect(projects.map((project) => project.name)).toEqual(expect.arrayContaining(ALL_PROJECTS));
      expect(projects).toHaveLength(ALL_PROJECTS.length);
      for (const project of projects) {
        const [browser, size] = (project.name ?? '').split('-');
        const [width, height] = (size ?? '').split('x').map(Number);
        expect(project.use?.viewport, project.name).toEqual({ width, height });
        expect(project.use?.browserName, project.name).toBe(browser);
      }
    },
    TOOLING_TIMEOUT_MS,
  );

  it(
    'slow e2e specs run only under SLOW_TESTS=1',
    () => {
      const files = { 'e2e/probe.slow.spec.ts': trivialSpec('slow probe') };

      const normal = runInSandbox(files, 'e2e', ['--list']);
      expect(normal.exitCode, normal.output).toBe(0);
      expect(projectsListing(normal.output, 'probe.slow.spec.ts')).toEqual([]);
      expect(projectsListing(normal.output, 'smoke.spec.ts')).not.toEqual([]);

      const slow = runInSandbox(files, 'e2e', ['--list'], { SLOW_TESTS: '1' });
      expect(slow.exitCode, slow.output).toBe(0);
      expect(projectsListing(slow.output, 'probe.slow.spec.ts')).toEqual(
        [...SMALL_PROJECTS].sort(),
      );
      expect(projectsListing(slow.output, 'smoke.spec.ts')).toEqual([]);
    },
    TOOLING_TIMEOUT_MS,
  );
});
