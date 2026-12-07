import { useContext, type JSX } from 'react';
import { cardsLeft } from '../core/deck/resume';
import { LessonTicksContext } from './lesson-ticks';
import { homeEntries, hrefFor, RESUME_HREF, type RouteEntry } from './routes';
import { StoredAnswersContext } from './stored-answers';
import { StoredProgressContext } from './stored-progress';

const START_HERE_ID = 'home-start-here';
const RESUME_DETAIL_ID = 'home-resume-detail';
const MODE_WORDS = { basic: 'Basic', advanced: 'Advanced' } as const;

export function Home({ routes }: { readonly routes: readonly RouteEntry[] }): JSX.Element {
  const entries = homeEntries(routes);
  const answers = useContext(StoredAnswersContext);
  const { ticks } = useContext(LessonTicksContext);
  const { unfinished } = useContext(StoredProgressContext);
  const left = unfinished === null ? 0 : cardsLeft(unfinished);
  // Derived from session state on every render (TASK-3.5 D-1): nothing answered and no lesson completed.
  const startHere = answers.length === 0 && ticks.size === 0;
  return (
    <>
      <h1>LimitFlash</h1>
      {unfinished !== null && (
        <p className="resume-deck">
          <a href={RESUME_HREF} aria-describedby={RESUME_DETAIL_ID}>
            Resume deck
          </a>
          <span id={RESUME_DETAIL_ID}>
            {`${MODE_WORDS[unfinished.mode]} · ${String(left)} ${left === 1 ? 'card' : 'cards'} left`}
          </span>
        </p>
      )}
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
