// `npm run chart:refresh -- <path to TLH Trainer>` (TASK-1.12): replaces the bundled full-ring chart with a
// byte-for-byte copy of TLH Trainer's and records its version and SHA-256 in the manifest. Any failure leaves
// both files unchanged. Run with `node --import ./tools/chart/resolve-ts.js tools/chart/refresh.ts`.
import { createHash } from 'node:crypto';
import { readFileSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ChartFormatError, parseChart } from '../../src/core/chart/chart';

const CHART_FILE = fileURLToPath(new URL('../../src/core/chart/full-ring.json', import.meta.url));
const MANIFEST_FILE = fileURLToPath(
  new URL('../../src/core/chart/full-ring.manifest.json', import.meta.url),
);
const SOURCE_SUFFIX = 'src/advice/charts/full-ring.json';
const MAX_SOURCE_BYTES = 1024 * 1024;
const USAGE = 'Usage: npm run chart:refresh -- <path to TLH Trainer>';
const UNCHANGED = 'Bundled chart and manifest are unchanged.';

export class RefreshError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RefreshError';
  }
}

function sourcePath(tlhRoot: string): string {
  return resolve(process.env.INIT_CWD ?? process.cwd(), tlhRoot, SOURCE_SUFFIX);
}

function readSource(source: string): Buffer {
  const unreadable = `cannot read ${source} (expected TLH Trainer's ${SOURCE_SUFFIX})`;
  let bytes: Buffer;
  try {
    const stats = statSync(source);
    if (!stats.isFile()) throw new RefreshError(unreadable);
    if (stats.size > MAX_SOURCE_BYTES) throw new RefreshError(`${source} is larger than 1 MiB`);
    bytes = readFileSync(source);
  } catch (error) {
    if (error instanceof RefreshError) throw error;
    throw new RefreshError(unreadable);
  }
  let json: unknown;
  try {
    json = JSON.parse(bytes.toString('utf8'));
  } catch {
    throw new RefreshError(`${source} is not valid JSON`);
  }
  try {
    parseChart(json);
  } catch (error) {
    if (error instanceof ChartFormatError) throw new RefreshError(error.message);
    throw error;
  }
  return bytes;
}

/** Writes both files via renamed temp siblings; restores the old chart if the manifest rename fails. */
function writeBundled(chartBytes: Buffer, manifestText: string): void {
  const chartTmp = `${CHART_FILE}.${process.pid}.tmp`;
  const manifestTmp = `${MANIFEST_FILE}.${process.pid}.tmp`;
  try {
    const oldChart = readFileSync(CHART_FILE);
    writeFileSync(chartTmp, chartBytes);
    writeFileSync(manifestTmp, manifestText);
    renameSync(chartTmp, CHART_FILE);
    try {
      renameSync(manifestTmp, MANIFEST_FILE);
    } catch (error) {
      writeFileSync(chartTmp, oldChart);
      renameSync(chartTmp, CHART_FILE);
      throw error;
    }
  } catch (error) {
    throw new RefreshError(`could not write the bundled chart: ${(error as Error).message}`);
  } finally {
    rmSync(chartTmp, { force: true });
    rmSync(manifestTmp, { force: true });
  }
}

export function refreshChart(tlhRoot: string): { version: 1; sha256: string } {
  const bytes = readSource(sourcePath(tlhRoot));
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const manifest = {
    source: 'limitholdem/src/advice/charts/full-ring.json',
    format: 'tlh-preflop-chart',
    version: 1,
    sha256,
  };
  writeBundled(bytes, JSON.stringify(manifest, null, 2) + '\n');
  return { version: 1, sha256 };
}

function main(args: readonly string[]): number {
  const [tlhRoot] = args;
  if (args.length !== 1 || !tlhRoot) {
    console.error(USAGE);
    return 2;
  }
  try {
    const { version, sha256 } = refreshChart(tlhRoot);
    console.log(
      `Bundled chart refreshed from ${sourcePath(tlhRoot)}: version ${version}, SHA-256 ${sha256}`,
    );
    return 0;
  } catch (error) {
    if (!(error instanceof RefreshError)) throw error;
    console.error(`chart:refresh: ${error.message}\n${UNCHANGED}`);
    return 1;
  }
}

const entry = process.argv[1];
// Node reports the main module by its real path (macOS temp dirs are symlinks), so compare real paths.
if (entry !== undefined && import.meta.url === pathToFileURL(realpathSync(entry)).href) {
  process.exitCode = main(process.argv.slice(2));
}
