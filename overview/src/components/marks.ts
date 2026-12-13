import type { Num, Vec2 } from "@lumiscia/lumen-shared";

import { flag } from "../lib/signals.js";
import { GREEN, ORANGE, WHITE, type Hex } from "../theme.js";
import { circle, draw, filled, path, rect, stroked } from "./draw.js";
import { stack, type Layer } from "./layers.js";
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
    draw(
      stroked(rect({ x, y, width, height }), color, 2),
      ...corners.map(([cx, cy]) =>
        filled(
          rect({ x: cx - handle / 2, y: cy - handle / 2, width: handle, height: handle }),
          color,
        ),
      ),
      filled(circle(x + width / 2, y + height / 2, 9), GREEN),
    ),
    label({ content: readout, x, baseline: y - 14, color: WHITE, size: 18 }),
  );
}

export interface ArrowOptions {
  /** The control points of one cubic. */
  readonly points: readonly [Vec2, Vec2, Vec2, Vec2];
  readonly color?: Hex;
  /** How much of the line is drawn; the head shows once it nearly all is. */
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
  return draw(
    stroked(path(`M ${a[0]} ${a[1]} C ${b[0]} ${b[1]} ${c[0]} ${c[1]} ${d[0]} ${d[1]}`), color, 2, {
      dash: [9, 9],
      dash_offset: typeof march === "number" ? -march : march.mul(-1),
      trim_end: trim,
    }),
    stroked(path(`M ${wing(0.45)} L ${d[0]} ${d[1]} L ${wing(-0.45)}`), color, 2, {
      opacity: typeof trim === "number" ? 1 : flag(trim.gte(0.98)),
    }),
  );
}
