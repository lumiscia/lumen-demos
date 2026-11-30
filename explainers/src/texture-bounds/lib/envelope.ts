import { canvas } from "../../theme.js";
import { beats, sampleStep } from "../timing.js";
import { elements, pose, unknown } from "./elements.js";
import type { Element, Pose } from "./elements.js";
import * as signal from "./signal.js";
import type { Signal } from "./signal.js";

export interface Rect {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

export const frame: Rect = { left: 0, top: 0, right: canvas.width, bottom: canvas.height };

/** Antialiasing plus a small allocation margin. */
const margin = 14;

/** Exact screen-space bounds of one element at one pose. */
function inkBounds(element: Element, at: Pose): Rect {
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

/** The union of every position, rotation, wobble and overshoot across the timeline. */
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

/** One layer's texture: full frame, contracted to its union, and for unknown bounds back again. */
export interface Allocation {
  readonly element: Element;
  readonly union: Rect;
  readonly left: Signal;
  readonly top: Signal;
  readonly width: Signal;
  readonly height: Signal;
  readonly at: (seconds: number) => Rect;
}

export const allocations: readonly Allocation[] = elements.map((element, index) => {
  const union = timelineUnion(element);
  const contract = signal.ease(
    "in_out_cubic",
    beats.contract + index * 0.12,
    beats.contractDuration,
  );
  const expand =
    element.id === unknown
      ? signal.ease("in_out_cubic", beats.expand, beats.expandDuration)
      : signal.constant(0);
  const edge = (full: number, tight: number) =>
    signal.sum(
      signal.lerp(full, tight, contract),
      signal.product(signal.constant(full - tight), expand),
    );
  const left = edge(frame.left, union.left);
  const top = edge(frame.top, union.top);
  const right = edge(frame.right, union.right);
  const bottom = edge(frame.bottom, union.bottom);
  return {
    element,
    union,
    left,
    top,
    width: signal.difference(right, left),
    height: signal.difference(bottom, top),
    at: (t) => ({ left: left.at(t), top: top.at(t), right: right.at(t), bottom: bottom.at(t) }),
  };
});

export const overlaps = (a: Rect, b: Rect): boolean =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/** Total allocated area relative to one full-frame texture per layer. */
export const allocatedFraction: Signal = signal.quotient(
  signal.sum(...allocations.map(({ width, height }) => signal.product(width, height))),
  canvas.width * canvas.height * allocations.length,
);
