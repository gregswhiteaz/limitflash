import { useSyncExternalStore, type JSX } from 'react';
import { Home } from './Home';
import { ResumeDeck } from './ResumeDeck';
import { HOME_HREF, RESUME_HREF, ROUTES, routeForHash, type RouteEntry } from './routes';

export interface AppProps {
  readonly routes?: readonly RouteEntry[];
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

export function App({ routes = ROUTES }: AppProps): JSX.Element {
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => '',
  );
  if (hash === RESUME_HREF) {
    return (
      <main id="app-root">
        <ResumeDeck routes={routes} />
      </main>
    );
  }
  const entry = routeForHash(routes, hash);
  if (entry) {
    return (
      <main id="app-root">
        <a className="back-link" href={HOME_HREF}>
          Back to Home
        </a>
        <entry.Screen />
      </main>
    );
  }
  return (
    <main id="app-root">
      <Home routes={routes} />
    </main>
  );
}
