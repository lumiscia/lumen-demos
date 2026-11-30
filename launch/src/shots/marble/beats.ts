import { frame, max, when, type Expr, type Num } from "@lumiscia/lumen-shared";
import { fixed } from "../../lib/geometry.js";

/** Frames since `beat`, from 0. */
export const since = (beat: number): Expr<number> => max(0, frame.sub(fixed(beat, 2)));

/** `value` from `beat` on, 0 before it. */
export const after = (beat: number, value: Num): Expr<number> =>
  when(frame.gte(fixed(beat, 2)), value, 0);
