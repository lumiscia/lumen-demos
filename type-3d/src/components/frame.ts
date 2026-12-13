import { expressions as e, nodes as n, type Expr } from "@lumiscia/lumen-shared";

import type { Raster, Scene } from "../lib/nodes.js";
import type { Point } from "../lib/space.js";
import type { Hex } from "../theme.js";
import { margin, sheet } from "./paper.js";
import type { Size } from "./sky.js";
import { wayOut } from "./way-out.js";

/** Pixels of a picture or a mat to a world unit of the frame that holds it. */
const DENSITY = 320;
/** How far a mat's cut edges wander, in pixels. */
const RAGGED = 3;
/** Pixels of the moulding's outline to a world unit. */
const OUTLINE = 100;

export interface PictureFrame {
  readonly centre: Point;
  readonly rotation: Point;
  /** Degrees the frame is swung about its yaw from `rotation`. */
  readonly swing?: Expr<number>;
  /** The opening, in world units. */
  readonly width: number;
  readonly height: number;
  /** How wide and how deep the moulding is. */
  readonly border: number;
  readonly depth: number;
  /** The unlit colour of the paper mat on the moulding's front, and the lit colour of the moulding. */
  readonly face: Hex;
  readonly side: Hex;
}

/** The pixel size of a picture that fills the frame's opening. */
export const pictureSize = (f: PictureFrame): Size => [
  Math.round(f.width * DENSITY),
  Math.round(f.height * DENSITY),
];

/** A rectangle about the origin, `w` by `h` pixels, wound clockwise or back. */
function rectangle(w: number, h: number, back: boolean): string {
  const [x, y] = [w / 2, h / 2];
  const corners = back
    ? [
        [-x, -y],
        [-x, y],
        [x, y],
        [x, -y],
      ]
    : [
        [-x, -y],
        [x, -y],
        [x, y],
        [-x, y],
      ];
  return `M ${corners.map(([cx, cy]) => `${cx} ${cy}`).join(" L ")} Z`;
}

/** The moulding: one lit solid around the opening. */
function moulding(f: PictureFrame): Scene {
  const outer = rectangle(
    (f.width + 2 * f.border) * OUTLINE,
    (f.height + 2 * f.border) * OUTLINE,
    false,
  );
  const inner = rectangle(f.width * OUTLINE, f.height * OUTLINE, true);
  return n.extrude_3d({
    geometry: n.path_2d({ data: `${outer} ${inner}` }),
    units_per_pixel: 1 / OUTLINE,
    depth: f.depth,
    material: n.material_3d({ color: f.side, roughness: 0.8, emissive: 0.2 }),
  });
}

/** A creased paper mat over the moulding's front, its cut edges wandering a little either side of it. */
function mat(f: PictureFrame): Scene {
  const m = margin(RAGGED);
  const size: Size = [
    Math.round((f.width + 2 * f.border) * DENSITY + 2 * m),
    Math.round((f.height + 2 * f.border) * DENSITY + 2 * m),
  ];
  return n.image_plane_3d({
    source: sheet({
      cut: "ring",
      paint: f.face,
      seed: Math.abs(f.centre[0] * 7 + f.centre[1] * 3),
      size,
      hole: [(f.width * DENSITY) / 2, (f.height * DENSITY) / 2],
      ragged: RAGGED,
    }),
    width: size[0] / DENSITY,
    position: [0, 0, f.depth / 2 + 0.004],
  });
}

/** What hangs in a frame's opening. */
function inside(f: PictureFrame, picture: Raster | "way out"): Scene {
  if (picture !== "way out") {
    return n.image_plane_3d({
      source: picture,
      width: f.width,
      position: [0, 0, -f.depth * 0.2],
      opaque: true,
    });
  }
  return wayOut(
    n.shape_3d({
      size: [f.width + f.border, f.height + f.border, 0.002],
      position: [0, 0, -f.depth / 2],
      material: n.material_3d({ color: f.face, unlit: true }),
    }),
  );
}

/** A picture frame: a lit moulding under a paper mat, holding `picture` or, as a room's way out, an opening onto the next room. */
export function pictureFrame(f: PictureFrame, picture: Raster | "way out"): Scene {
  const [pitch, yaw, roll] = f.rotation;
  return n.merge_3d({
    position: f.centre,
    rotation: f.swing === undefined ? f.rotation : e.vec3(pitch, f.swing.add(yaw), roll),
    objects: [moulding(f), mat(f), inside(f, picture)],
  });
}
