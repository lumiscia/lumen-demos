import { expressions as e, type Num } from "@lumiscia/lumen-shared";
import { sprite } from "../components/arcade-art.js";
import { framesPerBeat } from "../timing.js";

export const jumpBeats = 2;
export const crest = jumpBeats / 2;
export const peak = 98;
export const scrollSpeed = 120; // pixels per beat relative to the rings
const curvature = 70.8;

export function swim(frame: Num) {
  const beat = e.num(frame).div(framesPerBeat);
  return { age: e.mod(beat, jumpBeats), x: beat.mul(5.04).add(115.7) };
}

export function dolphin(frame: Num) {
  const { age, x } = swim(frame);
  const t = age.sub(crest);
  const y = t.mul(t).mul(curvature).add(peak);
  // Point the nose along the tangent of the jump.
  const slope = t.mul((2 * curvature) / scrollSpeed);
  return sprite("media/arcade/dolphin.png", x, y, {
    scale_x: 2.64,
    scale_y: 2.64,
    rotate: e.atan2(slope, 1).mul(180 / Math.PI),
  });
}
