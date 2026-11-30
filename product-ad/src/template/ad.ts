import { defineComposition, nodes as n, type ClipValue } from "@lumiscia/lumen-sdk";

import { stack } from "../components/draw.js";
import { CLIP } from "../product.js";
import { AD } from "../theme.js";
import { FRAMES } from "../timing.js";
import type { Variant } from "../variants.js";
import { card } from "./card.js";
import { footage } from "./footage.js";
import { hook } from "./hook.js";
import { AD_PROPS } from "./props.js";
import { shopButton } from "./shop-button.js";

/** The ad template: the same clip, dressed in the hook, card and button its props fill in. */
export const adTemplate = defineComposition({
  name: "ad",
  size: AD,
  duration: FRAMES,
  props: AD_PROPS,
  build: (_, props) => {
    const clip = n.media_in({ kind: "video", source: CLIP.source });
    return stack(footage(clip), hook(props), card(props, clip), shopButton(props));
  },
});

/** One variant's ad, looping `variant.lag` frames behind the first. */
export const variantAd = ({ hook, accent, offer, price, was, lag }: Variant): ClipValue<"raster"> =>
  adTemplate.clip({
    // Starting one loop early keeps every film frame inside the looping window.
    start: lag - FRAMES,
    end: "loop",
    props: { hook, accent, offer, price, was },
  });
