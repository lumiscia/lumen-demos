import { defineComposition } from "@lumiscia/lumen-sdk";
import { backdrop, compose } from "../lib/draw.js";
import { palette } from "../theme.js";
import { aperture, hero, rebuild } from "./scenes/aperture.js";
import { ring } from "./scenes/ring.js";
import { unfold } from "./scenes/unfold.js";
import { words } from "./scenes/words.js";
import { beats } from "./timing.js";

/** Make room: a square ejects, unfolds, opens into an aperture and rebuilds itself. */
export const makeRoom = defineComposition({
  name: "make-room",
  duration: beats.end,
  build: () => {
    const type = words();
    return compose([
      backdrop(palette.paper),
      ...type.paper,
      ...unfold(),
      ...type.blue,
      aperture(),
      hero(),
      ...ring(),
      ...rebuild(),
    ]);
  },
});
