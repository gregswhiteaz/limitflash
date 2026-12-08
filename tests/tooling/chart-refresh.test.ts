import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  copyFileSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CONFIG_DIRS, REPO_ROOT, sandboxEnv, TOOLING_TIMEOUT_MS } from './support/sandbox';

const CHART_DIR = 'src/core/chart';
const CHART = `${CHART_DIR}/full-ring.json`;
const MANIFEST = `${CHART_DIR}/full-ring.manifest.json`;
const SOURCE = 'src/advice/charts/full-ring.json';
const UNCHANGED = 'Bundled chart and manifest are unchanged.';

const sha256 = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');

const manifestText = (sha: string) =>
  JSON.stringify(
    {
      source: 'limitholdem/src/advice/charts/full-ring.json',
      format: 'tlh-preflop-chart',
      version: 1,
      sha256: sha,
    },
    null,
    2,
  ) + '\n';

const realChart = () => readFileSync(join(REPO_ROOT, CHART));
const realChartJson = () => JSON.parse(realChart().toString('utf8')) as Record<string, unknown>;

interface Snapshot {
  chart: Buffer;
  manifest: Buffer;
  files: string[];
}

function snapshot(root: string): Snapshot {
  return {
    chart: readFileSync(join(root, CHART)),
    manifest: readFileSync(join(root, MANIFEST)),
    files: readdirSync(join(root, CHART_DIR)).sort(),
  };
}

/** A throw-away project whose bundled chart is a stale but valid v1 chart with a matching manifest. */
function makeProject(root: string): void {
  for (const file of ['package.json', 'vite.config.ts', 'tsconfig.json']) {
    copyFileSync(join(REPO_ROOT, file), join(root, file));
  }
  for (const dir of [...CONFIG_DIRS, 'tools/chart', CHART_DIR]) {
    cpSync(join(REPO_ROOT, dir), join(root, dir), { recursive: true });
  }
  symlinkSync(join(REPO_ROOT, 'node_modules'), join(root, 'node_modules'), 'dir');
  const stale = realChartJson();
  stale.justification = `${String(stale.justification)} (old)`;
  const staleText = JSON.stringify(stale, null, 2) + '\n';
  writeFileSync(join(root, CHART), staleText);
  writeFileSync(join(root, MANIFEST), manifestText(sha256(Buffer.from(staleText))));
}

function writeSource(tlh: string, content: Uint8Array | string): void {
  mkdirSync(join(tlh, 'src/advice/charts'), { recursive: true });
  writeFileSync(join(tlh, SOURCE), content);
}

function refresh(project: string, args: string[]): { exitCode: number; output: string } {
  const result = spawnSync(
    'npm',
    ['run', 'chart:refresh', ...(args.length ? ['--', ...args] : [])],
    {
      cwd: project,
      encoding: 'utf8',
      env: sandboxEnv({}),
    },
  );
  return { exitCode: result.status ?? -1, output: (result.stdout ?? '') + (result.stderr ?? '') };
}

/** Runs `body` with a fresh temp project and temp TLH dir, then checks the repo's chart is untouched. */
function withTempDirs(body: (project: string, tlh: string) => void): void {
  const repoBefore = snapshot(REPO_ROOT);
  const project = mkdtempSync(join(tmpdir(), 'limitflash-chart-project-'));
  const tlh = mkdtempSync(join(tmpdir(), 'limitflash-chart-tlh-'));
  try {
    makeProject(project);
    body(project, tlh);
  } finally {
    rmSync(project, { recursive: true, force: true });
    rmSync(tlh, { recursive: true, force: true });
  }
  const repoAfter = snapshot(REPO_ROOT);
  expect(repoAfter.chart.equals(repoBefore.chart)).toBe(true);
  expect(repoAfter.manifest.equals(repoBefore.manifest)).toBe(true);
}

function expectRejected(source: Record<string, unknown>, message: string): void {
  withTempDirs((project, tlh) => {
    writeSource(tlh, JSON.stringify(source, null, 2));
    const before = snapshot(project);
    const result = refresh(project, [tlh]);
    expect(result.exitCode, result.output).not.toBe(0);
    expect(result.output).toContain(message);
    expect(result.output).toContain(UNCHANGED);
    expect(snapshot(project)).toEqual(before);
  });
}

describe('npm run chart:refresh', () => {
  it(
    "refresh copies TLH Trainer's chart byte for byte and records version 1 and its SHA-256",
    () => {
      withTempDirs((project, tlh) => {
        const real = realChart();
        const realSha = sha256(real);
        writeSource(tlh, real);
        expect(readFileSync(join(project, CHART)).equals(real)).toBe(false);

        const result = refresh(project, [tlh]);
        expect(result.exitCode, result.output).toBe(0);
        expect(result.output).toContain('SHA-256 985159dc');

        const after = snapshot(project);
        expect(after.chart.equals(real)).toBe(true);
        expect(after.manifest.toString('utf8')).toBe(manifestText(realSha));
        expect(JSON.parse(after.manifest.toString('utf8'))).toEqual({
          source: 'limitholdem/src/advice/charts/full-ring.json',
          format: 'tlh-preflop-chart',
          version: 1,
          sha256: realSha,
        });
        expect(after.files.filter((file) => file.endsWith('.tmp'))).toEqual([]);

        const checksum = spawnSync(
          'npx',
          ['vitest', 'run', 'src/core/chart/full-ring.manifest.test.ts'],
          { cwd: project, encoding: 'utf8', env: sandboxEnv({}) },
        );
        expect(checksum.status, checksum.stdout + checksum.stderr).toBe(0);
      });
    },
    TOOLING_TIMEOUT_MS,
  );

  it(
    'a source chart of another format is rejected and the bundled chart and manifest are unchanged',
    () => {
      expectRejected(
        { ...realChartJson(), format: 'other-chart' },
        'expected format "tlh-preflop-chart"',
      );
    },
    TOOLING_TIMEOUT_MS,
  );

  it(
    'a version 2 source chart is rejected and the bundled chart and manifest are unchanged',
    () => {
      expectRejected({ ...realChartJson(), version: 2 }, 'version 1');
    },
    TOOLING_TIMEOUT_MS,
  );

  it(
    'a missing argument, missing chart file or invalid JSON leaves the bundled chart and manifest unchanged',
    () => {
      withTempDirs((project, tlh) => {
        const before = snapshot(project);

        const usage = refresh(project, []);
        expect(usage.exitCode, usage.output).toBe(2);
        expect(usage.output).toContain('Usage: npm run chart:refresh -- <path to TLH Trainer>');
        expect(snapshot(project)).toEqual(before);

        const missing = refresh(project, [tlh]);
        expect(missing.exitCode, missing.output).toBe(1);
        expect(missing.output).toContain('cannot read');
        expect(missing.output).toContain(UNCHANGED);
        expect(snapshot(project)).toEqual(before);

        writeSource(tlh, '{not json');
        const invalid = refresh(project, [tlh]);
        expect(invalid.exitCode, invalid.output).toBe(1);
        expect(invalid.output).toContain('is not valid JSON');
        expect(invalid.output).toContain(UNCHANGED);
        expect(snapshot(project)).toEqual(before);
      });
    },
    TOOLING_TIMEOUT_MS,
  );
});
