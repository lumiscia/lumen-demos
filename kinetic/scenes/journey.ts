import type { Composition } from "@lumiscia/lumen-shared";
import { palette } from "../../src/shared/design/palette.js";
import { fullStop } from "../motifs/stop.js";
import { gathering, ripple } from "../motifs/ripple.js";
import { beats, stage, timing } from "../timing.js";
import { feelingStop } from "./feeling.js";
import { goStop } from "./round.js";

const [cx, cy] = stage.center;
const waveStop = [1590, stage.line - stage.stop] as const;
const launch = Math.round(beats.surge + (waveStop[0] / 80) * 0.75);

/** The one full stop every movement follows, from splash to orbit and back to the centre. */
export function journey(composition: Composition) {
  return fullStop(
    composition,
    [
      {
        poses: [
          [0, cx, cy, 1, 0],
          [5, cx, cy - 28, 1.15, 0],
          [beats.splash, cx, stage.line - stage.stop, 0.8, 0],
          [24, 1240, -80, 1, 0],
          [beats.waveStop - 10, waveStop[0], -80, 1, 0],
          [beats.waveStop, ...waveStop, 1, 0],
          [beats.waveStop + 4, waveStop[0], waveStop[1] - 20, 1, 0],
          [beats.waveStop + 8, ...waveStop, 1, 0],
          [launch, ...waveStop, 1, 0],
          [launch + 10, 1580, 250, 1.15, 0],
          [beats.feelingStop, ...feelingStop, 1, 0],
          [beats.feelingStop + 4, feelingStop[0], feelingStop[1] - 16, 1, 0],
          [beats.feelingStop + 8, ...feelingStop, 1, 0],
          [beats.gather, ...feelingStop, 1, 0],
          [beats.gather + 8, ...feelingStop, 1.8, 0],
          [beats.dash, feelingStop[0] - 10, feelingStop[1], 1.2, 0],
          [beats.dash + 14, -90, 560, 1, 0],
          [beats.round + 4, -90, 560, 1, 0],
          [beats.goStop, ...goStop, 1, 0],
          [beats.goStop + 4, goStop[0], goStop[1] - 18, 1, 0],
          [beats.goStop + 8, ...goStop, 1, 0],
          [beats.spin, ...goStop, 1, 0],
        ],
      },
      {
        pivot: stage.center,
        poses: [
          [beats.spin, ...goStop, 1, 0],
          [beats.collapse, ...goStop, 1, 360],
          [beats.open, cx, cy, 1, 360],
        ],
      },
      {
        poses: [
          [beats.open, cx, cy, 1, 0],
          [beats.open + 6, cx, cy, 1.6, 0],
          [beats.open + 18, cx, cy, 0.92, 0],
          [beats.open + 26, cx, cy, 1, 0],
          [timing.frames, cx, cy, 1, 0],
        ],
      },
    ],
    stage.stop,
    palette.ink,
  );
}

export function impacts(composition: Composition) {
  return {
    paper: [
      ...ripple(composition, [cx, stage.line], beats.splash, palette.ink, 340),
      ...ripple(composition, waveStop, beats.waveStop, palette.ink),
    ],
    blue: ripple(composition, feelingStop, beats.feelingStop, palette.paper),
    orange: ripple(composition, goStop, beats.goStop, palette.ink),
    close: [
      ...ripple(composition, stage.center, beats.open + 8, palette.ink, 420),
      ...gathering(composition, stage.center, timing.frames, palette.ink),
    ],
  };
}
