import { useContext, type JSX } from 'react';
import { LessonTicksContext } from './lesson-ticks';
import { homeEntries, hrefFor, type RouteEntry } from './routes';
import { StoredAnswersContext } from './stored-answers';

const START_HERE_ID = 'home-start-here';

export function Home({ routes }: { readonly routes: readonly RouteEntry[] }): JSX.Element {
  const entries = homeEntries(routes);
  const answers = useContext(StoredAnswersContext);
  const { ticks } = useContext(LessonTicksContext);
  // Derived from session state on every render (TASK-3.5 D-1): nothing answered and no lesson completed.
  const startHere = answers.length === 0 && ticks.size === 0;
  return (
    <>
      <h1>LimitFlash</h1>
      {entries.length > 0 && (
        <nav aria-label="Activities">
          <ul className="home-entries">
            {entries.map((entry) => {
              const marked = startHere && entry.id === 'learn';
              return (
                <li key={entry.id}>
                  <a href={hrefFor(entry)} aria-describedby={marked ? START_HERE_ID : undefined}>
                    {entry.label}
                  </a>
                  {marked && (
                    <span id={START_HERE_ID} className="start-here">
                      Start here
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </>
  );
}
