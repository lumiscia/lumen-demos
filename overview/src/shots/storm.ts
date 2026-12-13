import { expressions as e } from "@lumiscia/lumen-shared";

import { cells } from "../components/cells.js";
import { NEAR, PUSH, PX, PY, finished } from "../components/finished.js";
import { black, pick, stack } from "../components/layers.js";
import { move } from "../components/motion.js";
import { screen } from "../components/screen.js";
import { pulse, stepped, steps } from "../lib/signals.js";
import { offsetOf } from "../lib/source.js";
import { LARGE, MEDIUM, SMALL, W } from "../theme.js";
import { every } from "../track.js";
import type { Shot } from "./shot.js";

interface Cut {
  readonly zoom: number;
  readonly turn: number;
  /** Which printing: 0 is the picture itself. */
  readonly look: number;
  readonly tile?: number;
  readonly roll?: number;
  readonly crush?: number;
  readonly melt?: number;
  readonly bits?: number;
}

// One row per sixteenth of the bar: how far in, how far round, which printing, and what breaks.
// Swapping a bright look for a dim one on every cut would flash, so the dim, printed looks come
// together, and after them the picture multiplies instead: many small copies keep any part of
// the frame about as bright from one cut to the next.
const STORM: readonly Cut[] = [
  { zoom: 1.0, turn: 0, look: 0 },
  { zoom: 1.25, turn: 0, look: 0, tile: 2 },
  { zoom: 1.25, turn: 90, look: 1 },
  { zoom: 1.6, turn: 90, look: 2 },
  { zoom: 1.6, turn: -45, look: 3 },
  { zoom: 2.1, turn: 180, look: 4, tile: 2 },
  { zoom: 2.1, turn: 180, look: 2, roll: 0.3 },
  { zoom: 2.8, turn: 30, look: 1, tile: 3 },
  { zoom: 1.6, turn: 30, look: 0, tile: 2 },
  { zoom: 1.6, turn: -90, look: 0, tile: 3 },
  { zoom: 2.0, turn: 60, look: 0, tile: 4, crush: 24 },
  { zoom: 2.0, turn: 60, look: 0, tile: 5, melt: 0.5 },
  { zoom: 2.4, turn: 0, look: 0, tile: 6 },
  { zoom: 2.4, turn: 135, look: 0, tile: 8, crush: 40 },
  { zoom: 3.0, turn: 135, look: 0, tile: 10, melt: 0.6 },
  { zoom: 3.0, turn: 0, look: 0, tile: 12, bits: 1 },
];

/** Over the drum roll the picture is cut on every sixteenth: nearer, turned, printed and broken. */
export const storm: Shot = {
  name: "storm",
  sixteenths: 16,
  build(t, source) {
    const cuts = every(t, 1);
    const row = (value: (cut: Cut) => number) => steps(cuts, STORM.map(value));
    const subject = move(finished(t), {
      pivot: [PX, PY],
      x: W / 2 - PX,
      scale: row((cut) => cut.zoom * NEAR * PUSH),
      rotate: row((cut) => cut.turn),
      blur: 180,
    });
    const looks = pick(
      row((cut) => cut.look),
      subject,
      cells(subject, {
        source,
        size: MEDIUM,
        offset: offsetOf(source, '"type":"glow"'),
        gain: 1.4,
      }),
      cells(subject, { source, size: MEDIUM, dots: 1, gain: 1.4 }),
      cells(subject, {
        source,
        size: LARGE,
        offset: offsetOf(source, '"type":"path_2d"'),
        gain: 1.6,
      }),
      cells(subject, {
        source,
        size: SMALL,
        offset: offsetOf(source, '"type":"merge"'),
        gain: 1.3,
      }),
    );
    const tiles = row((cut) => cut.tile ?? 1);
    return screen(stack(black(), looks), {
      tile: e.vec2(tiles, tiles),
      melt: row((cut) => cut.melt ?? 0),
      bits: row((cut) => cut.bits ?? 0),
      crush: row((cut) => cut.crush ?? 0),
      roll: row((cut) => cut.roll ?? 0),
      split: pulse(cuts, 4, 12).add(4),
      scan: 0.08,
      seed: stepped(2),
    });
  },
};
