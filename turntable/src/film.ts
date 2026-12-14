import { composition, type Composition } from "@lumiscia/lumen-shared";

import { assets } from "./assets.js";
import { collection } from "./components/collection.js";
import { finish } from "./components/finish.js";
import { name } from "./components/name.js";
import { price } from "./components/price.js";
import { H, W } from "./layout.js";
import { stack } from "./lib/nodes.js";
import { product } from "./product.js";
import { stage } from "./scene/stage.js";
import { sweep } from "./scene/sweep.js";
import { FPS, FRAMES } from "./timing.js";

/** The product turning on its sweep, with its collection, name, finish and price beside it. */
export function createFilm(): Composition {
  return composition({
    assets,
    timeline: { fps: FPS, duration_frames: FRAMES },
    render_settings: { width: W, height: H },
    metadata: {
      name: "Turntable",
      description: "A product turntable rendered from one catalogue row.",
    },
    root: stack(
      sweep(),
      stage(product.model),
      collection(product),
      name(product),
      finish(product),
      price(product),
    ),
  });
}
