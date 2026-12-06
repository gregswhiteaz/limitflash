import type { JSX } from 'react';
import { homeEntries, hrefFor, type RouteEntry } from './routes';

export function Home({ routes }: { readonly routes: readonly RouteEntry[] }): JSX.Element {
  const entries = homeEntries(routes);
  return (
    <>
      <h1>LimitFlash</h1>
      {entries.length > 0 && (
        <nav aria-label="Activities">
          <ul className="home-entries">
            {entries.map((entry) => (
              <li key={entry.id}>
                <a href={hrefFor(entry)}>{entry.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
