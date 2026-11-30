import { nodes as n, type Expr, type Vec3Value } from "@lumiscia/lumen-shared";
import type { Point } from "../lib/space.js";
import type { Hex } from "../theme.js";
import type { Scene } from "./camera.js";
import { margin, sheet } from "./paper.js";
import type { Raster, Size } from "./sky.js";
import { BLACK, WHITE, type Look } from "./word.js";

/** Pixels of a picture or a mat to a world unit of the frame that holds it. */
const DENSITY = 320;
/** How far a mat's cut edges wander, in pixels. */
const RAGGED = 3;

export interface PictureFrame {
  readonly centre: Point;
  readonly rotation: Point | Expr<Vec3Value>;
  /** The opening, in world units. */
  readonly width: number;
  readonly height: number;
  /** How wide and how deep the moulding is. */
  readonly border: number;
  readonly depth: number;
  /** The unlit colour of the paper mat on the moulding's front, and the lit colour of its sides. */
  readonly face: Hex;
  readonly side: Hex;
}

/** The pixel size of a picture that fills the frame's opening. */
export const pictureSize = (f: PictureFrame): Size => [
  Math.round(f.width * DENSITY),
  Math.round(f.height * DENSITY),
];

/** A creased paper mat over the moulding's front, its cut edges wandering a little either side of it. */
function mat(look: Look, f: PictureFrame): Scene {
  const m = margin(RAGGED);
  const size: Size = [
    Math.round((f.width + 2 * f.border) * DENSITY + 2 * m),
    Math.round((f.height + 2 * f.border) * DENSITY + 2 * m),
  ];
  return n.image_plane_3d({
    source: sheet({
      cut: "ring",
      paint: look === "matte" ? BLACK : f.face,
      seed: Math.abs(f.centre[0] * 7 + f.centre[1] * 3),
      size,
      hole: [(f.width * DENSITY) / 2, (f.height * DENSITY) / 2],
      ragged: RAGGED,
      creased: look === "colour",
    }),
    width: size[0] / DENSITY,
    position: [0, 0, f.depth / 2 + 0.004],
  });
}

/**
 * A picture frame: a moulding of four lit bars under a paper mat, holding
 * `picture`, or, as the way out of a room, an opening that is the white of the matte.
 */
export function pictureFrame(look: Look, f: PictureFrame, picture: Raster | "way out"): Scene {
  const matte = look === "matte";
  const { width: w, height: h, border: b, depth: d } = f;
  const bars: readonly (readonly [Point, Point])[] = [
    [
      [0, h / 2 + b / 2, 0],
      [w + 2 * b, b, d],
    ],
    [
      [0, -h / 2 - b / 2, 0],
      [w + 2 * b, b, d],
    ],
    [
      [-w / 2 - b / 2, 0, 0],
      [b, h, d],
    ],
    [
      [w / 2 + b / 2, 0, 0],
      [b, h, d],
    ],
  ];
  const moulding = bars.map(([position, size]) =>
    n.shape_3d({
      position,
      size,
      material: n.material_3d({
        color: matte ? BLACK : f.side,
        unlit: matte,
        roughness: 0.8,
        emissive: matte ? 0 : 0.2,
      }),
    }),
  );
  const inside =
    picture === "way out"
      ? matte
        ? [
            n.image_plane_3d({
              source: n.background({
                paint: WHITE,
                width: 64,
                height: Math.round((64 * (h + b)) / (w + b)),
              }),
              width: w + b,
              position: [0, 0, -d / 2],
              opaque: true,
            }),
          ]
        : []
      : [
          n.image_plane_3d({
            source: picture,
            width: w,
            position: [0, 0, -d * 0.2],
            opaque: true,
            ...(matte
              ? { material: n.material_3d({ color: BLACK, unlit: true, double_sided: true }) }
              : {}),
          }),
        ];
  return n.merge_3d({
    position: f.centre,
    rotation: f.rotation,
    objects: [...moulding, mat(look, f), ...inside],
  });
}
