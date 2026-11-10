import { frame, key, keyframes, type Expr, type Key } from "@lumiscia/lumen-shared";

import type { Ref, Stage } from "./kit.js";
import { FORMS, picture } from "./picture.js";
import { Clock } from "./track.js";

// Where the picture sits when it shares the frame with a headline.
export const PX = 1400;
export const PY = 540;

/** The bars the finished picture is on screen for: it keeps one motion across all of them. */
const RUN = new Clock(10 * 16, 6 * 16);
const ORDER = [4, 3, 6, 2, 5, 0, 7, 1];
/** Frames a change of form takes. */
const TURN = 8;

/** It takes a new form on the hard hits inside a bar and never on a bar line, so a cut can't hide one. */
const CHANGES = (() => {
  let last = -100;
  return RUN.hits(8)
    .filter((hit) => {
      const taken = hit.six % 16 !== 0 && hit.frame - last >= 12;
      last = taken ? hit.frame : last;
      return taken;
    })
    .map((hit) => hit.frame);
})();

function shape(index: number): string {
  return FORMS[ORDER[index % ORDER.length] ?? 0] ?? "";
}

/** The picture's outline over a shot that starts `phase` frames into the run. */
function form(phase: number, frames: number): Expr<string> {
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

/** The picture at full quality, in the motion it has reached by the shot that `t` is the clock of. */
export function finished(s: Stage, t: Clock): Ref {
  const phase = t.start - RUN.start;
  const subject = picture(s, {
    cx: PX,
    cy: PY,
    form: form(phase, t.frames + 30),
    rotation: frame.add(phase).mul(0.45),
    scale: 0.96,
    shutter: 200,
    flow: 0.02,
    phase,
  });
  return s.add({
    type: "glow",
    params: { threshold: 0.55, radius: 44, intensity: 0.4 },
    inputs: { source: subject },
  });
}
