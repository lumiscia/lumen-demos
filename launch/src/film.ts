import { Composition, ease, frame, key, keyframes, nodes as n } from "@lumiscia/lumen-sdk";
import { paperFinish } from "./components/paper.js";
import { CLEAN, EDIT, FRAMES } from "./edit.js";
import { nonEmpty } from "./lib/keys.js";
import { FPS, H, RELEASE, W } from "./theme.js";

/**
 * The whole film: a switch shows one cut at a time, each a clip of its shot, so the cuts off
 * screen cost nothing. Paper fibre lies over the cut-paper shots.
 */
export function createFilm(): Composition {
  const cuts = EDIT.map(({ shot, start, length, from }) =>
    shot.clip({ start, duration: length, offset: from }),
  );
  const onScreen = keyframes(
    frame,
    ease.hold,
    ...nonEmpty(EDIT.map(({ start }, k) => key(start, k))),
  );
  const paper = keyframes(
    frame,
    ease.hold,
    ...nonEmpty(EDIT.map(({ start, shot }) => key(start, CLEAN.has(shot) ? 0 : 1))),
  );
  const film = n.switch({ layers: cuts, selected_layer: onScreen });
  return new Composition({
    metadata: {
      name: "Launch film",
      description: `${(FRAMES / FPS).toFixed(1)}-second launch film for Lumen ${RELEASE}, in cut paper.`,
    },
    renderSettings: { width: W, height: H },
    timeline: { fps: FPS, durationFrames: FRAMES },
  }).addOutput(paperFinish(film, paper));
}
