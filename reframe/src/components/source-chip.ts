import { ease, nodes as n, tween } from "@lumiscia/lumen-sdk";

import type { Raster } from "../lib/draw.js";
import { SOURCE } from "../source.js";
import { MONO, WHITE } from "../theme.js";
import { CHIP } from "../timing.js";

/** The source's name and size, on the clip while it fills the frame. */
export const sourceChip = (): Raster =>
  n.text({
    content: `${SOURCE.name}  ·  ${SOURCE.width}×${SOURCE.height}`,
    font_family: MONO,
    font_size: 22,
    color: WHITE,
    highlight: { paint: "#00000080", padding: [16, 10], radius: 10 },
    position: [56, 56],
    opacity: tween(1, 0, CHIP.hide, 10, ease.outCubic).add(
      tween(0, 1, CHIP.show, 8, ease.outCubic),
    ),
  });
