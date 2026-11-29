import { clamp, ease, frame, hex, nodes as n, sin, time, tween } from "@lumiscia/lumen-shared";
import type { Color, Expr, Num } from "@lumiscia/lumen-shared";

import { shade } from "../lib/colour.js";
import { lineData, pathData, type Point } from "../lib/geometry.js";
import { sum, times, type Spot } from "../lib/num.js";
import type { Sheet } from "../lib/paper.js";
import type { Hex } from "../theme.js";
import { BLOOM, SMOOTH } from "../timing.js";
import type { Lens } from "./lens.js";
import type { Layer } from "./type.js";

/** A colour that changes to another over `frames` from `from`, with the palette. */
export interface Change {
  readonly from: Hex;
  readonly to: Hex;
  readonly start: number;
  readonly frames: number;
}

export interface PaperOptions {
  readonly lens: Lens;
  readonly sheet: Sheet;
  readonly colour: Hex | Change;
  readonly at: Spot;
  readonly rotation?: number;
  readonly scale?: Num | Spot;
  /** The frame it is halfway grown in. */
  readonly arrive?: number;
  /** A faint shadow under it, in this colour. */
  readonly shadow?: Hex;
  /** Seeds its slow sway. */
  readonly sway?: number;
}

/** Shutter angle of the smear each piece leaves as the camera moves. */
const BLUR = 160;

const paint = (colour: Hex | Change, light: number): Hex | Expr<Color> =>
  typeof colour === "string"
    ? shade(colour, light)
    : tween(
        hex(shade(colour.from, light)),
        hex(shade(colour.to, light)),
        colour.start,
        colour.frames,
        SMOOTH,
      );

/** Slides each end of a segment `by` pixels to its left. */
const shifted = ([a, b]: readonly [Point, Point], by: number): [Point, Point] => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const k = by / Math.max(Math.hypot(dx, dy), 1e-6);
  return [
    [a[0] + dy * k, a[1] - dx * k],
    [b[0] + dy * k, b[1] - dx * k],
  ];
};

/**
 * A creased paper cut-out in the world: each facet in its own light, a bright line along the
 * lit side of each fold and a dark one along the other, swaying a little as it drifts.
 */
export function paper(options: PaperOptions): Layer[] {
  const { lens, sheet, colour, at, arrive, shadow } = options;
  const grown =
    arrive === undefined ? undefined : ease(BLOOM, clamp(frame.sub(arrive - 15).div(30), 0, 1));
  const seed = options.sway;
  const sway: Num =
    seed === undefined ? 0 : sin(time.mul(0.9 + (seed % 3) * 0.17).add(seed * 1.7)).mul(1.6);
  const turn = sum(
    sway,
    grown === undefined ? 0 : grown.oneMinus().mul(-16),
    options.rotation ?? 0,
  );
  const base = options.scale ?? 1;
  const size: Spot = typeof base === "object" && "length" in base ? base : [base, base as Num];
  const scale: Spot = grown === undefined ? size : [times(size[0], grown), times(size[1], grown)];
  const pose = lens.pose({ at, rotation: turn, scale });
  const opacity = grown === undefined ? 1 : clamp(grown.mul(2.5), 0, 1);

  const buckets = new Map<number, string[]>();
  for (const facet of sheet.facets) {
    const key = Math.round(facet.light / 0.015);
    buckets.set(key, [...(buckets.get(key) ?? []), pathData(facet.rings)]);
  }
  const fill = (data: string, light: number) =>
    n.path({ data, fill_paint: paint(colour, light), ...pose, opacity, motion_blur: BLUR });
  const ridge = (side: 1 | -1, light: number, width: number) => {
    const lines = sheet.ridges.map((r) => shifted([r.from, r.to], side * Math.sign(r.light) * 1.4));
    return n.path({
      data: lineData(lines),
      fill_enabled: false,
      stroke_enabled: true,
      stroke_paint: paint(colour, light),
      stroke_width: width,
      ...pose,
      motion_blur: BLUR,
      opacity: times(opacity, 0.85),
    });
  };
  const under =
    shadow === undefined
      ? []
      : [
          n.path({
            data: pathData(sheet.outline),
            fill_paint: shadow,
            feather: 18,
            ...pose,
            motion_blur: BLUR,
            position: lens.zoom(frame).mul([7, 12]).add(pose.position),
            opacity: times(opacity, 0.24),
          }),
        ];
  return [
    ...under,
    ...[...buckets].map(([key, data]) => fill(data.join(" "), key * 0.015)),
    ...(sheet.ridges.length === 0 ? [] : [ridge(1, 0.34, 2.2), ridge(-1, -0.2, 1.6)]),
  ];
}
