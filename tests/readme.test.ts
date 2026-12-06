import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('README lists setup and every npm command', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  for (const text of [
    'npm run lint',
    'npm run typecheck',
    'npm test',
    'npm run e2e',
    'npm run test:slow',
    'npm run e2e:slow',
    'npm run test:tooling',
    'npm run format',
    'npm run dev',
    'npm run build',
    'npm ci',
    'npx playwright install chromium webkit',
    'src/core/',
    '90%',
    '70%',
  ]) {
    expect(readme).toContain(text);
  }
});

it('README describes the bundled chart and its manifest', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  for (const text of [
    'src/core/chart/full-ring.json',
    'full-ring.manifest.json',
    'SHA-256',
    'full-ring.expected.tsv',
    'Do not edit it by hand',
  ]) {
    expect(readme).toContain(text);
  }
  const ignored = readFileSync(new URL('../.prettierignore', import.meta.url), 'utf8').split('\n');
  expect(ignored).toContain('src/core/chart/full-ring.json');
});
