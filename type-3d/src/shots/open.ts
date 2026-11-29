import { nodes as n, vec3, type Expr } from "@lumiscia/lumen-shared";
import { eased } from "../components/motion.js";
import { drift, flower, oddPetal, type Flower } from "../components/petal.js";
import { rays } from "../components/sky.js";
import { word } from "../components/word.js";
import { add, unit, type Point } from "../lib/space.js";
import { SANS, SERIF, ULTRAMARINE as P } from "../theme.js";
import { beat, CROSSINGS } from "../timing.js";
import type { Room } from "./shot.js";

const FLOWER: Flower = {
  centre: [3.1, 0.25, -6.8],
  paint: [P.accent, P.second, P.ink],
  facing: [4, -34],
  size: 2.0,
  cup: 20,
  angles: [6, 52, 95, 187, 231, 278, 322, 142],
  inner: [29, 74, 210, 254, 300, 344],
  spin: [-14, 0.1],
  open: -30,
  stagger: 5,
};

/** The point `back` in front of the odd petal's middle, square to it as it stands on the crossing. */
function intoPetal(back: number): Point {
  const { centre, normal } = oddPetal(FLOWER, CROSSINGS[0]);
  return add(centre, unit(normal), back);
}

/** "open slowly": the camera drifts past the phrase and turns to a flower, into its odd petal. */
export const open: Room = {
  name: "open",
  palette: P,
  poses: [
    { eye: [-0.35, 0.05, 0.7] },
    { eye: [0.15, 0.08, -0.4], look: [0, 0, -5.4] },
    { eye: [0.85, 0.1, -1.9] },
    { eye: intoPetal(2.4) },
    { eye: intoPetal(1.0) },
    { eye: intoPetal(0.04), look: intoPetal(-4), roll: 9 },
  ],
  scene(look, clock: Expr<number>) {
    const stand = eased(clock, beat(0.75) - 20, 40);
    return n.merge_3d({
      objects: [
        n.light_3d({
          light: "directional",
          rotation: [-35, -40, 0],
          intensity: 2.2,
          color: "#fff6e8",
        }),
        n.light_3d({ light: "ambient", intensity: 0.7, color: P.ground }),
        word(look, {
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
        word(look, {
          content: "slowly",
          face: SERIF,
          size: 1.6,
          depth: 0.25,
          ink: P.accent,
          side: P.deep,
          position: [-0.2, -0.75, -5.5],
          rotation: vec3(stand.mul(78).sub(80), 10, -3),
        }),
        flower(look, FLOWER, clock),
        drift(
          look,
          { count: 40, seed: 1, from: [-5, -3, -6], to: [6, 4, 1], size: 0.5, fall: 0.35 },
          clock,
          P.second,
        ),
        drift(
          look,
          { count: 24, seed: 2, from: [-5, -3, -6], to: [6, 4, 1], size: 0.44, fall: 0.3 },
          clock,
          P.ink,
        ),
      ],
    });
  },
  sky: (view, clock) => rays(view, P, unit(FLOWER.centre), clock.div(60).mul(0.4)),
};
