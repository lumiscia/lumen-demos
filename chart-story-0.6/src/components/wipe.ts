import { nodes as n, vec2, type Num } from "@lumiscia/lumen-shared";
import { ragged, shape, type Point } from "../lib/paper.js";
import { seeded } from "../lib/random.js";
import { LIGHT, type Palette } from "../theme.js";
import { place, type Camera } from "./camera.js";
import type { Layer } from "./sheet.js";

/** Half the height of the torn edge, and how far the sheet runs right of it. */
const REACH = 2600;
const BEYOND = 9000;
/** The edge leans off the chart's square by this many degrees. */
const LEAN = 13;

function torn(): { readonly sheet: string; readonly edge: string } {
  const next = seeded(7);
  const edge: Point[] = [
    ...ragged([0, -REACH], [0, REACH], { step: 13, amp: 3, sway: 26 }, next),
    [0, REACH],
  ];
  const sheet = shape([...edge, [BEYOND, REACH], [BEYOND, -REACH]]);
  return {
    sheet,
    edge: `M ${edge.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ")}`,
  };
}

export interface WipeOptions {
  readonly camera: Camera;
  /** Where the edge crosses the chart's middle row, in chart space. */
  readonly x: Num;
  readonly y: number;
  /** The palette being covered, which the sheet shades. */
  readonly under: Palette;
}

/** `next` laid over `current` as a sheet with a torn edge, its edge catching the light. */
export function wipe(current: Layer, next: Layer, { camera, x, y, under }: WipeOptions): Layer {
  const { sheet, edge } = torn();
  const pose = (dx: number) => ({
    position: place(camera, typeof x === "number" ? x + dx : x.add(dx), y),
    rotation: camera.rotate.add(LEAN),
    scale: vec2(camera.zoom, camera.zoom),
  });
  const shadow = n.path({
    data: sheet,
    fill_paint: under.shade,
    opacity: 0.2,
    feather: 34,
    ...pose(-12),
  });
  const covered = n.merge({
    base: n.raster_multimerge({ layers: [current, shadow] }),
    overlay: next,
    mask: n.path({ data: sheet, ...pose(0) }),
  });
  const rim = n.path({
    data: edge,
    fill_enabled: false,
    stroke_enabled: true,
    stroke_paint: LIGHT,
    stroke_width: 1.8,
    opacity: 0.42,
    ...pose(0),
  });
  return n.raster_multimerge({ layers: [covered, rim] });
}
