import { nodes as n } from "@lumiscia/lumen-shared";

import { BASELINE, COPY } from "../layout.js";
import { stack, type Raster } from "../lib/nodes.js";
import type { Product } from "../product.js";
import { GREY, SANS } from "../theme.js";

const SIZE = 26;
const SWATCH = 18;
const GAP = 14;

/** A dot of the finish's colour, centred on the lowercase letters beside it. */
const swatch = ({ swatch: paint }: Product): Raster =>
  n.render_2d({
    drawing: n.fill_2d({
      paint,
      geometry: n.shape_2d({
        geometry_kind: "ellipse",
        position: [COPY.x, BASELINE.finish - SIZE * 0.3 - SWATCH / 2],
        width: SWATCH,
        height: SWATCH,
      }),
    }),
  });

/** The finish, named beside its swatch. */
export const finish = (product: Product): Raster =>
  stack(
    swatch(product),
    n.text({
      content: product.finish,
      font_family: SANS,
      font_size: SIZE,
      color: GREY,
      max_width: COPY.width - SWATCH - GAP,
      max_lines: 1,
      fit: "shrink",
      alignment_vertical: "baseline",
      position: [COPY.x + SWATCH + GAP, BASELINE.finish],
    }),
  );
