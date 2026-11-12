import { inBack, outBack } from "@lumiscia/lumen-shared";
import type { NodeSource } from "@lumiscia/lumen-shared";
import { masked, rect } from "../../components/primitives.js";
import { ramp } from "../../lib/clock.js";
import { plus, point, times } from "../../lib/num.js";
import { palette } from "../../theme.js";
import { allocations, canvas, overlaps, unknown } from "../lib/envelope.js";
import type { Rect } from "../lib/envelope.js";
import { beats, sampleStep } from "../timing.js";

const size = 120;
const columns = canvas.right / size;
const rows = canvas.bottom / size;

interface Tile {
  readonly column: number;
  readonly row: number;
  readonly rect: Rect;
  /** Seconds when no allocation covers it any more, and when the unknown one reaches it again. */
  readonly leave?: number;
  readonly back?: number;
  readonly away: readonly [number, number];
}

function firstTime(from: number, test: (seconds: number) => boolean): number {
  for (let t = from; t <= beats.duration; t += sampleStep) if (test(t)) return t;
  return Infinity;
}

const tiles: readonly Tile[] = Array.from({ length: columns * rows }, (_, index) => {
  const column = index % columns;
  const row = Math.floor(index / columns);
  const rect = {
    left: column * size,
    top: row * size,
    right: (column + 1) * size,
    bottom: (row + 1) * size,
  };
  const kept = allocations.some(({ union }) => overlaps(rect, union));
  const centre = [rect.left + size / 2, rect.top + size / 2] as const;
  const nearest = allocations
    .map(({ union }) => [(union.left + union.right) / 2, (union.top + union.bottom) / 2] as const)
    .sort(
      (a, b) =>
        Math.hypot(a[0] - centre[0], a[1] - centre[1]) -
        Math.hypot(b[0] - centre[0], b[1] - centre[1]),
    )[0]!;
  const distance = Math.hypot(centre[0] - nearest[0], centre[1] - nearest[1]) || 1;
  const away = [(centre[0] - nearest[0]) / distance, (centre[1] - nearest[1]) / distance] as const;
  if (kept) return { column, row, rect, away };
  const unknownAllocation = allocations.find(({ element }) => element.id === unknown)!;
  const leave = firstTime(beats.contract, (t) => !allocations.some((a) => overlaps(rect, a.at(t))));
  const back = firstTime(beats.expand, (t) => overlaps(rect, unknownAllocation.at(t)));
  return { column, row, rect, leave, back, away };
});

const thousandths = (value: number) => Number(value.toFixed(3));

function tile({ column, row, rect: bounds, leave, back, away }: Tile) {
  const intro = outBack(ramp(thousandths((column + row) * 0.028), 0.35));
  // Departure anticipates then flies outward; the return lands with overshoot.
  const gone =
    leave === undefined
      ? 0
      : inBack(ramp(thousandths(leave), 0.5)).sub(outBack(ramp(thousandths(back!), 0.5)));
  const spin = (column + row) % 2 === 0 ? 80 : -80;
  const scale = times(intro, plus(1, times(gone, -1)));
  return rect({
    width: size - 12,
    height: size - 12,
    anchor: [(size - 12) / 2, (size - 12) / 2],
    position: point(
      plus(bounds.left + 6, times(Number((away[0] * 200).toFixed(1)), gone)),
      plus(bounds.top + 6, times(Number((away[1] * 200).toFixed(1)), gone)),
    ),
    rotation: times(spin, gone),
    scale: point(scale, scale),
    fill_enabled: false,
    stroke_enabled: true,
    stroke_paint: palette.muted,
    stroke_width: 2,
    motion_blur: 180,
  });
}

/** Tiles that stay are cut to the live allocations, so what remains is exactly the union. */
export function keptTiles(mask: NodeSource<"raster">) {
  return masked(tiles.filter((entry) => entry.leave === undefined).map(tile), mask);
}

export function departingTiles() {
  return tiles.filter((entry) => entry.leave !== undefined).map(tile);
}
