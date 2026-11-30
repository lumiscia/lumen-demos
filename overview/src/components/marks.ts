import { type Num, type Vec2 } from "@lumiscia/lumen-shared";

import { flag } from "../lib/signals.js";
import { GREEN, ORANGE, WHITE, type Hex } from "../theme.js";
import { stack, type Layer } from "./layers.js";
import { disc, outline, rect, stroke } from "./shapes.js";
import { label } from "./text.js";

export interface TrackerOptions {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly readout: string;
  readonly color?: Hex;
}

/**
 * The tracking marks of a motion tool around a box: its outline, corner handles, anchor point
 * and a readout above it.
 */
export function tracker({ x, y, width, height, readout, color = ORANGE }: TrackerOptions): Layer {
  const handle = 9;
  const corners = [
    [x, y],
    [x + width, y],
    [x, y + height],
    [x + width, y + height],
  ] as const;
  return stack(
    outline({ x, y, width, height, stroke: color }),
    ...corners.map(([cx, cy]) =>
      rect({ x: cx - handle / 2, y: cy - handle / 2, width: handle, height: handle, fill: color }),
    ),
    disc({ cx: x + width / 2, cy: y + height / 2, diameter: 9, fill: GREEN }),
    label({ content: readout, x, baseline: y - 14, color: WHITE, size: 18 }),
  );
}

export interface ArrowOptions {
  /** The control points of one cubic. */
  readonly points: readonly [Vec2, Vec2, Vec2, Vec2];
  readonly color?: Hex;
  readonly trim?: Num;
  /** How far the dashes have run toward the head, in pixels. */
  readonly march?: Num;
}

/** A dashed motion path ending in an arrowhead. */
export function arrow({ points, color = WHITE, trim = 1, march = 0 }: ArrowOptions): Layer {
  const [a, b, c, d] = points;
  const angle = Math.atan2(d[1] - c[1], d[0] - c[0]);
  const wing = (turn: number): string =>
    `${(d[0] - 16 * Math.cos(angle + turn)).toFixed(1)} ${(d[1] - 16 * Math.sin(angle + turn)).toFixed(1)}`;
  return stack(
    stroke({
      data: `M ${a[0]} ${a[1]} C ${b[0]} ${b[1]} ${c[0]} ${c[1]} ${d[0]} ${d[1]}`,
      paint: color,
      stroke_dash: [9, 9],
      stroke_dash_offset: typeof march === "number" ? -march : march.mul(-1),
      trim_end: trim,
    }),
    stroke({
      data: `M ${wing(0.45)} L ${d[0]} ${d[1]} L ${wing(-0.45)}`,
      paint: color,
      opacity: typeof trim === "number" ? 1 : flag(trim.gte(0.98)),
    }),
  );
}
