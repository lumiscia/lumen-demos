import { vec2, type Expr, type Num, type Vec2 } from "@lumiscia/lumen-shared";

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

export const times = (value: Num, by: Num): Num =>
  typeof value === "number" && typeof by === "number"
    ? value * by
    : typeof value === "number"
      ? (by as Expr<number>).mul(value)
      : value.mul(by);

export function point(x: Num, y: Num): readonly [number, number] | Expr<Vec2> {
  return typeof x === "number" && typeof y === "number" ? [x, y] : vec2(x, y);
}
