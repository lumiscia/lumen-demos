import type { CSSProperties } from "react";

/** An absolutely positioned rectangle. */
export const box = (x: number, y: number, width: number, height: number): CSSProperties => ({
  position: "absolute",
  left: x,
  top: y,
  width,
  height,
});

/** A circle whose box's top left is at `x`, `y`. */
export const circle = (x: number, y: number, size: number, color: string): CSSProperties => ({
  ...box(x, y, size, size),
  borderRadius: "50%",
  backgroundColor: color,
});
