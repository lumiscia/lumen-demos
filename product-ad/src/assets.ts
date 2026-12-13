import { defineAssets } from "@lumiscia/lumen-shared";

/** What the ad template reads: the clip, read by path from the package root, and its type. */
export const adAssets = defineAssets({ "media/veo-serum.mp4": "video", Inter: "font" });

/** What only the film reads: the variant labels' face. */
export const labelAssets = defineAssets({ "Geist Mono": "font" });
