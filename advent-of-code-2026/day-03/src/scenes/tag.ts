import {
  ease,
  frame,
  key,
  keyframes,
  nodes as n,
  sin,
  tween,
  vec2,
  type Expr,
} from "@lumiscia/lumen-sdk";

import { pulse, render, sum, type Drawing, type Raster } from "../lib/nodes.js";
import { HEADER_Y, TAG_POSE } from "../layout.js";
import { SQUARES } from "../puzzle.js";
import { GOLD, SANS, TAG_DARK, TAG_RED, WHITE } from "../theme.js";
import { TAG, counted } from "../timing.js";

const HALF = 150;
const HEIGHT = 390;
/** Where the cord hangs from, just under the header. */
const CORD = 34 - (TAG_POSE.top - HEADER_Y);
const HOLE = { y: 62, r: 17 } as const;

/** The tag hanging from the origin, its top corners cut, inset by `by`. */
const outline = (by: number) =>
  n.path_2d({
    data: `M ${-HALF + 70 + by * 0.4} ${by} L ${HALF - 70 - by * 0.4} ${by} L ${HALF - by} ${88 + by * 0.4} L ${HALF - by} ${HEIGHT - by} L ${-HALF + by} ${HEIGHT - by} L ${-HALF + by} ${88 + by * 0.4} Z`,
  });

const disc = (r: number) =>
  n.shape_2d({ geometry_kind: "ellipse", width: r * 2, height: r * 2, position: [-r, HOLE.y - r] });

const cord = (from: number): Drawing =>
  n.stroke_2d({
    geometry: n.path_2d({ data: `M 0 ${from} L 0 ${HOLE.y}` }),
    paint: GOLD,
    width: 6,
    cap: "round",
  });

const label = (content: Expr<string>, y: number, size: number, weight: number): Drawing =>
  n.fill_2d({
    geometry: n.text_2d({
      content,
      font_family: SANS,
      font_weight: weight,
      font_size: size,
      alignment_horizontal: "center",
      alignment_vertical: "middle",
      position: [0, y],
    }),
    paint: WHITE,
  });

/** The count on a red gift tag that swings down on a gold cord and kicks with each square. */
export function tag(): Raster {
  const kick = sum(SQUARES.map((_, k) => pulse(counted(k), 5, 20)));
  const grown = tween(1, 1.16, TAG.grow, 40, ease.inOutCubic);
  const size = kick.mul(0.05).add(grown);
  const value = keyframes(
    frame,
    "hold",
    key(0, "0"),
    ...SQUARES.map((_, k) => key(counted(k), String(k + 1))),
  );
  const swing = sin(frame.mul(0.05))
    .mul(1.6)
    .add(sin(frame.sub(TAG.in).mul(0.12)).mul(tween(11, 0, TAG.in, 110, ease.outQuad)));
  return render(
    n.merge_2d({
      position: vec2(TAG_POSE.x, tween(-760, TAG_POSE.top, TAG.in, 46, ease.outBack)),
      rotation: swing,
      scale: vec2(size, size),
      drawings: [
        cord(CORD),
        n.merge_2d({
          position: [0, 12],
          drawings: [n.fill_2d({ geometry: outline(0), paint: "#041C5A", opacity: 0.35 })],
        }),
        n.fill_2d({ geometry: outline(0), paint: TAG_RED }),
        n.stroke_2d({ geometry: outline(14), paint: GOLD, width: 4, join: "round" }),
        n.fill_2d({ geometry: disc(HOLE.r + 7), paint: GOLD }),
        n.fill_2d({ geometry: disc(HOLE.r), paint: TAG_DARK }),
        cord(0),
        label(value, 196, 180, 800),
        label(
          keyframes(
            frame,
            "hold",
            key(0, "squares"),
            key(counted(0), "square"),
            key(counted(1), "squares"),
          ),
          322,
          54,
          600,
        ),
      ],
    }),
  );
}
