import { expressions as e, nodes as n, type Expr, type HexColor } from "@lumiscia/lumen-shared";

import { stack, type Raster } from "../lib/nodes.js";
import { HEADER_Y, TITLE_Y } from "../layout.js";
import { GOLD, SANS, W, WHITE } from "../theme.js";
import { CUE, TITLE } from "../timing.js";
import { captions } from "./captions.js";

interface Style {
  readonly y: number;
  readonly size: number;
  readonly weight: number;
  readonly opacity: Expr<number>;
  readonly color?: HexColor;
}

const centred = (
  content: string,
  { y, size, weight, opacity, color = WHITE }: Style,
  lift: Expr<number>,
): Raster =>
  n.text({
    content,
    font_family: SANS,
    font_weight: weight,
    font_size: size,
    color,
    alignment_horizontal: "center",
    alignment_vertical: "middle",
    position: e.vec2(W / 2, lift.add(y)),
    opacity,
  });

/** The day's title, large over the falling trees. */
function title(): Raster[] {
  const line = (
    content: string,
    y: number,
    size: number,
    weight: number,
    at: number,
    strength = 1,
    color: HexColor = WHITE,
  ): Raster =>
    centred(
      content,
      {
        y: TITLE_Y + y,
        size,
        weight,
        color,
        opacity: e.tween(0, strength, at, 14).mul(e.tween(1, 0, TITLE.out, 16, "in_quad")),
      },
      e.tween(26, 0, at, 24, "out_cubic").add(e.tween(0, -60, TITLE.out, 18, "in_cubic")),
    );
  return [
    line("advent of code 2026,", 0, 88, 600, TITLE.in),
    line("day 3", 136, 190, 800, TITLE.in + 8),
    line("foggy forest", 272, 72, 600, CUE.forest - 8, 1, GOLD),
    line("rendered with lumiscia", 340, 34, 500, CUE.forest + 12, 0.62),
  ];
}

/** The title again, small at the top while the puzzle is worked. */
const header = (): Raster =>
  centred(
    "advent of code 2026, day 3",
    {
      y: HEADER_Y,
      size: 42,
      weight: 600,
      opacity: e.tween(0, 0.95, TITLE.out + 12, 16),
    },
    e.tween(20, 0, TITLE.out + 12, 20, "out_cubic"),
  );

export const text = (): Raster => stack(...title(), header(), captions());
