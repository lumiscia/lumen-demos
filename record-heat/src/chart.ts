import {
  ease,
  frame,
  key,
  keyframes,
  mod,
  nodes as n,
  tween,
  vec2,
  type Expr,
  type Key,
  type NodeValue,
  type Vec2,
} from "@lumiscia/lumen-shared";

import { COLDEST, RECORD } from "./facts.js";
import { drawn, erased, leaving, present, ramp } from "./motion.js";
import { LINE_DATA, POINTS, pointOf, STEP, y, ZERO_Y } from "./scale.js";
import {
  CALLOUT_AT,
  COOL,
  HAIRLINE,
  INK,
  OUT_AT,
  PAPER,
  PLOT,
  PULSE_AT,
  WARM,
  type Hex,
} from "./theme.js";

export type Layer = NodeValue<"raster">;

export const GRID_TICKS = [-0.5, 0.5, 1] as const;

const rule = (top: number, height: number, paint: Hex): Layer =>
  n.shape({
    geometry_kind: "rectangle",
    position: [PLOT.left, top],
    width: PLOT.right - PLOT.left,
    height,
    fill_paint: paint,
  });

/** Hairlines at the labelled ticks and a firmer zero baseline. */
export function grid(): Layer[] {
  return [...GRID_TICKS.map((tick) => rule(y(tick) - 0.5, 1, HAIRLINE)), rule(ZERO_Y - 1, 2, INK)];
}

/** A faint bar per year from the baseline, cool below zero and warm above, grown as the line passes. */
export function bars(): Layer[] {
  const width = Math.max(2, STEP * 0.62);
  return POINTS.map((p) => {
    const height = Math.max(1, Math.abs(p.y - ZERO_Y));
    const warm = p.year.anomaly >= 0;
    const shown = present(p.along);
    return n.shape({
      geometry_kind: "rectangle",
      position: [p.x - width / 2, warm ? ZERO_Y - height : ZERO_Y],
      anchor: [width / 2, warm ? height : 0],
      width,
      height,
      fill_paint: warm ? WARM : COOL,
      scale: vec2(1, shown),
      opacity: shown.mul(warm ? 0.3 : 0.36),
    });
  });
}

export function line(): Layer {
  return n.path({
    data: LINE_DATA,
    fill_enabled: false,
    stroke_enabled: true,
    stroke_paint: INK,
    stroke_width: 3,
    trim_start: erased,
    trim_end: drawn,
  });
}

type Keys<T extends number | Vec2> = [Expr<Key<T>>, ...Expr<Key<T>>[]];

/** Where the drawn line ends, offset by `dx`, `dy`, between the years it lies between. */
export const tipAt = (dx: number, dy: number): Expr<Vec2> =>
  keyframes(drawn, ...(POINTS.map((p) => key(p.along, [p.x + dx, p.y + dy])) as Keys<Vec2>));
/** The year at the drawn line's end, fractional between years. */
export const tipYear: Expr<number> = keyframes(
  drawn,
  ...(POINTS.map((p) => key(p.along, p.year.year)) as Keys<number>),
);
/** 1 while the line is being drawn, gone before the record dot lands. */
export const drawing = ramp(drawn, 0, 0.01).sub(ramp(drawn, 0.96, 0.03));

const dot = (cx: number, cy: number, size: number) =>
  ({
    position: [cx - size / 2, cy - size / 2],
    anchor: [size / 2, size / 2],
    width: size,
    height: size,
  }) as const;

/** A small ink dot leading the line as it draws. */
export function tipMark(): Layer {
  return n.shape({
    geometry_kind: "ellipse",
    position: tipAt(-5, -5),
    width: 10,
    height: 10,
    fill_paint: INK,
    opacity: drawing,
  });
}

/** The record year's dot, with a ring that pulses through the hold. */
export function recordMark(): Layer[] {
  const p = pointOf(RECORD.year);
  const grow = tween(0, 1, CALLOUT_AT - 2, 12, ease.outCubic).mul(leaving);
  const period = (OUT_AT - PULSE_AT) / 2;
  const phase = mod(frame.sub(PULSE_AT), period).div(period);
  const holding = tween(0, 1, PULSE_AT, 1).sub(tween(0, 1, OUT_AT, 1));
  const ring = phase.mul(2.2).add(1);
  return [
    n.shape({
      geometry_kind: "ellipse",
      ...dot(p.x, p.y, 20),
      fill_enabled: false,
      stroke_enabled: true,
      stroke_paint: WARM,
      stroke_width: 2,
      scale: vec2(ring, ring),
      opacity: phase.mul(-1).add(1).mul(holding).mul(0.6),
    }),
    n.shape({
      geometry_kind: "ellipse",
      ...dot(p.x, p.y, 22),
      fill_paint: WARM,
      stroke_enabled: true,
      stroke_paint: PAPER,
      stroke_width: 3,
      scale: vec2(grow, grow),
    }),
  ];
}

/** The coldest year's dot, placed as the line passes it. */
export function coldestMark(): Layer {
  const p = pointOf(COLDEST.year);
  const grow = ramp(drawn, p.along, 0.03).mul(leaving);
  return n.shape({
    geometry_kind: "ellipse",
    ...dot(p.x, p.y, 14),
    fill_paint: COOL,
    stroke_enabled: true,
    stroke_paint: PAPER,
    stroke_width: 2,
    scale: vec2(grow, grow),
  });
}
