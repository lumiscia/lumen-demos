import { ease, fract, frame, key, keyframes, pow, time } from "@lumiscia/lumen-shared";
import type { Expr } from "@lumiscia/lumen-shared";
import { FORMS } from "../lib/forms.js";
import { BEAT } from "../theme.js";

/** 1 on every beat, decaying to 0 before the next: the kick the whole film breathes on. */
export const kick = (sharpness = 3, every = BEAT): Expr<number> =>
  pow(fract(frame.div(every)).mul(-1).add(1), sharpness);

/** Seconds since the shot started, scaled: the steady drift under every shot. */
export const drift = (rate: number): Expr<number> => time.mul(rate);

/** Path data that holds each form for `hold` frames and snaps to the next over `move`. */
export function morph(order: readonly number[], hold: number, move: number): Expr<string> {
  const keys = order.flatMap((index, i) => {
    const at = i * (hold + move);
    const data = FORMS[index % FORMS.length] as string;
    return [key(at, data, ease.hold), key(at + hold, data, ease.inOutExpo)];
  });
  const [first, ...rest] = keys;
  if (first === undefined) throw new Error("`morph` needs at least one form.");
  return keyframes(frame, first, ...rest);
}

/** A value that is `rest` except across each `[at, at + length)` window, where it is `value`. */
export function pulses(
  hits: readonly { readonly at: number; readonly length: number; readonly value: number }[],
  rest = 0,
): Expr<number> {
  const keys = hits.flatMap(({ at, length, value }) => [key(at, value), key(at + length, rest)]);
  return keyframes(frame, ease.hold, key(0, rest), ...keys);
}
