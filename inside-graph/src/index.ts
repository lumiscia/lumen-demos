import { Composition } from "@lumiscia/lumen-shared";
import { fonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";
import { palette } from "./shared/palette.js";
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

function create(): Composition {
  const composition = new Composition({
    metadata: { name: "Inside the graph" },
    renderSettings: { width: 1920, height: 1080 },
    timeline: { fps: FPS, durationSeconds: DURATION },
  });
  const draw = new Drawing(composition);
  draw.shape({ width: 1920, height: 1080, fill_paint: palette.paper });
  dotGrid(draw, palette.ink, 0.16);
  for (const stage of stages) stage(draw);
  composition.connect(draw.output(), composition.addNode({ type: "media_output" }), {
    toPort: "source",
  });
  return composition;
}

export default {
  id: "inside-graph",
  title: "Inside the graph",
  description:
    "One square through Lumen: graph nodes, a compiled plan, GPU passes, readback and an FFmpeg encode.",
  fonts,
  create,
} satisfies Demo;
