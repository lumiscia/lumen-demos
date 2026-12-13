import {
  composition,
  expressions as e,
  nodes as n,
  type Composition,
} from "@lumiscia/lumen-shared";
import { paperFinish } from "./components/paper.js";
import { CLEAN, EDIT, FRAMES, SHOTS } from "./edit.js";
import { nonEmpty } from "./lib/keys.js";
import { FPS, H, RELEASE, W } from "./theme.js";

/**
 * The whole film: a switch shows one cut at a time, each a clip of its shot, so the cuts off
 * screen cost nothing. Paper fibre lies over the cut-paper shots.
 */
export function createFilm(): Composition {
  const cuts = EDIT.map(({ shot, start, length, from }) =>
    shot.clip({ start_frame: start, range_start_frame: from, range_end_frame: from + length }),
  );
  const onScreen = e.keyframes(
    e.frame,
    "hold",
    ...nonEmpty(EDIT.map(({ start }, k) => e.key(start, k))),
  );
  const paper = e.keyframes(
    e.frame,
    "hold",
    ...nonEmpty(EDIT.map(({ start, shot }) => e.key(start, CLEAN.has(shot) ? 0 : 1))),
  );
  const film = n.switch({ layers: cuts, selected_layer: onScreen });
  return composition({
    metadata: {
      name: "Launch film",
      description: `${(FRAMES / FPS).toFixed(1)}-second launch film for Lumen ${RELEASE}, in cut paper.`,
    },
    render_settings: { width: W, height: H },
    timeline: { fps: FPS, duration_frames: FRAMES },
    compositions: SHOTS,
    root: paperFinish(film, paper),
  });
}
