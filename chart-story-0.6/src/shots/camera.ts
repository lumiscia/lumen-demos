import { GAP, numeralWidth, PITCH, type Chart } from "../lib/chart.js";
import { H, W } from "../theme.js";
import { SWEEP, SWEEP_EASE, beat } from "../timing.js";
import type { CameraPlan } from "../components/camera.js";

/**
 * The camera, framed from the chart: close on the short bars as they land, pulled back as the
 * leader runs away until the whole chart shows, then along the leader to its number and in on it.
 */
export function plan(chart: Chart): CameraPlan {
  const { leader, runnerUp, middle } = chart;
  const runnerEnd = runnerUp.length + GAP + numeralWidth(runnerUp.fps);
  const end = leader.length + GAP + numeralWidth(leader.fps);

  const open = { x: runnerEnd / 2 + 50, zoom: 1.7 };
  const wide = {
    x: end / 2,
    zoom: Math.min((W - 220) / (end + 120), (H - 260) / (chart.span + PITCH + 160)),
  };
  const close = {
    x: leader.length + GAP + numeralWidth(leader.fps) * 0.3,
    y: leader.y - 16,
    zoom: (0.44 * H) / numeralWidth(leader.fps),
  };
  /** A slow push in on the leader's number, from inside the sweep and still under way on the last frame. */
  const drift = 0.25 * close.zoom;
  /** A slow push across the whole chart while the leader's count settles, before the sweep. */
  const settle = { start: beat(3.5), frames: SWEEP.start + 20 - beat(3.5) };
  const glide = 90;
  const push = 0.06 * wide.zoom;

  return {
    x: [
      open.x,
      [
        { by: (wide.x - open.x) * 0.3, start: 0, frames: beat(4.5), ease: "in_out_sine" },
        { by: (wide.x - open.x) * 0.7, start: beat(1.5), frames: beat(4.5) },
        { by: glide, ...settle, ease: "in_out_sine" },
        {
          by: close.x - wide.x - glide,
          start: SWEEP.start,
          frames: SWEEP.frames,
          ease: SWEEP_EASE,
        },
        { by: 26, start: SWEEP.start + SWEEP.frames, frames: beat(4.5), ease: "linear" },
      ],
    ],
    y: [
      middle,
      [
        { by: -18, start: 0, frames: beat(5), ease: "in_out_sine" },
        { by: close.y - middle + 18, start: SWEEP.start + 6, frames: SWEEP.frames + 4 },
      ],
    ],
    rotate: [
      -11,
      [
        { by: 4.2, start: 0, frames: beat(6), ease: "in_out_sine" },
        { by: 10.4, start: SWEEP.start + 4, frames: SWEEP.frames + 6 },
        { by: 1.6, start: SWEEP.start + SWEEP.frames, frames: beat(4.5), ease: "linear" },
      ],
    ],
    zoom: [
      open.zoom,
      [
        { by: wide.zoom - open.zoom, start: beat(1.25), frames: beat(4.25) },
        { by: push, ...settle, ease: "in_out_sine" },
        { by: close.zoom - wide.zoom - push, start: SWEEP.start + 4, frames: SWEEP.frames + 4 },
        { by: drift, start: SWEEP.start + SWEEP.frames - 30, frames: 180, ease: "in_out_sine" },
      ],
    ],
  };
}
