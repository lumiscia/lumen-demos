import { nodes as n } from "@lumiscia/lumen-shared";

import { GROTESK, MARGIN, type Palette } from "../theme.js";
import { fill, render, type Raster } from "./draw.js";

/** The app's wordmark, top left: a slanted slash and "stride". */
export function wordmark({ ink, accent }: Palette): Raster {
  const slash = n.path_2d({ data: "M 12 0 L 34 0 L 22 42 L 0 42 Z", position: [MARGIN, 66] });
  const name = n.text_2d({
    content: "stride",
    font_family: GROTESK.family,
    font_weight: 800,
    font_size: 56,
    letter_spacing: -2.4,
    position: [MARGIN + 46, 50],
  });
  return render(fill(slash, accent), fill(name, ink));
}
