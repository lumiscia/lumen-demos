import { Composition, nodes as n } from "@lumiscia/lumen-shared";
import type { CompositionDefinition } from "@lumiscia/lumen-shared";
import { direction } from "./direction/index.js";
import { insideGraph } from "./inside-graph/index.js";
import { kinetic } from "./kinetic/index.js";
import { shaderCache } from "./shader-cache/index.js";
import { textureBounds } from "./texture-bounds/index.js";

const films: readonly CompositionDefinition[] = [
  kinetic,
  insideGraph,
  textureBounds,
  shaderCache,
  direction,
];

function length(film: CompositionDefinition): number {
  const frames = film.template.timeline?.duration_frames;
  if (frames === undefined) throw new Error(`Film \`${film.name}\` has no duration.`);
  return frames;
}

/** The films back to back, each a clip that counts its frames from its own start. */
export function createReel(): Composition {
  let start = 0;
  const clips = films.map((film) => {
    const duration = length(film);
    const clip = film.clip({ start, duration });
    start += duration;
    return clip;
  });
  return new Composition({
    metadata: { name: "Lumen explainers" },
    renderSettings: { width: 1920, height: 1080 },
    timeline: { fps: 30, duration_frames: start },
  }).addOutput(n.raster_multimerge({ layers: clips }));
}
