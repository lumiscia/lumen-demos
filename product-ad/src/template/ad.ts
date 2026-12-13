import { defineComposition, nodes as n } from "@lumiscia/lumen-shared";

import { adAssets } from "../assets.js";
import { stack } from "../components/draw.js";
import { CLIP } from "../product.js";
import { AD } from "../theme.js";
import { FRAMES } from "../timing.js";
import type { Variant } from "../variants.js";
import { card } from "./card.js";
import { footage } from "./footage.js";
import { hook } from "./hook.js";
import { adProps } from "./props.js";
import { shopButton } from "./shop-button.js";

const clip = n.media_in({ source: CLIP.source });

/** The ad template: the same clip, dressed in the hook, card and button its props fill in. */
export const adTemplate = defineComposition({
  name: "ad",
  assets: adAssets,
  render_settings: AD,
  timeline: { duration_frames: FRAMES },
  props: adProps,
  root: stack(footage(clip), hook(adProps), card(adProps, clip), shopButton(adProps)),
});

/** One variant's ad, looping `variant.lag` frames behind the first. */
export const variantAd = ({ hook, accent, offer, price, was, lag }: Variant) =>
  adTemplate.clip({
    // Starting one loop early keeps every film frame inside the looping window.
    start_frame: lag - FRAMES,
    on_end: "loop",
    props: { hook, accent, offer, price, was },
  });
