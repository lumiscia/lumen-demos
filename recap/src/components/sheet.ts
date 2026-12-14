import {
  expressions as e,
  nodes as n,
  type Expr,
  type HexColor,
  type Num,
} from "@lumiscia/lumen-shared";

import { fade, H, INK, W, type Palette } from "../theme.js";
import { FRAMES, SLIDE } from "../timing.js";
import { during, fill, rect, render, stack, type Raster } from "./draw.js";
import { wordmark } from "./wordmark.js";

/** Height of the shadow a sliding sheet casts on the one it covers. */
const SHADE = 70;

const SHADOW = {
  type: "linear",
  start: [0.5, 0],
  end: [0.5, 1],
  stops: [
    [0, fade(INK, 0)],
    [1, fade(INK, 0.35)],
  ],
} as const;

export interface Sheet {
  readonly palette: Palette;
  readonly content: Raster;
  /** When it slides up over the sheet before; absent for the sheet already up at frame 0. */
  readonly enterAt?: number;
  /** When the next sheet slides over it, its content receding. */
  readonly leaveAt?: number;
}

/** The ground of a sheet whose top edge is at `top`, dimming the sheet it covers and shading it. */
function cover(ground: HexColor, top: Expr<number>, enterAt: number): Raster {
  return render(
    fill(rect(0, 0, W, top), INK, { opacity: e.tween(0, 0.5, enterAt, SLIDE) }),
    fill(rect(0, top.sub(SHADE), W, SHADE), SHADOW),
    fill(rect(0, top, W, H), ground),
  );
}

/**
 * One full-frame page. It slides up from below with its content while the wordmark stays put,
 * so the wordmark changes colour as the page's edge passes under it. It is drawn only from when
 * it starts sliding in until the next sheet has covered it.
 */
export function sheet({ palette, content, enterAt, leaveAt }: Sheet): Raster {
  const recede = leaveAt === undefined ? 1 : e.tween(1, 0.9, leaveAt, SLIDE, "in_out_quart");
  const until = leaveAt === undefined ? FRAMES : leaveAt + SLIDE;
  const page = (top: Num) =>
    n.transform({
      custom_pivot: true,
      pivot_x: W / 2,
      pivot_y: H / 2,
      scale_x: recede,
      scale_y: recede,
      translate_y: top,
      source: content,
    });
  if (enterAt === undefined) {
    const ground = n.background({ paint: palette.ground });
    return during(0, until, stack(ground, page(0), wordmark(palette)));
  }
  const top = e.tween(H, 0, enterAt, SLIDE, "in_out_quart");
  const mark = n.crop({ source: wordmark(palette), x: 0, y: top, width: W, height: H });
  return during(enterAt, until, stack(cover(palette.ground, top, enterAt), page(top), mark));
}
