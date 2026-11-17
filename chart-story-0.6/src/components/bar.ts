import { format, glyph, nodes as n, tween, vec2, type Expr } from "@lumiscia/lumen-shared";
import { GAP, NAME_SIZE, NUMERAL_SIZE, THICKNESS, type Bar } from "../lib/chart.js";
import { strip } from "../lib/paper.js";
import { seedOf } from "../lib/random.js";
import { NAME, NUMERAL, type Palette } from "../theme.js";
import { GROW, LAND } from "../timing.js";
import { place, type Camera } from "./camera.js";
import { inks, sheet, type Layer } from "./sheet.js";

/** How far a strip runs back under the baseline sheet. */
const TAIL = 60;

/** 0 to 1 as the bar slides out. */
export const grown = (bar: Bar): Expr<number> => tween(0, 1, bar.start, bar.frames, GROW);

export interface Drawn {
  readonly paper: readonly Layer[];
  readonly labels: readonly Layer[];
}

/**
 * One bar: a creased strip on a backing strip, sliding out from under the baseline sheet while
 * its number counts up beside its tip under its name.
 */
export function bar(item: Bar, camera: Camera, palette: Palette): Drawn {
  const seed = seedOf(item.name);
  const progress = grown(item);
  const slide = progress.oneMinus().mul(-item.length);
  const tip = progress.mul(item.length);
  const fill = item.leader ? palette.accent : palette.ink;
  const face = strip({ length: item.length, thickness: THICKNESS, seed, tail: TAIL });
  const backing = strip({
    length: item.length + 10,
    thickness: THICKNESS + 10,
    seed: seed + 1,
    tail: TAIL,
    lengthwise: false,
  });
  const lean = Math.min(1.1, (7 / item.length) * (180 / Math.PI));
  const paper = [
    n.path({
      data: backing.outline,
      fill_paint: palette.second,
      position: place(camera, slide, item.y + 4),
      rotation: camera.rotate.add(lean),
      scale: vec2(camera.zoom, camera.zoom),
    }),
    ...sheet(face, inks(fill, palette.shade), {
      position: place(camera, slide, item.y),
      rotation: camera.rotate,
      scale: camera.zoom,
    }),
  ];

  const placed = (x: Expr<number>, top: number) => ({
    position: place(camera, x, top),
    rotation: camera.rotate,
    scale: vec2(camera.zoom, camera.zoom),
    render_mode: "msdf" as const,
  });
  const arrive = tween(0, 1, glyph.mul(2).add(item.start + 4 + item.rank * 5), 26, LAND);
  const name = n.text({
    content: item.name,
    font_family: NAME,
    font_style: "italic",
    font_weight: 420,
    font_size: NAME_SIZE,
    color: palette.ink,
    glyph_opacity: arrive,
    glyph_offset: vec2(0, arrive.oneMinus().mul(24)),
    ...placed(tip.add(GAP + 6), item.y - THICKNESS / 2 - 14 - 0.9615 * NAME_SIZE),
  });
  const number = n.text({
    content: format(progress.mul(item.fps), 1),
    font_family: NUMERAL,
    font_weight: 640,
    font_size: NUMERAL_SIZE,
    font_features: { tnum: 1 },
    color: fill,
    opacity: tween(0, 1, item.start - 8, 12),
    ...placed(tip.add(GAP), item.y - 0.6 * NUMERAL_SIZE),
  });
  return { paper, labels: [name, number] };
}
