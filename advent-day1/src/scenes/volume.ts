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
  num,
  pathData,
  render,
  stack,
  type Drawing,
  type Point,
  type Raster,
} from "../lib/draw.js";
import { BOX } from "../layout.js";
import { WINNERS } from "../puzzle.js";
import { BOX_FACES, MONO, OUTLINE, faces } from "../theme.js";
import { BUILD } from "../timing.js";

const [OX, OY] = BOX.origin;
/** Grid lines every `GRID` units, so the box reads as that many unit cubes. */
const GRID = 10;

/** A point `a` up to the right, `b` up to the left and `c` straight up from the near corner. */
const at = (a: Num, b: Num, c: Num): Point => [
  num(a).sub(b).mul(0.866).add(OX),
  num(a).add(b).mul(-0.5).sub(c).add(OY),
];

/** Each side's length in pixels, growing from 0 over its turn. */
const sides = WINNERS.map((id, k) =>
  tween(0, id * BOX.unit, BUILD.sides[k] ?? 0, BUILD.frames[k] ?? 1, ease.inOutCubic),
) as [Expr<number>, Expr<number>, Expr<number>];
const [A, B, C] = sides;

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

/** Lines every `GRID` units across `span` units of one side, each showing once that side reaches it. */
const rule = (span: number, grown: Expr<number>, draw: (u: number) => [Point, Point]): Drawing[] =>
  Array.from({ length: Math.floor((span - 1) / GRID) }, (_, j) => {
    const u = (j + 1) * GRID * BOX.unit;
    const [from, to] = draw(u);
    return line(from, to, OUTLINE, 1.5, when(grown.gte(u), 0.28, 0));
  });

/** The edge labels: each winner beside the side it measures, in its crate's colour. */
function labels(): Raster[] {
  const spots: [Point, Num, Num][] = [
    [at(A.mul(0.5), 0, 0), 34, 30],
    [at(0, B.mul(0.5), 0), -34, 30],
    [at(A, 0, C.mul(0.5)), 50, 0],
  ];
  return WINNERS.map((id, k) => {
    const [[x, y], dx, dy] = spots[k]!;
    return n.text({
      content: String(id),
      font_family: MONO,
      font_weight: 600,
      font_size: 40,
      color: faces(id).front,
      alignment_horizontal: "center",
      alignment_vertical: "middle",
      position: vec2(num(x).add(dx), num(y).add(dy)),
      opacity: tween(0, 1, BUILD.sides[k] ?? 0, 10),
    });
  });
}

/** The box 57 × 43 × 76 growing a side at a time, ruled into ten-unit cells as it goes. */
export function volume(): Raster {
  const [a, b, c] = WINNERS.map((id) => id);
  const colour = (k: number) => faces(WINNERS[k] ?? 0).front;
  const shown = frame.gte(BUILD.sides[0]);
  const box = render(
    ...face([at(0, 0, 0), at(0, B, 0), at(0, B, C), at(0, 0, C)], BOX_FACES.left),
    ...face([at(0, 0, 0), at(A, 0, 0), at(A, 0, C), at(0, 0, C)], BOX_FACES.right),
    ...face([at(0, 0, C), at(A, 0, C), at(A, B, C), at(0, B, C)], BOX_FACES.top),
    ...rule(a ?? 0, A, (u) => [at(u, 0, C), at(u, B, C)]),
    ...rule(b ?? 0, B, (u) => [at(0, u, C), at(A, u, C)]),
    ...rule(a ?? 0, A, (u) => [at(u, 0, 0), at(u, 0, C)]),
    ...rule(b ?? 0, B, (u) => [at(0, u, 0), at(0, u, C)]),
    ...rule(c ?? 0, C, (u) => [at(0, 0, u), at(A, 0, u)]),
    ...rule(c ?? 0, C, (u) => [at(0, 0, u), at(0, B, u)]),
    line(at(0, 0, 0), at(A, 0, 0), colour(0), 9, when(shown, 1, 0)),
    line(at(0, 0, 0), at(0, B, 0), colour(1), 9, when(frame.gte(BUILD.sides[1]), 1, 0)),
    line(at(A, 0, 0), at(A, 0, C), colour(2), 9, when(frame.gte(BUILD.sides[2]), 1, 0)),
  );
  return stack(box, ...labels());
}
