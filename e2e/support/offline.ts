import type { BrowserContext, Page } from '@playwright/test';

export const APP_URL = 'http://localhost:4173/limitflash/';

export interface WorkerControl {
  readonly scope: string;
  readonly scriptURL: string;
  readonly state: string;
}

/** Waits until the page is controlled by an activated service worker; returns its scope, script and state. */
export function waitForServiceWorkerControl(page: Page): Promise<WorkerControl> {
  return page.evaluate(async () => {
    const container = navigator.serviceWorker;
    const registration = await container.ready;
    if (container.controller === null) {
      await new Promise((resolve) =>
        container.addEventListener('controllerchange', resolve, { once: true }),
      );
    }
    const active = registration.active as ServiceWorker;
    if (active.state !== 'activated') {
      await new Promise((resolve) =>
        active.addEventListener('statechange', resolve, { once: true }),
      );
    }
    return {
      scope: registration.scope,
      scriptURL: container.controller?.scriptURL ?? '',
      state: active.state,
    };
  });
}

/** Every URL in the page origin's Cache Storage, across all caches, sorted. */
export function cachedUrls(page: Page): Promise<string[]> {
  return page.evaluate(async () => {
    const urls: string[] = [];
    for (const name of await caches.keys()) {
      for (const request of await (await caches.open(name)).keys()) urls.push(request.url);
    }
    return urls.sort();
  });
}

export interface NetworkLog {
  readonly urls: string[];
  readonly notFromWorker: string[];
  readonly failed: string[];
}

export function recordNetwork(page: Page): NetworkLog {
  const log: NetworkLog = { urls: [], notFromWorker: [], failed: [] };
  page.on('request', (request) => log.urls.push(request.url()));
  page.on('response', (response) => {
    if (!response.fromServiceWorker())
      log.notFromWorker.push(`${response.status()} ${response.url()}`);
  });
  page.on('requestfailed', (request) =>
    log.failed.push(`${request.url()} ${request.failure()?.errorText ?? ''}`),
  );
  return log;
}

/** Goes offline and opens a new page in the same context (a relaunch with the network off). */
export async function relaunchOffline(context: BrowserContext): Promise<Page> {
  await context.setOffline(true);
  return context.newPage();
}
