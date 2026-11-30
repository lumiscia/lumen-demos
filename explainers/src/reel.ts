import { Composition, nodes as n } from "@lumiscia/lumen-sdk";
import type { CompositionDefinition } from "@lumiscia/lumen-sdk";
import { insideGraph } from "./inside-graph/film.js";
import { makeRoom } from "./make-room/film.js";
import { roundWeGo } from "./round-we-go/film.js";
import { shaderCache } from "./shader-cache/film.js";
import { textureBounds } from "./texture-bounds/film.js";
import { canvas } from "./theme.js";

/** The five films in screening order. */
const films: readonly CompositionDefinition[] = [
  roundWeGo,
  insideGraph,
  textureBounds,
  shaderCache,
  makeRoom,
];

function lengthOf(film: CompositionDefinition): number {
  const frames = film.template.timeline?.duration_frames;
  if (frames === undefined) throw new Error(`Film \`${film.name}\` has no duration.`);
  return frames;
}

/** The films back to back, each a clip that counts its frames from its own start. */
export function reel(): Composition {
  let start = 0;
  const clips = films.map((film) => {
    const duration = lengthOf(film);
    const clip = film.clip({ start, duration });
    start += duration;
    return clip;
  });
  return new Composition({
    metadata: { name: "Lumen explainers" },
    renderSettings: canvas,
    timeline: { fps: 30, durationFrames: start },
  }).addOutput(n.raster_multimerge({ layers: clips }));
}
