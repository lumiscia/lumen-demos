import { nodes as n, expressions as e } from "@lumiscia/lumen-shared";
import { ramp } from "../../lib/clock.js";
import { rect, typeset, type Layer } from "../../lib/draw.js";
import { times } from "../../lib/num.js";
import { fonts, palette } from "../../theme.js";
import { allocatedFraction } from "../lib/envelope.js";

const track = { x: 470, y: 1004, width: 1360 } as const;
const label = { font_family: fonts.mono, font_size: 26 } as const;

/** Sum of the three allocations, including the one layer that falls back to full frame. */
export function meter(): Layer[] {
  const value = allocatedFraction.expr;
  return [
    typeset({ ...label, content: "TEXTURE AREA", position: [88, 988] }, { fill: palette.ink }),
    typeset({ ...label, content: "%", position: [386, 988] }, { fill: palette.ink }),
    rect(
      { position: [track.x, track.y + 6], width: track.width, height: 2 },
      { fill: palette.muted },
    ),
    rect(
      {
        position: [track.x, track.y],
        width: track.width,
        height: 14,
        scale: e.vec2(times(value, e.ease("out_cubic", ramp(0, 0.8))), 1),
      },
      { fill: palette.ink },
    ),
    // A `text` node, since the figure changes every frame; it is placed by its right edge.
    n.text({
      ...label,
      content: e.round(times(value, 100)),
      color: palette.ink,
      position: [380, 988],
      alignment_horizontal: "right",
    }),
  ];
}
