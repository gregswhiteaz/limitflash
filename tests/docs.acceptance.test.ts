import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

function listedCommand(name: string): string {
  return name === 'test' ? '`npm test`' : `\`npm run ${name}\``;
}

function missingCommands(scripts: Record<string, string>, readme: string): string[] {
  return Object.keys(scripts)
    .map(listedCommand)
    .filter((command) => !readme.includes(command));
}

function section(markdown: string, heading: string): string {
  const lines = markdown.split('\n');
  const start = lines.indexOf(heading);
  if (start === -1) return '';
  const end = lines.findIndex((line, i) => i > start && line.startsWith('## '));
  return lines.slice(start, end === -1 ? undefined : end).join('\n');
}

it('LICENSE reserves all rights and grants no licence', () => {
  const license = read('LICENSE');
  expect(license.split('\n')[0]).toBe('Copyright (c) 2026 GS White. All rights reserved.');
  expect(license).toContain('No licence is granted');
  expect(license).not.toContain('@');
});

it('README has setup and the Mac and iPhone install steps', () => {
  const readme = read('README.md');
  expect(section(readme, '## Setup')).toContain('npm ci');
  const install = section(readme, '## Install the app');
  for (const text of [
    'https://gregswhiteaz.github.io/limitflash/',
    'Mac, Chrome',
    'click Install in the address bar',
    'Mac, Safari',
    'File > Add to Dock',
    'iPhone, Safari',
    'Share > Add to Home Screen',
  ]) {
    expect(install).toContain(text);
  }
  expect(readme.indexOf('## Install the app')).toBeLessThan(readme.indexOf('## Commands'));
});

it('every package.json script is listed in the README', () => {
  const { scripts } = JSON.parse(read('package.json')) as { scripts: Record<string, string> };
  expect(Object.keys(scripts).length).toBeGreaterThan(0);
  expect(missingCommands(scripts, read('README.md'))).toEqual([]);
});

it('the script check names a script missing from the README', () => {
  expect(
    missingCommands(
      { test: 'x', e2e: 'z', 'e2e:slow': 'y' },
      'Run `npm test` and `npm run e2e:slow`.',
    ),
  ).toEqual(['`npm run e2e`']);
});
