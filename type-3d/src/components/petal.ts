import { nodes as n } from "@lumiscia/lumen-shared";

import type { Scene } from "../lib/nodes.js";
import type { Point } from "../lib/space.js";
import type { Hex } from "../theme.js";
import { margin, sheet } from "./paper.js";

const PETAL = [256, 640] as const;
const DISC = [256, 256] as const;
/** How far a petal's or a disc's cut edge wanders, in pixels. */
const RAGGED = 5;
/** The share of a canvas's length the shape itself spans, edge to edge. */
const PETAL_FILL = 1 - (2 * margin(RAGGED)) / PETAL[1];
const DISC_FILL = 1 - (2 * margin(RAGGED)) / DISC[0];

/** A paper petal about `length` long in `paint`, its base at the origin and its tip up +Y. */
export function petal(paint: Hex, length: number, seed: number): Scene {
  return n.image_plane_3d({
    source: sheet({ cut: "petal", paint, seed, size: PETAL, ragged: RAGGED }),
    width: ((length / PETAL_FILL) * PETAL[0]) / PETAL[1],
    position: [0, length / 2, 0],
  });
}

/** A paper disc about `size` across in `paint`, facing +Z. */
export function disc(paint: Hex, size: number, position: Point, seed: number): Scene {
  return n.image_plane_3d({
    source: sheet({ cut: "disc", paint, seed, size: DISC, ragged: RAGGED }),
    width: size / DISC_FILL,
    position,
  });
}
