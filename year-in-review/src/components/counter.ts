import { floor, format, frame, min, mod, nodes as n, textWidth, when } from "@lumiscia/lumen-sdk";
import type { EasingArg, Expr } from "@lumiscia/lumen-sdk";

import { grouped } from "../lib/format.js";
import { eased, lift } from "../lib/motion.js";
import type { Spot } from "../lib/spot.js";
import { DISPLAY, type Hex } from "../theme.js";
import type { Layer } from "./layers.js";
import type { Lens } from "./lens.js";
import { textParams } from "./text.js";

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

/** The width of `glyph` in display type at a size of 1. */
const advance = (glyph: string): Expr<number> => textWidth(glyph, 100, 0, DISPLAY.family).div(100);

/**
 * A number in display type that counts up to `value`. Each character keeps a cell of its own,
 * every digit cell as wide as a zero, so the figures never shift as they change.
 */
export function counter(options: CounterOptions): Counter {
  const { lens, value, colour, at, rotation } = options;
  const characters = [...grouped(value)];
  const digits = characters.filter((char) => /\d/.test(char)).length;
  const [zero, comma] = [advance("0"), advance(",")];
  const across = zero.mul(digits).add(comma.mul(characters.length - digits));
  const size = min(options.largest, lift(options.width).div(across));
  const width = across.mul(size);
  const shown = floor(eased(frame, options.from, options.frames, options.ease).mul(value));

  let left = width.mul(-0.5);
  let place = digits;
  const layers = characters.map((char) => {
    const isDigit = /\d/.test(char);
    const cell = (isDigit ? zero : comma).mul(size);
    if (isDigit) place -= 1;
    const power = 10 ** place;
    const middle = left.add(cell.mul(0.5));
    left = left.add(cell);
    return n.text({
      ...textParams({ content: "", face: DISPLAY, size, align: "center" }),
      content: isDigit ? format(mod(floor(shown.div(power)), 10)) : char,
      color: colour,
      opacity: power <= 1 ? 1 : when(shown.gte(power), 1, 0),
      render_mode: "msdf",
      motion_blur: 120,
      ...lens.pose({ at, pivot: [middle.mul(-1), size.mul(-DISPLAY.cap / 2)], rotation }),
    });
  });
  return { layers, size, width };
}
