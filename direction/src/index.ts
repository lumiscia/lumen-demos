import { fonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";
import { palette } from "./shared/palette.js";
import { createScene, finish, rectangle } from "./shared/scene.js";
import { aperture, hero, rebuild } from "./scenes/aperture.js";
import { ring } from "./scenes/ring.js";
import { unfold } from "./scenes/unfold.js";
import { words } from "./scenes/words.js";

function create() {
  const composition = createScene("Make room", 8);
  const type = words(composition);
  return finish(composition, [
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

export default {
  id: "direction",
  title: "Make room",
  description: "A square ejects, unfolds, opens into an aperture and rebuilds itself.",
  fonts,
  create,
} satisfies Demo;
