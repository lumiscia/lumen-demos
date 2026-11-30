/** A point in output pixels. */
export type Point = readonly [number, number];

/** The flower turns about `centre`, `radius` from it at its furthest. */
export const FLOWER = {
  centre: [510, 540] as Point,
  radius: 330,
  /** Points its outline is drawn through. */
  points: 384,
  /** The share of the outline behind the tip over which its line thins from the head to the rest. */
  trail: 0.72,
} as const;

/**
 * The plot's axes cross at `origin`; the time axis runs right to `end` and the height axis
 * `reach` above and below. The graph paper's lines are `grid` apart and line up with the axes.
 */
export const PLOT = {
  origin: [960, 540] as Point,
  end: 1860,
  reach: 400,
  grid: 90,
} as const;

/** How far the day's wipe edge leans from upright, as run over rise. */
export const WIPE_SLANT = 0.26;
