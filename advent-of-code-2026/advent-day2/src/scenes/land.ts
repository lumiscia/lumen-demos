import { nodes as n } from "@lumiscia/lumen-sdk";

import { group, matt, type Scene } from "../lib/nodes.js";
import { LAP, PITCH, spread, trackAt } from "../layout.js";
import { CROPS, FIELD, FURROW, SKY, SOIL, TRACK, TREE } from "../theme.js";

/** The laps of the fields laid end to end: the loop's own, and those the camera sees past it. */
const LAPS = [-1, 0, 1, 2];
/** How far the fields run either side of the first waypoint. */
const REACH = LAP * 6;

/** Furrows run along X on these lines behind the track, nearest first, with a lane between two fields. */
const ROWS = [-2.7, -3.8, -4.9, -6, -7.1, -8.2, -10.8, -11.9, -13, -14.1, -15.2, -16.3];

const ground = (): Scene =>
  n.shape_3d({ shape: "plane", size: [REACH, 1, 140], material: matt(FIELD) });

/** Bare soil in front of the track, kept clear for the program's letters. */
const verge = (): Scene =>
  n.shape_3d({ size: [REACH, 0.04, 30], position: [0, 0, 16.9], material: matt(SOIL) });

const furrows = (): Scene =>
  n.instance_3d({
    copies: ROWS.map((z) => ({ position: [0, 0, z] })),
    scene: n.shape_3d({
      shape: "cylinder",
      size: [0.34, REACH, 0.78],
      rotation: [0, 0, 90],
      material: matt(FURROW),
    }),
  });

/** A crop planted along some of the rows, every plant a little different from the next. */
function crop(kind: 0 | 1): Scene {
  const perLap = 36;
  const copies = ROWS.flatMap((z, row) =>
    row % 2 !== kind
      ? []
      : LAPS.flatMap((lap) =>
          Array.from({ length: perLap }, (_, i) => {
            const seed = row * 50 + i;
            const size = 0.8 + spread(seed, 1) * 0.5;
            return {
              position: [
                (lap + (i + spread(seed, 2) * 0.3) / perLap) * LAP,
                0.16,
                z + (spread(seed, 3) - 0.5) * 0.1,
              ] as const,
              rotation: [0, spread(seed, 4) * 360, 0] as const,
              scale: [size, size, size] as const,
            };
          }),
        ),
  );
  const leaf = (lean: number, turn: number) =>
    n.merge_3d({
      rotation: [0, turn, 0],
      objects: [
        n.shape_3d({
          shape: "cone",
          size: [0.14, 0.5, 0.14],
          position: [Math.sin((lean * Math.PI) / 180) * 0.2, 0.2, 0],
          rotation: [0, 0, -lean],
          material: matt(CROPS[kind]),
        }),
      ],
    });
  const plant =
    kind === 0
      ? group(leaf(32, 0), leaf(32, 120), leaf(32, 240), leaf(0, 0))
      : n.shape_3d({
          shape: "sphere",
          size: [0.46, 0.38, 0.46],
          position: [0, 0.14, 0],
          material: matt(CROPS[kind]),
        });
  return n.instance_3d({ copies, scene: plant });
}

/** The track the waypoints stand on, laid slab by slab along its bends. */
function track(): Scene {
  const step = 0.25;
  const copies = [];
  for (let i = -24; i < 46; i += step) {
    const [x, z] = trackAt(i);
    const [nx, nz] = trackAt(i + step);
    copies.push({
      position: [(x + nx) / 2, 0.03, (z + nz) / 2] as const,
      rotation: [0, (-Math.atan2(nz - z, nx - x) * 180) / Math.PI, 0] as const,
    });
  }
  return n.instance_3d({
    copies,
    scene: n.shape_3d({ size: [PITCH * step * 1.3, 0.1, 1.9], material: matt(TRACK) }),
  });
}

/** A hedgerow of round trees along the far edge of the fields. */
function trees(): Scene {
  const perLap = 19;
  const copies = LAPS.concat([-2, 3]).flatMap((lap) =>
    Array.from({ length: perLap }, (_, i) => {
      const size = 1.2 + spread(i, 11) * 1.1;
      return {
        position: [
          (lap + (i + spread(i, 12) * 0.7) / perLap) * LAP,
          0,
          -24 - spread(i, 13) * 9,
        ] as const,
        scale: [size, size * (1 + spread(i, 14) * 0.5), size] as const,
      };
    }),
  );
  return n.instance_3d({
    copies,
    scene: n.shape_3d({
      shape: "sphere",
      size: [1.3, 1.5, 1.3],
      position: [0, 0.55, 0],
      material: matt(TREE),
    }),
  });
}

export const land = (): Scene =>
  group(ground(), furrows(), crop(0), crop(1), track(), trees(), verge());

/** The fields fading into the sky. */
export const FOG = { fog_color: SKY, fog_density: 0.007 } as const;
