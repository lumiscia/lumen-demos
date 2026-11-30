import { ease, nodes as n, tween, vec2, type Expr } from "@lumiscia/lumen-shared";

import { place, rise, shown, stack } from "./motion.js";
import {
  CLEAR,
  CLIP,
  CUE,
  INK,
  MUTED,
  SANS,
  STAR,
  WHITE,
  type Box,
  type Hex,
  type Layer,
  type Raster,
} from "./theme.js";
import { PRODUCT, type Variant } from "./variants.js";

const INSET = 16;
const CTA_H = 50;
const CARD_H = 144;

const ctaTop = (box: Box) => box.y + box.h - 18 - CTA_H;

/** The bottle, cut from one still of the clip, as the card's product shot. */
function thumb(clip: Raster, x: number, y: number, w: number, h: number): Layer {
  const { thumb: region } = CLIP;
  const scale = Math.max(w / region.w, h / region.h);
  const still = n.transform({
    custom_pivot: true,
    pivot_x: 0,
    pivot_y: 0,
    scale_x: scale,
    scale_y: scale,
    translate_x: x - region.x * scale,
    translate_y: y - region.y * scale,
    source: n.time_remap({ frame: CLIP.thumbFrame, source: clip }),
  });
  return n.merge({
    mask_mode: "alpha",
    base: n.background({ paint: CLEAR }),
    overlay: still,
    mask: n.shape({
      geometry_kind: "rectangle",
      position: [x, y],
      width: w,
      height: h,
      border_radius: 10,
      fill_paint: WHITE,
    }),
  });
}

/** The product card that slides up over the lower third: shot, name, rating, price and offer. */
export function card(variant: Variant, box: Box, clip: Raster): Layer {
  const { lag } = variant;
  const x = box.x + INSET;
  const w = box.w - INSET * 2;
  const y = ctaTop(box) - 10 - CARD_H;
  const text = x + 124;
  const ratingLift = rise(CUE.rating, lag, 10);
  const pop = tween(0.3, 1, CUE.sticker + lag, 12, ease.outBack);
  const sticker = { cx: x + w - 58, cy: y + 4, w: 180 };

  const body = stack(
    n.shadow({
      source: n.shape({
        geometry_kind: "rectangle",
        position: [x, y],
        width: w,
        height: CARD_H,
        border_radius: 16,
        fill_paint: WHITE,
      }),
      offset_y: 10,
      radius: 28,
      opacity: 0.22,
    }),
    thumb(clip, x + 10, y + 9, 100, CARD_H - 18),
    n.text({
      content: PRODUCT.brand,
      font_family: SANS,
      font_weight: 600,
      font_size: 14,
      letter_spacing: 1.4,
      text_transform: "uppercase",
      color: MUTED,
      position: [text, y + 15],
    }),
    n.text({
      content: PRODUCT.name,
      font_family: SANS,
      font_weight: 700,
      font_size: 22,
      letter_spacing: -0.3,
      color: INK,
      position: [text, y + 35],
    }),
    n.text({
      content: [
        { text: "★ ", color: STAR },
        { text: PRODUCT.rating, font_weight: 650, color: INK },
        { text: `  ·  ${PRODUCT.reviews} reviews`, color: MUTED },
      ],
      font_family: SANS,
      font_weight: 500,
      font_size: 16,
      position: vec2(text, ratingLift.add(y + 67)),
      opacity: shown(CUE.rating, lag),
    }),
    n.text({
      content: [
        { text: `$${variant.price}`, font_size: 32, font_weight: 800, color: INK },
        { text: "  " },
        {
          text: `$${variant.was}`,
          font_size: 19,
          font_weight: 500,
          color: MUTED,
          strikethrough: { paint: MUTED, thickness: 1.6 },
        },
      ],
      font_family: SANS,
      letter_spacing: -0.4,
      position: [text, y + 92],
    }),
    n.text({
      content: variant.offer,
      font_family: SANS,
      font_weight: 800,
      font_size: 15,
      letter_spacing: 0.6,
      color: WHITE,
      highlight: { paint: variant.accent, padding: [11, 7], radius: 8 },
      max_width: sticker.w,
      alignment_horizontal: "center",
      position: [sticker.cx - sticker.w / 2, sticker.cy - 9],
      anchor: [sticker.w / 2, 9],
      rotation: -7,
      scale: vec2(pop, pop),
      opacity: shown(CUE.sticker, lag, 4),
    }),
  );
  return place(body, rise(CUE.card, lag, 70), shown(CUE.card, lag, 10));
}

/** The shop button: grey while the ad plays, then filled with the accent and tapped. */
export function cta(variant: Variant, box: Box): Layer {
  const { lag } = variant;
  const x = box.x + INSET;
  const w = box.w - INSET * 2;
  const y = ctaTop(box);
  const press = tween(0, 0.05, CUE.tap + lag, 4, ease.outCubic).sub(
    tween(0, 0.05, CUE.tap + lag + 4, 10, ease.outBack),
  );
  const scale = press.mul(-1).add(1);
  const rect = (paint: Hex, opacity?: Expr<number>) =>
    n.shape({
      geometry_kind: "rectangle",
      position: [x, y],
      width: w,
      height: CTA_H,
      border_radius: 10,
      fill_paint: paint,
      ...(opacity ? { opacity } : {}),
    });
  const button = stack(
    rect("#14151A59"),
    rect(variant.accent, tween(0, 1, CUE.cta + lag, 8, ease.outCubic)),
    n.text({
      content: "Shop now",
      font_family: SANS,
      font_weight: 650,
      font_size: 19,
      color: WHITE,
      max_width: w,
      alignment_horizontal: "center",
      position: [x, y + 13],
    }),
    n.text({
      content: "›",
      font_family: SANS,
      font_weight: 500,
      font_size: 26,
      color: WHITE,
      position: [x + w - 30, y + 8],
    }),
  );
  const pressed = n.transform({
    custom_pivot: true,
    pivot_x: x + w / 2,
    pivot_y: y + CTA_H / 2,
    scale_x: scale,
    scale_y: scale,
    source: button,
  });
  return n.opacity({ opacity: shown(CUE.card + 6, lag, 10), source: pressed });
}
