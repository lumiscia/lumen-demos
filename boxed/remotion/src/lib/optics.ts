import { smoothstep } from "./math.js";
import { arcadeStart, boxStart, outroStart, reelEnd, shotBeats } from "../timing.js";

export const screenY = 663;
export const lensRange = { monitor: 48, reel: 64, finish: 64 };
export const channels = [0, 1, 2] as const;
export type Channel = (typeof channels)[number];

/** How close the frame is to a cut, from 1 on it to 0 a third of a beat away. */
export function cutKick(beat: number) {
  const nearest = Math.min(
    Math.max(Math.round(beat / shotBeats) * shotBeats, arcadeStart),
    reelEnd,
  );
  const distance = Math.min(
    Math.abs(beat - nearest),
    Math.abs(beat - boxStart),
    Math.abs(beat - (outroStart + 8)),
  );
  return 1 - smoothstep(0, 0.32, distance);
}

export const aberrationAt = (kick: number) => kick * 0.012 + 0.002;
export const finishMap = (aberration: number, channel: Channel) =>
  `maps/finish-${aberration.toFixed(6)}-${channel}.png`;
