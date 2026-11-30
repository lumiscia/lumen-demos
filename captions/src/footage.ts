import { ease, frame, nodes as n, tween, type Expr, type NodeValue } from "@lumiscia/lumen-shared";

import { CLIP, H, W } from "./theme.js";
import { chunkEnd, TRANSCRIPT } from "./transcript.js";

export type Layer = NodeValue<"raster">;

/** How far a punch-in zooms, toward her face. */
const PUNCH = 0.12;
const FACE: readonly [number, number] = [360, 450];
const COVER = Math.max(W / CLIP.width, H / CLIP.height);

/** 1 at rest, 1 + PUNCH while a punched chunk is on screen. */
function zoom(): Expr<number> {
  let scale = frame.mul(0).add(1);
  TRANSCRIPT.chunks.forEach((chunk, i) => {
    if (!chunk.punch) return;
    scale = scale
      .add(tween(0, PUNCH, chunk.words[0]!.at - 1, 5, ease.outExpo))
      .sub(tween(0, PUNCH, chunkEnd(i) - 4, 10, ease.inOutCubic));
  });
  return scale;
}

/** The clip, covering the frame and zooming on the punched chunks. */
export function footage(): Layer {
  const clip = n.media_in({ kind: "video", source: CLIP.source, range_start: CLIP.lead });
  const scale = zoom().mul(COVER);
  return n.transform({
    custom_pivot: true,
    pivot_x: 0,
    pivot_y: 0,
    scale_x: scale,
    scale_y: scale,
    translate_x: scale.mul(-FACE[0]).add(FACE[0] * COVER),
    translate_y: scale.mul(-FACE[1]).add(FACE[1] * COVER),
    source: clip,
  });
}
