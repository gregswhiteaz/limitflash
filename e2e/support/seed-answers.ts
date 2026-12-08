import type { Page } from '@playwright/test';
import type { DeckRecord } from '../../src/core/deck/deck-record';
import type { AnswerRecord } from '../../src/core/record/answer-record';

// TASK-9.1: give the app a stored answer history.

/** Adds `records`, oldest first, to the `answers` store of the app's existing database through raw IndexedDB in
 *  the page. The page must already have launched the app once; reload it afterwards. */
export async function seedAnswers(page: Page, records: readonly AnswerRecord[]): Promise<void> {
  await page.evaluate(
    (values) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('limitflash');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const t = db.transaction(['answers'], 'readwrite');
          const store = t.objectStore('answers');
          for (const value of values) store.add(value);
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
    records,
  );
}

/** TASK-9.5: puts `records` into the `decks` store of the app's existing database through raw IndexedDB in the
 *  page. The page must already have launched the app once; reload it afterwards. */
export async function seedDecks(page: Page, records: readonly DeckRecord[]): Promise<void> {
  await page.evaluate(
    (values) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('limitflash');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const t = db.transaction(['decks'], 'readwrite');
          const store = t.objectStore('decks');
          for (const value of values) store.put(value);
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
    records,
  );
}

/** TASK-9.8: puts `value` under `key` in the `progress` store of the app's existing database through raw IndexedDB
 *  in the page. The page must already have launched the app once; reload it afterwards. */
export async function seedProgressSlot(page: Page, key: string, value: unknown): Promise<void> {
  await page.evaluate(
    ([slot, stored]) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('limitflash');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const t = db.transaction(['progress'], 'readwrite');
          t.objectStore('progress').put(stored, slot);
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
    [key, value] as const,
  );
}

/** TASK-10.2: the value under key `settings` in the `settings` store of the app's database, read through raw
 *  IndexedDB in the page; undefined when none is stored. */
export async function readStoredSettings(page: Page): Promise<unknown> {
  return page.evaluate(
    () =>
      new Promise<unknown>((resolve, reject) => {
        const open = indexedDB.open('limitflash');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const request = db
            .transaction(['settings'], 'readonly')
            .objectStore('settings')
            .get('settings');
          request.onsuccess = () => {
            db.close();
            resolve(request.result);
          };
          request.onerror = () => {
            db.close();
            reject(request.error);
          };
        };
      }),
  );
}

/** TASK-10.1: every record in the `answers` store of the app's database, oldest first, read through raw IndexedDB
 *  in the page. */
export async function readStoredAnswers(page: Page): Promise<AnswerRecord[]> {
  return page.evaluate(
    () =>
      new Promise<AnswerRecord[]>((resolve, reject) => {
        const open = indexedDB.open('limitflash');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const request = db.transaction(['answers'], 'readonly').objectStore('answers').getAll();
          request.onsuccess = () => {
            db.close();
            resolve(request.result as AnswerRecord[]);
          };
          request.onerror = () => {
            db.close();
            reject(request.error);
          };
        };
      }),
  );
}

/** TASK-7.12: every record in the `decks` store of the app's database, read through raw IndexedDB in the page. */
export async function readStoredDecks(page: Page): Promise<DeckRecord[]> {
  return page.evaluate(
    () =>
      new Promise<DeckRecord[]>((resolve, reject) => {
        const open = indexedDB.open('limitflash');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const request = db.transaction(['decks'], 'readonly').objectStore('decks').getAll();
          request.onsuccess = () => {
            db.close();
            resolve(request.result as DeckRecord[]);
          };
          request.onerror = () => {
            db.close();
            reject(request.error);
          };
        };
      }),
  );
}
