import { ease, max, tween, vec2 } from "@lumiscia/lumen-sdk";
import { between } from "../../lib/clock.js";
import { rect, type Drawing } from "../../lib/draw.js";
import { canvas, palette } from "../../theme.js";
import { beats, half, square } from "../timing.js";

type Side = "right" | "bottom" | "left" | "top";
const sides: readonly Side[] = ["right", "bottom", "left", "top"];

/** One flap folds over the square's edge: orange face first, blue underside once past the hinge. */
function flap(side: Side, start: number): Drawing[] {
  const fold = tween(1, -1, start, 14, ease.inOutCubic);
  const horizontal = side === "right" || side === "left";
  const sign = side === "right" || side === "bottom" ? 1 : -1;
  const hinge = horizontal
    ? { x: square.x + sign * half, y: square.y - half }
    : { x: square.x - half, y: square.y + sign * half };
  const faces = [
    { amount: max(0, fold), color: palette.orange, inward: true },
    { amount: max(0, fold.mul(-1)), color: palette.blue, inward: false },
  ];
  return faces.map(({ amount, color, inward }) => {
    const toward = inward ? -sign : sign;
    const offset = toward < 0 ? square.size : 0;
    return rect(
      {
        width: square.size,
        height: square.size,
        position: horizontal ? [hinge.x - offset, hinge.y] : [hinge.x, hinge.y - offset],
        anchor: horizontal ? [offset, half] : [half, offset],
        scale: horizontal ? vec2(amount, 1) : vec2(1, amount),
      },
      { fill: color, opacity: between(start, beats.aperture + 20) },
    );
  });
}

/** A band of the cross that grows along its axis, then thickens until it floods the frame. */
function band(horizontal: boolean): Drawing {
  const length = tween(0, 1, beats.flood + (horizontal ? 0 : 4), 16, ease.inOutCubic);
  const thickness = tween(0, 1, beats.flood + 14, 18, ease.inOutCubic);
  const along = length.mul(2 * (horizontal ? canvas.width : canvas.height)).add(3 * square.size);
  const breadth = thickness.mul(2 * (horizontal ? canvas.height : canvas.width)).add(square.size);
  const [width, height] = horizontal ? [along, breadth] : [breadth, along];
  return rect(
    { width, height, position: vec2(width.div(-2).add(square.x), height.div(-2).add(square.y)) },
    { fill: palette.blue, opacity: between(beats.flood, beats.open + 40) },
  );
}

/** The square folds open into a cross, and the cross floods the frame blue. */
export function unfold(): Drawing[] {
  const flaps = sides.flatMap((side, index) => flap(side, beats.flip + index * 4));
  return [...flaps, band(true), band(false)];
}
