import { nodes as n } from "@lumiscia/lumen-shared";

import { BASELINE, COPY } from "../layout.js";
import type { Raster } from "../lib/nodes.js";
import { formatPrice, type Product } from "../product.js";
import { INK, SANS } from "../theme.js";

/** Pulls the figures left by their side bearing, so they line up with the column. */
const OPTICAL_INSET = 1;

/** The formatted price, under the finish. */
export const price = (product: Product): Raster =>
  n.text({
    content: formatPrice(product),
    font_family: SANS,
    font_weight: 500,
    font_size: 44,
    color: INK,
    max_width: COPY.width,
    max_lines: 1,
    fit: "shrink",
    alignment_vertical: "baseline",
    position: [COPY.x - OPTICAL_INSET, BASELINE.price],
  });
