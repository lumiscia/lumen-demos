import { composition, nodes as n, type Composition } from "@lumiscia/lumen-shared";

import { FPS, FRAMES } from "./beats.js";
import { headline } from "./components/headline.js";
import { marker, total } from "./components/total.js";
import { COPY, PLAN } from "./data.js";
import { coins } from "./drawings/coins.js";
import { figure } from "./drawings/figure.js";
import { ground } from "./drawings/ground.js";
import { glass, rocking } from "./drawings/jar.js";
import { mound, pile } from "./drawings/pile.js";
import { crown, trunk } from "./drawings/tree.js";
import { group, type Drawing } from "./lib/draw.js";
import { fonts, H, ORIGIN, PAPER, W } from "./theme.js";

/** Drawings in scene units, placed on the canvas around the jar. */
const scene = (...drawings: Drawing[]): Drawing => n.merge_2d({ position: ORIGIN, drawings });

/**
 * The scene draws in three `render_2d` passes: the ground and the coins in flight; the pile, which
 * the mound masks down to its level so it buries each coin that lands; and everything in front of
 * it, with the total's marker. The copy is text over the top.
 */
export function createFilm(): Composition {
  const behind = n.render_2d({ drawing: scene(ground(), coins()) });
  const filled = n.merge({
    base: behind,
    overlay: n.render_2d({ drawing: scene(rocking(pile())) }),
    mask: n.render_2d({ drawing: scene(rocking(mound())) }),
  });
  const front = n.render_2d({
    drawing: group(scene(rocking(trunk(), glass()), crown(), figure()), marker()),
  });
  return composition({
    assets: fonts,
    timeline: { fps: FPS, duration_frames: FRAMES },
    render_settings: { width: W, height: H },
    metadata: {
      name: "Savings",
      description: `${COPY.habit} for ${PLAN.years} years: a coin in a jar grows into a tree, ending ${COPY.total}.`,
    },
    root: n.multimerge({
      layers: [n.background({ paint: PAPER }), filled, front, ...headline(), ...total()],
    }),
  });
}
