import { useContext, useState, type JSX } from 'react';
import { AdvancedDrill } from './AdvancedDrill';
import { BasicDrill } from './BasicDrill';
import { FocusDrill } from './FocusDrill';
import { Home } from './Home';
import { HOME_HREF, type RouteEntry } from './routes';
import { StoredProgressContext } from './stored-progress';

/** The #/resume screen (TASK-7.6 A-4): the deck to resume as of opening, in its mode's drill; Home when there is
 *  none, as for an unknown URL. */
export function ResumeDeck({ routes }: { readonly routes: readonly RouteEntry[] }): JSX.Element {
  const { unfinished } = useContext(StoredProgressContext);
  const [deck] = useState(unfinished);
  if (deck === null) return <Home routes={routes} />;
  return (
    <>
      <a className="back-link" href={HOME_HREF}>
        Back to Home
      </a>
      {deck.mode === 'basic' ? (
        <BasicDrill resume={deck} />
      ) : deck.mode === 'focus' ? (
        <FocusDrill resume={deck} />
      ) : (
        <AdvancedDrill resume={deck} />
      )}
    </>
  );
}
