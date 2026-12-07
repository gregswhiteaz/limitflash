import type { JSX } from 'react';
import { conditionText, TOP_RANK_TEXT } from '../core/rank/next-rank';
import { RANK_NAMES, type RuleResult } from '../core/rank/rank';

/** REQ-031.7: the next rank and one row per condition of its rule, or "Top rank reached" when `next` is null. */
export function NextRank({ next }: { readonly next: RuleResult | null }): JSX.Element {
  if (next === null) return <p data-part="next-rank-top">{TOP_RANK_TEXT}</p>;
  const name = RANK_NAMES[next.rank];
  return (
    <>
      <p>
        Next rank: <strong data-part="next-rank">{name}</strong>
      </p>
      <ul className="next-rank-conditions" aria-label={`Conditions for ${name}`}>
        {next.conditions.map((result) => (
          <li
            key={result.condition.kind}
            data-condition={result.condition.kind}
            data-met={result.met}
          >
            <span className="condition-mark" aria-hidden="true">
              {result.met ? '✓' : '✗'}
            </span>{' '}
            <span className="visually-hidden">{result.met ? 'Met: ' : 'Not met: '}</span>
            <span data-part="condition-text">{conditionText(result)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
