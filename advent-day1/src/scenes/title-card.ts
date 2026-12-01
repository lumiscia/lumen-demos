import { nodes as n, tween, vec2 } from "@lumiscia/lumen-sdk";

import type { Raster } from "../lib/draw.js";
import { H, SANS, TEXT, W } from "../theme.js";
import { TITLE } from "../timing.js";

/** "rendered with lumiscia", centred, easing in a touch as it fades out after a second. */
export function titleCard(): Raster {
  const end = TITLE.hold + TITLE.fade;
  const scale = tween(1, 1.04, 0, end);
  const card = n.text({
    content: "rendered with lumiscia",
    font_family: SANS,
    font_weight: 500,
    font_size: 64,
    letter_spacing: -0.5,
    color: TEXT,
    alignment_horizontal: "center",
    alignment_vertical: "middle",
    position: [W / 2, H / 2],
    scale: vec2(scale, scale),
    opacity: tween(1, 0, TITLE.hold, TITLE.fade),
  });
  return n.clip({ start: 0, duration: end, source: card });
}
