import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import { camera } from "../components/camera.js";
import { islets } from "../components/islets.js";
import { lights } from "../components/lights.js";
import type { Passes } from "../components/pixel-art.js";
import { modelAsset, type Pass } from "../island/models.js";
import { loop } from "../lib/loop.js";
import type { Raster, Scene } from "../lib/nodes.js";
import { ART_H, ART_W, FRAMES } from "../theme.js";

/** How far the island turns in a loop: a third of a turn brings each lobe to the next's place. */
const TURN = 120;
/** The island's lean, which it keeps as it turns, and how far it rises and sinks. */
const LEAN = 4;
const BOB = 0.09;

/**
 * The diorama as `pass` draws it, a pixel of the render to each pixel of the art: the island
 * turning a third of a turn each loop, leaning a little and bobbing, with its islets beside it.
 * Only the light pass is lit.
 */
function render(pass: Pass, view: Scene): Raster {
  const turning = n.merge_3d({
    rotation: e.vec3(0, e.frame.mul(TURN / FRAMES), 0),
    objects: [
      n.model_3d({ source: modelAsset("island", pass) }),
      islets(n.model_3d({ source: modelAsset("islet", pass) })),
    ],
  });
  const floating = n.merge_3d({
    position: e.vec3(0, e.sin(loop).mul(BOB), 0),
    rotation: [0, 0, LEAN],
    objects: [turning],
  });
  return n.render_3d({
    width: ART_W,
    height: ART_H,
    supersample: 1,
    environment: 0,
    scene: n.merge_3d({ objects: [view, floating, ...(pass === "light" ? lights() : [])] }),
  });
}

/** The floating island drawn twice, unlit for its materials and lit for its light. */
export function diorama(): Passes {
  const view = camera();
  return { key: render("key", view), light: render("light", view) };
}
