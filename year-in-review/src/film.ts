import { Composition, frame, nodes as n, when } from "@lumiscia/lumen-shared";

import { finish } from "./components/finish.js";
import { measurer } from "./components/measure.js";
import type { Layer } from "./components/type.js";
import { RECAP } from "./recap.js";
import { backdrop } from "./shots/backdrop.js";
import { LENS } from "./shots/camera.js";
import type { Context, Shot } from "./shots/shot.js";
import { tally } from "./shots/tally.js";
import { top } from "./shots/top.js";
import { year } from "./shots/year.js";
import { FPS, FRAMES, H, W } from "./theme.js";

const EMPTY = n.background({ paint: "#00000000" });

/** A shot's layers, drawn only in the frames it can be seen in. */
const shown = (shot: Shot): Layer =>
  n.switch({
    selected_layer: when(frame.gte(shot.from).and(frame.lt(shot.to)), 1, 0),
    layers: [EMPTY, n.raster_multimerge({ layers: shot.layers })],
  });

export function createFilm(): Composition {
  const composition = new Composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Year in review",
      description: "A year-in-review recap card laid out from one row of data.",
    },
  });
  for (const definition of LENS.functions) composition.addFunction(definition);
  const context: Context = { lens: LENS, measure: measurer(composition), recap: RECAP };
  const shots = [year(context), tally(context), top(context)];
  const picture = n.raster_multimerge({ layers: [backdrop(LENS), ...shots.map(shown)] });
  return composition.addOutput(finish(picture, LENS));
}
