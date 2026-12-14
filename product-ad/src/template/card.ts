import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import {
  clipTo,
  fill,
  outline,
  render,
  stack,
  type Raster,
  type Rect,
} from "../components/draw.js";
import { pop, rise, shown } from "../components/motion.js";
import { CLIP, PRODUCT } from "../product.js";
import { INK, MUTED, SANS, STAR, WHITE } from "../theme.js";
import { CUE } from "../timing.js";
import { CARD } from "./layout.js";
import type { AdProps } from "./props.js";

const SHOT: Rect = { x: CARD.x + 10, y: CARD.y + 9, width: 100, height: CARD.height - 18 };
const TEXT_X = CARD.x + 124;

/** The bottle, cut from one still of the clip, as the card's product shot. */
function productShot(clip: Raster): Raster {
  const region = CLIP.thumb;
  const scale = Math.max(SHOT.width / region.width, SHOT.height / region.height);
  const still = n.transform({
    custom_pivot: true,
    scale_x: scale,
    scale_y: scale,
    translate_x: SHOT.x - region.x * scale,
    translate_y: SHOT.y - region.y * scale,
    source: n.time_remap({ frame: CLIP.thumbFrame, source: clip }),
  });
  return clipTo(still, outline(SHOT, 10));
}

/** The offer sticker on the card's top right corner, in the variant's accent. */
function sticker({ offer, accent }: AdProps): Raster {
  const scale = pop(0.3, CUE.sticker, 12);
  return n.text({
    content: offer,
    font_family: SANS,
    font_weight: 800,
    font_size: 15,
    letter_spacing: 0.6,
    color: WHITE,
    highlight: { paint: accent, padding: [11, 7], radius: 8 },
    max_width: 180,
    max_lines: 1,
    fit: "shrink",
    alignment_horizontal: "center",
    alignment_vertical: "middle",
    position: [CARD.x + CARD.width - 58, CARD.y + 4],
    rotation: -7,
    scale: e.vec2(scale, scale),
    opacity: shown(CUE.sticker, 4),
  });
}

/** The product card that slides up over the lower third: shot, name, rating, price and offer. */
export function card(props: AdProps, clip: Raster): Raster {
  const plate = n.shadow_2d({
    drawing: fill(outline(CARD, 16), WHITE),
    shadows: [{ offset: [0, 10], radius: 28, opacity: 0.22 }],
  });
  const body = stack(
    render(plate),
    productShot(clip),
    n.text({
      content: PRODUCT.brand,
      font_family: SANS,
      font_weight: 600,
      font_size: 14,
      letter_spacing: 1.4,
      text_transform: "uppercase",
      color: MUTED,
      position: [TEXT_X, CARD.y + 15],
    }),
    n.text({
      content: PRODUCT.name,
      font_family: SANS,
      font_weight: 700,
      font_size: 22,
      letter_spacing: -0.3,
      color: INK,
      position: [TEXT_X, CARD.y + 35],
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
      position: e.vec2(TEXT_X, rise(CUE.rating, 10).add(CARD.y + 67)),
      opacity: shown(CUE.rating),
    }),
    n.text({
      content: [
        { text: e.concat("$", props.price), font_size: 32, font_weight: 800, color: INK },
        { text: "  " },
        {
          text: e.concat("$", props.was),
          font_size: 19,
          font_weight: 500,
          color: MUTED,
          strikethrough: { paint: MUTED, thickness: 1.6 },
        },
      ],
      font_family: SANS,
      letter_spacing: -0.4,
      position: [TEXT_X, CARD.y + 92],
    }),
    sticker(props),
  );
  return n.opacity({
    opacity: shown(CUE.card, 10),
    source: n.transform({ translate_y: rise(CUE.card, 70), source: body }),
  });
}
