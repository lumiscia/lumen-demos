import { nodes as n } from "@lumiscia/lumen-shared";

import { BASELINE, COPY } from "../layout.js";
import type { Raster } from "../lib/nodes.js";
import type { Product } from "../product.js";
import { INK, SANS } from "../theme.js";

const SIZE = 84;
/** Pulls the large type left by its side bearing, so its stems line up with the column. */
const OPTICAL_INSET = 4;

/** The product name, on up to two lines, shrinking to fit when it runs long. */
export const name = (product: Product): Raster =>
  n.text({
    content: product.name,
    font_family: SANS,
    font_weight: 600,
    font_size: SIZE,
    letter_spacing: -2,
    line_height: SIZE * 1.04,
    color: INK,
    max_width: COPY.width,
    max_lines: 2,
    fit: "shrink",
    alignment_vertical: "baseline",
    position: [COPY.x - OPTICAL_INSET, BASELINE.name],
  });
