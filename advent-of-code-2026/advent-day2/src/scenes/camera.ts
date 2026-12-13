import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import type { Scene } from "../lib/nodes.js";
import { progressAt, trackAt, type Point } from "../layout.js";
import { FRAMES, JUMPS } from "../timing.js";

const RAD = Math.PI / 180;

/** `sample` averaged around frame `f` under a bell `sigma` frames wide, so it has no corners. */
function smoothed(sample: (f: number) => number, f: number, sigma: number): number {
  let [total, weight] = [0, 0];
  for (let k = -3 * sigma; k <= 3 * sigma; k += 2) {
    const w = Math.exp((-k * k) / (2 * sigma * sigma));
    total += sample(f + k) * w;
    weight += w;
  }
  return total / weight;
}

/** How many waypoints the jump under way on frame `f` covers, or the one just before or after. */
function reach(f: number): number {
  const loop = ((f % FRAMES) + FRAMES) % FRAMES;
  const jump = JUMPS.find(({ at, frames }) => loop >= at - 40 && loop < at + frames + 10);
  return jump ? jump.to - jump.from : 1;
}

interface View {
  readonly eye: Point;
  readonly target: Point;
}

/** The camera in front of the track, looking a little ahead of the robot and drawing back for long hops. */
function view(f: number): View {
  const along = smoothed(progressAt, f, 22);
  const back = 11.2 + 0.95 * smoothed(reach, f, 26);
  const swing = Math.sin((2 * Math.PI * f) / FRAMES);
  const azimuth = (8 + 6 * swing) * RAD;
  const elevation = (10.5 - 1.5 * swing) * RAD;
  const [x, z] = trackAt(along);
  const target: Point = [x + 0.8, 1.8, z * 0.5];
  return {
    target,
    eye: [
      target[0] + back * Math.sin(azimuth) * Math.cos(elevation),
      target[1] + back * Math.sin(elevation),
      target[2] + back * Math.cos(azimuth) * Math.cos(elevation),
    ],
  };
}

export function camera(): Scene {
  // Sampled past both ends, so the curve runs through the loop's seam at full speed.
  const span = { start: -8, end: FRAMES + 8, step: 4 };
  const follow = (part: keyof View) =>
    e.sampled_keys((f): [number, number, number] => [...view(f)[part]], span);
  return n.camera_3d({
    position: follow("eye"),
    look_at: true,
    target: follow("target"),
    fov: 32,
    near: 0.5,
    far: 220,
  });
}
