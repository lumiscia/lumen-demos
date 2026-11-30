import { nodes as n } from "@lumiscia/lumen-shared";

import { price, type Product } from "./data.js";
import { COPY_W, COPY_X, GREY, INK, QUIET, SANS, type Layer } from "./theme.js";

const EYEBROW_Y = 376;
const NAME_Y = 412;
const NAME_SIZE = 84;
const FINISH_Y = 640;
const PRICE_Y = 704;
const SWATCH = 18;

/** The product's collection, name, finish and price, set in a column beside the model. */
export function copy(row: Product): Layer {
  return n.raster_multimerge({
    layers: [
      n.text({
        content: row.collection,
        font_family: SANS,
        font_weight: 600,
        font_size: 19,
        letter_spacing: 3.5,
        text_transform: "uppercase",
        color: QUIET,
        max_width: COPY_W,
        position: [COPY_X, EYEBROW_Y],
      }),
      n.text({
        content: row.name,
        font_family: SANS,
        font_weight: 600,
        font_size: NAME_SIZE,
        letter_spacing: -2,
        line_height: NAME_SIZE * 1.04,
        color: INK,
        max_width: COPY_W,
        max_lines: 2,
        fit: "shrink",
        position: [COPY_X - 4, NAME_Y],
      }),
      n.shape({
        geometry_kind: "ellipse",
        position: [COPY_X, FINISH_Y + 8],
        width: SWATCH,
        height: SWATCH,
        fill_paint: row.swatch,
      }),
      n.text({
        content: row.finish,
        font_family: SANS,
        font_size: 26,
        color: GREY,
        max_width: COPY_W - SWATCH - 16,
        max_lines: 1,
        fit: "shrink",
        position: [COPY_X + SWATCH + 14, FINISH_Y],
      }),
      n.text({
        content: price(row),
        font_family: SANS,
        font_weight: 500,
        font_size: 44,
        color: INK,
        max_width: COPY_W,
        position: [COPY_X - 1, PRICE_Y],
      }),
    ],
  });
}
