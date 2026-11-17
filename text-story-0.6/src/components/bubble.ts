import { nodes as n, vec2, type Expr, type NodeValue, type Num } from "@lumiscia/lumen-shared";

import { neg, point, sum, times } from "../lib/num.js";
import type { Sender } from "../story.js";
import { PT, SANS, UI, W } from "../theme.js";
import type { Measured } from "./measure.js";
import { BODY, BUBBLE, SIDE, TEXT_MAX } from "./metrics.js";

export type Layer = NodeValue<"raster">;

/**
 * The tail at a bubble's bottom outer corner, which is the origin. It points right for an
 * outgoing bubble; the part inside the bubble is hidden under its fill.
 */
function tail(side: 1 | -1): string {
  const p = (x: number, y: number) => `${(x * side * PT).toFixed(2)} ${(y * PT).toFixed(2)}`;
  return [
    `M ${p(-14, -18)} L ${p(0, -18)}`,
    `C ${p(0, -8)} ${p(1.4, -2.2)} ${p(5.6, 0)}`,
    `C ${p(1.8, 0)} ${p(-2.2, -1.6)} ${p(-6.6, -4.4)}`,
    `L ${p(-14, -10)} Z`,
  ].join(" ");
}

export interface BubbleOptions {
  readonly from: Sender;
  readonly text: string;
  readonly size: Measured;
  readonly top: Num;
  /** 0 to 1 as it grows in from its tail corner. */
  readonly grow: Expr<number>;
  /** 0 to 1: how much of the tail shows. A bubble followed by one from the same sender loses it. */
  readonly tail: Num;
}

/** A message bubble sized to its text, growing out of its tail corner. */
export function bubble(options: BubbleOptions): Layer[] {
  const out = options.from === "me";
  const width = options.size.width.add(2 * BUBBLE.padX);
  const height = options.size.height.add(2 * BUBBLE.padY);
  const corner = out ? W - SIDE : SIDE;
  const left = out ? width.mul(-1).add(corner) : SIDE;
  const bottom = sum(options.top, height);
  const fill = out ? UI.outgoing : UI.incoming;
  const scale = vec2(options.grow, options.grow);
  const textX = sum(left, BUBBLE.padX);
  const textY = sum(options.top, BUBBLE.padY);
  const hook = times(options.grow, options.tail);
  return [
    n.shape({
      geometry_kind: "rectangle",
      position: point(left, options.top),
      width,
      height,
      border_radius: BUBBLE.radius,
      fill_paint: fill,
      anchor: point(sum(corner, neg(left)), height),
      scale,
    }),
    n.path({
      data: tail(out ? 1 : -1),
      position: point(corner, bottom),
      fill_paint: fill,
      scale: point(hook, hook),
    }),
    n.text({
      content: options.text,
      font_family: SANS,
      font_weight: 400,
      font_size: BODY.size,
      line_height: BODY.line,
      max_width: TEXT_MAX,
      color: out ? UI.onBlue : UI.text,
      position: point(textX, textY),
      anchor: point(sum(corner, neg(textX)), sum(bottom, neg(textY))),
      scale,
    }),
  ];
}
