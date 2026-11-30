import { Composition, nodes as n } from "@lumiscia/lumen-shared";

import { stack } from "./boil.js";
import { eta, message } from "./copy.js";
import { courier } from "./courier.js";
import { ORDER } from "./data.js";
import { progress } from "./progress.js";
import { street, verges } from "./street.js";
import { FPS, FRAMES, H, SKY, W } from "./theme.js";

export function createFilm(): Composition {
  const composition = new Composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Order update",
      description: `${ORDER.customer}'s order from ${ORDER.shop}, drawn and rendered from one row of order data.`,
    },
  });
  return composition.addOutput(
    stack(
      n.background({ paint: SKY }),
      street(),
      courier(),
      verges(),
      message(),
      progress(),
      eta(),
    ),
  );
}
