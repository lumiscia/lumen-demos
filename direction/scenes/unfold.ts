import type { Composition } from "@lumiscia/lumen-shared";
import { palette } from "../../src/shared/design/palette.js";
import { rectangle } from "../../src/shared/graph/scene.js";
import { between, expression, tween } from "../../src/shared/motion/tween.js";
import { beats, half, square } from "../stage.js";

type Side = "right" | "bottom" | "left" | "top";
const sides: readonly Side[] = ["right", "bottom", "left", "top"];

/** One flap folds over the square's edge: orange face first, blue underside once past the hinge. */
function flap(composition: Composition, side: Side, start: number) {
  const fold = tween(1, -1, start, 14, "in_out_cubic");
  const horizontal = side === "right" || side === "left";
  const sign = side === "right" || side === "bottom" ? 1 : -1;
  const hinge = horizontal
    ? { x: square.x + sign * half, y: square.y - half }
    : { x: square.x - half, y: square.y + sign * half };
  const faces = [
    { amount: `max(0, ${fold})`, paint: palette.orange, inward: true },
    { amount: `max(0, -(${fold}))`, paint: palette.blue, inward: false },
  ];
  return faces.map(({ amount, paint, inward }) => {
    const toward = inward ? -sign : sign;
    const offset = toward < 0 ? square.size : 0;
    return rectangle(composition, {
      width: square.size,
      height: square.size,
      position: horizontal ? [hinge.x - offset, hinge.y] : [hinge.x, hinge.y - offset],
      anchor: horizontal ? [offset, half] : [half, offset],
      scale: expression(horizontal ? `vec2(${amount}, 1)` : `vec2(1, ${amount})`),
      fill_paint: paint,
      opacity: expression(between(start, beats.aperture + 20)),
      motion_blur: 180,
    });
  });
}

/** The square folds open into a cross, and the cross floods the frame blue. */
export function unfold(composition: Composition) {
  const flaps = sides.flatMap((side, index) => flap(composition, side, beats.flip + index * 4));
  const across = (start: number) => tween(0, 1, start, 16, "in_out_cubic");
  const band = (horizontal: boolean) => {
    const length = across(beats.flood + (horizontal ? 0 : 4));
    const thickness = tween(0, 1, beats.flood + 14, 18, "in_out_cubic");
    const [centre, span, extent] = horizontal
      ? [square.x, 3 * square.size, 1920]
      : [square.y, 3 * square.size, 1080];
    const along = `(${span} + ${length} * ${2 * extent})`;
    const breadth = `(${square.size} + ${thickness} * ${2 * (horizontal ? 1080 : 1920)})`;
    const [w, h] = horizontal ? [along, breadth] : [breadth, along];
    return rectangle(composition, {
      width: expression(w),
      height: expression(h),
      position: expression(
        `vec2(${horizontal ? centre : square.x} - ${w} / 2, ${horizontal ? square.y : centre} - ${h} / 2)`,
      ),
      fill_paint: palette.blue,
      opacity: expression(between(beats.flood, beats.open + 40)),
      motion_blur: 180,
    });
  };
  return [...flaps, band(true), band(false)];
}
