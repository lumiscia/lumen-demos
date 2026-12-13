import { composition, expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import { backdrop } from "./backdrop.js";
import { LENS } from "./camera.js";
import { finish } from "./components/finish.js";
import { clear, type Layer } from "./components/layers.js";
import { RECAP } from "./data.js";
import type { Context, Shot } from "./shots/shot.js";
import { tally } from "./shots/tally.js";
import { top } from "./shots/top.js";
import { year } from "./shots/year.js";
import { FONTS, FPS, FRAMES, H, W } from "./theme.js";

/** A shot's layers, drawn only in the frames it can be seen in. */
function shown(shot: Shot): Layer {
  return n.switch({
    selected_layer: e.when(e.frame.gte(shot.from).and(e.frame.lt(shot.to)), 1, 0),
    layers: [clear(), n.multimerge({ layers: shot.layers })],
  });
}

export function createFilm() {
  const context: Context = { lens: LENS, recap: RECAP };
  const shots = [year(context), tally(context), top(context)];
  const film = composition({
    assets: FONTS,
    timeline: { fps: FPS, duration_frames: FRAMES },
    render_settings: { width: W, height: H },
    metadata: {
      name: "Year in review",
      description: "A year-in-review recap card laid out from one typed row of data.",
    },
    root: finish(n.multimerge({ layers: [backdrop(LENS), ...shots.map(shown)] }), LENS),
  });
  for (const definition of LENS.functions) film.addFunction(definition);
  return film;
}
