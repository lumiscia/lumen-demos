import { ease, frame, max, nodes as n, tween } from "@lumiscia/lumen-shared";

import { card, cta } from "./card.js";
import { shown, stack } from "./motion.js";
import {
  CLEAR,
  CLIP,
  CUE,
  FRAMES,
  INK,
  SANS,
  WHITE,
  type Box,
  type Layer,
  type Raster,
} from "./theme.js";
import type { Variant } from "./variants.js";

const RADIUS = 18;

/**
 * The clip scaled into the box. It plays `CLIP.lead + lag` frames in, and over the last frames
 * dissolves into the moment the next loop opens on.
 */
function footage(clip: Raster, box: Box, lag: number): Layer {
  const offset = CLIP.lead + lag;
  const at = (shift: number) =>
    n.time_remap({ frame: max(0, frame.add(offset + shift)), source: clip });
  const looped = n.merge({
    base: at(0),
    overlay: at(-FRAMES),
    opacity: tween(0, 1, CUE.dissolve, FRAMES - CUE.dissolve, ease.inOutSine),
  });
  const scale = Math.max(box.w / CLIP.width, box.h / CLIP.height);
  const placed = n.transform({
    custom_pivot: true,
    pivot_x: 0,
    pivot_y: 0,
    scale_x: scale,
    scale_y: scale,
    translate_x: box.x + (box.w - CLIP.width * scale) / 2,
    translate_y: box.y + (box.h - CLIP.height * scale) / 2,
    source: looped,
  });
  const cut = n.merge({
    mask_mode: "alpha",
    base: n.background({ paint: CLEAR }),
    overlay: placed,
    mask: n.shape({
      geometry_kind: "rectangle",
      position: [box.x, box.y],
      width: box.w,
      height: box.h,
      border_radius: RADIUS,
      fill_paint: WHITE,
    }),
  });
  return n.shadow({ source: cut, offset_y: 24, radius: 48, opacity: 0.45 });
}

/** The hook in TikTok's white text box, over her hair and clear of her face. */
function hook(variant: Variant, box: Box): Layer {
  const width = box.w - 72;
  const top = box.y + 50;
  const pop = tween(0.86, 1, CUE.hook + variant.lag, 9, ease.outBack);
  const text = n.text({
    content: variant.hook,
    font_family: SANS,
    font_weight: 650,
    font_size: 36,
    line_height: 46,
    letter_spacing: -0.2,
    color: INK,
    highlight: { paint: WHITE, padding: [13, 6], radius: 9 },
    max_width: width,
    alignment_horizontal: "center",
    position: [box.x + 36, top],
    opacity: shown(CUE.hook, variant.lag, 4),
  });
  return n.transform({
    custom_pivot: true,
    pivot_x: box.x + box.w / 2,
    pivot_y: top + 46,
    scale_x: pop,
    scale_y: pop,
    source: text,
  });
}

/** One render of the ad template: the same clip, dressed in one variant's data. */
export function ad(variant: Variant, box: Box, clip: Raster): Layer {
  return stack(
    footage(clip, box, variant.lag),
    hook(variant, box),
    card(variant, box, clip),
    cta(variant, box),
  );
}
