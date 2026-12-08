import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/** Pure modules (REQ-048.1): no React, DOM or storage code, so they run and test in plain Node. */
export const PURE_MODULE_FILES = ['src/core/**'];

/**
 * Every browser global that Node and plain ECMAScript do not provide, plus the storage and
 * navigator globals that some Node versions also expose.
 */
export const BROWSER_ONLY_GLOBALS = [
  ...new Set([
    ...Object.keys(globals.browser).filter(
      (name) => !(name in globals.node) && !(name in globals.builtin),
    ),
    'localStorage',
    'sessionStorage',
    'navigator',
  ]),
].sort();

/** The one file allowed to use Math.random and getRandomValues (REQ-048.3). */
export const SEEDED_RANDOM_FILE = 'src/core/random/random.ts';

const SEEDED_RANDOM_MESSAGE =
  'Use the seeded random source in src/core/random/random.ts (REQ-048.3).';

const FORBIDDEN_IMPORT_PATTERNS = [
  {
    group: ['react', 'react/*', 'react-dom', 'react-dom/*'],
    message: 'Pure modules must not import React (REQ-048.1).',
  },
  {
    group: ['**/storage', '**/storage/**'],
    message: 'Pure modules must not import storage code (REQ-048.1).',
  },
  {
    group: ['idb', 'idb/*', 'idb-keyval', 'dexie', 'fake-indexeddb', 'fake-indexeddb/*'],
    message: 'Pure modules must not import IndexedDB libraries (REQ-048.1).',
  },
  {
    group: ['**/ui', '**/ui/**'],
    message: 'Pure modules must not import UI code (REQ-048.1).',
  },
];

export default defineConfig(
  {
    ignores: [
      'dist',
      'dist-update',
      'coverage',
      'playwright-report',
      'test-results',
      'backlog',
      'dreams',
      'doit',
      '.claude',
    ],
  },
  js.configs.recommended,
  tseslint.configs.strict,
  tseslint.configs.stylistic,
  { files: ['src/ui/**/*.{ts,tsx}'], extends: [reactHooks.configs.flat.recommended] },
  { files: ['src/pwa/service-worker.js'], languageOptions: { globals: globals.serviceworker } },
  {
    name: 'pure-modules',
    files: PURE_MODULE_FILES,
    rules: {
      'no-restricted-imports': ['error', { patterns: FORBIDDEN_IMPORT_PATTERNS }],
      'no-restricted-globals': [
        'error',
        ...BROWSER_ONLY_GLOBALS.map((name) => ({
          name,
          message: 'DOM API in a pure module (REQ-048.1).',
        })),
      ],
    },
  },
  {
    name: 'seeded-random-only',
    rules: {
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: SEEDED_RANDOM_MESSAGE },
        { property: 'getRandomValues', message: SEEDED_RANDOM_MESSAGE },
      ],
    },
  },
  {
    name: 'seeded-random-source',
    files: [SEEDED_RANDOM_FILE],
    rules: { 'no-restricted-properties': 'off' },
  },
  prettier,
);
