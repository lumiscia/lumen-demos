import type { Composition, HexColor } from "@lumiscia/lumen-shared";
import { rectangle } from "../../src/shared/graph/scene.js";
import { between, expression, tween } from "../../src/shared/motion/tween.js";

function ring(
  composition: Composition,
  at: readonly [number, number],
  start: number,
  color: HexColor,
  from: number,
  to: number,
  weight: [number, number],
  fade: [number, number],
) {
  const size = tween(from * 2, to * 2, start, 22, from < to ? "out_cubic" : "in_cubic");
  return rectangle(composition, {
    geometry_kind: "ellipse",
    width: expression(size),
    height: expression(size),
    position: expression(`vec2(${at[0]} - ${size} / 2, ${at[1]} - ${size} / 2)`),
    fill_enabled: false,
    stroke_enabled: true,
    stroke_paint: color,
    stroke_width: expression(tween(...weight, start, 22, "out_quad")),
    opacity: expression(`${between(start, start + 22)} * ${tween(...fade, start, 22, "in_quad")}`),
  });
}

/** Two thin rings that spread from an impact point and thin out as they go. */
export function ripple(
  composition: Composition,
  at: readonly [number, number],
  start: number,
  color: HexColor,
  reach = 280,
) {
  return [0, 5].map((delay) =>
    ring(composition, at, start + delay, color, 20, reach - delay * 24, [9, 1], [1, 0]),
  );
}

/** Rings that close back in on a point, gathering energy for what comes next. */
export function gathering(
  composition: Composition,
  at: readonly [number, number],
  end: number,
  color: HexColor,
  reach = 320,
) {
  return [0, 6].map((delay) =>
    ring(composition, at, end - 22 - delay, color, reach - delay * 40, 22, [1, 7], [0, 1]),
  );
}
