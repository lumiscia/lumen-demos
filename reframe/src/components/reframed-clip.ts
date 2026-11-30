import { lerp, max, min, nodes as n, type Expr } from "@lumiscia/lumen-sdk";

import type { Cut } from "../cuts.js";
import { fill, rect, render, stack, type Raster } from "../lib/draw.js";
import { inWindow } from "../lib/motion.js";
import { SOURCE } from "../source.js";
import { CLEAR, H, INK, W, WHITE } from "../theme.js";

const CLEAR_FRAME = n.background({ paint: CLEAR });

/** The nearest centre to `centre` for a span `view` long that stays within `0..size`. */
const centreInside = (centre: Expr<number>, view: Expr<number>, size: number): Expr<number> =>
  max(view.div(2), min(centre, view.div(-2).add(size)));

/**
 * The clip in one cut: it starts as the full frame and settles into the cut's window, cropped
 * to cover it around the cut's focus and graded as the cut is, over a soft drop shadow.
 */
export function reframedClip(clip: Raster, cut: Cut): Raster {
  const p = inWindow(cut.lag);
  const { window, focus } = cut;
  const x = lerp(0, window.x, p);
  const y = lerp(0, window.y, p);
  const w = lerp(W, window.w, p);
  const h = lerp(H, window.h, p);
  const scale = max(w.div(SOURCE.width), h.div(SOURCE.height));
  const focusX = centreInside(lerp(SOURCE.width / 2, focus[0], p), w.div(scale), SOURCE.width);
  const focusY = centreInside(lerp(SOURCE.height / 2, focus[1], p), h.div(scale), SOURCE.height);

  const graded = n.hue_saturation({
    saturation: lerp(1, cut.saturation, p),
    lightness: lerp(0, cut.lightness, p),
    source: clip,
  });
  const placed = n.transform({
    custom_pivot: true,
    scale_x: scale,
    scale_y: scale,
    translate_x: x.add(w.div(2)).sub(focusX.mul(scale)),
    translate_y: y.add(h.div(2)).sub(focusY.mul(scale)),
    source: graded,
  });

  const outline = rect(x, y, w, h, lerp(0, window.radius, p));
  const shadow = n.shadow_2d({
    drawing: fill(outline, INK),
    shadows: [{ offset: [0, 18], radius: 36, opacity: p.mul(0.2) }],
  });
  const cropped = n.merge({
    base: CLEAR_FRAME,
    overlay: placed,
    mask: render(fill(outline, WHITE)),
  });
  return stack(n.render_2d({ drawing: shadow }), cropped);
}
