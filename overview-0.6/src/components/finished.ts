import { frame, key, keyframes, nodes as n, type Expr, type Key } from "@lumiscia/lumen-shared";

import { form } from "../lib/forms.js";
import { clock, hits, type Clock } from "../timing.js";
import type { Layer, Raster } from "./layers.js";
import { stages, type Stages } from "./picture.js";

// Where the picture sits when it shares the frame with a headline.
export const PX = 1400;
export const PY = 540;
// How far the picture has come toward the camera by the end of the bar it has to itself.
export const NEAR = 1.18;
export const PUSH = 1.08;

/** The bars the finished picture is on screen for: it keeps one motion across all of them. */
const RUN = clock(10 * 16, 6 * 16);
const ORDER = [4, 3, 6, 2, 5, 0, 7, 1];
/** Frames a change of form takes. */
const TURN = 8;

/** It takes a new form on the hard hits inside a bar and never on a bar line, so a cut can't hide one. */
const CHANGES = (() => {
  let last = -100;
  return hits(RUN, 8)
    .filter((hit) => {
      const taken = hit.six % 16 !== 0 && hit.frame - last >= 12;
      last = taken ? hit.frame : last;
      return taken;
    })
    .map((hit) => hit.frame);
})();

function shape(index: number): string {
  return form(ORDER[index % ORDER.length] ?? 0);
}

/** The picture's outline over a shot that starts `phase` frames into the run. */
function outline(phase: number, frames: number): Expr<string> {
  const keys: Expr<Key<string>>[] = [];
  let first = 0;
  CHANGES.forEach((at, i) => {
    if (at + TURN <= phase) {
      first = i + 1;
    } else if (at < phase + frames) {
      keys.push(
        key(at - phase, shape(i), "out_expo"),
        key(at - phase + TURN, shape(i + 1), "hold"),
      );
    }
  });
  return keyframes(frame, key(-100, shape(first), "hold"), ...keys);
}

/** The finished picture's stages about `(cx, cy)`, in the motion it has reached by the shot that `t` is the clock of. */
export function finishedStages(t: Clock, cx = PX, cy = PY): Stages {
  const phase = t.start - RUN.start;
  return stages({
    cx,
    cy,
    form: outline(phase, t.frames + 30),
    rotation: frame.add(phase).mul(0.45),
    scale: 0.96,
    shutter: 200,
    flow: 0.02,
    phase,
  });
}

/** The glow the finished picture is seen through. */
export function glowing(source: Raster): Layer {
  return n.glow({ threshold: 0.55, radius: 44, intensity: 0.4, source });
}

/** The picture at full quality, in the motion it has reached by the shot that `t` is the clock of. */
export function finished(t: Clock): Layer {
  return glowing(finishedStages(t).full);
}
