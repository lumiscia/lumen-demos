import { nodes as n } from "@lumiscia/lumen-shared";

import type { Cut } from "../cuts.js";
import { stack, type Raster } from "../lib/draw.js";
import { overlayOpacity } from "../lib/motion.js";
import { MONO, MUTED } from "../theme.js";
import { OVERLAYS } from "../timing.js";

/** A cut's overlay and its label on the ground below, fading in once it lands. */
export function cutOverlay(cut: Cut): Raster {
  const enter = OVERLAYS.show + cut.lag;
  const { window } = cut;
  const label = n.text({
    content: cut.label,
    font_family: MONO,
    font_size: 30,
    color: MUTED,
    position: [window.x, window.y + window.h + 22],
  });
  return n.opacity({
    opacity: overlayOpacity(enter),
    source: stack(cut.overlay(window, enter), label),
  });
}
