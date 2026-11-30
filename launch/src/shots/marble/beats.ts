import { frame, max, when, type Expr, type Num } from "@lumiscia/lumen-sdk";

/** Frames since `beat`, from 0. */
export const since = (beat: number): Expr<number> => max(0, frame.sub(beat));

/** `value` from `beat` on, 0 before it. */
export const after = (beat: number, value: Num): Expr<number> => when(frame.gte(beat), value, 0);
