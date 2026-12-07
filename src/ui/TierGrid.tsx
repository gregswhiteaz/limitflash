import type { JSX } from 'react';
import type { HandClass } from '../core/chart/hand-class';
import { TIER_NAMES, tierGrid } from '../core/tier/tier';
import { GridHead, RANKS } from './ChartGrid';

const ROWS = tierGrid();

/**
 * The 13×13 grid of all 169 hands coloured by Basic tier, each cell showing its tier number (REQ-029.5). Not
 * selectable: no role, tab stop or handlers. `highlight` outlines one hand (the Basic feedback, REQ-021.5).
 */
export function TierGrid({
  highlight,
  compact,
}: {
  highlight?: HandClass;
  /** Adds class "chart-grid-tiers-compact": the Basic feedback size (TASK-6.7 Q-1). */
  compact?: boolean;
}): JSX.Element {
  return (
    <table className={`chart-grid chart-grid-tiers${compact ? ' chart-grid-tiers-compact' : ''}`}>
      <caption>Tiers</caption>
      <GridHead />
      <tbody>
        {ROWS.map((row, r) => (
          <tr key={RANKS[r]}>
            <th scope="row">{RANKS[r]}</th>
            {row.map((cell) => (
              // The number is hidden from assistive tech; the hidden text names the tier in words.
              <td
                key={cell.hand}
                data-hand={cell.hand}
                data-tier={cell.tier}
                data-highlight={cell.hand === highlight || undefined}
              >
                <span className="chart-hand">{cell.hand}</span>{' '}
                <span className="chart-tier" aria-hidden="true">
                  {cell.number}
                </span>{' '}
                <span className="visually-hidden">
                  {TIER_NAMES[cell.tier]}
                  {cell.hand === highlight && ', your hand'}
                </span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
