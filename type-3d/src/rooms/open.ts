import { expressions as e, nodes as n, type Expr } from "@lumiscia/lumen-shared";

import { drift } from "../components/drift.js";
import { flower, oddPetal, type Flower } from "../components/flower.js";
import { rays } from "../components/sky.js";
import { word } from "../components/word.js";
import { eased } from "../lib/motion.js";
import { add, unit, type Point } from "../lib/space.js";
import { beat, FPS, SANS, SERIF, ULTRAMARINE as P } from "../theme.js";
import type { Room } from "./room.js";

const SETTLE = beat(0.75);
const CROSSING = beat(4);

const FLOWER: Flower = {
  centre: [3.1, 0.25, -6.8],
  paint: [P.accent, P.second, P.ink],
  facing: [4, -34],
  size: 2.0,
  cup: 20,
  outer: [6, 52, 95, 187, 231, 278, 322],
  odd: 142,
  inner: [29, 74, 210, 254, 300, 344],
  spin: [-14, 0.1],
  open: -30,
  stagger: 5,
};

/** The box the drifting petals fill. */
const AIR = { from: [-5, -3, -6], to: [6, 4, 1] } as const;

/** The point `back` in front of the odd petal's middle, square to it as it stands on the crossing. */
function intoPetal(back: number): Point {
  const { centre, normal } = oddPetal(FLOWER, CROSSING);
  return add(centre, unit(normal), back);
}

/** "open slowly": the camera drifts past the phrase and turns to a flower, into its odd petal. */
export const open: Room = {
  name: "open",
  poses: [
    { eye: [-0.35, 0.05, 0.7] },
    { eye: [0.15, 0.08, -0.4], look: [0, 0, -5.4] },
    { eye: [0.85, 0.1, -1.9] },
    { eye: intoPetal(2.4) },
    { eye: intoPetal(1.0) },
    { eye: intoPetal(0.04), look: intoPetal(-4), roll: 9 },
  ],
  settle: SETTLE,
  crossing: CROSSING,
  scene(clock: Expr<number>) {
    const stand = eased(clock, SETTLE - 20, 40);
    return n.merge_3d({
      objects: [
        n.light_3d({
          light: "directional",
          rotation: [-35, -40, 0],
          intensity: 2.2,
          color: "#fff6e8",
        }),
        n.light_3d({ light: "ambient", intensity: 0.7, color: P.ground }),
        word({
          content: "open",
          face: SANS,
          size: 1.7,
          depth: 0.3,
          ink: P.ink,
          side: P.deep,
          position: [-1.0, 0.75, -4.6],
          rotation: [3, 14, -7],
          spacing: -0.02,
        }),
        word({
          content: "slowly",
          face: SERIF,
          size: 1.6,
          depth: 0.25,
          ink: P.accent,
          side: P.deep,
          position: [-0.2, -0.75, -5.5],
          rotation: e.vec3(stand.mul(78).sub(80), 10, -3),
        }),
        flower(FLOWER, clock),
        drift({ ...AIR, count: 40, seed: 1, paint: P.second, size: 0.5, fall: 0.35 }, clock),
        drift({ ...AIR, count: 24, seed: 2, paint: P.ink, size: 0.44, fall: 0.3 }, clock),
      ],
    });
  },
  sky: (camera, clock) =>
    rays({
      camera,
      ground: P.ground,
      deep: P.deep,
      sun: unit(FLOWER.centre),
      spin: clock.div(FPS).mul(0.4),
    }),
};
