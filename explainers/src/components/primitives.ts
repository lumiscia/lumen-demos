import { nodes as n } from "@lumiscia/lumen-shared";
import type { NodeProps, NodeSource } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../theme.js";

export function rect(props: NodeProps<"shape">) {
  return n.shape({ geometry_kind: "rectangle", fill_paint: palette.paper, ...props });
}

export function text(props: NodeProps<"text">) {
  return n.text({ font_family: fonts.sans, font_size: 64, color: palette.paper, ...props });
}

/** The paper every film is drawn on. */
export function backdrop() {
  return rect({ width: 1920, height: 1080, fill_paint: palette.paper });
}

/** `layers` cut to the alpha of `mask`, over nothing. */
export function masked(layers: readonly NodeSource<"raster">[], mask: NodeSource<"raster">) {
  return n.merge({
    mask_mode: "alpha",
    base: rect({ width: 1920, height: 1080, fill_paint: [0, 0, 0, 0] }),
    overlay: n.raster_multimerge({ layers }),
    mask,
  });
}
