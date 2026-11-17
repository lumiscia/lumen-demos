import { nodes as n, vec2 } from "@lumiscia/lumen-shared";
import { creased, ragged, type Crease, type Point } from "../lib/paper.js";
import { seeded } from "../lib/random.js";
import type { Palette } from "../theme.js";
import { place, type Camera } from "./camera.js";
import { inks, sheet, type Layer } from "./sheet.js";

/** How far the sheet reaches past the chart, every way but right. */
const REACH = 3400;

/**
 * The baseline: a large creased sheet over everything left of x = 0, which the bars slide out
 * from under, with its edge folded back into a lit lip and a faint shadow on the bars.
 */
export function sleeve(camera: Camera, palette: Palette, top: number, bottom: number): Layer[] {
  const next = seeded(41);
  const high = top - REACH / 2;
  const low = bottom + REACH / 2;
  const outline: Point[] = [
    [-REACH, high],
    ...ragged([0, high], [0, low], { step: 20, amp: 1.4 }, next),
    [0, low],
    [-REACH, low],
  ];
  const middle = (top + bottom) / 2;
  const creases: Crease[] = [
    { at: [-48, middle], angle: Math.PI / 2 + 0.007, fold: 0.85 },
    { at: [-250, middle - 240], angle: 0.43, fold: -0.6 },
    { at: [-560, middle + 310], angle: -0.29, fold: 0.5 },
    { at: [-900, middle], angle: Math.PI / 2 - 0.21, fold: -0.4 },
  ];
  const paper = creased(outline, creases);
  const scale = vec2(camera.zoom, camera.zoom);
  const shadow = n.path({
    data: paper.outline,
    fill_paint: palette.shade,
    opacity: 0.16,
    feather: 26,
    position: place(camera, 9, 7),
    rotation: camera.rotate,
    scale,
  });
  return [
    shadow,
    ...sheet(paper, inks(palette.deep, palette.shade), {
      position: place(camera, 0, 0),
      rotation: camera.rotate,
      scale: camera.zoom,
    }),
  ];
}
