import { Composition, defineComposition } from "@lumiscia/lumen-shared";
import type { DemoDefinition } from "../../shared/demo.js";
import { DURATION, FPS } from "./clock.js";
import { reveal } from "./frame/reveal.js";
import { Drawing } from "./graph/drawing.js";
import { finished } from "./scenes/finished.js";
import { connections } from "./scenes/connections.js";
import { plan } from "./scenes/plan.js";
import { gpu } from "./scenes/gpu.js";
import { encoding } from "./scenes/encoding.js";
import { resolve } from "./scenes/resolve.js";

const scenes = [finished, connections, plan, gpu, encoding, resolve] as const;

function create(): Composition {
  const composition = new Composition({
    metadata: { name: "Inside the graph" },
    renderSettings: { width: 1920, height: 1080, background_color: [242, 239, 232, 255] },
    timeline: { fps: FPS, durationSeconds: DURATION },
  });
  const layers = scenes.map((build, index) => {
    const start = index * 10;
    const duration = index === scenes.length - 1 ? 10 : 10.6;
    const scene = defineComposition({
      name: `inside-graph/${build.name}`,
      size: { width: 1920, height: 1080 },
      fps: FPS,
      duration: Math.round(duration * FPS),
      build: (local) => {
        const draw = new Drawing(local);
        build(draw);
        return draw.output();
      },
    });
    const clip = composition.addNode(scene.clip({ start: start * FPS, duration: duration * FPS }));
    return index === 0 ? clip : reveal(composition, clip, start, [1400, 540]);
  });
  const merge = composition.addNode({ type: "raster_multimerge" });
  for (const layer of layers) composition.connect(layer, merge, { toPort: "layers" });
  composition.connect(merge, composition.addNode({ type: "media_output" }), { toPort: "source" });
  return composition;
}

export default {
  id: "inside-graph",
  title: "Inside the graph",
  description:
    "Follow one composition through its sources, node graph, compiled GPU plan, wgpu passes, and native FFmpeg export.",
  durationSeconds: DURATION,
  fps: FPS,
  width: 1920,
  height: 1080,
  posterFrame: 42,
  create,
} satisfies DemoDefinition;
