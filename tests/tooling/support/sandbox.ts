import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export type SandboxScript = 'lint' | 'typecheck' | 'test' | 'test:slow' | 'e2e' | 'e2e:slow';

export interface SandboxResult {
  exitCode: number;
  /** stdout followed by stderr. */
  output: string;
  timedOut: boolean;
}

export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');

/** Test timeout for every tooling test that runs a real npm script. */
export const TOOLING_TIMEOUT_MS = 180_000;

const RUN_TIMEOUT_MS = 120_000;

const SANDBOX_FILES = [
  'package.json',
  'tsconfig.json',
  'eslint.config.js',
  '.prettierrc.json',
  '.prettierignore',
  'vite.config.ts',
  'playwright.config.ts',
  'index.html',
  'src/main.tsx',
  'e2e/smoke.spec.ts',
];

// Copied whole (tests and data included) so new screens, the core modules they import, the
// service-worker and storage code main.tsx imports, e2e helpers and the PWA plugins that vite.config.ts loads
// (the precache plugin reads src/pwa/service-worker.js) reach the sandbox; probes add their own files
// next to them. Other e2e specs stay out.
const APP_DIRS = ['src/ui', 'src/core', 'src/pwa', 'src/storage', 'e2e/support'];

/**
 * Dirs that vite.config.ts imports, plus src/assets because the install plugin reads the logo from it;
 * enough for a sandbox that holds only probe sources.
 */
export const CONFIG_DIRS = ['tools/pwa', 'tools/privacy', 'src/assets'];

const SANDBOX_DIRS = [...APP_DIRS, ...CONFIG_DIRS];

// Variables that would make the nested run act as a Vitest worker, a test group or CI.
const SCRUBBED_ENV_PREFIXES = ['VITEST', 'NODE_V8_COVERAGE', 'TEST', 'TOOLING_TESTS', 'SLOW_TESTS'];

function writeFile(root: string, relativePath: string, content: string): void {
  const target = join(root, relativePath);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
}

export function sandboxEnv(env: Record<string, string>): NodeJS.ProcessEnv {
  const inherited = Object.entries(process.env).filter(
    ([key]) => key !== 'CI' && !SCRUBBED_ENV_PREFIXES.some((prefix) => key.startsWith(prefix)),
  );
  return { ...Object.fromEntries(inherited), ...env };
}

/**
 * Runs `npm run <script>` in a throw-away copy of the project plus the given probe files, and
 * removes the copy afterwards. The copy holds the project files and `dirs` (by default the app and
 * config dirs; pass `CONFIG_DIRS` for a config-only sandbox).
 */
export function runInSandbox(
  files: Record<string, string>,
  script: SandboxScript,
  args?: string[],
  env: Record<string, string> = {},
  dirs: readonly string[] = SANDBOX_DIRS,
): SandboxResult {
  const dir = mkdtempSync(join(tmpdir(), 'limitflash-sandbox-'));
  try {
    for (const file of SANDBOX_FILES) {
      mkdirSync(dirname(join(dir, file)), { recursive: true });
      copyFileSync(join(REPO_ROOT, file), join(dir, file));
    }
    for (const directory of dirs) {
      cpSync(join(REPO_ROOT, directory), join(dir, directory), { recursive: true });
    }
    symlinkSync(join(REPO_ROOT, 'node_modules'), join(dir, 'node_modules'), 'dir');
    for (const [relativePath, content] of Object.entries(files)) {
      writeFile(dir, relativePath, content);
    }
    const result = spawnSync('npm', ['run', script, ...(args ? ['--', ...args] : [])], {
      cwd: dir,
      encoding: 'utf8',
      timeout: RUN_TIMEOUT_MS,
      maxBuffer: 64 * 1024 * 1024,
      env: sandboxEnv(env),
    });
    const timedOut = (result.error as NodeJS.ErrnoException | undefined)?.code === 'ETIMEDOUT';
    return {
      exitCode: result.status ?? -1,
      output: (result.stdout ?? '') + (result.stderr ?? ''),
      timedOut,
    };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
