import { Composition } from "@lumiscia/lumen-shared";
import { chart } from "./components/chart.js";
import { finish } from "./components/finish.js";
import { FPS, FRAMES, H, W } from "./theme.js";

export function createFilm(): Composition {
  return new Composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Bar chart",
      description: "Seven coloured bars re-ranking on every beat of a day from noon to dawn.",
    },
  }).addOutput(finish(chart()));
}
