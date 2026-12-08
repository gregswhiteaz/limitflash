import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';
import { renderServiceWorker } from '../../tools/pwa/precache-plugin';

const ORIGIN = 'http://localhost:4173';
const SOURCE = renderServiceWorker(
  readFileSync(new URL('./service-worker.js', import.meta.url), 'utf8'),
  ['assets/a-1.js', 'index.html'],
  'v1',
);

type Listener = (event: unknown) => void;

/** Evaluates the rendered worker against a fake scope, Cache Storage and fetch. */
function loadWorker({ addAllFails = false } = {}) {
  const listeners = new Map<string, Listener>();
  const stored = new Map<string, string>([
    [`${ORIGIN}/limitflash/assets/a-1.js`, 'cached asset'],
    [`${ORIGIN}/limitflash/index.html`, 'cached index'],
  ]);
  const cache = {
    addAll: vi.fn((requests: Request[]) =>
      addAllFails ? Promise.reject(new Error('offline')) : Promise.resolve(requests),
    ),
    match: vi.fn((request: string | { url: string }) =>
      Promise.resolve(stored.get(typeof request === 'string' ? request : request.url)),
    ),
  };
  const names = ['limitflash-precache-old', 'limitflash-precache-v1', 'other-cache'];
  const caches = {
    open: vi.fn(() => Promise.resolve(cache)),
    keys: vi.fn(() => Promise.resolve([...names])),
    delete: vi.fn((name: string) => Promise.resolve(names.includes(name))),
  };
  const claim = vi.fn(() => Promise.resolve());
  const skipWaiting = vi.fn(() => Promise.resolve());
  const fetch = vi.fn(() => Promise.resolve('network'));
  const self = {
    registration: { scope: `${ORIGIN}/limitflash/` },
    location: { origin: ORIGIN },
    clients: { claim },
    skipWaiting,
    addEventListener: (type: string, listener: Listener) => listeners.set(type, listener),
  };
  runInNewContext(SOURCE, { self, caches, fetch, URL, Request });

  /** Dispatches `type` and returns the promise given to waitUntil or respondWith (undefined if none). */
  const dispatch = (
    type: string,
    request?: object,
    data?: unknown,
  ): Promise<unknown> | undefined => {
    let given: Promise<unknown> | undefined;
    const settle = (promise: Promise<unknown>) => {
      given = promise;
    };
    listeners.get(type)?.({ request, data, waitUntil: settle, respondWith: settle });
    return given;
  };
  return { dispatch, cache, caches, claim, skipWaiting, fetch };
}

const get = (path: string, mode = 'cors', origin = ORIGIN) => ({
  url: `${origin}${path}`,
  method: 'GET',
  mode,
});

describe('service worker', () => {
  it('install precaches every listed file into the versioned cache, past the HTTP cache', async () => {
    const worker = loadWorker();
    await worker.dispatch('install');
    expect(worker.caches.open).toHaveBeenCalledWith('limitflash-precache-v1');
    expect(worker.cache.addAll).toHaveBeenCalledTimes(1);
    const requests = worker.cache.addAll.mock.calls[0]?.[0] ?? [];
    // One Request per listed file, in order, each with cache: 'reload'.
    expect(requests.every((request) => request instanceof Request)).toBe(true);
    expect(requests.map(({ url, cache }) => ({ url, cache }))).toEqual([
      { url: `${ORIGIN}/limitflash/assets/a-1.js`, cache: 'reload' },
      { url: `${ORIGIN}/limitflash/index.html`, cache: 'reload' },
    ]);
    expect(worker.skipWaiting).not.toHaveBeenCalled();
  });

  it('install fails when any file cannot be cached', async () => {
    const worker = loadWorker({ addAllFails: true });
    await expect(worker.dispatch('install')).rejects.toThrow('offline');
    expect(worker.skipWaiting).not.toHaveBeenCalled();
  });

  it('activate deletes older precaches only and claims the clients once', async () => {
    const worker = loadWorker();
    await worker.dispatch('activate');
    expect(worker.caches.delete.mock.calls).toEqual([['limitflash-precache-old']]);
    expect(worker.claim).toHaveBeenCalledTimes(1);
    expect(worker.skipWaiting).not.toHaveBeenCalled();
    // A new build waits until the learner's Reload asks it to take over (TASK-2.10 Q-2): one call only.
    expect(SOURCE.split('skipWaiting(').length - 1).toBe(1);
  });

  it('message SKIP_WAITING is the only thing that calls skipWaiting', () => {
    const worker = loadWorker();
    for (const data of ['SKIP_WAITING', { type: 'skip' }, null, undefined, {}]) {
      expect(worker.dispatch('message', undefined, data)).toBeUndefined();
    }
    expect(worker.skipWaiting).not.toHaveBeenCalled();
    const given = worker.dispatch('message', undefined, { type: 'SKIP_WAITING' });
    expect(worker.skipWaiting).toHaveBeenCalledTimes(1);
    expect(given).toBe(worker.skipWaiting.mock.results[0]?.value);
  });

  it('answers a navigation with the cached index.html', async () => {
    const worker = loadWorker();
    await expect(
      worker.dispatch('fetch', get('/limitflash/anything?x=1', 'navigate')),
    ).resolves.toBe('cached index');
    expect(worker.fetch).not.toHaveBeenCalled();
  });

  it('answers a cached asset from the cache and an uncached one from the network', async () => {
    const worker = loadWorker();
    const asset = get('/limitflash/assets/a-1.js');
    await expect(worker.dispatch('fetch', asset)).resolves.toBe('cached asset');
    expect(worker.fetch).not.toHaveBeenCalled();
    // The server answers with Vary: Origin, which a crossorigin script's request would not match.
    expect(worker.cache.match).toHaveBeenCalledWith(asset, { ignoreVary: true });
    const uncached = get('/limitflash/assets/new.js');
    await expect(worker.dispatch('fetch', uncached)).resolves.toBe('network');
    expect(worker.fetch).toHaveBeenCalledWith(uncached);
  });

  it('leaves POST and cross-origin requests alone', () => {
    const worker = loadWorker();
    expect(
      worker.dispatch('fetch', { ...get('/limitflash/assets/a-1.js'), method: 'POST' }),
    ).toBeUndefined();
    expect(
      worker.dispatch('fetch', get('/limitflash/assets/a-1.js', 'cors', 'https://example.com')),
    ).toBeUndefined();
    expect(worker.fetch).not.toHaveBeenCalled();
  });
});
