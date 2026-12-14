import { defineAssets } from "@lumiscia/lumen-shared";

/** The generated clip every cut is made from, read by path from the package root, and the type. */
export const assets = defineAssets({
  "media/veo-rain-street.mp4": "video",
  Geist: "font",
  "Geist Mono": "font",
  "Instrument Serif": "font",
  Anton: "font",
});

export const SOURCE = assets["media/veo-rain-street.mp4"];
/** The clip's file name as the chip shows it. */
export const SOURCE_NAME = "generated.mp4";
