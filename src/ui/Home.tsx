import { useContext, useMemo, type JSX } from 'react';
import { unfinishedDeckText } from '../core/deck/resume';
import { higherRank, RANK_NAMES, rankOf } from '../core/rank/rank';
import { LessonTicksContext } from './lesson-ticks';
import { homeEntries, hrefFor, RESUME_HREF, type RouteEntry } from './routes';
import { StoredAnswersContext } from './stored-answers';
import { StoredProgressContext } from './stored-progress';
import { UpdateNotice } from './UpdateNotice';

const START_HERE_ID = 'home-start-here';
const RESUME_DETAIL_ID = 'home-resume-detail';

export function Home({ routes }: { readonly routes: readonly RouteEntry[] }): JSX.Element {
  const entries = homeEntries(routes);
  const answers = useContext(StoredAnswersContext);
  const rank = useMemo(() => rankOf(answers), [answers]);
  const { ticks } = useContext(LessonTicksContext);
  const { unfinished, best } = useContext(StoredProgressContext);
  // Derived from session state on every render (TASK-3.5 D-1): nothing answered and no lesson completed.
  const startHere = answers.length === 0 && ticks.size === 0;
  return (
    <>
      <h1>LimitFlash</h1>
      <UpdateNotice />
      <p className="home-rank">
        <span>
          Current rank: <strong data-part="rank">{RANK_NAMES[rank]}</strong>
        </span>
        <span aria-hidden="true"> · </span>
        <span>
          Best: <strong data-part="best-rank">{RANK_NAMES[higherRank(best, rank)]}</strong>
        </span>
      </p>
      {unfinished !== null && (
        <p className="resume-deck">
          <a href={RESUME_HREF} aria-describedby={RESUME_DETAIL_ID}>
            Resume deck
          </a>
          <span id={RESUME_DETAIL_ID}>{unfinishedDeckText(unfinished)}</span>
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
