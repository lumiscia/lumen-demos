import { vec2 } from "@lumiscia/lumen-shared";
import type { Expr, Num, Vec2 } from "@lumiscia/lumen-shared";

/** A point whose coordinates may be measured by the engine. */
export type Spot = readonly [Num, Num];

/** Sums numbers and expressions, folding the numbers so that literal layouts stay literal. */
export function sum(...parts: readonly Num[]): Num {
  let constant = 0;
  let total: Expr<number> | undefined;
  for (const part of parts) {
    if (typeof part === "number") constant += part;
    else total = total === undefined ? part : total.add(part);
  }
  if (total === undefined) return constant;
  return constant === 0 ? total : total.add(constant);
}

export const neg = (value: Num): Num => (typeof value === "number" ? -value : value.mul(-1));

export function times(value: Num, by: Num): Num {
  if (typeof value === "number") return typeof by === "number" ? value * by : by.mul(value);
  return value.mul(by);
}

export function point(x: Num, y: Num): readonly [number, number] | Expr<Vec2> {
  return typeof x === "number" && typeof y === "number" ? [x, y] : vec2(x, y);
}

/** `offset` turned clockwise by `degrees`, then moved to `origin`. */
export function along(origin: Spot, offset: Spot, degrees: number): Spot {
  const r = (degrees * Math.PI) / 180;
  const [c, s] = [Math.cos(r), Math.sin(r)];
  return [
    sum(origin[0], times(offset[0], c), times(offset[1], -s)),
    sum(origin[1], times(offset[0], s), times(offset[1], c)),
  ];
}
