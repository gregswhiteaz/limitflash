import type { ComponentType } from 'react';
import { BasicDrill } from './BasicDrill';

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
  { id: 'basic', label: 'Basic drill', path: '/basic', order: 2, Screen: BasicDrill },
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
