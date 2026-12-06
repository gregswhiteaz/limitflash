import { describe, expect, it } from 'vitest';
import { BROWSER_ONLY_GLOBALS, PURE_MODULE_FILES } from '../../eslint.config.js';
import { runInSandbox, TOOLING_TIMEOUT_MS } from './support/sandbox';

const FORBIDDEN_CASES: { name: string; source: string; expected: string[] }[] = [
  {
    name: 'react',
    source: "import { useState } from 'react';\nexport const s = useState;\n",
    expected: ['no-restricted-imports', "'react'"],
  },
  {
    name: 'react-dom/client',
    source: "import { createRoot } from 'react-dom/client';\nexport const c = createRoot;\n",
    expected: ['no-restricted-imports', "'react-dom/client'"],
  },
  {
    name: 'document',
    source: 'export const t = () => document.title;\n',
    expected: ['no-restricted-globals', "'document'"],
  },
  {
    name: 'window',
    source: 'export const w = () => window.innerWidth;\n',
    expected: ['no-restricted-globals', "'window'"],
  },
  {
    name: 'navigator',
    source: 'export const o = () => navigator.onLine;\n',
    expected: ['no-restricted-globals', "'navigator'"],
  },
  {
    name: 'localStorage',
    source: "export const g = () => localStorage.getItem('k');\n",
    expected: ['no-restricted-globals', "'localStorage'"],
  },
  {
    name: 'storage code',
    source: "import { load } from '../storage/store';\nexport const l = load;\n",
    expected: ['no-restricted-imports', "'../storage/store'"],
  },
  {
    name: 'idb-keyval',
    source: "import { get } from 'idb-keyval';\nexport const g = get;\n",
    expected: ['no-restricted-imports', "'idb-keyval'"],
  },
];

describe('pure-module boundary', () => {
  it('covers src/core and the DOM globals of REQ-048.1', () => {
    expect(PURE_MODULE_FILES).toEqual(['src/core/**']);
    expect(BROWSER_ONLY_GLOBALS).toEqual(
      expect.arrayContaining(['document', 'window', 'navigator', 'localStorage', 'indexedDB']),
    );
    expect(BROWSER_ONLY_GLOBALS).not.toEqual(
      expect.arrayContaining(['console', 'setTimeout', 'URL', 'structuredClone']),
    );
  });

  it(
    'lint names each forbidden import or DOM global in src/core',
    () => {
      for (const { name, source, expected } of FORBIDDEN_CASES) {
        const result = runInSandbox({ 'src/core/probe.ts': source }, 'lint');
        for (const text of expected) {
          expect(result.output, `${name}: ${result.output}`).toContain(text);
        }
        expect(result.exitCode, name).not.toBe(0);
      }
    },
    TOOLING_TIMEOUT_MS * 2,
  );

  it(
    'the boundary applies only to src/core and allows Node-safe globals',
    () => {
      const component = [
        "import { useState } from 'react';",
        '',
        'export function Probe() {',
        '  const [n] = useState(1);',
        '  return <p>{n}</p>;',
        '}',
        '',
      ].join('\n');
      const ui = runInSandbox({ 'src/ui/probe.tsx': component }, 'lint');
      expect(ui.exitCode, ui.output).toBe(0);

      const nodeSafe = [
        'export function probe(): number {',
        "  const url = new URL('https://x.test/');",
        '  setTimeout(() => undefined, 0);',
        '  const copy = structuredClone({ n: url.href.length });',
        '  return Math.max(copy.n, 1);',
        '}',
        '',
      ].join('\n');
      const core = runInSandbox({ 'src/core/probe.ts': nodeSafe }, 'lint');
      expect(core.exitCode, core.output).toBe(0);
    },
    TOOLING_TIMEOUT_MS,
  );
});
