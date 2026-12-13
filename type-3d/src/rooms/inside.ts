import { nodes as n, type Expr } from "@lumiscia/lumen-shared";

import { pictureFrame, pictureSize, type PictureFrame } from "../components/frame.js";
import { contours, dots, rays, STILL } from "../components/sky.js";
import { word } from "../components/word.js";
import { eased } from "../lib/motion.js";
import type { Raster } from "../lib/nodes.js";
import { add, turn, unit, type Point } from "../lib/space.js";
import { beat, FPS, MINT as P, SANS, SERIF } from "../theme.js";
import type { Room } from "./room.js";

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

/** A frame hung about the phrase, swinging in from `from` degrees of yaw around beat `at`. */
interface Hung {
  readonly frame: PictureFrame;
  readonly picture: (t: Expr<number>, frame: PictureFrame) => Raster;
  readonly at: number;
  readonly from: number;
}

const HUNG: readonly Hung[] = [
  {
    frame: {
      centre: [-0.51, 1.66, -17.42],
      rotation: [0, 24, -6],
      width: 1.3,
      height: 1.6,
      border: 0.12,
      depth: 0.12,
      face: P.second,
      side: P.ink,
    },
    picture: (t, f) =>
      contours({
        camera: STILL,
        size: pictureSize(f),
        t,
        ground: P.deep,
        deep: P.ground,
        line: P.ink,
      }),
    at: beat(4.5),
    from: -70,
  },
  {
    frame: {
      centre: [4.71, 2.29, -17.84],
      rotation: [-4, -30, 4],
      width: 1.8,
      height: 1.3,
      border: 0.12,
      depth: 0.12,
      face: P.ink,
      side: P.ink,
    },
    picture: (t, f) =>
      dots({ camera: STILL, size: pictureSize(f), t: t.add(3), ground: P.ink, dot: P.accent }),
    at: beat(5),
    from: 70,
  },
  {
    frame: {
      centre: [0.87, -2.18, -17.4],
      rotation: [3, 20, -9],
      width: 1.2,
      height: 1.4,
      border: 0.1,
      depth: 0.1,
      face: P.second,
      side: P.ink,
    },
    picture: (t, f) =>
      rays({
        camera: STILL,
        size: pictureSize(f),
        ground: P.second,
        deep: P.deep,
        sun: [0, 0, -1],
        spin: t.mul(0.6),
      }),
    at: beat(5.5),
    from: -60,
  },
];

/** The point `back` in front of the door's opening, square to it. */
function intoDoor(back: number): Point {
  const normal = unit(turn([0, 0, 1], DOOR.rotation));
  return add(add(DOOR.centre, normal, -DOOR.depth / 2), normal, back);
}

/** "step inside": frames swing in at odd angles about the phrase; the camera squares up to one and enters it. */
export const inside: Room = {
  name: "inside",
  poses: [
    { eye: [2.85, -0.62, -8.5] },
    { eye: [3.25, -0.68, -9.9], look: [3.25, -0.5, -14.5] },
    { eye: intoDoor(2.3) },
    { eye: intoDoor(1.0) },
    { eye: intoDoor(0.04), look: intoDoor(-4), roll: 7 },
  ],
  settle: beat(6),
  crossing: beat(8),
  scene(clock: Expr<number>) {
    const t = clock.div(FPS);
    return n.merge_3d({
      objects: [
        n.light_3d({
          light: "directional",
          rotation: [-30, -35, 0],
          intensity: 2.0,
          color: "#fffdf2",
        }),
        n.light_3d({ light: "ambient", intensity: 0.8, color: P.ground }),
        ...HUNG.map(({ frame, picture, at, from }) =>
          pictureFrame(
            {
              ...frame,
              swing: eased(clock, at - 18, 36)
                .mul(-from)
                .add(from),
            },
            picture(t, frame),
          ),
        ),
        pictureFrame(DOOR, "way out"),
        word({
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
        word({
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
  sky: (camera, clock) => dots({ camera, t: clock.div(FPS), ground: P.ground, dot: P.second }),
};
