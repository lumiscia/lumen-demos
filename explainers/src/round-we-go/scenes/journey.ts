import type { Drawing } from "../../lib/draw.js";
import { palette } from "../../theme.js";
import { fullStop } from "../components/full-stop.js";
import { beats, duration, landings, stage, surgeAt } from "../timing.js";

const [cx, cy] = stage.center;
const { wave, feeling, go } = landings;
const launch = Math.round(surgeAt(wave[0]));

/** The one full stop every movement follows, from splash to orbit and back to the centre. */
export function journey(): Drawing[] {
  return fullStop(
    [
      {
        poses: [
          [0, cx, cy, 1, 0],
          [5, cx, cy - 28, 1.15, 0],
          [beats.splash, cx, stage.line - stage.stop, 0.8, 0],
          [24, 1240, -80, 1, 0],
          [beats.waveStop - 10, wave[0], -80, 1, 0],
          [beats.waveStop, ...wave, 1, 0],
          [beats.waveStop + 4, wave[0], wave[1] - 20, 1, 0],
          [beats.waveStop + 8, ...wave, 1, 0],
          [launch, ...wave, 1, 0],
          [launch + 10, 1580, 250, 1.15, 0],
          [beats.feelingStop, ...feeling, 1, 0],
          [beats.feelingStop + 4, feeling[0], feeling[1] - 16, 1, 0],
          [beats.feelingStop + 8, ...feeling, 1, 0],
          [beats.gather, ...feeling, 1, 0],
          [beats.gather + 8, ...feeling, 1.8, 0],
          [beats.dash, feeling[0] - 10, feeling[1], 1.2, 0],
          [beats.dash + 14, -90, 560, 1, 0],
          [beats.round + 4, -90, 560, 1, 0],
          [beats.goStop, ...go, 1, 0],
          [beats.goStop + 4, go[0], go[1] - 18, 1, 0],
          [beats.goStop + 8, ...go, 1, 0],
          [beats.spin, ...go, 1, 0],
        ],
      },
      {
        pivot: stage.center,
        poses: [
          [beats.spin, ...go, 1, 0],
          [beats.collapse, ...go, 1, 360],
          [beats.open, cx, cy, 1, 360],
        ],
      },
      {
        poses: [
          [beats.open, cx, cy, 1, 0],
          [beats.open + 6, cx, cy, 1.6, 0],
          [beats.open + 18, cx, cy, 0.92, 0],
          [beats.open + 26, cx, cy, 1, 0],
          [duration, cx, cy, 1, 0],
        ],
      },
    ],
    stage.stop,
    palette.ink,
  );
}
