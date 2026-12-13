import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import { ellipse, fill, rect, render, stack, type Raster } from "../lib/draw.js";
import type { Window } from "../lib/window.js";
import { CAPTION, SANS, WHITE } from "../theme.js";
import { OVERLAYS } from "../timing.js";
import { captions } from "./captions.js";

const INSET = 18;
const AVATAR = 30;

/** Reels: a progress bar filling while the cut shows, the account, and word-by-word captions. */
export function reelsOverlay(window: Window, enter: number): Raster {
  const left = window.x + INSET;
  const top = window.y + INSET;
  const track = window.w - INSET * 2;
  return stack(
    render(
      fill(rect(left, top, track, 4, 2), "#FFFFFF59"),
      fill(rect(left, top, e.tween(0, track, enter, OVERLAYS.hide - enter), 4, 2), WHITE),
      fill(ellipse(left, top + 20, AVATAR, AVATAR), CAPTION),
    ),
    n.text({
      content: "afterhours",
      font_family: SANS,
      font_weight: 600,
      font_size: 21,
      color: WHITE,
      alignment_vertical: "middle",
      position: [left + AVATAR + 12, top + 20 + AVATAR / 2],
    }),
    captions(window),
  );
}
