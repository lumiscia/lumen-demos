import { expressions as e, nodes as n, type HexColor } from "@lumiscia/lumen-shared";

import { fill, rect, render, stack, type Raster } from "../lib/draw.js";
import { settle } from "../lib/motion.js";
import type { Window } from "../lib/window.js";
import { INK, MONO, SANS, SOFT_WHITE, WHITE } from "../theme.js";

const ACCENT: HexColor = "#E5372B";
const BYLINE: HexColor = "#141414A6";
const CARD = { w: 340, h: 80 } as const;

/** YouTube: a lower third sliding in from the left, and a channel bug. */
export function youtubeOverlay(window: Window, enter: number): Raster {
  const slide = settle(enter, -28);
  const left = window.x + 28;
  const top = window.y + window.h - 112;
  return stack(
    render(
      n.merge_2d({
        position: e.vec2(slide.add(left), top),
        drawings: [fill(rect(0, 0, CARD.w, CARD.h, 6), WHITE), fill(rect(0, 0, 6, CARD.h), ACCENT)],
      }),
    ),
    n.text({
      content: "Neon District",
      font_family: SANS,
      font_weight: 600,
      font_size: 28,
      color: INK,
      position: e.vec2(slide.add(left + 24), top + 11),
    }),
    n.text({
      content: "a short by After Hours",
      font_family: SANS,
      font_size: 18,
      color: BYLINE,
      position: e.vec2(slide.add(left + 24), top + 48),
    }),
    n.text({
      content: "AH",
      font_family: MONO,
      font_weight: 600,
      font_size: 20,
      letter_spacing: 1,
      color: SOFT_WHITE,
      position: [window.x + window.w - 56, window.y + 22],
    }),
  );
}
