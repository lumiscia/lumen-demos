import { Composition } from "@lumiscia/lumen-shared";
import { finish } from "./components/finish.js";
import { graph } from "./components/graph.js";
import { FPS, FRAMES, H, W } from "./theme.js";

export function createFilm(): Composition {
  return new Composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Graph sim",
      description: "Fourier epicycles drawing a morphing flower, with its height plotted on axes.",
    },
  }).addOutput(finish(graph()));
}
