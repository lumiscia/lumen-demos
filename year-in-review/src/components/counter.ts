import {
  floor,
  format,
  frame,
  min,
  mod,
  nodes as n,
  textWidth,
  when,
} from "@lumiscia/lumen-shared";
import type { EasingArg, Expr, Num } from "@lumiscia/lumen-shared";

import { grouped } from "../lib/format.js";
import { sum, times, type Spot } from "../lib/num.js";
import { DISPLAY, type Hex } from "../theme.js";
import { constant, eased } from "../timing.js";
import type { Lens } from "./lens.js";
import { layout, type Layer } from "./type.js";

export interface CounterOptions {
  readonly lens: Lens;
  readonly value: number;
  readonly colour: Hex;
  /** The world point at the middle of the finished number's capitals. */
  readonly at: Spot;
  readonly rotation: number;
  /** The width the finished number is set to, unless that would make it taller than `largest`. */
  readonly width: number;
  readonly largest: number;
  /** When it counts up from zero, and how. */
  readonly from: number;
  readonly frames: number;
  readonly ease: EasingArg;
}

export interface Counter {
  readonly layers: Layer[];
  readonly size: Expr<number>;
  /** The finished number's width. */
  readonly width: Expr<number>;
}

/**
 * A number in display type that counts up to `value`. Each character keeps a cell of its own,
 * every digit cell as wide as a zero, so the figures never shift as they change.
 */
export function counter(options: CounterOptions): Counter {
  const { lens, value, colour, at, rotation } = options;
  const text = grouped(value);
  const digits = text.replace(/\D/g, "").length;
  const unit = (glyph: string) => textWidth(glyph, 100, 0, DISPLAY.family).div(100);
  const zero = unit("0");
  const comma = unit(",");
  const across = zero.mul(digits).add(comma.mul(text.length - digits));
  const size = min(options.largest, constant(options.width).div(across));
  const width = across.mul(size);
  const shown = floor(eased(frame, options.from, options.frames, options.ease).mul(value));

  let left: Num = width.mul(-0.5);
  let place = digits;
  const layers = [...text].map((char) => {
    const isDigit = /\d/.test(char);
    const cell = (isDigit ? zero : comma).mul(size);
    if (isDigit) place -= 1;
    const power = 10 ** place;
    const content = isDigit ? format(mod(floor(shown.div(power)), 10)) : char;
    const visible = power <= 1 ? 1 : when(shown.gte(power), 1, 0);
    const pivot: Spot = [times(left, -1), times(size, DISPLAY.baseline - DISPLAY.cap / 2)];
    left = sum(left, cell);
    return n.text({
      ...layout({ content: "", face: DISPLAY, size, width: cell, align: "center" }),
      content,
      color: colour,
      opacity: visible,
      render_mode: "msdf",
      motion_blur: 120,
      ...lens.pose({ at, pivot, rotation }),
    });
  });
  return { layers, size, width };
}
