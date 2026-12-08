// Service-worker template (TASK-2.4). tools/pwa/precache-plugin.ts fills in the two markers from the
// build output and writes it to <outDir>/sw.js. Cache-first from a versioned precache. A new version
// waits and only takes over at the next launch, so an open page never mixes two builds (TASK-2.4 D-2),
// unless the learner picks Reload on Home: that tab posts { type: 'SKIP_WAITING' } and reloads (TASK-2.10 D-1).

/**
 * Service-worker types written out here, because the project type-checks with the DOM lib only.
 * @typedef {Event & { waitUntil(promise: Promise<unknown>): void }} InstallOrActivateEvent
 * @typedef {InstallOrActivateEvent & { readonly request: Request, respondWith(response: Promise<Response>): void }} FetchRequestEvent
 * @typedef {InstallOrActivateEvent & { readonly data: unknown }} WorkerMessageEvent
 * @typedef {object} WorkerScope
 * @property {{ readonly scope: string }} registration
 * @property {{ readonly origin: string }} location
 * @property {{ claim(): Promise<void> }} clients
 * @property {() => Promise<void>} skipWaiting
 * @property {(type: 'install' | 'activate', listener: (event: InstallOrActivateEvent) => void) => void} onLifecycle
 * @property {(type: 'fetch', listener: (event: FetchRequestEvent) => void) => void} onFetch
 * @property {(type: 'message', listener: (event: WorkerMessageEvent) => void) => void} onMessage
 */

/** @type {readonly string[]} */
const PRECACHE_FILES = /* @precache-files */ [];
const PRECACHE_VERSION = /* @precache-version */ '';
const CACHE_PREFIX = 'limitflash-precache-';
const CACHE = CACHE_PREFIX + PRECACHE_VERSION;

const sw = /** @type {WorkerScope} */ (/** @type {unknown} */ (self));
const onLifecycle = /** @type {WorkerScope['onLifecycle']} */ (self.addEventListener.bind(self));
const onFetch = /** @type {WorkerScope['onFetch']} */ (self.addEventListener.bind(self));
const onMessage = /** @type {WorkerScope['onMessage']} */ (self.addEventListener.bind(self));
const urlOf = (/** @type {string} */ file) => new URL(file, sw.registration.scope).href;

onLifecycle('install', (event) => {
  // cache: 'reload' bypasses the HTTP cache, so a long max-age can never mix two builds' files.
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        cache.addAll(PRECACHE_FILES.map((file) => new Request(urlOf(file), { cache: 'reload' }))),
      ),
  );
});

onLifecycle('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE)
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => sw.clients.claim()),
  );
});

// Only the exact Reload message activates a waiting worker; any other message is ignored.
onMessage('message', (event) => {
  const data = /** @type {{ type?: unknown } | null | undefined} */ (event.data);
  if (typeof data === 'object' && data !== null && data.type === 'SKIP_WAITING') {
    event.waitUntil(sw.skipWaiting());
  }
});

/**
 * A navigation gets the cached index.html (the app has no URL routes); anything else its own entry.
 * ignoreVary: files were precached without an Origin header, but crossorigin scripts and styles send
 * one, and the server answers with `Vary: Origin`.
 */
async function respond(/** @type {Request} */ request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request.mode === 'navigate' ? urlOf('index.html') : request, {
    ignoreVary: true,
  });
  return cached ?? fetch(request);
}

onFetch('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== sw.location.origin) return;
  event.respondWith(respond(request));
});
