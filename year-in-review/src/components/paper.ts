import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";
import type { Color, Expr } from "@lumiscia/lumen-shared";

import { shade } from "../lib/colour.js";
import { lineData, pathData, type Point } from "../lib/geometry.js";
import { lift } from "../lib/motion.js";
import type { Sheet } from "../lib/sheet.js";
import type { Spot } from "../lib/spot.js";
import { BLOOM, SMOOTH, type Hex } from "../theme.js";
import type { Drawing } from "./layers.js";
import type { Lens } from "./lens.js";

/** A colour that changes to another over `frames` from `start`, with the palette. */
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
  readonly scale?: Spot;
  /** The frame it is halfway grown in; it is there from the start if not given. */
  readonly arrive?: number;
  /** A faint shadow under it, in this colour. */
  readonly shadow?: Hex;
  /** Seeds its slow sway; it holds its angle if not given. */
  readonly sway?: number;
}

/** Facets whose light is this close share one colour and one path. */
const LIGHT_STEP = 0.015;

const paint = (colour: Hex | Change, light: number): Hex | Expr<Color> =>
  typeof colour === "string"
    ? shade(colour, light)
    : e.tween(
        e.hex(shade(colour.from, light)),
        e.hex(shade(colour.to, light)),
        colour.start,
        colour.frames,
        SMOOTH,
      );

/** Slides each end of a segment `by` pixels to its left. */
function shifted([a, b]: readonly [Point, Point], by: number): [Point, Point] {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const k = by / Math.max(Math.hypot(dx, dy), 1e-6);
  return [
    [a[0] + dy * k, a[1] - dx * k],
    [b[0] + dy * k, b[1] - dx * k],
  ];
}

/** The facets' paths, one per shade of light. */
function shades(sheet: Sheet): [light: number, data: string][] {
  const buckets = new Map<number, string[]>();
  for (const facet of sheet.facets) {
    const key = Math.round(facet.light / LIGHT_STEP);
    buckets.set(key, [...(buckets.get(key) ?? []), pathData(facet.rings)]);
  }
  return [...buckets].map(([key, paths]) => [key * LIGHT_STEP, paths.join(" ")]);
}

/**
 * A creased paper cut-out in the world: each facet in its own light, a bright line along the
 * lit side of each fold and a dark one along the other, swaying a little as it drifts.
 */
export function paper(options: PaperOptions): Drawing {
  const { lens, sheet, colour, at, arrive, shadow, sway: seed, scale = [1, 1] } = options;
  const grown =
    arrive === undefined
      ? undefined
      : e.ease(BLOOM, e.clamp(e.frame.sub(arrive - 15).div(30), 0, 1));
  const sway =
    seed === undefined ? 0 : e.sin(e.time.mul(0.9 + (seed % 3) * 0.17).add(seed * 1.7)).mul(1.6);
  const opening = grown === undefined ? 0 : grown.oneMinus().mul(-16);
  const rotation = lift(sway)
    .add(opening)
    .add(options.rotation ?? 0);
  const size: Spot = grown === undefined ? scale : [grown.mul(scale[0]), grown.mul(scale[1])];
  const pose = lens.pose({ at, rotation, scale: size });
  const opacity = grown === undefined ? lift(1) : e.clamp(grown.mul(2.5), 0, 1);

  const ridge = (side: 1 | -1, light: number, width: number): Drawing =>
    n.stroke_2d({
      paint: paint(colour, light),
      width,
      opacity: opacity.mul(0.85),
      geometry: n.path_2d({
        data: lineData(
          sheet.ridges.map((r) => shifted([r.from, r.to], side * Math.sign(r.light) * 1.4)),
        ),
      }),
    });
  const body = n.merge_2d({
    ...pose,
    drawings: [
      ...shades(sheet).map(([light, data]) =>
        n.fill_2d({ paint: paint(colour, light), opacity, geometry: n.path_2d({ data }) }),
      ),
      ...(sheet.ridges.length === 0 ? [] : [ridge(1, 0.34, 2.2), ridge(-1, -0.2, 1.6)]),
    ],
  });
  if (shadow === undefined) return body;
  const under = n.merge_2d({
    ...pose,
    position: lens.zoom(e.frame).mul([7, 12]).add(pose.position),
    drawings: [
      n.fill_2d({
        paint: shadow,
        feather: 18,
        opacity: opacity.mul(0.24),
        geometry: n.path_2d({ data: pathData(sheet.outline) }),
      }),
    ],
  });
  return n.merge_2d({ drawings: [under, body] });
}
