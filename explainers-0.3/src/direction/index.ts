import type { Composition } from "@lumiscia/lumen-shared";
import type { Film } from "../shared/film.js";
import { palette } from "../shared/palette.js";
import { composite, rectangle } from "../shared/scene.js";
import { aperture, hero, rebuild } from "./scenes/aperture.js";
import { ring } from "./scenes/ring.js";
import { unfold } from "./scenes/unfold.js";
import { words } from "./scenes/words.js";

function build(composition: Composition) {
  const type = words(composition);
  return composite(composition, [
    rectangle(composition, { width: 1920, height: 1080, fill_paint: palette.paper }),
    ...type.paper,
    ...unfold(composition),
    ...type.blue,
    aperture(composition),
    hero(composition),
    ...ring(composition),
    ...rebuild(composition),
  ]);
}

/** Make room: a square ejects, unfolds, opens into an aperture and rebuilds itself. */
export const direction: Film = { name: "make-room", frames: 8 * 30, build };
