// TASK-2.10 D-1: a newer worker waits. The learner's Reload asks it to take over, and only the tab that
// asked reloads, once, on controllerchange. Nothing here reloads on its own (REQ-053.2).

export const SKIP_WAITING = 'SKIP_WAITING';

export interface UpdateWorker {
  readonly state: string;
  postMessage(message: { readonly type: typeof SKIP_WAITING }): void;
  addEventListener(type: 'statechange', listener: () => void): void;
}

export interface UpdateRegistration {
  readonly waiting: UpdateWorker | null;
  readonly installing: UpdateWorker | null;
  addEventListener(type: 'updatefound', listener: () => void): void;
}

export interface UpdateContainer {
  readonly controller: object | null;
  addEventListener(type: 'controllerchange', listener: () => void): void;
}

export interface AppUpdate {
  /** getSnapshot for useSyncExternalStore. */
  available(): boolean;
  subscribe(listener: () => void): () => void;
  watch(registration: UpdateRegistration, container: UpdateContainer): void;
  /** The learner's Reload. */
  reload(): void;
}

export function createAppUpdate(reloadPage: () => void): AppUpdate {
  let available = false;
  let requested = false;
  let reloaded = false;
  let registration: UpdateRegistration | null = null;
  const listeners = new Set<() => void>();

  const setAvailable = () => {
    if (available) return;
    available = true;
    for (const listener of [...listeners]) listener();
  };
  const reloadOnce = () => {
    if (reloaded) return;
    reloaded = true;
    reloadPage();
  };

  return {
    available: () => available,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    watch(r, c) {
      registration = r;
      // A worker installed with no controller is the first install, not an update (A-3).
      const track = (worker: UpdateWorker) => {
        worker.addEventListener('statechange', () => {
          if (worker.state === 'installed' && c.controller !== null) setAvailable();
        });
      };
      if (c.controller !== null && r.waiting !== null) setAvailable();
      if (r.installing !== null) track(r.installing);
      r.addEventListener('updatefound', () => {
        if (r.installing !== null) track(r.installing);
      });
      c.addEventListener('controllerchange', () => {
        if (requested) reloadOnce();
      });
    },
    reload() {
      if (requested) return;
      requested = true;
      const waiting = registration?.waiting ?? null;
      if (waiting === null) reloadOnce();
      else waiting.postMessage({ type: SKIP_WAITING });
    },
  };
}

let shared: AppUpdate | undefined;

/** The page's one AppUpdate; its reload reloads this window. */
export function sharedAppUpdate(): AppUpdate {
  shared ??= createAppUpdate(() => window.location.reload());
  return shared;
}
