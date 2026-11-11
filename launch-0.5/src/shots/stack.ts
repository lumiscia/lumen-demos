import { expr } from "../clock.js";
import type { Shot } from "../graph.js";
import {
  CX,
  FOREST,
  GREEN,
  H,
  MINT,
  ORANGE,
  PAPER,
  PEACH,
  PINK,
  RED,
  W,
  YELLOW,
  type Hex,
} from "../palette.js";
import { Random } from "../random.js";

type Piece = readonly [
  kind: "rect" | "dome" | "disc",
  w: number,
  h: number,
  color: Hex,
  dx: number,
  rot: number,
];

const FLOOR = 960;
const PIECES: readonly Piece[] = [
  ["rect", 640, 150, FOREST, 0, 0],
  ["dome", 470, 215, YELLOW, -46, 0],
  ["rect", 410, 100, PINK, 60, 2],
  ["disc", 196, 196, MINT, -26, 0],
  ["rect", 290, 72, RED, 20, -3],
  ["disc", 144, 144, ORANGE, -6, 0],
];

/** Cut shapes dropping into a pile, each landing with some weight. */
export const stack: Shot = (g, t) => {
  const rnd = new Random(11);
  let y = FLOOR;
  let last = 0;
  const pieces = PIECES.map(([kind, w, h, color, dx, rot], k) => {
    const land = 5 + k * 11;
    last = land;
    y -= h;
    const top = t.kf(
      [
        [land - 16, y - 1150, "in_quad"],
        [land, y, "out_quad"],
        [land + 5, y - 18, "in_quad"],
        [land + 10, y],
      ],
      "linear",
    );
    const tumble = rnd.uniform(-30, 30).toFixed(1);
    const geo = {
      position: expr(`vec2(${CX + dx - w / 2}, ${top})`),
      anchor: [w / 2, h] as const,
      rotation: expr(`${rot} + ${tumble} * (1 - ${t.ez(land - 16, land + 5, "out_cubic")})`),
      scale: expr(
        t.kf(
          [
            [land - 1, "vec2(1, 1)"],
            [land + 1, "vec2(1.07, 0.88)"],
            [land + 9, "vec2(1, 1)"],
          ],
          "in_out_quad",
        ),
      ),
      motion_blur: 180,
    };
    if (kind === "dome") {
      return g.path(`M 0 ${h} A ${w / 2} ${h} 0 0 1 ${w} ${h} Z`, { fill: color, ...geo });
    }
    return g.shape({
      geometry_kind: kind === "disc" ? "ellipse" : "rectangle",
      width: w,
      height: h,
      fill_paint: color,
      ...(kind === "rect" ? { border_radius: 14 } : {}),
      ...geo,
    });
  });
  const sway = `if(${t.L} > ${last}, 2.2 * sin((${t.L} - ${last}) * 0.3) * pow(0.95, ${t.L} - ${last}), 0)`;
  const pile = g.fx("transform", g.stack(...pieces), {
    rotate: expr(sway),
    custom_pivot: true,
    pivot_x: CX,
    pivot_y: FLOOR,
  });
  const back = g.shadow(
    g.stack(
      g.disc(1560, 300, 520, PAPER),
      g.rect(210, FLOOR - 560, 160, 560, GREEN, { border_radius: 80 }),
    ),
    { dx: 10, dy: 8 },
  );
  return g.stack(
    g.bg(PEACH),
    back,
    g.rect(0, FLOOR, W, H - FLOOR, RED),
    g.shadow(pile, { dx: 16, dy: 10, radius: 16, opacity: 0.32 }),
  );
};
