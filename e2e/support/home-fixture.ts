import { readFileSync } from 'node:fs';
import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Home } from '../../src/ui/Home';
import type { RouteEntry } from '../../src/ui/routes';

const APP_CSS = new URL('../../src/ui/app.css', import.meta.url);

/** A standalone page with the server-rendered `element` and the real app.css inline (TASK-2.9 D-1). */
export function screenFixtureHtml(element: ReactElement): string {
  const css = readFileSync(APP_CSS, 'utf8');
  const body = renderToStaticMarkup(element);
  return (
    '<!doctype html><html lang="en"><head><meta charset="UTF-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1.0"><title>LimitFlash</title>' +
    `<style>${css}</style></head><body><div id="root"><main id="app-root">${body}</main></div></body></html>`
  );
}

/** A standalone page with the server-rendered Home for `routes` (TASK-2.9 D-1). */
export function homeFixtureHtml(routes: readonly RouteEntry[]): string {
  return screenFixtureHtml(createElement(Home, { routes }));
}
