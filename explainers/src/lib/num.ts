import { vec2 } from "@lumiscia/lumen-shared";
import type { Expr, Num, Vec2 } from "@lumiscia/lumen-shared";

/** The sum of numbers and expressions, folding the numbers so constant layouts stay constant. */
export function plus(...values: readonly Num[]): Num {
  let constant = 0;
  let total: Expr<number> | undefined;
  for (const value of values) {
    if (typeof value === "number") constant += value;
    else total = total ? total.add(value) : value;
  }
  if (!total) return constant;
  return constant === 0 ? total : total.add(constant);
}

/** The product of numbers and expressions, folding the numbers. */
export function times(...values: readonly Num[]): Num {
  let constant = 1;
  let total: Expr<number> | undefined;
  for (const value of values) {
    if (typeof value === "number") constant *= value;
    else total = total ? total.mul(value) : value;
  }
  if (!total || constant === 0) return constant;
  return constant === 1 ? total : total.mul(constant);
}

export function point(x: Num, y: Num): Expr<Vec2> | [number, number] {
  return typeof x === "number" && typeof y === "number" ? [x, y] : vec2(x, y);
}
