import { nodes as n, vec3, type Expr } from "@lumiscia/lumen-shared";
import { pictureFrame, pictureSize, type PictureFrame } from "../components/frame.js";
import { eased } from "../components/motion.js";
import { contours, dots, rays, STILL } from "../components/sky.js";
import { word } from "../components/word.js";
import { add, turn, unit, type Point } from "../lib/space.js";
import { MINT as P, SANS, SERIF } from "../theme.js";
import { beat } from "../timing.js";
import type { Room } from "./shot.js";

/** The way out: a square frame in the accent, tilted, that the camera squares up to and enters. */
const DOOR: PictureFrame = {
  centre: [4.4, -0.7, -13.8],
  rotation: [2, -18, 7],
  width: 1.5,
  height: 1.5,
  border: 0.17,
  depth: 0.16,
  face: P.accent,
  side: P.ink,
};

/** The point `back` in front of the door's opening, square to it. */
function intoFrame(back: number): Point {
  const normal = unit(turn([0, 0, 1], DOOR.rotation as Point));
  return add(add(DOOR.centre, normal, -DOOR.depth / 2), normal, back);
}

/** "step inside": frames hang at odd angles about the phrase; the camera squares up to one and enters it. */
export const inside: Room = {
  name: "inside",
  palette: P,
  poses: [
    { eye: [2.85, -0.62, -8.5] },
    { eye: [3.25, -0.68, -9.9], look: [3.25, -0.5, -14.5] },
    { eye: intoFrame(2.3) },
    { eye: intoFrame(1.0) },
    { eye: intoFrame(0.04), look: intoFrame(-4), roll: 7 },
  ],
  scene(look, clock: Expr<number>) {
    const t = clock.div(60);
    const swing = (at: number, from: number) =>
      eased(clock, at - 18, 36)
        .mul(-from)
        .add(from);
    const frames: readonly (readonly [
      PictureFrame,
      (f: PictureFrame) => ReturnType<typeof dots>,
      number,
      number,
    ])[] = [
      [
        {
          centre: [-0.51, 1.66, -17.42],
          rotation: [0, 24, -6],
          width: 1.3,
          height: 1.6,
          border: 0.12,
          depth: 0.12,
          face: P.second,
          side: P.ink,
        },
        (f) => contours(STILL, { ...P, ground: P.deep, deep: P.ground }, t, P.ink, pictureSize(f)),
        beat(4.5),
        -70,
      ],
      [
        {
          centre: [4.71, 2.29, -17.84],
          rotation: [-4, -30, 4],
          width: 1.8,
          height: 1.3,
          border: 0.12,
          depth: 0.12,
          face: P.ink,
          side: P.ink,
        },
        (f) =>
          dots(STILL, { ...P, ground: P.ink, deep: P.ink }, t.add(3), P.accent, pictureSize(f)),
        beat(5),
        70,
      ],
      [
        {
          centre: [0.87, -2.18, -17.4],
          rotation: [3, 20, -9],
          width: 1.2,
          height: 1.4,
          border: 0.1,
          depth: 0.1,
          face: P.second,
          side: P.ink,
        },
        (f) =>
          rays(
            STILL,
            { ...P, ground: P.second, deep: P.deep },
            [0, 0, -1],
            t.mul(0.6),
            pictureSize(f),
          ),
        beat(5.5),
        -60,
      ],
    ];
    return n.merge_3d({
      objects: [
        n.light_3d({
          light: "directional",
          rotation: [-30, -35, 0],
          intensity: 2.0,
          color: "#fffdf2",
        }),
        n.light_3d({ light: "ambient", intensity: 0.8, color: P.ground }),
        ...frames.map(([f, picture, at, from]) => {
          const [pitch, yaw, roll] = f.rotation as Point;
          return pictureFrame(
            look,
            { ...f, rotation: vec3(pitch, swing(at, from).add(yaw), roll) },
            picture(f),
          );
        }),
        pictureFrame(look, DOOR, "way out"),
        word(look, {
          content: "step",
          face: SANS,
          size: 1.0,
          depth: 0.3,
          ink: P.ink,
          side: P.deep,
          position: [1.8, 0.4, -15.11],
          rotation: [2, 12, 4],
          spacing: -0.02,
        }),
        word(look, {
          content: "inside",
          face: SERIF,
          size: 1.0,
          depth: 0.25,
          ink: P.accent,
          side: P.deep,
          position: [2.13, -0.26, -15.43],
          rotation: [-3, 9, -3],
        }),
      ],
    });
  },
  sky: (view, clock) => dots(view, P, clock.div(60)),
};
