import { nodes as n, type NodeProps } from "@lumiscia/lumen-shared";

import { SANS, SERIF, SOFT } from "../theme.js";
import type { Raster } from "./draw.js";

type TextProps = Omit<NodeProps<"text">, "font_family" | "alignment_vertical">;

/** A line of Instrument Serif; `position` is on its baseline. */
export const serif = (props: TextProps): Raster =>
  n.text({ font_family: SERIF.family, alignment_vertical: "baseline", ...props });

/** A line of Inter; `position` is on its baseline. */
export const sans = (props: TextProps): Raster =>
  n.text({ font_family: SANS.family, alignment_vertical: "baseline", ...props });

/** Small spaced capitals of Inter, such as the listing status. */
export const label = (props: TextProps): Raster =>
  sans({
    font_weight: 600,
    font_size: 21,
    letter_spacing: 4.5,
    text_transform: "uppercase",
    color: SOFT,
    max_lines: 1,
    fit: "shrink",
    ...props,
  });
