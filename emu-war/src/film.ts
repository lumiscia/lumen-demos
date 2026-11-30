import { Composition, frame, nodes as n, when } from "@lumiscia/lumen-shared";

import { captions } from "./captions.js";
import { stack, type Layer } from "./ink.js";
import { CUTS } from "./script.js";
import { army } from "./shots/army.js";
import { flock } from "./shots/flock.js";
import { retreat } from "./shots/retreat.js";
import { scatter } from "./shots/scatter.js";
import { FPS, FRAMES, H, W } from "./theme.js";

/** A soft darkening toward the corners, over footage and figures alike. */
const vignette = (): Layer =>
  n.shape({
    geometry_kind: "rectangle",
    width: W,
    height: H,
    fill_paint: {
      type: "radial",
      center: [0.5, 0.45],
      radius: [0.85, 0.62],
      stops: [
        [0.55, "#00000000"],
        [1, "#1A0E0566"],
      ],
    },
  });

export function createFilm(): Composition {
  const composition = new Composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "The Great Emu War",
      description:
        "A stick-figure history short: in 1932 Australia's army fought the emus of Western Australia, and lost.",
    },
  });
  const shot = when(frame.gte(CUTS.army), 1, 0)
    .add(when(frame.gte(CUTS.scatter), 1, 0))
    .add(when(frame.gte(CUTS.retreat), 1, 0));
  const film = n.switch({ selected_layer: shot, layers: [flock(), army(), scatter(), retreat()] });
  return composition.addOutput(stack(film, vignette(), captions()));
}
