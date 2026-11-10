import type { Composition } from "@lumiscia/lumen-shared";
import type { Film } from "../shared/film.js";
import { palette } from "../shared/palette.js";
import { DURATION, FPS } from "./clock.js";
import { dotGrid } from "./components/backdrop.js";
import { Drawing } from "./graph/drawing.js";
import { assemble } from "./stages/assemble.js";
import { cards } from "./stages/cards.js";
import { encoder, slices } from "./stages/encode.js";
import { fileCard, playback } from "./stages/finale.js";
import { frames } from "./stages/frames.js";
import { gpu } from "./stages/gpu.js";
import { graph } from "./stages/graph.js";
import { plan } from "./stages/plan.js";
import { readback } from "./stages/readback.js";

/** Paint order: each stage draws over the one it grew out of. */
const stages = [
  graph,
  cards,
  assemble,
  plan,
  gpu,
  readback,
  frames,
  fileCard,
  slices,
  encoder,
  playback,
];

function build(composition: Composition) {
  const draw = new Drawing(composition);
  draw.shape({ width: 1920, height: 1080, fill_paint: palette.paper });
  dotGrid(draw, palette.ink, 0.16);
  for (const stage of stages) stage(draw);
  return draw.output();
}

/** Inside the graph: one square through Lumen, from graph nodes to an FFmpeg encode. */
export const insideGraph: Film = { name: "inside-the-graph", frames: DURATION * FPS, build };
