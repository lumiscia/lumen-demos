import { palette } from "../../src/shared/design/palette.js";
import { along, blip, gate, sum, vector } from "../clock.js";
import { SQUARE } from "../frame/artwork.js";
import type { Drawing } from "../graph/drawing.js";
import { FRAME_COUNT, times } from "../timeline.js";

export const travel = 0.7;
export const streamEnd = times.collapse - travel;
export const playbackTime = (index: number) =>
  times.play + ((streamEnd - times.play) * index) / FRAME_COUNT;

export const playbackPulse = () =>
  sum(
    1,
    ...Array.from({ length: FRAME_COUNT }, (_, index) =>
      blip(playbackTime(index) + travel - 0.08, 0.2, 0.035),
    ),
  );

/** Encoded slices travel around the frame edge and resolve into the playing square. */
export function playbackStream(draw: Drawing): void {
  const target = [SQUARE.x * 2 + SQUARE.size, SQUARE.y * 2 + SQUARE.size] as const;
  for (let index = 0; index < FRAME_COUNT; index++) {
    const start = playbackTime(index);
    const pose = along(
      [[index * 120 + 4, 1052], [1888, 1052], [1888, target[1]], target],
      start,
      start + travel,
      "in_out_cubic",
    );
    draw.shape({
      width: 12,
      height: index % 5 === 0 ? 24 : 12,
      position: vector(pose.x, pose.y),
      fill_paint: palette.orange,
      opacity: gate(start, start + travel),
      motion_blur: 90,
    });
  }
}
