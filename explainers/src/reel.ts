import { composition, nodes as n } from "@lumiscia/lumen-shared";
import type { CompositionDefinition } from "@lumiscia/lumen-shared";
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
  if (typeof frames !== "number") throw new Error(`Film \`${film.name}\` has no duration.`);
  return frames;
}

/** The films back to back, each a clip that counts its frames from its own start. */
export function reel() {
  let start_frame = 0;
  const clips = films.map((film) => {
    const clip = film.clip({ start_frame });
    start_frame += lengthOf(film);
    return clip;
  });
  return composition({
    metadata: { name: "Lumen explainers" },
    render_settings: canvas,
    timeline: { fps: 30, duration_frames: start_frame },
    compositions: films,
    root: n.multimerge({ layers: clips }),
  });
}
