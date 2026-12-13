import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import type { Raster } from "../components/draw.js";
import { pop, shown } from "../components/motion.js";
import { AD, INK, SANS, WHITE } from "../theme.js";
import { CUE } from "../timing.js";
import type { AdProps } from "./props.js";

const TOP = 50;
const LINE = 46;

/** The hook in TikTok's white text box, over her hair and clear of her face. */
export function hook({ hook }: AdProps): Raster {
  const scale = pop(0.86, CUE.hook, 9);
  return n.text({
    content: hook,
    font_family: SANS,
    font_weight: 650,
    font_size: 36,
    line_height: LINE,
    letter_spacing: -0.2,
    color: INK,
    highlight: { paint: WHITE, padding: [13, 6], radius: 9 },
    max_width: AD.width - 72,
    max_lines: 2,
    fit: "shrink",
    alignment_horizontal: "center",
    position: [AD.width / 2, TOP],
    anchor: [0, LINE],
    scale: e.vec2(scale, scale),
    opacity: shown(CUE.hook, 4),
  });
}
