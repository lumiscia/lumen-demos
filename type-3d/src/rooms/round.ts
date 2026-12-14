import { nodes as n, type Expr } from "@lumiscia/lumen-shared";

import { ribbon } from "../components/ribbon.js";
import { contours } from "../components/sky.js";
import { wayOut } from "../components/way-out.js";
import { word } from "../components/word.js";
import { eased, PASSING } from "../lib/motion.js";
import { add, turn, unit, type Point } from "../lib/space.js";
import { beat, CHERRY as P, FPS, SANS, SERIF } from "../theme.js";
import type { Room } from "./room.js";

/** "round" as it stands at the end of the room. */
const ROUND = { size: 2.0, depth: 0.22, rotation: [0, -6, -4] as Point };
/** The middle of the o's counter in "round", in ems from the word's middle, and the counter's slant. */
const COUNTER: Point = [-0.65, -0.13, 0];
const SLANT = -14;
/** Where the counter's middle is in the room. */
const O: Point = [5.5, -0.35, -20.6];

const facing = unit(turn([0, 0, 1], ROUND.rotation));
const middle = add(
  O,
  turn([COUNTER[0] * ROUND.size, COUNTER[1] * ROUND.size, 0], ROUND.rotation),
  -1,
);
/** The back of the counter, where the way out is. */
const back = add(O, facing, -(ROUND.depth * ROUND.size) / 2 - 0.004);

/** The point `distance` in front of the back of the counter, square to it. */
const intoO = (distance: number): Point => add(back, facing, distance);

/** An oval behind the o's counter, its edge hidden behind the letter. */
const counter = wayOut(
  n.merge_3d({
    position: back,
    rotation: [ROUND.rotation[0], ROUND.rotation[1], ROUND.rotation[2] + SLANT],
    objects: [
      n.shape_3d({
        shape: "cylinder",
        size: [0.68, 0.002, 0.88],
        rotation: [90, 0, 0],
        material: n.material_3d({ color: P.deep, unlit: true }),
      }),
    ],
  }),
);

/** "come round": a ribbon leads the camera on to the word, and through its o, back to the start. */
export const round: Room = {
  name: "round",
  poses: [
    { eye: [4.8, -0.6, -15.4] },
    { eye: [5.25, -0.45, -17.0], look: [5.7, -0.3, -21] },
    { eye: intoO(2.2) },
    { eye: intoO(0.9) },
    { eye: intoO(0.05), look: intoO(-4), roll: -4 },
  ],
  settle: beat(10),
  crossing: beat(12),
  scene(clock: Expr<number>) {
    return n.merge_3d({
      objects: [
        n.light_3d({
          light: "directional",
          rotation: [-30, -30, 0],
          intensity: 2.0,
          color: "#fff4ea",
        }),
        n.light_3d({ light: "ambient", intensity: 0.7, color: P.ground }),
        ribbon(
          {
            points: [
              [7.1, 0.24, -19.46],
              [6.45, 1.0, -19.6],
              [5.16, 1.29, -19.82],
              [3.86, 0.82, -19.89],
              [3.5, -0.26, -19.74],
              [4.0, -1.05, -19.31],
              [4.94, -0.94, -18.95],
              add(O, [0.0, -0.22, 1.0]),
              add(O, [0.0, -0.22, 0]),
              add(O, [0.0, -0.2, -2.0]),
            ],
            pieces: 240,
            width: 0.14,
            twist: 300,
            paint: P.ink,
          },
          eased(clock, beat(7.5), beat(2.5), PASSING),
        ),
        word({
          content: "come",
          face: SANS,
          size: 1.0,
          depth: 0.3,
          ink: P.ink,
          side: P.deep,
          position: [4.85, 0.85, -19.4],
          rotation: [2, 8, -6],
          spacing: -0.02,
        }),
        word({
          content: "round",
          face: SERIF,
          size: ROUND.size,
          depth: ROUND.depth,
          ink: P.accent,
          side: P.deep,
          position: middle,
          rotation: ROUND.rotation,
        }),
        counter,
      ],
    });
  },
  sky: (camera, clock) =>
    contours({ camera, t: clock.div(FPS), ground: P.ground, deep: P.deep, line: P.ink }),
};
