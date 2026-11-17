import { round, textHeight, textWidth, type Expr } from "@lumiscia/lumen-shared";

import { SANS } from "../theme.js";
import { BODY, TEXT_MAX } from "./metrics.js";

export interface Measured {
  /** Its widest line. */
  readonly width: Expr<number>;
  /** Its lines at the thread's line height. */
  readonly height: Expr<number>;
}

/**
 * A message's text as the engine lays it out in a bubble. The engine measures at its default
 * line height, 1.2 times the size, which gives the line count.
 */
export function measure(text: string): Measured {
  const lines = round(textHeight(text, BODY.size, TEXT_MAX, SANS).div(1.2 * BODY.size));
  return { width: textWidth(text, BODY.size, TEXT_MAX, SANS), height: lines.mul(BODY.line) };
}
