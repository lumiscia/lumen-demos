import { nodes as n, type HexColor } from "@lumiscia/lumen-sdk";

import { group, leafy, matt, type Scene } from "../lib/nodes.js";
import { LAP, PITCH, spread, trackAt } from "../layout.js";
import { FIELD, FURROW, HILLS, SOIL, TRACK, TREES, WHITE } from "../theme.js";
import { LAPS, plants } from "./plants.js";

/** How far the fields run either side of the first waypoint. */
const REACH = LAP * 12;

/** Furrows run along X on these lines behind the track, nearest first, with a lane between two fields. */
const ROWS = [-2.75, -3.7, -4.85, -5.75, -6.95, -8.05, -10.5, -11.75, -12.7, -13.95];

const ground = (): Scene =>
  n.shape_3d({ shape: "plane", size: [REACH, 1, 300], material: matt(FIELD) });

/** Bare soil in front of the track, kept clear for the program's letters. */
const verge = (): Scene =>
  n.shape_3d({ size: [REACH, 0.04, 30], position: [0, 0, 16.9], material: matt(SOIL) });

const furrows = (): Scene =>
  n.instance_3d({
    copies: ROWS.map((z, i) => ({
      position: [0, spread(i, 25) * -0.05, z],
      scale: [1, 0.8 + spread(i, 26) * 0.5, 0.85 + spread(i, 27) * 0.4],
      tint: spread(i, 28) < 0.5 ? "#FFFFFF" : "#D8E8C8",
    })),
    scene: n.shape_3d({
      shape: "cylinder",
      size: [0.34, REACH, 0.78],
      rotation: [0, 0, 90],
      material: matt(FURROW),
    }),
  });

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

/** A tree as blobs of leaves on a trunk: round, tall or spreading by `shape`. */
function tree(shape: number): Scene {
  const tall = shape === 1;
  const blobs = Array.from({ length: tall ? 3 : 5 }, (_, i) => {
    const seed = shape * 9 + i;
    const size = tall ? 1.25 - i * 0.26 : 0.8 + spread(seed, 21) * 0.6;
    const turn = spread(seed, 22) * 2 * Math.PI;
    const out = tall ? 0.06 : 0.3 + spread(seed, 23) * (shape === 2 ? 0.5 : 0.25);
    return n.shape_3d({
      shape: "sphere",
      size: [size, size * (tall ? 1.4 : 0.85), size],
      position: [
        Math.cos(turn) * out,
        tall ? 0.8 + i * 0.6 : 0.85 + spread(seed, 24) * 0.55,
        Math.sin(turn) * out,
      ],
      material: leafy(i % 2 === 0 ? WHITE : "#D4E0D4"),
    });
  });
  return group(
    ...blobs,
    n.shape_3d({
      shape: "cylinder",
      size: [0.18, 0.9, 0.18],
      position: [0, 0.35, 0],
      material: matt("#6B5560"),
    }),
  );
}

/** A wood of mixed trees along the far edge of the fields, thick in places and thin in others. */
function trees(): Scene {
  const wood = Array.from({ length: 46 }, (_, i) => ({
    x: (spread(i, 12) * 0.75 + spread(Math.floor(i / 6), 15) * 0.5) * LAP,
    z: -23 - spread(i, 13) ** 0.8 * 13,
    size: 0.85 + spread(i, 11) ** 2 * 0.75,
    shape: Math.floor(spread(i, 16) * 3),
    i,
  }));
  return group(
    ...[0, 1, 2].map((shape) =>
      n.instance_3d({
        copies: LAPS.concat([-2, 3]).flatMap((lap) =>
          wood
            .filter((t) => t.shape === shape)
            .map(({ x, z, size, i }) => ({
              position: [x + lap * LAP, 0, z] as const,
              rotation: [(spread(i, 17) - 0.5) * 8, spread(i, 18) * 360, 0] as const,
              scale: [size, size * (0.85 + spread(i, 14) * 0.4), size] as const,
              tint: TREES[Math.floor(spread(i, 19) * TREES.length)] ?? TREES[0],
            })),
        ),
        scene: tree(shape),
      }),
    ),
  );
}

/** Low hills past the wood, in two ranges. */
function hills(): Scene {
  const range = (z: number, height: number, count: number, salt: number, color: HexColor) =>
    n.instance_3d({
      copies: [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5].flatMap((lap) =>
        Array.from({ length: count }, (_, i) => ({
          position: [(lap + (i + spread(i, salt) * 0.7) / count) * LAP, -1, z] as const,
          scale: [1 + spread(i, salt + 1), 0.6 + spread(i, salt + 2) * 0.7, 1] as const,
        })),
      ),
      scene: n.shape_3d({ shape: "sphere", size: [17, height, 12], material: leafy(color) }),
    });
  return group(range(-52, 6, 3, 81, HILLS[0]), range(-78, 10.5, 2, 91, HILLS[1]));
}

export const land = (): Scene =>
  group(ground(), furrows(), plants(ROWS), track(), trees(), hills(), verge());
