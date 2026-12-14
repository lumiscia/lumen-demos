import { expressions as e } from "@lumiscia/lumen-shared";
import { ramp } from "../../lib/clock.js";
import { clipped, rect, type Drawing, type Raster } from "../../lib/draw.js";
import { plus, times } from "../../lib/num.js";
import { palette } from "../../theme.js";
import { unknown } from "../lib/elements.js";
import { allocations, frame, overlaps } from "../lib/envelope.js";
import type { Rect } from "../lib/envelope.js";
import { beats, sampleStep } from "../timing.js";
import { allocationMask } from "./allocations.js";

const size = 120;
const columns = frame.right / size;
const rows = frame.bottom / size;

interface Tile {
  readonly column: number;
  readonly row: number;
  readonly bounds: Rect;
  /** Unit vector from the nearest allocation, the way the tile flies when it leaves. */
  readonly away: readonly [number, number];
  /** Seconds when no allocation covers it any more, and when the unknown one reaches it again. */
  readonly leave?: number;
  readonly back?: number;
}

function firstTime(from: number, test: (seconds: number) => boolean): number {
  for (let t = from; t <= beats.duration; t += sampleStep) if (test(t)) return t;
  return Infinity;
}

const unknownAllocation = allocations.find(({ element }) => element.id === unknown)!;

const tiles: readonly Tile[] = Array.from({ length: columns * rows }, (_, index) => {
  const column = index % columns;
  const row = Math.floor(index / columns);
  const bounds = {
    left: column * size,
    top: row * size,
    right: (column + 1) * size,
    bottom: (row + 1) * size,
  };
  const centre = [bounds.left + size / 2, bounds.top + size / 2] as const;
  const distance = (point: readonly [number, number]) =>
    Math.hypot(point[0] - centre[0], point[1] - centre[1]);
  const nearest = allocations
    .map(({ union }) => [(union.left + union.right) / 2, (union.top + union.bottom) / 2] as const)
    .sort((a, b) => distance(a) - distance(b))[0]!;
  const reach = distance(nearest) || 1;
  const away = [(centre[0] - nearest[0]) / reach, (centre[1] - nearest[1]) / reach] as const;
  if (allocations.some(({ union }) => overlaps(bounds, union)))
    return { column, row, bounds, away };
  const leave = firstTime(
    beats.contract,
    (t) => !allocations.some((a) => overlaps(bounds, a.at(t))),
  );
  const back = firstTime(beats.expand, (t) => overlaps(bounds, unknownAllocation.at(t)));
  return { column, row, bounds, away, leave, back };
});

const thousandths = (value: number) => Number(value.toFixed(3));

function tile({ column, row, bounds, away, leave, back }: Tile): Drawing {
  const intro = e.out_back(ramp(thousandths((column + row) * 0.028), 0.35));
  // Departure anticipates then flies outward; the return lands with overshoot.
  const gone =
    leave === undefined || back === undefined
      ? 0
      : e.in_back(ramp(thousandths(leave), 0.5)).sub(e.out_back(ramp(thousandths(back), 0.5)));
  const spin = (column + row) % 2 === 0 ? 80 : -80;
  const scale = times(intro, plus(1, times(gone, -1)));
  const side = size - 12;
  return rect(
    {
      width: side,
      height: side,
      anchor: [side / 2, side / 2],
      position: e.vec2(
        plus(bounds.left + 6, times(Number((away[0] * 200).toFixed(1)), gone)),
        plus(bounds.top + 6, times(Number((away[1] * 200).toFixed(1)), gone)),
      ),
      rotation: times(spin, gone),
      scale: e.vec2(scale, scale),
    },
    { stroke: palette.muted, width: 2 },
  );
}

/** Tiles that stay are cut to the live allocations, so what remains is exactly the union. */
export function keptTiles(): Raster {
  return clipped(tiles.filter((entry) => entry.leave === undefined).map(tile), allocationMask());
}

export function departingTiles(): Drawing[] {
  return tiles.filter((entry) => entry.leave !== undefined).map(tile);
}
