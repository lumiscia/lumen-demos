import { sec } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { plus, point } from "../../lib/num.js";
import { palette } from "../../theme.js";
import { along, blip } from "../lib/motion.js";
import { beats, FRAME_COUNT } from "../timing.js";
import { SQUARE } from "./artwork.js";
import { shape } from "./ink.js";

const travel = 0.7;
export const streamEnd = beats.collapse - travel;
export const playbackTime = (index: number) =>
  beats.play + ((streamEnd - beats.play) * index) / FRAME_COUNT;

/** The square's swell each time a slice lands in it. */
export const playbackPulse = () =>
  plus(
    1,
    ...Array.from({ length: FRAME_COUNT }, (_, index) =>
      blip(playbackTime(index) + travel - 0.08, 0.2, 0.035),
    ),
  );

/** Encoded slices travel around the frame edge and resolve into the playing square. */
export function playbackStream() {
  const target = [SQUARE.x * 2 + SQUARE.size, SQUARE.y * 2 + SQUARE.size] as const;
  return Array.from({ length: FRAME_COUNT }, (_, index) => {
    const start = playbackTime(index);
    const pose = along(
      [[index * 120 + 4, 1052], [1888, 1052], [1888, target[1]], target],
      start,
      start + travel,
    );
    return shape({
      width: 12,
      height: index % 5 === 0 ? 24 : 12,
      position: point(pose.x, pose.y),
      fill_paint: palette.orange,
      opacity: between(sec(start), sec(start + travel)),
      motion_blur: 90,
    });
  });
}
