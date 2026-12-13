import { expressions as e, nodes as n, type Expr } from "@lumiscia/lumen-shared";

import { CLIP } from "../clip.js";
import type { Raster } from "../lib/raster.js";
import { H, W } from "../theme.js";
import { CHUNKS } from "../transcript.js";

/** How far a punch-in zooms. */
const PUNCH = 0.12;
/** How much further it creeps in while its chunk is on screen. */
const CREEP = 0.02;
/** The scale at which the clip covers the frame. */
const COVER = e.expr<number>`max(${W} / ${CLIP.source.width}, ${H} / ${CLIP.source.height})`;

/** 1 at rest; each punched chunk snaps in, creeps closer and eases back out as it leaves. */
function zoom(): Expr<number> {
  const punches = CHUNKS.filter((chunk) => chunk.punch).flatMap((chunk) => [
    e.key(chunk.start - 1, 1, "out_expo"),
    e.key(chunk.start + 4, 1 + PUNCH),
    e.key(chunk.end - 4, 1 + PUNCH + CREEP, "in_out_cubic"),
    e.key(chunk.end + 6, 1),
  ]);
  return e.keyframes(e.frame, e.key(0, 1), ...punches);
}

/** The clip covering the frame, zooming about her face on the punched chunks. */
export function footage(): Raster {
  const [faceX, faceY] = CLIP.face;
  const scale = zoom().mul(COVER);
  return n.transform({
    custom_pivot: true,
    pivot_x: faceX,
    pivot_y: faceY,
    scale_x: scale,
    scale_y: scale,
    // Keeps her face where covering the frame puts it.
    translate_x: COVER.sub(1).mul(faceX),
    translate_y: COVER.sub(1).mul(faceY),
    source: n.media_in({
      source: CLIP.source,
      range_start_frame: CLIP.source.fps.mul(CLIP.lead),
    }),
  });
}
