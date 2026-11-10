import { beats, sampleStep } from "./beats.js";
import { elements, pose } from "./elements.js";
import type { Element, Pose } from "./elements.js";
import { constant, ease, lerp, product, sum } from "./signal.js";
import type { Signal } from "./signal.js";

export interface Rect {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}
export const canvas: Rect = { left: 0, top: 0, right: 1920, bottom: 1080 };
/** Antialiasing plus a small allocation margin. */
const margin = 14;

/** Exact screen-space bounds of one element at one pose. */
export function inkBounds(element: Element, at: Pose): Rect {
  const radians = (at.angle * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const { left, top, right, bottom } = element.extent;
  if (element.outline === "ellipse") {
    const a = right * Math.abs(at.scaleX);
    const b = bottom * Math.abs(at.scaleY);
    const half = { x: Math.hypot(a * cos, b * sin), y: Math.hypot(a * sin, b * cos) };
    return { left: at.x - half.x, top: at.y - half.y, right: at.x + half.x, bottom: at.y + half.y };
  }
  const corners = [
    [left, top],
    [right, top],
    [right, bottom],
    [left, bottom],
  ].map(([x = 0, y = 0]) => {
    const sx = x * at.scaleX;
    const sy = y * at.scaleY;
    return [at.x + sx * cos - sy * sin, at.y + sx * sin + sy * cos] as const;
  });
  const xs = corners.map(([x]) => x);
  const ys = corners.map(([, y]) => y);
  return {
    left: Math.min(...xs),
    top: Math.min(...ys),
    right: Math.max(...xs),
    bottom: Math.max(...ys),
  };
}

/** The union of every position, rotation, wobble and overshoot across the displayed timeline. */
function timelineUnion(element: Element): Rect {
  let union = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
  for (let t = -sampleStep; t <= beats.duration + sampleStep; t += sampleStep) {
    const bounds = inkBounds(element, pose(element, t));
    union = {
      left: Math.min(union.left, bounds.left),
      top: Math.min(union.top, bounds.top),
      right: Math.max(union.right, bounds.right),
      bottom: Math.max(union.bottom, bounds.bottom),
    };
  }
  return {
    left: Math.floor(union.left - margin),
    top: Math.floor(union.top - margin),
    right: Math.ceil(union.right + margin),
    bottom: Math.ceil(union.bottom + margin),
  };
}

export interface Allocation {
  readonly element: Element;
  readonly union: Rect;
  /** The allocation over time: full canvas, contracted to the union, and for unknown bounds back. */
  readonly left: Signal;
  readonly top: Signal;
  readonly width: Signal;
  readonly height: Signal;
  readonly at: (seconds: number) => Rect;
}

export const unknown: Element["id"] = "text";

export const allocations: readonly Allocation[] = elements.map((element, index) => {
  const union = timelineUnion(element);
  const contract = ease("in_out_cubic", beats.contract + index * 0.12, beats.contractDuration);
  const expand =
    element.id === unknown ? ease("in_out_cubic", beats.expand, beats.expandDuration) : constant(0);
  const edge = (full: number, tight: number) =>
    sum(lerp(full, tight, contract), product(constant(full - tight), expand));
  const left = edge(canvas.left, union.left);
  const top = edge(canvas.top, union.top);
  const right = edge(canvas.right, union.right);
  const bottom = edge(canvas.bottom, union.bottom);
  return {
    element,
    union,
    left,
    top,
    width: sum(right, product(constant(-1), left)),
    height: sum(bottom, product(constant(-1), top)),
    at: (t) => ({ left: left.at(t), top: top.at(t), right: right.at(t), bottom: bottom.at(t) }),
  };
});

export const overlaps = (a: Rect, b: Rect): boolean =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/** Total allocated area relative to one full-canvas texture per layer. */
const area = sum(...allocations.map(({ width, height }) => product(width, height)));
const baselineArea = canvas.right * canvas.bottom * allocations.length;
export const allocatedFraction: Signal = {
  at: (seconds) => area.at(seconds) / baselineArea,
  expr: `(${area.expr}) / ${baselineArea}`,
};
