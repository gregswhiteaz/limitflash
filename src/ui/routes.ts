import type { ComponentType } from 'react';
import { E2E_STUB_ROUTES } from './e2e-stub-routes';

export interface RouteEntry {
  readonly id: string;
  readonly label: string;
  /** Screen URL is `#${path}`, e.g. '/basic' → '#/basic'. */
  readonly path: `/${string}`;
  /** Position on Home, ascending. */
  readonly order: number;
  readonly Screen: ComponentType;
}

// Each activity screen adds one entry here.
export const ROUTES: readonly RouteEntry[] = [
  ...(__LIMITFLASH_E2E_STUB_ROUTES__ ? E2E_STUB_ROUTES : []),
];

export const HOME_HREF = '#/';

export function hrefFor(entry: Pick<RouteEntry, 'path'>): string {
  return `#${entry.path}`;
}

export function homeEntries(routes: readonly RouteEntry[]): RouteEntry[] {
  return [...routes].sort((a, b) => a.order - b.order);
}

export function routeForHash(routes: readonly RouteEntry[], hash: string): RouteEntry | undefined {
  const path = hash.startsWith('#') ? hash.slice(1) : hash;
  return routes.find((entry) => entry.path === path);
}
