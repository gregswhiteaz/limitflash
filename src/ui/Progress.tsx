import { useContext, useMemo, type JSX } from 'react';
import { formatAccuracy } from '../core/accuracy/accuracy';
import { LEVEL_SITUATIONS, LEVELS, unlockedLevels } from '../core/level/level';
import { basedOnText, MASTERY_WINDOW, masteryByCategory } from '../core/mastery/mastery';
import { StoredAnswersContext } from './stored-answers';

/** Progress screen (REQ-030): mastery per category, the unlocked levels and the storage notices. */
export function Progress(): JSX.Element {
  const answers = useContext(StoredAnswersContext);
  const mastery = useMemo(() => masteryByCategory(answers), [answers]);
  const unlocked = useMemo(() => unlockedLevels(answers), [answers]);
  return (
    <>
      <h1>Progress</h1>
      <p>Progress is stored on this device only.</p>
      <p>Safari can clear this data when the app goes unopened for weeks.</p>
      <h2>Mastery</h2>
      <p>Accuracy over your last {MASTERY_WINDOW} cards in each category.</p>
      <table className="mastery-table">
        <thead>
          <tr>
            <th scope="col">Category</th>
            <th scope="col">Accuracy</th>
            <th scope="col">Based on</th>
          </tr>
        </thead>
        <tbody>
          {mastery.map((m) => (
            <tr key={m.id} data-category={m.id}>
              <th scope="row">{m.label}</th>
              <td>{m.enough ? formatAccuracy(m.accuracy) : 'Not enough cards yet'}</td>
              <td>{basedOnText(m.accuracy.answered)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Levels</h2>
      <ul className="level-list">
        {LEVELS.map((level) => {
          const open = unlocked.includes(level);
          return (
            <li key={level} data-level={level} data-unlocked={open}>
              Level {level} ({LEVEL_SITUATIONS[level].join(', ')}): {open ? 'unlocked' : 'locked'}
            </li>
          );
        })}
      </ul>
    </>
  );
}
