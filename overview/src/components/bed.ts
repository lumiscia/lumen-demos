import { hash, noise } from "../lib/noise.js";
import { FRAGMENT } from "./claim.js";

export interface Bed {
  readonly columns: number;
  readonly rows: number;
  /** The cell the claim's string starts in. */
  readonly column: number;
  readonly row: number;
  /** Cells from the string's middle, across and down, that it keeps its full density over. */
  readonly full: readonly [number, number];
  /** How many rings round the string its characters are sorted into. */
  readonly rings: number;
  /** How many heights the tokens in a ring are sorted into. */
  readonly levels: number;
}

export interface Run {
  /** Which ring out from the string its characters are in, from 0 beside it. */
  readonly ring: number;
  readonly level: number;
  /** The run's characters in their cells, a line a row, and spaces in every other cell. */
  readonly content: string;
}

/** How much of the bed is left standing where it is densest. */
const KEPT = 0.5;
/** How fast it thins past its full extent. */
const FADE = 0.55;
/** How far out, in full extents, the last of it stands. */
const REACH = 1 + KEPT / FADE;

const WORD = /[\w.+-]/;

/**
 * The film's source around the claim's string as a bed of tokens: thinned in patches, thinner still
 * away from the string until none are left, and sorted by the ring each character is in and by the
 * height each token stands at. The string's own cells are left empty, and so are a cell either side
 * of them and the row above, where its marks are.
 */
export function bed(source: string, shape: Bed): Run[] {
  const { columns, rows, rings, levels } = shape;
  const found = source.indexOf(FRAGMENT);
  if (found < 0) {
    return [];
  }
  const start = found - (shape.row * columns + shape.column);
  const end = Math.min(source.length, start + columns * rows);
  const middle = [shape.column + FRAGMENT.length / 2, shape.row] as const;
  const away = (column: number, row: number) =>
    Math.hypot((column - middle[0]) / shape.full[0], (row - middle[1]) / shape.full[1]);
  // The rings are not round: noise pulls their edges in and out.
  const ring = (column: number, row: number) => {
    const out = (away(column, row) * (0.7 + 0.6 * noise(column / 12, row / 3.5, 4))) / REACH;
    return Math.min(rings - 1, Math.floor(out * rings));
  };
  const marked = (first: number, from: number, to: number) =>
    from <= first + FRAGMENT.length && to >= first;
  const cells = Array.from({ length: rings * levels }, () =>
    Array.from({ length: rows }, () => Array.from({ length: columns }, () => " ")),
  );
  // Read from the first character, which is the only place it is certain what a quote opens.
  for (let i = 0, token = 0; i < end; token += 1) {
    const from = i;
    if (source[i] === '"') {
      i += 1;
      while (i < source.length && source[i] !== '"') {
        i += source[i] === "\\" ? 2 : 1;
      }
      i += 1;
    } else if (WORD.test(source[i] ?? "")) {
      while (WORD.test(source[i] ?? "")) {
        i += 1;
      }
    } else {
      while (i < source.length && source[i] !== '"' && !WORD.test(source[i] ?? "")) {
        i += 1;
      }
    }
    if (i <= start || marked(found, from, i) || marked(found - columns, from, i)) {
      continue;
    }
    const cell = Math.max(from, start) - start;
    const [column, row] = [cell % columns, Math.floor(cell / columns)];
    const stays = noise(column / 9, row / 2.5, 1) * 0.6 + hash(token, 0, 2) * 0.4;
    if (stays < 1 - KEPT + Math.max(0, away(column, row) - 1) * FADE) {
      continue;
    }
    const level = Math.floor(hash(token, 1, 3) * levels);
    for (let j = Math.max(from, start); j < Math.min(i, end); j += 1) {
      const [x, y] = [(j - start) % columns, Math.floor((j - start) / columns)];
      const line = cells[ring(x, y) * levels + level]?.[y];
      if (line !== undefined) {
        line[x] = source[j] ?? " ";
      }
    }
  }
  return cells.map((lines, index) => ({
    ring: Math.floor(index / levels),
    level: index % levels,
    content: lines.map((line) => line.join("").trimEnd()).join("\n"),
  }));
}
