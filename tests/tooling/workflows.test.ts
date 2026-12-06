import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT } from './support/sandbox';

// Asserts on the YAML text, without a YAML parser dependency.
const read = (file: string) => readFileSync(join(REPO_ROOT, file), 'utf8');
const ci = read('.github/workflows/ci.yml');
const tooling = read('.github/workflows/tooling.yml');
const pkg = JSON.parse(read('package.json')) as { devDependencies: Record<string, string> };

const TOOLING_PATHS = [
  '.github/**',
  'tools/**',
  'tests/tooling/**',
  'package.json',
  'package-lock.json',
  '.nvmrc',
  'tsconfig.json',
  'eslint.config.js',
  'vite.config.ts',
  'playwright.config.ts',
  '.prettierrc.json',
  '.prettierignore',
  'index.html',
];

/** The text of a top-level section (`on:`, `jobs:` …) up to the next top-level key. */
function section(workflow: string, key: string): string {
  const match = new RegExp(`^${key}:\\n((?:(?: .*)?\\n)*)`, 'm').exec(workflow);
  return match?.[1] ?? '';
}

/** Each job's id and text in the `jobs:` section. */
function jobsOf(workflow: string): Map<string, string> {
  const parts = section(workflow, 'jobs').split(/^(?= {2}[\w-]+:$)/m);
  return new Map(
    parts
      .filter((text) => /^ {2}[\w-]+:$/.test(text.split('\n')[0] ?? ''))
      .map((text) => [/^ {2}([\w-]+):$/.exec(text.split('\n')[0] ?? '')?.[1] ?? '', text]),
  );
}

/** The `- '<path>'` entries under `<trigger>:` → `paths:` in the `on:` section. */
function pathsOf(on: string, trigger: string): string[] {
  const block = new RegExp(`^ {2}${trigger}:\\n {4}paths:\\n((?: {6}- .*\\n)*)`, 'm').exec(on);
  return [...(block?.[1] ?? '').matchAll(/- '([^']+)'/g)].map((match) => match[1] ?? '');
}

function containerImages(workflow: string): string[] {
  return [...workflow.matchAll(/^ {6}image: (\S+)$/gm)].map((match) => match[1] ?? '');
}

function expectUsesPinnedBySha(workflow: string): void {
  const uses = [...workflow.matchAll(/uses: (\S+)/g)].map((match) => match[1] ?? '');
  expect(uses.length).toBeGreaterThan(0);
  for (const value of uses) {
    expect(value).toMatch(/^[\w-]+\/[\w.-]+@[0-9a-f]{40}$/);
  }
}

describe('GitHub Actions workflows', () => {
  it('ci.yml runs lint+typecheck, unit with coverage and e2e as parallel 30-minute jobs', () => {
    const on = section(ci, 'on');
    expect(on).toMatch(/^ {2}push:$/m);
    expect(on).toMatch(/^ {2}pull_request:$/m);
    expect(on).not.toMatch(/paths:|paths-ignore:|branches:/);

    const jobs = jobsOf(ci);
    expect([...jobs.keys()]).toEqual([
      'checks',
      'unit',
      'e2e',
      'pages-build',
      'deploy',
      'deployed-smoke',
    ]);
    for (const [id, text] of jobs) {
      expect(text, id).toMatch(/^ {4}timeout-minutes: 30$/m);
    }
    for (const id of ['checks', 'unit', 'e2e']) {
      const text = jobs.get(id) ?? '';
      expect(text, id).not.toContain('needs:');
      expect(text, id).not.toMatch(/^ {4}if:/m);
      expect(text, id).not.toMatch(/^ {4}permissions:/m);
    }

    const checks = jobs.get('checks') ?? '';
    const unit = jobs.get('unit') ?? '';
    const e2e = jobs.get('e2e') ?? '';
    expect(checks).toContain('run: npm run lint');
    expect(checks).toContain('run: npm run typecheck');
    expect(unit).toContain('run: npm test');
    expect(e2e).toContain('run: npm run e2e');

    for (const [id, text] of jobs) {
      if (id !== 'unit') {
        expect(text, id).not.toContain('npm test');
        expect(text, id).not.toContain('--coverage');
      }
    }

    const playwright = pkg.devDependencies['@playwright/test'];
    expect(playwright).toMatch(/^\d+\.\d+\.\d+$/);
    expect(e2e).toMatch(/^ {4}container:$/m);
    expect(containerImages(e2e)).toEqual([`mcr.microsoft.com/playwright:v${playwright}-noble`]);

    for (const banned of [
      'continue-on-error',
      '|| true',
      'playwright install',
      'apt-get',
      'tools/ci',
    ]) {
      expect(ci).not.toContain(banned);
    }
    expectUsesPinnedBySha(ci);
    expect(section(ci, 'permissions')).toBe('  contents: read\n\n');
  });

  it('ci.yml deploys to GitHub Pages only after all checks pass on a push to main', () => {
    const jobs = jobsOf(ci);
    const deploy = jobs.get('deploy') ?? '';
    const smoke = jobs.get('deployed-smoke') ?? '';

    expect(deploy).toMatch(/^ {4}needs: \[checks, unit, e2e, pages-build\]$/m);
    expect(deploy).toMatch(
      /^ {4}if: github\.event_name == 'push' && github\.ref == 'refs\/heads\/main'$/m,
    );
    expect(deploy).toMatch(
      /^ {4}permissions:\n {6}contents: read\n {6}pages: write\n {6}id-token: write\n {4}\S/m,
    );
    expect(deploy).not.toContain('npm run build');
    expect(deploy).not.toContain('upload-pages-artifact');
    expect([...deploy.matchAll(/uses: ([\w-]+\/[\w.-]+)@/g)].map((m) => m[1])).toEqual([
      'actions/deploy-pages',
    ]);
    expect(deploy).not.toMatch(/^ {8}run:/m);
    expect(deploy).toMatch(
      /^ {8}id: deployment\n {8}uses: actions\/deploy-pages@[0-9a-f]{40} # v\S+$/m,
    );
    expect(deploy).toMatch(/^ {6}name: github-pages$/m);
    expect(deploy).toMatch(/^ {6}page_url: \$\{\{ steps\.deployment\.outputs\.page_url \}\}$/m);
    for (const banned of ['always()', 'failure()', 'cancelled()', 'LIMITFLASH_E2E_STUB_ROUTES']) {
      expect(deploy).not.toContain(banned);
    }
    expect([...ci.matchAll(/pages: write/g)]).toHaveLength(1);
    expect([...ci.matchAll(/id-token: write/g)]).toHaveLength(1);

    expect(smoke).toMatch(/^ {4}needs: deploy$/m);
    expect(smoke).not.toMatch(/^ {4}if:/m);
    expect(smoke).not.toMatch(/^ {4}permissions:/m);
    for (const banned of ['always()', 'failure()', 'cancelled()']) {
      expect(smoke).not.toContain(banned);
    }
    expect(containerImages(smoke)).toEqual(containerImages(jobs.get('e2e') ?? ''));
    expect(smoke).toMatch(
      /^ {8}run: npx playwright test e2e\/deployed\.spec\.ts --project=chromium-375x667$/m,
    );
    expect(smoke).toMatch(/^ {10}DEPLOYED_URL: \$\{\{ needs\.deploy\.outputs\.page_url \}\}$/m);

    expectUsesPinnedBySha(ci);
    expect(section(ci, 'permissions')).toBe('  contents: read\n\n');
  });

  it('ci.yml builds and uploads the Pages artifact once, in a job with no Pages or OIDC permission', () => {
    const jobs = jobsOf(ci);
    const build = jobs.get('pages-build') ?? '';

    expect(build).toMatch(/^ {4}needs: \[checks, unit, e2e\]$/m);
    expect(build).toMatch(
      /^ {4}if: github\.event_name == 'push' && github\.ref == 'refs\/heads\/main'$/m,
    );
    expect(build).not.toMatch(/^ {4}(permissions|environment|concurrency):/m);
    expect(build).not.toMatch(/pages: write|id-token: write/);
    expect(build).toMatch(
      /^ {8}uses: actions\/checkout@[0-9a-f]{40} # v\S+\n {8}with:\n {10}persist-credentials: false$/m,
    );
    expect(build).toMatch(/^ {8}run: npm run build$/m);
    expect(build).toMatch(
      /^ {8}uses: actions\/upload-pages-artifact@[0-9a-f]{40} # v\S+\n {8}with:\n {10}path: dist$/m,
    );
    for (const banned of [
      'always()',
      'failure()',
      'cancelled()',
      'continue-on-error',
      'LIMITFLASH_E2E_STUB_ROUTES',
    ]) {
      expect(build).not.toContain(banned);
    }

    for (const [id, text] of jobs) {
      if (id !== 'pages-build') {
        expect(text, id).not.toContain('upload-pages-artifact');
      }
    }
    expect([...ci.matchAll(/actions\/upload-pages-artifact@/g)]).toHaveLength(1);

    expectUsesPinnedBySha(ci);
  });

  it('tooling.yml runs tooling tests on tooling path changes and on a daily schedule', () => {
    const on = section(tooling, 'on');
    expect(pathsOf(on, 'push')).toEqual(TOOLING_PATHS);
    expect(pathsOf(on, 'pull_request')).toEqual(TOOLING_PATHS);
    expect([...on.matchAll(/^ {2}schedule:\n {4}- cron: '[^']+'$/gm)]).toHaveLength(1);
    expect([...on.matchAll(/cron:/g)]).toHaveLength(1);

    const jobs = jobsOf(tooling);
    expect(jobs.size).toBe(1);
    const job = [...jobs.values()][0] ?? '';
    expect(job).toContain('run: npm run test:tooling');
    expect(job).toMatch(/^ {4}timeout-minutes: 30$/m);
    expect(containerImages(job)).toEqual(containerImages(jobsOf(ci).get('e2e') ?? ''));

    expectUsesPinnedBySha(tooling);
    expect(section(tooling, 'permissions')).toBe('  contents: read\n\n');
    expect(ci).not.toContain('test:tooling');
    expect(ci).not.toContain('tests/tooling');
  });
});
