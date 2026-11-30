import { Composition, nodes as n } from "@lumiscia/lumen-shared";

import { copy } from "./copy.js";
import { COPY, PLAN } from "./data.js";
import { figure } from "./figure.js";
import { boil, noise, Sketch, stroke, type Layer, type Pt } from "./ink.js";
import { jar } from "./jar.js";
import { FINE, FPS, FRAMES, H, PAPER, W } from "./theme.js";
import { crown, trunk } from "./tree.js";

/** A ground line with a slight wander, and two tufts of grass. */
function ground(): Layer {
  const line = new Sketch().move([-600, 0]);
  for (let x = -480; x <= 360; x += 120)
    line.bowTo([x, (noise(x, 1) - 0.5) * 3], (noise(x, 2) - 0.5) * 3);
  const tuft = ([x, y]: Pt) =>
    new Sketch()
      .move([x - 10, y])
      .quad([x - 12, y - 8], [x - 16, y - 14])
      .move([x, y])
      .quad([x, y - 12], [x + 2, y - 22])
      .move([x + 10, y])
      .quad([x + 12, y - 8], [x + 16, y - 12]);
  const tufts = [tuft([-470, -2]), tuft([250, -2])];
  return boil((variant) =>
    n.raster_multimerge({
      layers: [
        stroke({ data: line.data(variant, 3) }),
        ...tufts.map((t, i) => stroke({ data: t.data(variant, 5 + i), width: FINE })),
      ],
    }),
  );
}

export function createFilm(): Composition {
  const composition = new Composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Savings",
      description: `${COPY.habit} for ${PLAN.years} years: a coin in a jar grows into a tree, ending ${COPY.total}.`,
    },
  });
  return composition.addOutput(
    n.raster_multimerge({
      layers: [n.background({ paint: PAPER }), ground(), jar(trunk()), crown(), figure(), copy()],
    }),
  );
}
