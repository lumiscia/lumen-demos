import { expressions as e } from "@lumiscia/lumen-shared";

import { TALLY, TOP, YEAR } from "./camera.js";
import { clear, type Layer } from "./components/layers.js";
import type { Lens } from "./components/lens.js";
import type { Point } from "./lib/geometry.js";
import { eased } from "./lib/motion.js";
import { groundShader, type Blob } from "./shaders/ground.js";
import { at, CUT, MINT, PALETTES } from "./theme.js";

/** How far the ground moves for every pixel the world moves: it lies further back. */
const DEPTH = 0.6;

const behind = (station: Point, offset: Point, radius: number): Blob => ({
  at: [station[0] * DEPTH + offset[0], station[1] * DEPTH + offset[1]],
  radius,
});

/** Blobs round each idea's corners, clear of the middle where its type sits. */
const BLOBS: readonly Blob[] = [
  behind(YEAR, [430, -650], 330),
  behind(YEAR, [-470, 580], 210),
  behind(YEAR, [540, 260], 120),
  behind(TALLY, [470, 640], 300),
  behind(TALLY, [-480, -500], 220),
  behind(TOP, [480, -720], 280),
  behind(TOP, [-500, 780], 320),
  behind(TOP, [560, 520], 140),
];

const GROUND = groundShader({ palettes: PALETTES, blobs: BLOBS, tint: MINT.accent });

/**
 * The flowing ground under everything, seen through the camera at a distance. Mint spreads
 * ring by ring through the ultramarine as the camera sweeps down to the tally, and after the
 * dive the list's cherry ground starts out in the tally's magenta.
 */
export function backdrop(lens: Lens): Layer {
  const before = e.frame.lt(CUT);
  return {
    ...GROUND.node({
      cam: e.vec2(lens.x(e.frame).mul(DEPTH), lens.y(e.frame).mul(DEPTH)),
      turn: lens.turn(e.frame).mul((0.7 * Math.PI) / 180),
      zoom: e.pow(Math.E, lens.logZoom(e.frame).mul(0.6)),
      base: e.when(before, 0, PALETTES.length - 1),
      progress: e.when(before, eased(e.frame, at(1.5), 48), 0),
      tint: e.when(before, 0, eased(e.frame, CUT, 30).oneMinus()),
    }),
    inputs: { source: clear() },
  };
}
