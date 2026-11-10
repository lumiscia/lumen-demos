import type { EasingName, ExpressionString } from "@lumiscia/lumen-shared";

export const FPS = 30;
export const DURATION = 60;
export type Scalar = number | ExpressionString;
export type Point = readonly [number, number];

export function source(value: Scalar): string {
  return typeof value === "number" ? String(value) : value.slice(1);
}

export function expression(value: string): ExpressionString {
  return `=${value}`;
}

export function sum(...values: Scalar[]): ExpressionString {
  return expression(values.map((value) => `(${source(value)})`).join(" + "));
}

export function product(...values: Scalar[]): ExpressionString {
  return expression(values.map((value) => `(${source(value)})`).join(" * "));
}

export function vector(x: Scalar, y: Scalar): ExpressionString {
  return expression(`vec2(${source(x)}, ${source(y)})`);
}

function frames(seconds: number): number {
  return Math.round(seconds * FPS * 1000) / 1000;
}

/** Scene times are seconds; the engine's tween arguments are frames. */
export function move(
  from: number,
  to: number,
  start: number,
  end: number,
  easing: EasingName = "in_out_cubic",
): ExpressionString {
  return expression(`tween(${from}, ${to}, ${frames(start)}, ${frames(end - start)}, '${easing}')`);
}

export function appear(start: number, end: number, easing: EasingName = "out_cubic") {
  return move(0, 1, start, end, easing);
}

export function disappear(start: number, end: number, easing: EasingName = "in_cubic") {
  return move(1, 0, start, end, easing);
}

/** 1 from `start` up to `end`, 0 elsewhere, so finished layers stop drawing. */
export function gate(start: number, end: number): ExpressionString {
  return expression(
    `clamp(frame - ${frames(start) - 1}, 0, 1) * clamp(${frames(end)} - frame, 0, 1)`,
  );
}

/** A short rise and decay, for a flash or a pulse that peaks at `start + 0.08`. */
export function blip(start: number, length = 0.4, peak = 1): ExpressionString {
  return product(
    move(0, peak, start, start + 0.08, "out_quad"),
    move(1, 0, start + 0.08, start + length, "in_quad"),
  );
}

/** Position along a polyline with eased overall progress, so a token can ride a wire. */
export function along(
  points: readonly Point[],
  start: number,
  end: number,
  easing: EasingName = "in_out_cubic",
): { x: ExpressionString; y: ExpressionString } {
  const [first] = points;
  if (!first || points.length < 2) throw new Error("A route needs two points.");
  let offset = 0;
  const segments = points.slice(1).map((to, index) => {
    const from = points[index]!;
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const segment = { from, to, length, offset };
    offset += length;
    return segment;
  });
  const progress = source(move(0, offset, start, end, easing));
  const axis = (k: 0 | 1) =>
    expression(
      [
        String(first[k]),
        ...segments
          .filter(({ length, from, to }) => length > 0 && to[k] !== from[k])
          .map(
            ({ from, to, length, offset: begin }) =>
              `${(to[k] - from[k]) / length} * clamp(${progress} - ${begin}, 0, ${length})`,
          ),
      ].join(" + "),
    );
  return { x: axis(0), y: axis(1) };
}
