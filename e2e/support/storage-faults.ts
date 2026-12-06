import type { Page } from '@playwright/test';

// TASK-2.7: put the app's storage into the states REQ-043.4 and REQ-043.5 handle.

/** Hides IndexedDB from the page from its next navigation on, so opening the store fails. */
export async function withoutIndexedDB(page: Page): Promise<void> {
  await page.addInitScript(() => {
    Object.defineProperty(globalThis, 'indexedDB', { configurable: true, get: () => undefined });
  });
}

/** Writes one `{ bad: true }` answer (and `settings`, if given) into the app's existing database through raw
 *  IndexedDB in the page. The page must already have launched the app once; reload it afterwards. */
export async function seedUnreadableProgress(page: Page, settings?: unknown): Promise<void> {
  await page.evaluate(
    (value) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('limitflash');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const stores = value === undefined ? ['answers'] : ['answers', 'settings'];
          const t = db.transaction(stores, 'readwrite');
          t.objectStore('answers').add({ bad: true });
          if (value !== undefined) t.objectStore('settings').put(value, 'settings');
          t.oncomplete = () => {
            db.close();
            resolve();
          };
          t.onabort = () => {
            db.close();
            reject(t.error);
          };
        };
      }),
    settings,
  );
}
