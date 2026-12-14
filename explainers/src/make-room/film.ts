import { defineComposition } from "@lumiscia/lumen-shared";
import { backdrop, compose } from "../lib/draw.js";
import { fonts, palette } from "../theme.js";
import { aperture, hero, rebuild } from "./scenes/aperture.js";
import { ring } from "./scenes/ring.js";
import { unfold } from "./scenes/unfold.js";
import { words } from "./scenes/words.js";
import { beats } from "./timing.js";

const type = words();

/** Make room: a square ejects, unfolds, opens into an aperture and rebuilds itself. */
export const makeRoom = defineComposition({
  name: "make-room",
  assets: { Geist: fonts.sans, "Instrument Serif": fonts.serif },
  timeline: { duration_frames: beats.end },
  root: compose([
    backdrop(palette.paper),
    ...type.paper,
    ...unfold(),
    ...type.blue,
    aperture(),
    hero(),
    ...ring(),
    ...rebuild(),
  ]),
});
