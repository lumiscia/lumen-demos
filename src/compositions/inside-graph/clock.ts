import type { EasingName, ExpressionString } from "@lumiscia/lumen-shared";

export const FPS = 30;
export const DURATION = 60;
export type Scalar = number | ExpressionString;

export function source(value: Scalar): string {
  return typeof value === "number" ? String(value) : value.slice(1);
}

export function expression(value: string): ExpressionString {
  return `=${value}`;
}

export function sum(...values: Scalar[]): ExpressionString {
  return expression(
    values
      .map(source)
      .map((value) => `(${value})`)
      .join(" + "),
  );
}

export function product(a: Scalar, b: Scalar): ExpressionString {
  return expression(`(${source(a)}) * (${source(b)})`);
}

export function vector(x: Scalar, y: Scalar): ExpressionString {
  return expression(`vec2(${source(x)}, ${source(y)})`);
}

/** Scene-local tween times are seconds; the engine's tween arguments are frames. */
export function move(
  from: number,
  to: number,
  start: number,
  end: number,
  easing: EasingName = "in_out_cubic",
): ExpressionString {
  return expression(`tween(${from}, ${to}, ${start * FPS}, ${(end - start) * FPS}, '${easing}')`);
}

export function appear(start: number, end: number): ExpressionString {
  return move(0, 1, start, end);
}

export function disappear(start: number, end: number): ExpressionString {
  return move(1, 0, start, end);
}
