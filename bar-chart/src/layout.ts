import { H, W } from "./theme.js";

/** The chart in frame pixels, before the tilt. */
export const CHART = {
  /** The leftmost slot's centre and the distance between slots. */
  left: 300,
  pitch: 220,
  width: 156,
  /** The height of a bar whose value is 1. */
  tallest: 620,
  /** The baseline the bars stand on. */
  base: 870,
  /** How far each bar's top and side run back to the right and up. */
  depth: { x: 36, y: 28 },
  /** How deep the ground shows above the baseline, behind the bars. */
  ground: 60,
  /** The sky's lower band, above the ground. */
  band: 200,
  outline: 6,
  /** The hard shadow's offset at rest, and the extra a bar lifted clear over the others casts. */
  shadow: 14,
  lift: 30,
  /** Half the baseline's thickness, and each slot tick's half width, half length and drop. */
  axis: 5,
  tick: { width: 4, length: 18, drop: 20 },
} as const;

/**
 * The whole scene leans off level by `rest` radians about `pivot`, and rocks `rock` either way
 * once a day, starting `phase` radians into the swing.
 */
export const TILT = {
  pivot: [W / 2, CHART.base - 200],
  rest: -0.05,
  rock: 0.018,
  phase: 0.9,
} as const;

/**
 * The sun and moon share one elliptical orbit half a day apart. The sun is overhead at noon, sets
 * on the left at dusk and rises on the right at dawn.
 */
export const SKY = {
  centre: [820, CHART.base],
  radii: [760, 650],
  sun: 74,
  /** The moon is a disc of `moon` times the sun's radius, less a disc of `bite` at `offset`. */
  moon: 0.8,
  bite: 0.7,
  offset: [26, -18],
} as const;

/** Degrees the wipe's edge leans back from vertical; it sweeps across left to right. */
const WIPE_LEAN = 18;
/** How far the tilted frame's corners can reach past the level frame's. */
const WIPE_MARGIN = 80;

const lean = (WIPE_LEAN * Math.PI) / 180;
/** The wipe edge's normal, pointing the way it travels. */
export const WIPE_NORMAL = [Math.cos(lean), -Math.sin(lean)] as const;

const corners: readonly (readonly [number, number])[] = [
  [0, 0],
  [W, 0],
  [0, H],
  [W, H],
];
const reach = corners.map(([x, y]) => x * WIPE_NORMAL[0] + y * WIPE_NORMAL[1]);

/** Where the wipe edge starts, along its normal, and where it has cleared the frame. */
export const WIPE_SPAN = [
  Math.min(...reach) - WIPE_MARGIN,
  Math.max(...reach) + WIPE_MARGIN,
] as const;
