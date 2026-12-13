import { defineAssets } from "@lumiscia/lumen-shared";

/** The walkthrough footage, read by path from the package root, and the two faces. */
export const assets = defineAssets({
  "output/footage/exterior.mp4": "video",
  "output/footage/living.mp4": "video",
  "output/footage/kitchen.mp4": "video",
  "output/footage/bedroom.mp4": "video",
  "Instrument Serif": "font",
  Inter: "font",
});
