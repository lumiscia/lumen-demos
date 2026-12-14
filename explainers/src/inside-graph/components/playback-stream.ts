import { expressions as e } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { rect, type Drawing } from "../../lib/draw.js";
import { plus } from "../../lib/num.js";
import { palette } from "../../theme.js";
import { along, blip } from "../lib/motion.js";
import { beats, frameCount } from "../timing.js";
import { square } from "./artwork.js";

/** Seconds a slice takes to travel from the timeline into the square. */
const travel = 0.7;
export const streamEnd = beats.collapse - travel;

/** Second at which frame `index` leaves the timeline as the film plays. */
export const playbackTime = (index: number) =>
  beats.play + ((streamEnd - beats.play) * index) / frameCount;

/** The square's swell each time a slice lands in it. */
export function playbackPulse() {
  return plus(
    1,
    ...Array.from({ length: frameCount }, (_, index) =>
      blip(playbackTime(index) + travel - 0.08, 0.2, 0.035),
    ),
  );
}

/** Encoded slices travel around the frame edge and resolve into the playing square. */
export function playbackStream(): Drawing[] {
  const target = [square.x * 2 + square.size, square.y * 2 + square.size] as const;
  return Array.from({ length: frameCount }, (_, index) => {
    const start = playbackTime(index);
    const route = along(
      [[index * 120 + 4, 1052], [1888, 1052], [1888, target[1]], target],
      start,
      start + travel,
    );
    return rect(
      { width: 12, height: index % 5 === 0 ? 24 : 12, position: e.vec2(route.x, route.y) },
      { fill: palette.orange, opacity: between(e.sec(start), e.sec(start + travel)) },
    );
  });
}
