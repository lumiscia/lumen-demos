import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import type { Raster } from "../lib/draw.js";
import type { Shot } from "../shots.js";

/**
 * A shot on screen from its start until `end`, and nothing decoded outside that. Its footage
 * pushes in about the pivot and drifts, eased over the whole time it shows.
 */
export function footage(shot: Shot, end: number): Raster {
  const frames = end - shot.start;
  const video = n.media_in({ source: shot.footage });
  const graded = shot.exposure ? n.exposure({ exposure: shot.exposure, source: video }) : video;
  // Inside the clip, frames count from the shot's start.
  const t = e.tween(0, 1, 0, frames, "in_out_sine");
  const scale = e.lerp(shot.scale[0], shot.scale[1], t);
  return n.clip({
    start_frame: shot.start,
    range_end_frame: frames,
    source: n.transform({
      custom_pivot: true,
      pivot_x: shot.pivot[0],
      pivot_y: shot.pivot[1],
      scale_x: scale,
      scale_y: scale,
      translate_x: shot.drift ? e.lerp(shot.drift[0], shot.drift[1], t) : 0,
      source: graded,
    }),
  });
}
