import {
  ease,
  frame,
  nodes as n,
  tween,
  vec2,
  when,
  type Expr,
  type HexColor,
  type Num,
} from "@lumiscia/lumen-sdk";

import {
  during,
  num,
  pathData,
  render,
  stack,
  type Drawing,
  type Point,
  type Raster,
} from "../lib/draw.js";
import { PLACES, WINNERS, type Place } from "../puzzle.js";
import { BOX_FACES, NUMBER_STYLE, OUTLINE, faces } from "../theme.js";
import { FRAMES, SIDES } from "../timing.js";

/** Pixels to one unit of the box, and the isometric axes' horizontal and vertical share. */
const UNIT = 5.2;
const COS30 = 0.866;
const SIN30 = 0.5;
/** Grid lines every `GRID` units, so the box reads as that many unit cubes. */
const GRID = 10;

/** The nearest bottom corner, placed so the box is centred on x = 1360. */
const OX = 1360 - ((WINNERS[0] - WINNERS[1]) * UNIT * COS30) / 2;
const OY = 1000;

/** A point `a` up to the right, `b` up to the left and `c` straight up from the near corner. */
const at = (a: Num, b: Num, c: Num): Point => [
  num(a).sub(b).mul(COS30).add(OX),
  num(a).add(b).mul(-SIN30).sub(c).add(OY),
];

/** Each winner's side in pixels, growing from 0 over its turn. */
const grown = (k: Place): Expr<number> =>
  tween(0, WINNERS[k] * UNIT, SIDES[k].at, SIDES[k].frames, ease.inOutCubic);
const A = grown(0);
const B = grown(1);
const C = grown(2);

const face = (points: Point[], paint: HexColor): Drawing[] => {
  const geometry = n.path_2d({ data: pathData(points) });
  return [
    n.fill_2d({ geometry, paint }),
    n.stroke_2d({ geometry, paint: OUTLINE, width: 3, join: "round" }),
  ];
};

const line = (from: Point, to: Point, paint: HexColor, width: number, opacity: Num = 1): Drawing =>
  n.stroke_2d({
    geometry: n.path_2d({ data: pathData([from, to], false) }),
    paint,
    width,
    cap: "round",
    opacity,
  });

/** Lines every `GRID` units along winner `k`'s side, each showing once the side reaches it. */
const rule = (k: Place, draw: (u: number) => [Point, Point]): Drawing[] =>
  Array.from({ length: Math.floor((WINNERS[k] - 1) / GRID) }, (_, j) => {
    const u = (j + 1) * GRID * UNIT;
    const [from, to] = draw(u);
    return line(from, to, OUTLINE, 1.5, when(grown(k).gte(u), 0.28, 0));
  });

/** Where each side's edge runs, and where its label sits beside it. */
const EDGES: Record<Place, { from: Point; to: Point; label: Point; offset: [number, number] }> = {
  0: { from: at(0, 0, 0), to: at(A, 0, 0), label: at(A.mul(0.5), 0, 0), offset: [34, 30] },
  1: { from: at(0, 0, 0), to: at(0, B, 0), label: at(0, B.mul(0.5), 0), offset: [-34, 30] },
  2: { from: at(A, 0, 0), to: at(A, 0, C), label: at(A, 0, C.mul(0.5)), offset: [50, 0] },
};

/** Each winner beside the side it measures, in its crate's colour. */
const label = (k: Place): Raster => {
  const [x, y] = EDGES[k].label;
  const [dx, dy] = EDGES[k].offset;
  return n.text({
    ...NUMBER_STYLE,
    content: String(WINNERS[k]),
    font_size: 40,
    color: faces(WINNERS[k]).front,
    position: vec2(num(x).add(dx), num(y).add(dy)),
    opacity: tween(0, 1, SIDES[k].at, 10),
  });
};

/** The box 57 × 43 × 76 growing a side at a time, ruled into ten-unit cells as it goes. */
export function volume(): Raster {
  const box = render(
    during(
      SIDES[0].at,
      FRAMES,
      ...face([at(0, 0, 0), at(0, B, 0), at(0, B, C), at(0, 0, C)], BOX_FACES.left),
      ...face([at(0, 0, 0), at(A, 0, 0), at(A, 0, C), at(0, 0, C)], BOX_FACES.right),
      ...face([at(0, 0, C), at(A, 0, C), at(A, B, C), at(0, B, C)], BOX_FACES.top),
      ...rule(0, (u) => [at(u, 0, C), at(u, B, C)]),
      ...rule(1, (u) => [at(0, u, C), at(A, u, C)]),
      ...rule(0, (u) => [at(u, 0, 0), at(u, 0, C)]),
      ...rule(1, (u) => [at(0, u, 0), at(0, u, C)]),
      ...rule(2, (u) => [at(0, 0, u), at(A, 0, u)]),
      ...rule(2, (u) => [at(0, 0, u), at(0, B, u)]),
      ...PLACES.map((k) =>
        line(
          EDGES[k].from,
          EDGES[k].to,
          faces(WINNERS[k]).front,
          9,
          when(frame.gte(SIDES[k].at), 1, 0),
        ),
      ),
    ),
  );
  return stack(box, ...PLACES.map(label));
}
