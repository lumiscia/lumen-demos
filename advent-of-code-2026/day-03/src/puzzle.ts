/** The puzzle's public example map: `#` is a tree and `.` is ground. */
const MAP: readonly string[] = ["#.#.#", ".....", "#.#.#", ".....", "#.#.#"];

export const SIZE = MAP.length;

/** A cell of the map, by row and column. */
export interface Cell {
  readonly row: number;
  readonly column: number;
}

const isTree = (row: number, column: number): boolean => MAP[row]?.[column] === "#";

export const TREES: readonly Cell[] = MAP.flatMap((line, row) =>
  [...line].flatMap((_, column) => (isTree(row, column) ? [{ row, column }] : [])),
);

/** A square with a tree at each corner: its top left corner and how many cells its side spans. */
export interface Square extends Cell {
  readonly side: number;
}

/** Every square in the map, smallest first. */
export const SQUARES: readonly Square[] = Array.from({ length: SIZE - 1 }, (_, i) => i + 1).flatMap(
  (side) =>
    TREES.filter(
      ({ row, column }) =>
        isTree(row, column + side) &&
        isTree(row + side, column) &&
        isTree(row + side, column + side),
    ).map((corner) => ({ ...corner, side })),
);

if (SQUARES.length !== 5) {
  throw new Error(`Expected the example to have 5 squares, got ${SQUARES.length}.`);
}

/** The biggest square, the last. */
export const BIGGEST = SQUARES.length - 1;

/** A square's corners in order round it, from the top left. */
export const corners = ({ row, column, side }: Square): readonly Cell[] => [
  { row, column },
  { row, column: column + side },
  { row: row + side, column: column + side },
  { row: row + side, column },
];
