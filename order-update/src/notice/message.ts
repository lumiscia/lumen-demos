import { nodes as n } from "@lumiscia/lumen-shared";

import { MESSAGE_AT, OUT_AT } from "../beats.js";
import { stack, type Raster } from "../components/draw.js";
import { written } from "../components/written.js";
import { ORDER, status } from "../data.js";
import { COLUMN, INK, INK_MID, MARGIN, SANS, SERIF } from "../theme.js";

const SIZE = 100;

/** The sender line, then "jonah, your order is on its way." with the status kept on one line. */
export function message(): Raster {
  const { customer, shop, item } = ORDER;
  return stack(
    n.text({
      content: `${shop}  ·  ${item}`,
      font_family: SANS,
      font_size: 36,
      font_weight: 500,
      color: INK_MID,
      max_width: COLUMN,
      max_lines: 1,
      fit: "shrink",
      position: [MARGIN, 60],
      ...written({ start: MESSAGE_AT, stagger: 0.35, outAt: OUT_AT + 10, drop: 12 }),
    }),
    n.text({
      content: [
        { text: `${customer}, your order is ` },
        { text: `${status(ORDER).replaceAll(" ", " ")}.`, font_style: "italic" },
      ],
      font_family: SERIF,
      font_size: SIZE,
      font_weight: 420,
      letter_spacing: -2.5,
      line_height: SIZE * 1.04,
      color: INK,
      max_width: COLUMN,
      max_lines: 2,
      fit: "shrink",
      position: [MARGIN - 4, 118],
      ...written({ start: MESSAGE_AT + 6, stagger: 0.9, outAt: OUT_AT }),
    }),
  );
}
