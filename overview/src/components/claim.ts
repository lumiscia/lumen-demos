import { nodes as n } from "@lumiscia/lumen-shared";

import { BLACK, MONO, MONO_ADVANCE, SMALL, W, WHITE } from "../theme.js";
import { stack, type Layer } from "./layers.js";
import { tracker } from "./marks.js";
import { THESIS } from "./poster.js";

/** What comes before the claim in the string of the film's source that holds it. */
export const KEY = '"content":"';
export const FRAGMENT = `${KEY}${THESIS}"`;

const CELL = SMALL * MONO_ADVANCE;
const WIDTH = FRAGMENT.length * CELL;

/** Where the page prints the string, on the grid of its smallest text. */
export const X = Math.round((W - WIDTH) / 2 / CELL) * CELL;
export const Y = 16 * SMALL;
/** The string's centre, which it grows about. */
export const PIVOT = [X + WIDTH / 2, Y + SMALL / 2] as const;
/** Held alone it is this many times larger, in a row of text of that size: its type size, left edge and top. */
export const HELD = { scale: 2.5, size: 80, x: 240, y: 480 } as const;

/** The marks that track the string, around its place on the page. */
export function claimMarks(): Layer {
  return tracker({
    x: X - 14,
    y: Y - 8,
    width: WIDTH + 28,
    height: SMALL + 16,
    readout: "text   params.content",
  });
}

/** The string set over its place on the page, with the marks that track it. */
export function claimOnPage(): Layer {
  return stack(
    n.text({
      content: FRAGMENT,
      font_family: MONO,
      font_weight: 900,
      font_size: SMALL,
      line_height: SMALL,
      color: WHITE,
      position: [X, Y],
      highlight: { paint: BLACK, padding: [10, 4] },
      font_features: { liga: 0, calt: 0 },
    }),
    claimMarks(),
  );
}
