import { expressions as e } from "@lumiscia/lumen-shared";
import type { EasingName } from "@lumiscia/lumen-shared";
import { plus } from "../../lib/num.js";

export type Point = readonly [number, number];

/** A short rise and decay, for a flash or a pulse that peaks at `start + 0.08` seconds. */
export function blip(start: number, length = 0.4, peak = 1) {
  return e
    .tween(0, peak, e.sec(start), e.sec(0.08), "out_quad")
    .mul(e.tween(1, 0, e.sec(start + 0.08), e.sec(length - 0.08), "in_quad"));
}

/** Position along a polyline with eased overall progress, so a token can ride a wire. */
export function along(
  points: readonly Point[],
  start: number,
  end: number,
  easing: EasingName = "in_out_cubic",
) {
  const [first] = points;
  if (!first || points.length < 2) throw new Error("A route needs two points.");
  let offset = 0;
  const segments = points.slice(1).map((to, index) => {
    const from = points[index]!;
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const segment = { from, to, length, offset };
    offset += length;
    return segment;
  });
  const progress = e.tween(0, offset, e.sec(start), e.sec(end - start), easing);
  const axis = (k: 0 | 1) =>
    plus(
      first[k],
      ...segments
        .filter(({ length, from, to }) => length > 0 && to[k] !== from[k])
        .map(({ from, to, length, offset: begin }) =>
          e.clamp(progress.sub(begin), 0, length).mul((to[k] - from[k]) / length),
        ),
    );
  return { x: axis(0), y: axis(1) };
}
