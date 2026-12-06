/** A pair ('AA'), or two ranks high-first plus 's' or 'o' ('AKs', '72o'). */
export type HandClass = string;

/** Grid index 0 = A ... 12 = 2. */
const GRID_RANKS = 'AKQJT98765432';

/** row === col pair; row < col suited (rank row high); row > col offsuit (rank col high). 0 = A … 12 = 2. */
export function handClassAt(row: number, col: number): HandClass {
  if (row === col) return GRID_RANKS.charAt(row) + GRID_RANKS.charAt(row);
  if (row < col) return GRID_RANKS.charAt(row) + GRID_RANKS.charAt(col) + 's';
  return GRID_RANKS.charAt(col) + GRID_RANKS.charAt(row) + 'o';
}

/** 169 entries in grid order: row-major, row r col c at index r * 13 + c. */
export const HAND_CLASSES: readonly HandClass[] = Array.from({ length: 169 }, (_, i) =>
  handClassAt(Math.floor(i / 13), i % 13),
);
