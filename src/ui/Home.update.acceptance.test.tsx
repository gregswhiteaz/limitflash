// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { createAppUpdate } from '../pwa/app-update';
import { App } from './App';
import { AppUpdateProvider, UpdateNoticeContext } from './UpdateNotice';

// TASK-2.10 AC#1–AC#3 (REQ-053.1): "Update available" with Reload on Home.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLElement | undefined;

function cleanup(): void {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
}

afterEach(cleanup);

function render(node: ReactNode, hash = ''): HTMLElement {
  cleanup();
  history.replaceState(null, '', `/${hash}`);
  const el = document.createElement('div');
  document.body.append(el);
  container = el;
  const r = createRoot(el);
  root = r;
  act(() => r.render(node));
  return el;
}

function withUpdate(available: boolean, reload: () => void = () => undefined): ReactNode {
  return (
    <UpdateNoticeContext.Provider value={{ available, reload }}>
      <App />
    </UpdateNoticeContext.Provider>
  );
}

const reloadButtons = (el: HTMLElement) =>
  [...el.querySelectorAll('button')].filter((b) => b.textContent === 'Reload');

function expectNoNotice(el: HTMLElement): void {
  expect(el.querySelector('.update-notice')).toBeNull();
  expect(el.textContent).not.toContain('Update available');
  expect(reloadButtons(el)).toEqual([]);
}

it('Home shows Update available with a Reload button when a new version is waiting', () => {
  const el = render(withUpdate(true));

  const heading = el.querySelector('h1');
  expect(heading?.textContent).toBe('LimitFlash');
  const notice = heading?.nextElementSibling;
  expect(notice?.tagName).toBe('DIV');
  expect(notice?.className).toBe('update-notice');
  const status = notice?.querySelectorAll('p[role="status"]');
  expect(status).toHaveLength(1);
  expect(status?.[0]?.textContent).toBe('Update available');
  const buttons = notice?.querySelectorAll('button');
  expect(buttons).toHaveLength(1);
  expect(buttons?.[0]?.getAttribute('type')).toBe('button');
  expect(buttons?.[0]?.textContent).toBe('Reload');
  expect(reloadButtons(el)).toHaveLength(1);
  // The rank line and the Activities nav still follow.
  const rank = el.querySelector('.home-rank');
  const nav = el.querySelector('nav[aria-label="Activities"]');
  expect(rank).not.toBeNull();
  expect(nav).not.toBeNull();
  expect(notice?.compareDocumentPosition(rank as Node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(notice?.compareDocumentPosition(nav as Node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
});

it('Home shows no update notice when no newer build is waiting', () => {
  const plain = render(<App />);
  expect(plain.querySelector('h1')?.textContent).toBe('LimitFlash');
  expectNoNotice(plain);

  const none = render(withUpdate(false));
  expect(none.querySelector('h1')?.textContent).toBe('LimitFlash');
  expectNoNotice(none);
});

it("picking Reload calls the update's reload", () => {
  const reload = vi.fn();
  const el = render(withUpdate(true, reload));
  const [button] = reloadButtons(el);
  act(() => button?.click());
  act(() => button?.click());
  expect(reload).toHaveBeenCalled();
});

it('the update notice shows on Home only, including after returning from another screen', async () => {
  const el = render(withUpdate(true), '#/settings');
  expect(el.querySelector('h1')?.textContent).not.toBe('LimitFlash');
  expectNoNotice(el);

  const back = [...el.querySelectorAll('a')].find((a) => a.textContent === 'Back to Home');
  expect(back).toBeDefined();
  act(() => back?.click());
  await act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));

  expect(el.querySelector('h1')?.textContent).toBe('LimitFlash');
  expect(el.querySelector('.update-notice p[role="status"]')?.textContent).toBe('Update available');
  expect(reloadButtons(el)).toHaveLength(1);
});

it('AppUpdateProvider shows the notice once the watched registration has a waiting worker', () => {
  const reloadPage = vi.fn();
  const update = createAppUpdate(reloadPage);
  const el = render(
    <AppUpdateProvider update={update}>
      <App />
    </AppUpdateProvider>,
  );
  expectNoNotice(el);

  const postMessage = vi.fn();
  const waiting = { state: 'installed', postMessage, addEventListener: () => undefined };
  act(() =>
    update.watch(
      { waiting, installing: null, addEventListener: () => undefined },
      { controller: {}, addEventListener: () => undefined },
    ),
  );
  expect(reloadButtons(el)).toHaveLength(1);
  act(() => reloadButtons(el)[0]?.click());
  expect(postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
  expect(reloadPage).not.toHaveBeenCalled();
});
