import { expressions as e } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import type { Drawing } from "../../lib/draw.js";
import { plus, times } from "../../lib/num.js";
import { angleAt, heroSquare, imprint, paper, words } from "../components/artwork.js";
import { targetPose } from "../lib/layout.js";
import { blend, type Pose } from "../lib/pose.js";
import {
  conveyed,
  conveyor,
  consumed,
  encoderX,
  finished,
  keyframe,
  rendered,
  slot,
} from "../lib/schedule.js";
import { beats, frameCount } from "../timing.js";

const floor = 850;
const lane = 472;

function drop(index: number): number {
  return beats.readback + 0.5 + index * 0.28;
}

/** Each finished frame leaves the render target, is read back below, and rides into the encoder. */
function frame(index: number): Drawing[] {
  const render = rendered[index];
  const born = render ? finished(render) : beats.readback + 3;
  const parked: Pose = { x: slot(index), y: floor, scale: 0.25 };
  const stacked: Pose = { x: 70 + index * 14, y: 360 + index * 18, scale: 0.4 };
  const pose = render
    ? blend(
        blend(targetPose, stacked, e.tween(0, 1, e.sec(born), e.sec(0.45), "in_out_cubic")),
        parked,
        e.tween(0, 1, e.sec(drop(index)), e.sec(0.55), "in_out_cubic"),
      )
    : parked;
  const moving: Pose = {
    x: plus(pose.x, conveyor()),
    y: plus(
      pose.y,
      e.tween(0, lane - floor, e.sec(beats.encode - 0.6), e.sec(0.6), "in_out_cubic"),
    ),
    scale: pose.scale,
  };
  const visible = between(e.sec(born), e.sec(consumed(index) + 0.2));
  const angle = angleAt(render ? born : 25 + index * 0.45);
  // Between keyframes only the square changes, so the rest of the frame thins out on its way in.
  const near = conveyed(encoderX - 420 - slot(index));
  const still = keyframe(index)
    ? visible
    : times(visible, e.tween(0, 1, e.sec(near), e.sec(0.5), "out_cubic").mul(-0.82).add(1));
  return [
    paper(moving, still),
    words(moving, { opacity: still }),
    heroSquare(moving, { opacity: visible, angle }),
    imprint(moving, { opacity: still }),
  ];
}

export function frames(): Drawing[] {
  return Array.from({ length: frameCount }, (_, index) => frame(index)).flat();
}
