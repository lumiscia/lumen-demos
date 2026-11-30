import { frame, pow, vec2, when } from "@lumiscia/lumen-shared";

import { ground, type Blob } from "../components/ground.js";
import type { Lens } from "../components/lens.js";
import type { Layer } from "../components/type.js";
import type { Point } from "../lib/geometry.js";
import { MINT, PALETTES } from "../theme.js";
import { at, eased, SMOOTH } from "../timing.js";
import { CUT, TALLY, TOP, YEAR } from "./camera.js";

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

/**
 * The flowing ground under everything, seen through the camera at a distance. Mint spreads
 * ring by ring through the ultramarine as the camera sweeps down to the tally, and after the
 * dive the list's cherry ground starts out in the tally's magenta.
 */
export function backdrop(lens: Lens): Layer {
  const before = frame.lt(CUT);
  return ground(
    { palettes: PALETTES, blobs: BLOBS, tint: MINT.accent },
    {
      cam: vec2(lens.x(frame).mul(DEPTH), lens.y(frame).mul(DEPTH)),
      turn: lens.turn(frame).mul((0.7 * Math.PI) / 180),
      zoom: pow(Math.E, lens.logZoom(frame).mul(0.6)),
      base: when(before, 0, PALETTES.length - 1),
      progress: when(before, eased(frame, at(1.5), 48, SMOOTH), 0),
      tint: when(before, 0, eased(frame, CUT, 30, SMOOTH).oneMinus()),
    },
  );
}
