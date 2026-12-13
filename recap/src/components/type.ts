import {
  expressions as e,
  nodes as n,
  type Arg,
  type Expr,
  type NodeProps,
  type Num,
} from "@lumiscia/lumen-shared";

import { GROTESK, NUMERAL, type Face } from "../theme.js";

type TextProps = Omit<NodeProps<"text">, "font_family" | "alignment_vertical">;

/** How wide `text` sets in `face` at `size`, measured by the engine. */
export const widthOf = (text: Arg<string>, face: Face, size: Num): Expr<number> =>
  e.text_width(text, 100, 0, face.family.name).mul(size).div(100);

/** The font size at which `text` sets `width` wide in `face`, capped at `largest`. */
export const sizeToWidth = (text: string, face: Face, width: number, largest: Num): Expr<number> =>
  e.min(largest, e.expr<number>`${width * 100} / ${e.text_width(text, 100, 0, face.family.name)}`);

/** The baseline of a line in `face` at `size` whose capitals start at `capTop`. */
export function baseline(face: Face, size: number, capTop: number): number;
export function baseline(face: Face, size: Num, capTop: Num): Expr<number>;
export function baseline(face: Face, size: Num, capTop: Num): Num {
  if (typeof size !== "number") return size.mul(face.cap).add(capTop);
  return typeof capTop === "number" ? capTop + face.cap * size : capTop.add(face.cap * size);
}

/** Anton figures from distance fields, so the giant sizes stay sharp; `position` is on the baseline. */
export const numeral = (props: TextProps) =>
  n.text({
    font_family: NUMERAL.family,
    render_mode: "msdf",
    alignment_vertical: "baseline",
    ...props,
  });

/** A line of Inter; `position` is on its baseline. */
export const words = (props: TextProps) =>
  n.text({ font_family: GROTESK.family, alignment_vertical: "baseline", ...props });
