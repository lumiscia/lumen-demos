import { STATIONS } from "./theme.js";

/**
 * Where things sit in the world, in pixels at the camera's scale. Stations stand `spacing` apart,
 * and the pipeline repeats every `STATIONS.length` stations. A node is `node` across with a
 * `header` band, centred at `nodeY`, and the work rides through it at `track`, the height of its
 * ports. The camera looks at `lookY` from `zoom` times closer than one world pixel to a screen
 * pixel, and a ruler runs under the nodes at `rulerY`.
 */
export const LAYOUT = {
  zoom: 1.35,
  spacing: 800,
  node: [520, 390],
  header: 72,
  nodeY: 540,
  lookY: 590,
  track: 576,
  rulerY: 820,
  grid: 80,
  /** Half the width of encode's file, which the pulse leaves from and frames slide under. */
  file: 115,
  /** The radius of rotate's turntable. */
  table: 140,
  /** The distance between beads on a wire. */
  beadGap: 160,
} as const;

/** One whole pipeline, from an encode to the next. */
export const PERIOD = LAYOUT.spacing * STATIONS.length;

/** The work's sizes: the hexagon, its copies and their ring, and the card they are painted on. */
export const WORK = {
  hexagon: 112,
  copy: 30,
  ring: 66,
  card: [384, 216],
  /** The scale of a printed frame on its way to the encoder. */
  frame: 0.25,
  /** Degrees rotate turns the hexagon, and the ring turns from one printed frame to the next. */
  turn: 150,
  step: 10,
} as const;

/** Stroke widths, radii and the node's drop-shadow offset, in world pixels. */
export const STROKE = {
  grid: 4,
  outline: 6,
  shadow: 14,
  wire: 12,
  port: 18,
  pulse: 15,
  ink: 6,
  arc: 10,
  roller: 16,
  tick: 5,
  bead: 11,
} as const;
