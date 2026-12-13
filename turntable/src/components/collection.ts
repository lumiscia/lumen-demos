import { nodes as n } from "@lumiscia/lumen-shared";

import { BASELINE, COPY } from "../layout.js";
import type { Raster } from "../lib/nodes.js";
import type { Product } from "../product.js";
import { QUIET, SANS } from "../theme.js";

/** The collection, as a spaced uppercase eyebrow over the name. */
export const collection = (product: Product): Raster =>
  n.text({
    content: product.collection,
    font_family: SANS,
    font_weight: 600,
    font_size: 19,
    letter_spacing: 3.5,
    text_transform: "uppercase",
    color: QUIET,
    max_width: COPY.width,
    max_lines: 1,
    fit: "shrink",
    alignment_vertical: "baseline",
    position: [COPY.x, BASELINE.collection],
  });
