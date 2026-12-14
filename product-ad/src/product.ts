import { adAssets } from "./assets.js";

/** What every ad shares: the product on the card. */
export const PRODUCT = {
  brand: "Fern & Dew",
  name: "Barrier Repair Serum",
  rating: "4.8",
  reviews: "2,140",
} as const;

/**
 * The UGC clip. `thumb` is the region of the still at
 * `thumbFrame` that the product card shows, in source pixels.
 */
export const CLIP = {
  source: adAssets["media/veo-serum.mp4"],
  /** Film frames of the clip skipped at the start, so the loop can dissolve into them. */
  lead: 9,
  thumbFrame: 150,
  thumb: { x: 420, y: 470, width: 300, height: 380 },
} as const;
