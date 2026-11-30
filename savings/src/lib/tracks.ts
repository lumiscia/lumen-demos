import {
  frame,
  keyframes,
  type EasingArg,
  type Expr,
  type Key,
  type KeyValue,
} from "@lumiscia/lumen-sdk";

/** Keys built in a loop, played against the frame. `easing` applies to keys without their own. */
export function track<T extends KeyValue>(
  keys: readonly Expr<Key<T>>[],
  easing?: EasingArg,
): Expr<T> {
  const [first, ...rest] = keys;
  if (!first) throw new Error("A track needs at least one key.");
  return easing === undefined
    ? keyframes(frame, first, ...rest)
    : keyframes(frame, easing, first, ...rest);
}
