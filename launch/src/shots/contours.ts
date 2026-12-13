import { defineComposition, expressions as e, nodes as n } from "@lumiscia/lumen-shared";
import {
  fill,
  group,
  outline,
  render,
  shadowed,
  type Raster,
  type ShadowOptions,
} from "../components/draw.js";
import { bg, stack } from "../components/raster.js";
import { blob } from "../lib/paths.js";
import { CX, CY, PAPER, PEACH, PINK, RED, YELLOW } from "../theme.js";

const SEEDS = `${blob(-400, 130, 150, 4)} ${blob(440, -170, 105, 9)}`;
const CYCLE = [RED, PINK, PEACH, PAPER];
/** Pixels between terraces, and how many grow out from the seeds at once. */
const [PITCH, TERRACES] = [56, 25];
/** Terraces inside the seeds, shrunk to nothing, so a new one is always about to appear. */
const INSIDE = 5;
const SHADOW: ShadowOptions = { dx: 4, dy: 7, radius: 9, opacity: 0.28 };

function scene(): Raster {
  const seeds = outline(SEEDS, { position: [CX, CY] });
  // Every terrace steps one place out each cycle while the colours stay put, so they flow.
  const phase = e.fract(e.frame.div(68)).mul(CYCLE.length);
  const terraces = [];
  for (let k = TERRACES - INSIDE; k > -INSIDE; k--) {
    const color = CYCLE[((k % CYCLE.length) + CYCLE.length) % CYCLE.length]!;
    const grown = n.offset_2d({ geometry: seeds, offset: phase.add(k).mul(PITCH) });
    terraces.push(shadowed(fill(grown, color), SHADOW));
  }
  const core = shadowed(fill(seeds, YELLOW), { ...SHADOW, opacity: 0.3 });
  return stack(bg(RED), render(group(...terraces, core)));
}

/** Paper terraces flowing outward from two seeds and merging. */
export const contours = defineComposition({ name: "contours", root: scene() });
