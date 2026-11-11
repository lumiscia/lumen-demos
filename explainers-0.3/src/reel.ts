import { Composition, defineComposition } from "@lumiscia/lumen-shared";
import { direction } from "./direction/index.js";
import { insideGraph } from "./inside-graph/index.js";
import { kinetic } from "./kinetic/index.js";
import { shaderCache } from "./shader-cache/index.js";
import type { Film } from "./shared/film.js";
import { textureBounds } from "./texture-bounds/index.js";

const films: readonly Film[] = [kinetic, insideGraph, textureBounds, shaderCache, direction];

/** The films back to back, each a nested composition that counts its frames from its own start. */
export function createReel(): Composition {
  const frames = films.reduce((sum, film) => sum + film.frames, 0);
  const reel = new Composition({
    metadata: { name: "Lumen explainers" },
    renderSettings: { width: 1920, height: 1080 },
    timeline: { fps: 30, duration_frames: frames },
  });
  let start = 0;
  const clips = films.map((film) => {
    const template = defineComposition({
      name: film.name,
      duration: film.frames,
      build: film.build,
    });
    const clip = reel.addNode(template.clip({ start, duration: film.frames }));
    start += film.frames;
    return clip;
  });
  const cut = reel.addNode({ type: "raster_multimerge", inputs: { layers: clips } });
  reel.addNode({ type: "media_output", inputs: { source: cut } });
  return reel;
}
