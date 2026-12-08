import { describe, expect, it, vi } from 'vitest';
import { createAppUpdate, type UpdateContainer, type UpdateRegistration } from './app-update';

function fakeWorker(state = 'installing') {
  const listeners: (() => void)[] = [];
  const worker = {
    state,
    postMessage: vi.fn(),
    addEventListener: (_type: 'statechange', listener: () => void) => listeners.push(listener),
    /** Sets the state and fires statechange. */
    become(next: string) {
      worker.state = next;
      listeners.forEach((listener) => listener());
    },
  };
  return worker;
}

type FakeWorker = ReturnType<typeof fakeWorker>;

function fakeRegistration(waiting: FakeWorker | null = null, installing: FakeWorker | null = null) {
  const listeners: (() => void)[] = [];
  const registration = {
    waiting,
    installing,
    addEventListener: (_type: 'updatefound', listener: () => void) => listeners.push(listener),
    /** Sets `installing` and fires updatefound. */
    found(worker: FakeWorker) {
      registration.installing = worker;
      listeners.forEach((listener) => listener());
    },
  };
  return registration satisfies UpdateRegistration;
}

function fakeContainer(controller: object | null = {}) {
  const listeners: (() => void)[] = [];
  const container = {
    controller,
    addEventListener: (_type: 'controllerchange', listener: () => void) => listeners.push(listener),
    change() {
      listeners.forEach((listener) => listener());
    },
  };
  return container satisfies UpdateContainer;
}

describe('createAppUpdate', () => {
  it('a waiting or newly installed worker under a controller makes the update available once', () => {
    // (a) Already waiting at watch.
    const a = createAppUpdate(vi.fn());
    a.watch(fakeRegistration(fakeWorker('installed')), fakeContainer());
    expect(a.available()).toBe(true);

    // (b) Found later, then installed.
    const b = createAppUpdate(vi.fn());
    const listener = vi.fn();
    b.subscribe(listener);
    const registration = fakeRegistration();
    b.watch(registration, fakeContainer());
    expect(b.available()).toBe(false);
    const worker = fakeWorker();
    registration.found(worker);
    expect(listener).not.toHaveBeenCalled();
    worker.become('installed');
    expect(listener).toHaveBeenCalledTimes(1);
    expect(b.available()).toBe(true);
    worker.become('activating');
    expect(listener).toHaveBeenCalledTimes(1);
    expect(b.available()).toBe(true);

    // (c) Already installing at watch.
    const c = createAppUpdate(vi.fn());
    const installing = fakeWorker();
    c.watch(fakeRegistration(null, installing), fakeContainer());
    expect(c.available()).toBe(false);
    installing.become('installed');
    expect(c.available()).toBe(true);
  });

  it('no update is available on a first install, a failed install or before watch', () => {
    const first = createAppUpdate(vi.fn());
    const listener = vi.fn();
    first.subscribe(listener);
    const registration = fakeRegistration();
    first.watch(registration, fakeContainer(null));
    const worker = fakeWorker();
    registration.found(worker);
    worker.become('installed');
    expect(first.available()).toBe(false);
    expect(listener).not.toHaveBeenCalled();

    const failed = createAppUpdate(vi.fn());
    const failing = fakeWorker();
    failed.watch(fakeRegistration(null, failing), fakeContainer());
    failing.become('redundant');
    expect(failed.available()).toBe(false);

    expect(createAppUpdate(vi.fn()).available()).toBe(false);

    // Unsubscribed listeners are not called.
    const update = createAppUpdate(vi.fn());
    const gone = vi.fn();
    update.subscribe(gone)();
    update.watch(fakeRegistration(fakeWorker('installed')), fakeContainer());
    expect(gone).not.toHaveBeenCalled();
  });

  it('reload posts SKIP_WAITING once to the current waiting worker and reloads once on controllerchange', () => {
    const reloadPage = vi.fn();
    const update = createAppUpdate(reloadPage);
    const waiting = fakeWorker('installed');
    const container = fakeContainer();
    update.watch(fakeRegistration(waiting), container);
    expect(update.available()).toBe(true);
    update.reload();
    update.reload();
    expect(waiting.postMessage).toHaveBeenCalledTimes(1);
    expect(waiting.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
    expect(reloadPage).not.toHaveBeenCalled();
    container.change();
    container.change();
    expect(reloadPage).toHaveBeenCalledTimes(1);

    // A newer waiting worker replaced the first: the message goes to it only.
    const replaced = createAppUpdate(vi.fn());
    const w1 = fakeWorker('installed');
    const w2 = fakeWorker('installed');
    const registration = fakeRegistration(w1);
    replaced.watch(registration, fakeContainer());
    registration.waiting = w2;
    replaced.reload();
    expect(w1.postMessage).not.toHaveBeenCalled();
    expect(w2.postMessage).toHaveBeenCalledTimes(1);
    expect(w2.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });

    // Nothing waiting: reload at once, nothing posted.
    const direct = vi.fn();
    const none = createAppUpdate(direct);
    const gone = fakeWorker('installed');
    const r = fakeRegistration(gone);
    none.watch(r, fakeContainer());
    r.waiting = null;
    none.reload();
    expect(direct).toHaveBeenCalledTimes(1);
    expect(gone.postMessage).not.toHaveBeenCalled();
  });

  it('a controllerchange the learner did not ask for never reloads the page', () => {
    const reloadPage = vi.fn();
    const update = createAppUpdate(reloadPage);
    const registration = fakeRegistration(fakeWorker('installed'));
    const container = fakeContainer();
    update.watch(registration, container);
    container.change();
    expect(reloadPage).not.toHaveBeenCalled();
    expect(update.available()).toBe(true);

    // Another tab activated the worker, so nothing waits here any more: Reload just reloads.
    registration.waiting = null;
    update.reload();
    expect(reloadPage).toHaveBeenCalledTimes(1);
    container.change();
    expect(reloadPage).toHaveBeenCalledTimes(1);
  });
});
