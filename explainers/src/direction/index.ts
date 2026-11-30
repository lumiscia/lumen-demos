import { defineComposition, nodes as n } from "@lumiscia/lumen-shared";
import { backdrop } from "../components/primitives.js";
import { aperture, hero, rebuild } from "./scenes/aperture.js";
import { ring } from "./scenes/ring.js";
import { unfold } from "./scenes/unfold.js";
import { words } from "./scenes/words.js";
import { beats } from "./timing.js";

/** Make room: a square ejects, unfolds, opens into an aperture and rebuilds itself. */
export const direction = defineComposition({
  name: "make-room",
  duration: beats.end,
  build: () => {
    const type = words();
    return n.raster_multimerge({
      layers: [
        backdrop(),
        ...type.paper,
        ...unfold(),
        ...type.blue,
        aperture(),
        hero(),
        ...ring(),
        ...rebuild(),
      ],
    });
  },
});
