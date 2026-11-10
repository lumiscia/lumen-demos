import type { Composition, CompositionNode } from "@lumiscia/lumen-shared";
import { palette } from "../../src/shared/design/palette.js";
import { composite, rectangle } from "../../src/shared/graph/scene.js";
import { beats, sampleStep } from "../motion/beats.js";
import { allocations, canvas, overlaps, unknown } from "../motion/envelope.js";
import type { Rect } from "../motion/envelope.js";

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

function tile(composition: Composition, { column, row, rect, leave, back, away }: Tile) {
  const intro = `out_back(clamp((time - ${((column + row) * 0.028).toFixed(3)}) / 0.35, 0, 1))`;
  // Departure anticipates then flies outward; the return lands with overshoot.
  const gone =
    leave === undefined
      ? "0"
      : `(in_back(clamp((time - ${leave.toFixed(3)}) / 0.5, 0, 1)) - out_back(clamp((time - ${back!.toFixed(3)}) / 0.5, 0, 1)))`;
  const spin = (column + row) % 2 === 0 ? 80 : -80;
  return rectangle(composition, {
    width: size - 12,
    height: size - 12,
    anchor: [(size - 12) / 2, (size - 12) / 2],
    position:
      `=vec2(${rect.left + 6} + ${(away[0] * 200).toFixed(1)} * ${gone}, ${rect.top + 6} + ${(away[1] * 200).toFixed(1)} * ${gone})` as const,
    rotation: `=${spin} * ${gone}` as const,
    scale: `=vec2(${intro} * (1 - ${gone}), ${intro} * (1 - ${gone}))` as const,
    fill_enabled: false,
    stroke_enabled: true,
    stroke_paint: palette.muted,
    stroke_width: 2,
    motion_blur: 180,
  });
}

/** Tiles that stay are cut to the live allocations, so what remains is exactly the union. */
export function keptTiles(composition: Composition, mask: CompositionNode): CompositionNode {
  const merge = composition.addNode({ type: "merge", params: { mask_mode: "alpha" } });
  const empty = rectangle(composition, { width: 1920, height: 1080, opacity: 0 });
  const kept = tiles.filter((entry) => entry.leave === undefined);
  composition.connect(empty, merge, { toPort: "base" });
  composition.connect(
    composite(
      composition,
      kept.map((entry) => tile(composition, entry)),
    ),
    merge,
    { toPort: "overlay" },
  );
  composition.connect(mask, merge, { toPort: "mask" });
  return merge;
}

export function departingTiles(composition: Composition): CompositionNode[] {
  return tiles
    .filter((entry) => entry.leave !== undefined)
    .map((entry) => tile(composition, entry));
}
