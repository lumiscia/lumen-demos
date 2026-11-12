import { nodes as n } from "@lumiscia/lumen-shared";
import type { HexColor, Num, NodeProps } from "@lumiscia/lumen-shared";
import { point } from "../../lib/num.js";
import { fonts, palette } from "../../theme.js";

/** This film draws in ink on paper, so its shapes and type default to ink. */
export function shape(props: NodeProps<"shape">) {
  return n.shape({ geometry_kind: "rectangle", fill_paint: palette.ink, ...props });
}

export function text(props: NodeProps<"text">) {
  return n.text({ font_family: fonts.sans, font_size: 40, color: palette.ink, ...props });
}

export function path(props: NodeProps<"path">) {
  return n.path({ fill_enabled: false, stroke_enabled: true, ...props });
}

export function label(
  content: string,
  x: Num,
  y: Num,
  color: HexColor = palette.ink,
  opacity: Num = 1,
) {
  return text({
    content,
    font_family: fonts.mono,
    font_size: 22,
    letter_spacing: 1,
    position: point(x, y),
    color,
    opacity,
  });
}
