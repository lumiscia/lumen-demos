import { Composition, defineComposition, frame, key, keyframes } from "@lumiscia/lumen-shared";
import { finish } from "./components/finish.js";
import { stack } from "./components/layers.js";
import { bowl } from "./shots/bowl.js";
import { crocus } from "./shots/crocus.js";
import { front } from "./shots/front.js";
import type { Shot } from "./shots/shot.js";
import { BAR, FPS, FRAMES, H, W } from "./theme.js";
import { CROP, SMOOTH } from "./timing.js";

/** The passages in order; each arrives inside the one before and grows over it. */
const EDIT: readonly Shot[] = [bowl, front, crocus];

export function createFilm(): Composition {
  const clips = EDIT.map(({ name, passage, build }) =>
    defineComposition({ name, duration: passage.end - passage.start, build }).clip({
      start: passage.start,
    }),
  );
  const [first, ...rest] = CROP.map(([at, side]) => key(at, side, SMOOTH));
  if (first === undefined) throw new Error("The crop needs at least one key.");
  return new Composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Velocity",
      description: "Skate footage speed-ramped on a 150 BPM grid.",
    },
  }).addOutput(finish(stack(...clips), keyframes(frame, first, ...rest), BAR));
}
