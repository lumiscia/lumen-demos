import { ease as eased, sin, time } from "@lumiscia/lumen-shared";
import type { EasingName, Num } from "@lumiscia/lumen-shared";
import { ramp } from "../../lib/clock.js";
import { plus, times } from "../../lib/num.js";

/**
 * A scalar over time that is both a Lumen expression and a JavaScript function, so the
 * allocation envelopes are measured from exactly the motion the engine renders.
 */
export interface Signal {
  readonly at: (seconds: number) => number;
  readonly expr: Num;
}

export const constant = (value: number): Signal => ({ at: () => value, expr: value });
export const sine = (amplitude: number, frequency: number, phase = 0): Signal => ({
  at: (t) => amplitude * Math.sin(frequency * t + phase),
  expr: sin(time.mul(frequency).add(phase)).mul(amplitude),
});
export const rate = (perSecond: number): Signal => ({
  at: (t) => perSecond * t,
  expr: time.mul(perSecond),
});
export const sum = (...signals: Signal[]): Signal => ({
  at: (t) => signals.reduce((total, signal) => total + signal.at(t), 0),
  expr: plus(...signals.map((signal) => signal.expr)),
});
export const product = (a: Signal, b: Signal): Signal => ({
  at: (t) => a.at(t) * b.at(t),
  expr: times(a.expr, b.expr),
});
export const quotient = (signal: Signal, divisor: number): Signal => ({
  at: (t) => signal.at(t) / divisor,
  expr: typeof signal.expr === "number" ? signal.expr / divisor : signal.expr.div(divisor),
});
export const lerp = (from: number, to: number, amount: Signal): Signal =>
  sum(constant(from), product(constant(to - from), amount));

const back = 1.70158;
const easings = {
  out_cubic: (t: number) => 1 - (1 - t) ** 3,
  in_cubic: (t: number) => t ** 3,
  in_out_cubic: (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  out_back: (t: number) => 1 + (back + 1) * (t - 1) ** 3 + back * (t - 1) ** 2,
  in_back: (t: number) => (back + 1) * t ** 3 - back * t * t,
} as const satisfies Partial<Record<EasingName, (t: number) => number>>;
export type Easing = keyof typeof easings;

/** 0 before `start`, eased to 1 over `duration` seconds; matches the engine's easing builtins. */
export function ease(easing: Easing, start: number, duration: number): Signal {
  const clamp = (t: number) => Math.min(1, Math.max(0, (t - start) / duration));
  return {
    at: (t) => {
      const x = clamp(t);
      return x === 0 || x === 1 ? x : easings[easing](x);
    },
    expr: eased(easing, ramp(start, duration)),
  };
}
