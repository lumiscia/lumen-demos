import { frame, moves, type Expr } from "@lumiscia/lumen-shared";
import { FPS } from "../theme.js";
import { RAMP } from "../timing.js";

/** One speed ramp: the frame it peaks on, how long it runs, and the source frames it gains. */
export interface Ramp {
  readonly peak: number;
  readonly frames: number;
  readonly gain: number;
}

export interface Curve {
  /** Frame rate of the source video. */
  readonly fps: number;
  /** The source frame shown on the first frame. */
  readonly from: number;
  /** Playback speed outside the ramps, as a multiple of real time. */
  readonly slow: number;
  readonly ramps: readonly Ramp[];
}

/**
 * The source frame on screen as a smooth curve of time: `slow` playback plus, for each ramp, an
 * eased gain whose rate peaks on the ramp's middle frame and is zero at both ends.
 */
export function sourceFrame({ fps, from, slow, ramps }: Curve): Expr<number> {
  return moves(
    frame.mul((slow * fps) / FPS).add(from),
    ramps.map(({ peak, frames, gain }) => ({
      by: gain,
      start: peak - frames / 2,
      duration: frames,
      ease: RAMP,
    })),
  );
}

/** The frame for `time_remap` to evaluate a `media_in` at, so that it shows `sourceFrame`. */
export const remapFrame = (curve: Curve): Expr<number> => sourceFrame(curve).mul(FPS / curve.fps);
