import { frame, nodes as n, when, type Expr, type Num } from "@lumiscia/lumen-shared";
import type { Span } from "../timing.js";
import type { Layer } from "./sheet.js";

const inside = ({ start, frames }: Span): Expr<boolean> =>
  frame.gte(Math.floor(start)).and(frame.lt(Math.ceil(start + frames)));

/** `source` smeared `distance` px along `angle` degrees, but only through `span`. */
export function smear(source: Layer, distance: Expr<number>, angle: Num, span: Span): Layer {
  return n.switch({
    selected_layer: when(inside(span).and(distance.gt(1)), 1, 0),
    layers: [source, n.directional_blur({ distance, angle, source })],
  });
}

/** `source` thrown out of focus by `radius` px from frame `from` on, as a far layer. */
export function defocus(source: Layer, radius: Expr<number>, from: number): Layer {
  return n.switch({
    selected_layer: when(frame.gte(from), 1, 0),
    layers: [source, n.blur({ radius, source })],
  });
}
