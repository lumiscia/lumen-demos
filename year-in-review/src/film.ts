import { Composition, frame, nodes as n, when } from "@lumiscia/lumen-sdk";

import { backdrop } from "./backdrop.js";
import { LENS } from "./camera.js";
import { finish } from "./components/finish.js";
import { clear, type Layer } from "./components/layers.js";
import { measurer } from "./components/measure.js";
import { RECAP } from "./data.js";
import type { Context, Shot } from "./shots/shot.js";
import { tally } from "./shots/tally.js";
import { top } from "./shots/top.js";
import { year } from "./shots/year.js";
import { FPS, FRAMES, H, W } from "./theme.js";

/** A shot's layers, drawn only in the frames it can be seen in. */
function shown(shot: Shot): Layer {
  return n.switch({
    selected_layer: when(frame.gte(shot.from).and(frame.lt(shot.to)), 1, 0),
    layers: [clear(), n.raster_multimerge({ layers: shot.layers })],
  });
}

export function createFilm(): Composition {
  const composition = new Composition({
    timeline: { fps: FPS, durationFrames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Year in review",
      description: "A year-in-review recap card laid out from one typed row of data.",
    },
  });
  for (const definition of LENS.functions) composition.addFunction(definition);
  const context: Context = { lens: LENS, measure: measurer(composition), recap: RECAP };
  const shots = [year(context), tally(context), top(context)];
  const picture = n.raster_multimerge({ layers: [backdrop(LENS), ...shots.map(shown)] });
  return composition.addOutput(finish(picture, LENS));
}
