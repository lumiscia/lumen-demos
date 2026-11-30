import { ease, frame, key, keyframes, nodes as n, type Expr } from "@lumiscia/lumen-sdk";

import { CLIP } from "../clip.js";
import type { Raster } from "../lib/raster.js";
import { H, W } from "../theme.js";
import { CHUNKS } from "../transcript.js";

/** How far a punch-in zooms. */
const PUNCH = 0.12;
/** How much further it creeps in while its chunk is on screen. */
const CREEP = 0.02;
const COVER = Math.max(W / CLIP.width, H / CLIP.height);

/** 1 at rest; each punched chunk snaps in, creeps closer and eases back out as it leaves. */
function zoom(): Expr<number> {
  const punches = CHUNKS.filter((chunk) => chunk.punch).flatMap((chunk) => [
    key(chunk.start - 1, 1, ease.outExpo),
    key(chunk.start + 4, 1 + PUNCH),
    key(chunk.end - 4, 1 + PUNCH + CREEP, ease.inOutCubic),
    key(chunk.end + 6, 1),
  ]);
  return keyframes(frame, key(0, 1), ...punches);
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
    translate_x: faceX * (COVER - 1),
    translate_y: faceY * (COVER - 1),
    source: n.media_in({ kind: "video", source: CLIP.source, range_start: CLIP.lead }),
  });
}
