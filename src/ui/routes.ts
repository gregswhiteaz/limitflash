import type { ComponentType } from 'react';
import { AdvancedDrill } from './AdvancedDrill';
import { BasicDrill } from './BasicDrill';
import { Chart } from './Chart';
import { FocusDrill } from './FocusDrill';
import { Learn } from './Learn';
import { Progress } from './Progress';
import { Settings } from './Settings';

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
  { id: 'learn', label: 'Learn', path: '/learn', order: 1, Screen: Learn },
  { id: 'basic', label: 'Basic drill', path: '/basic', order: 2, Screen: BasicDrill },
  { id: 'advanced', label: 'Advanced drill', path: '/advanced', order: 3, Screen: AdvancedDrill },
  { id: 'focus', label: 'Focus drill', path: '/focus', order: 4, Screen: FocusDrill },
  { id: 'chart', label: 'Chart', path: '/chart', order: 5, Screen: Chart },
  { id: 'progress', label: 'Progress', path: '/progress', order: 6, Screen: Progress },
  { id: 'settings', label: 'Settings', path: '/settings', order: 7, Screen: Settings },
];

export const HOME_HREF = '#/';
/** The Resume deck screen (TASK-7.6 A-4): handled by App, not a ROUTES entry. */
export const RESUME_HREF = '#/resume';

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

/** The REQ-010.1 Home activities, in Home order. order = index + 1. */
export const ACTIVITIES = [
  { id: 'learn', label: 'Learn' },
  { id: 'basic', label: 'Basic drill' },
  { id: 'advanced', label: 'Advanced drill' },
  { id: 'focus', label: 'Focus drill' },
  { id: 'chart', label: 'Chart' },
  { id: 'progress', label: 'Progress' },
  { id: 'settings', label: 'Settings' },
] as const;

export type ActivityId = (typeof ACTIVITIES)[number]['id'];

/** One message per problem, in table order; [] when the table is valid. Pure; input untouched. */
export function routeTableErrors(
  routes: readonly Pick<RouteEntry, 'id' | 'label' | 'path' | 'order'>[],
): string[] {
  const errors: string[] = [];
  routes.forEach((e, i) => {
    const index = ACTIVITIES.findIndex((a) => a.id === e.id);
    const activity = ACTIVITIES[index];
    if (!activity) {
      errors.push(`Route "${e.id}" (${e.path}) is not a REQ-010.1 activity`);
    } else {
      if (e.label !== activity.label) {
        errors.push(
          `Route "${e.id}" has label "${e.label}"; REQ-010.1 names it "${activity.label}"`,
        );
      }
      if (e.order !== index + 1) {
        errors.push(`Route "${e.id}" has order ${e.order}; REQ-010.1 puts it at ${index + 1}`);
      }
    }
    const earlier = routes.slice(0, i);
    if (earlier.some((r) => r.id === e.id)) {
      errors.push(`Route "${e.id}" is registered more than once`);
    }
    const samePath = earlier.find((r) => r.id !== e.id && r.path === e.path);
    if (samePath) {
      errors.push(`Route "${e.id}" uses path "${e.path}", already used by "${samePath.id}"`);
    }
  });
  return errors;
}
