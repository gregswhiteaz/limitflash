import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import {
  listOutputFiles,
  precacheVersion,
  renderServiceWorker,
} from '../../tools/pwa/precache-plugin';

// TASK-2.10 D-2: build N served by a stock `vite preview` per browser (playwright.config.ts), then build N+1
// deployed in place. TASK-7.10 reuses these helpers.

export type UpdateBrowser = 'chromium' | 'webkit';

export const UPDATE_PORTS: Readonly<Record<UpdateBrowser, number>> = {
  chromium: 4175,
  webkit: 4176,
};

const ROOT = join(import.meta.dirname, '..', '..');
const TEMPLATE = join(ROOT, 'src', 'pwa', 'service-worker.js');
export const BUILD_MARKER = '<meta name="limitflash-e2e-build" content="n1">';

/** The browser of a 375x667 project, the only projects that run the update journeys. */
export function updateBrowser(browserName: string): UpdateBrowser {
  if (browserName !== 'chromium' && browserName !== 'webkit') {
    throw new Error(`No update server for ${browserName}`);
  }
  return browserName;
}

/** The directory the browser's preview server serves. */
export const servedDir = (browser: UpdateBrowser) => join(ROOT, 'dist-update', browser);

/** Build N as built, kept untouched. */
export const pristineDir = (browser: UpdateBrowser) => join(ROOT, 'dist-update', `${browser}-n`);

/** Serves build N again. */
export function restoreBuildN(browser: UpdateBrowser): void {
  const served = servedDir(browser);
  rmSync(served, { recursive: true, force: true });
  cpSync(pristineDir(browser), served, { recursive: true });
}

/**
 * Serves build N+1 (A-4): build N with BUILD_MARKER after the first `<head>`, and `sw.js` re-rendered the way
 * precachePlugin writes it for that output. Returns N+1's precache version.
 */
export function deployNextBuild(browser: UpdateBrowser): string {
  const served = servedDir(browser);
  const indexPath = join(served, 'index.html');
  const index = readFileSync(indexPath, 'utf8');
  const head = index.indexOf('<head>');
  if (head === -1) throw new Error(`${indexPath} has no <head>`);
  const at = head + '<head>'.length;
  writeFileSync(indexPath, index.slice(0, at) + BUILD_MARKER + index.slice(at));
  const files = listOutputFiles(served);
  const version = precacheVersion(served, files);
  writeFileSync(
    join(served, 'sw.js'),
    renderServiceWorker(readFileSync(TEMPLATE, 'utf8'), files, version),
  );
  return version;
}

export interface DatabaseDump {
  readonly version: number;
  readonly stores: Record<string, { keys: IDBValidKey[]; values: unknown[] }>;
}

/** Every key and value of every store of the app's database, read through raw IndexedDB in the page. */
export function readDatabase(page: Page): Promise<DatabaseDump> {
  return page.evaluate(
    () =>
      new Promise<DatabaseDump>((resolve, reject) => {
        const open = indexedDB.open('limitflash');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const names = [...db.objectStoreNames];
          const dump: DatabaseDump = { version: db.version, stores: {} };
          if (names.length === 0) {
            db.close();
            resolve(dump);
            return;
          }
          const t = db.transaction(names, 'readonly');
          const requests = names.map((name) => {
            const store = t.objectStore(name);
            return { name, keys: store.getAllKeys(), values: store.getAll() };
          });
          t.oncomplete = () => {
            db.close();
            for (const { name, keys, values } of requests) {
              dump.stores[name] = { keys: keys.result, values: values.result as unknown[] };
            }
            resolve(dump);
          };
          t.onabort = () => {
            db.close();
            reject(t.error);
          };
        };
      }),
  );
}

/**
 * Rewrites the app's database as version 1 (A-5): the step-0 stores of APP_SCHEMA holding every dumped entry
 * under its key, with each answer as a schema 1 record (no `retry`, `schemaVersion: 1`).
 */
export function rewriteAsVersion1(page: Page, dump: DatabaseDump): Promise<void> {
  // IDBValidKey is recursive, which Playwright's argument types cannot expand. The app's keys are all
  // strings or numbers.
  const stores = dump.stores as Record<string, { keys: (string | number)[]; values: unknown[] }>;
  return page.evaluate(
    (entries) =>
      new Promise<void>((resolve, reject) => {
        const removed = indexedDB.deleteDatabase('limitflash');
        removed.onerror = () => reject(removed.error);
        removed.onsuccess = () => {
          const open = indexedDB.open('limitflash', 1);
          open.onerror = () => reject(open.error);
          open.onupgradeneeded = () => {
            const db = open.result;
            db.createObjectStore('answers', { autoIncrement: true });
            db.createObjectStore('decks', { keyPath: 'id' });
            for (const name of ['schedules', 'lessonTicks', 'progress', 'settings', 'meta']) {
              db.createObjectStore(name);
            }
          };
          open.onsuccess = () => {
            const db = open.result;
            const t = db.transaction([...db.objectStoreNames], 'readwrite');
            for (const [name, { keys, values }] of Object.entries(entries)) {
              const store = t.objectStore(name);
              values.forEach((value, i) => {
                if (name === 'decks') {
                  store.put(value);
                } else if (name === 'answers') {
                  const record: Record<string, unknown> = {
                    ...(value as Record<string, unknown>),
                    schemaVersion: 1,
                  };
                  delete record.retry;
                  store.put(record, keys[i]);
                } else {
                  store.put(value, keys[i]);
                }
              });
            }
            t.oncomplete = () => {
              db.close();
              resolve();
            };
            t.onabort = () => {
              db.close();
              reject(t.error);
            };
          };
        };
      }),
    stores,
  );
}
