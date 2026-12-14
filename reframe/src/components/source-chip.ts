import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import type { Raster } from "../lib/draw.js";
import { SOURCE, SOURCE_NAME } from "../assets.js";
import { MONO, WHITE } from "../theme.js";
import { CHIP } from "../timing.js";

/** The source's name and size, on the clip while it fills the frame. */
export const sourceChip = (): Raster =>
  n.text({
    content: e.concat(SOURCE_NAME, "  ·  ", e.format(SOURCE.width), "×", e.format(SOURCE.height)),
    font_family: MONO,
    font_size: 22,
    color: WHITE,
    highlight: { paint: "#00000080", padding: [16, 10], radius: 10 },
    position: [56, 56],
    opacity: e
      .tween(1, 0, CHIP.hide, 10, "out_cubic")
      .add(e.tween(0, 1, CHIP.show, 8, "out_cubic")),
  });
