import { Composition, nodes as n } from "@lumiscia/lumen-sdk";

import { FPS, FRAMES } from "./beats.js";
import { BOIL, VARIANTS } from "./components/boil.js";
import { group, render, stack } from "./components/draw.js";
import { ORDER } from "./data.js";
import { courier, POSE, POSES } from "./figures/courier.js";
import { arrival, arrivalUnderline } from "./notice/arrival.js";
import { message } from "./notice/message.js";
import { progressLabels, progressLine } from "./notice/progress.js";
import { street, verges } from "./street/street.js";
import { H, SKY, W } from "./theme.js";

/**
 * Every line of the film in one `render_2d` pass per redrawing and pose: the street, the courier,
 * the verge in front of it, the progress line and the underline. A switch shows the one for this
 * frame, and the type is set over it.
 */
export function createFilm(): Composition {
  const lineWork = VARIANTS.flatMap((variant) => {
    const behind = street(variant);
    const front = group([verges(variant), progressLine(variant), arrivalUnderline(variant)]);
    return Array.from({ length: POSES }, (_, pose) =>
      render(behind, courier(variant, pose), front),
    );
  });
  return new Composition({
    timeline: { fps: FPS, durationFrames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Order update",
      description: `${ORDER.customer}'s order from ${ORDER.shop}, drawn and rendered from one row of order data.`,
    },
  }).addOutput(
    stack(
      n.background({ paint: SKY }),
      n.switch({ selected_layer: BOIL.mul(POSES).add(POSE), layers: lineWork }),
      message(),
      progressLabels(),
      arrival(),
    ),
  );
}
