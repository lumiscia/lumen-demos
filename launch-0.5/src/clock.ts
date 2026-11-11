import type { ExpressionString } from "@lumiscia/lumen-shared";

export function expr(source: string): ExpressionString {
  return `=${source}`;
}

/** A keyframe: local frame, value expression and an optional easing into the next key. */
export type Keyframe = readonly [at: number, value: string | number, ease?: string];

/** A shot's local clock: frame 0 is the shot's first frame. */
export class Clock {
  readonly L: string;

  constructor(start: number) {
    this.L = start >= 0 ? `(frame - ${start})` : `(frame + ${-start})`;
  }

  /** Progress from local frame `a` to `b`, clamped to 0..1. */
  p(a: number, b: number): string {
    return `clamp((${this.L} - ${a}) / ${b - a}, 0, 1)`;
  }

  ez(a: number, b: number, ease = "out_expo"): string {
    return `ease('${ease}', ${this.p(a, b)})`;
  }

  kf(keys: readonly Keyframe[], ease = "in_out_cubic"): string {
    const list = keys.map(([at, value, to]) =>
      to === undefined ? `key(${at}, ${value})` : `key(${at}, ${value}, '${to}')`,
    );
    return `keyframes(${this.L}, '${ease}', ${list.join(", ")})`;
  }
}
