import { expect, it } from 'vitest';
import { HOME_HREF, homeEntries, hrefFor, routeForHash, type RouteEntry } from './routes';

const Screen = () => null;

function entry(id: string, path: `/${string}`, order: number): RouteEntry {
  return { id, label: id, path, order, Screen };
}

it('homeEntries sorts by order, keeps ties stable and does not mutate', () => {
  const input = [entry('c', '/c', 5), entry('a', '/a', 2), entry('b', '/b', 2)];
  const before = [...input];

  expect(homeEntries(input).map((e) => e.id)).toEqual(['a', 'b', 'c']);
  expect(input).toEqual(before);
  expect(hrefFor({ path: '/basic' })).toBe('#/basic');
  expect(HOME_HREF).toBe('#/');
});

it('routeForHash matches a path exactly and returns undefined for Home and unknown hashes', () => {
  const basic = entry('basic', '/basic', 2);
  const chart = entry('chart', '/chart', 5);
  const routes = [basic, chart];

  expect(routeForHash(routes, '#/basic')).toBe(basic);
  expect(routeForHash(routes, '#/chart')).toBe(chart);
  for (const hash of ['', '#', '#/', '#/nope', '#/basic/', '##/basic']) {
    expect(routeForHash(routes, hash), hash).toBeUndefined();
  }
});
