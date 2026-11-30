import { ease, tween, vec2 } from "@lumiscia/lumen-shared";
import type { EasingName, HexColor } from "@lumiscia/lumen-shared";
import { rect } from "../../components/primitives.js";
import { between } from "../../lib/clock.js";

interface Ring {
  readonly at: readonly [number, number];
  readonly start: number;
  readonly color: HexColor;
  readonly from: number;
  readonly to: number;
  readonly weight: readonly [number, number];
  readonly fade: readonly [number, number];
}

function ring({ at, start, color, from, to, weight, fade }: Ring) {
  const growth: EasingName = from < to ? ease.outCubic : ease.inCubic;
  const size = tween(from * 2, to * 2, start, 22, growth);
  const corner = size.div(-2);
  return rect({
    geometry_kind: "ellipse",
    width: size,
    height: size,
    position: vec2(corner.add(at[0]), corner.add(at[1])),
    fill_enabled: false,
    stroke_enabled: true,
    stroke_paint: color,
    stroke_width: tween(weight[0], weight[1], start, 22, ease.outQuad),
    opacity: between(start, start + 22).mul(tween(fade[0], fade[1], start, 22, ease.inQuad)),
  });
}

/** Two thin rings that spread from an impact point and thin out as they go. */
export function ripple(at: readonly [number, number], start: number, color: HexColor, reach = 280) {
  return [0, 5].map((delay) =>
    ring({
      at,
      start: start + delay,
      color,
      from: 20,
      to: reach - delay * 24,
      weight: [9, 1],
      fade: [1, 0],
    }),
  );
}

/** Rings that close back in on a point, gathering energy for what comes next. */
export function gathering(
  at: readonly [number, number],
  end: number,
  color: HexColor,
  reach = 320,
) {
  return [0, 6].map((delay) =>
    ring({
      at,
      start: end - 22 - delay,
      color,
      from: reach - delay * 40,
      to: 22,
      weight: [1, 7],
      fade: [0, 1],
    }),
  );
}
