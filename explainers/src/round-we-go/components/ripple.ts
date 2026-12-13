import { expressions as e } from "@lumiscia/lumen-shared";
import type { HexColor } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { ellipse, type Drawing } from "../../lib/draw.js";

type Pair = readonly [number, number];

/** Frames a ring lives. */
const life = 22;

interface Ring {
  readonly at: Pair;
  readonly start: number;
  readonly color: HexColor;
  /** Radius, stroke weight and opacity at the start and end of the ring's life. */
  readonly radius: Pair;
  readonly weight: Pair;
  readonly fade: Pair;
}

function ring({ at, start, color, radius, weight, fade }: Ring): Drawing {
  const growth = radius[0] < radius[1] ? "out_cubic" : "in_cubic";
  const size = e.tween(radius[0] * 2, radius[1] * 2, start, life, growth);
  const corner = size.div(-2);
  return ellipse(
    { width: size, height: size, position: e.vec2(corner.add(at[0]), corner.add(at[1])) },
    {
      stroke: color,
      width: e.tween(weight[0], weight[1], start, life, "out_quad"),
      opacity: between(start, start + life).mul(e.tween(fade[0], fade[1], start, life, "in_quad")),
    },
  );
}

/** Two thin rings that spread from an impact point and thin out as they go. */
export function ripple(at: Pair, start: number, color: HexColor, reach = 280): Drawing[] {
  return [0, 5].map((delay) =>
    ring({
      at,
      start: start + delay,
      color,
      radius: [20, reach - delay * 24],
      weight: [9, 1],
      fade: [1, 0],
    }),
  );
}

/** Rings that close back in on a point, gathering energy for what comes next. */
export function gathering(at: Pair, end: number, color: HexColor, reach = 320): Drawing[] {
  return [0, 6].map((delay) =>
    ring({
      at,
      start: end - life - delay,
      color,
      radius: [reach - delay * 40, 22],
      weight: [1, 7],
      fade: [0, 1],
    }),
  );
}
