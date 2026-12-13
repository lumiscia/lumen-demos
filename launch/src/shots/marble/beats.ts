import { expressions as e, type Expr, type Num } from "@lumiscia/lumen-shared";

/** Frames since `beat`, from 0. */
export const since = (beat: number): Expr<number> => e.max(0, e.frame.sub(beat));

/** `value` from `beat` on, 0 before it. */
export const after = (beat: number, value: Num): Expr<number> =>
  e.when(e.frame.gte(beat), value, 0);
