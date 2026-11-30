import { Composition } from "@lumiscia/lumen-sdk";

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
  return new Composition({
    timeline: { fps: FPS, durationFrames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Turntable",
      description: "A product turntable rendered from one catalogue row.",
    },
  }).addOutput(
    stack(
      sweep(),
      stage(product.model),
      collection(product),
      name(product),
      finish(product),
      price(product),
    ),
  );
}
