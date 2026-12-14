import { nodes as n } from "@lumiscia/lumen-shared";

import { STAGE_X, W } from "../layout.js";
import type { Raster } from "../lib/nodes.js";
import type { Product } from "../product.js";
import { camera } from "./camera.js";
import { lights } from "./lights.js";
import { turningModel } from "./model.js";

/** The floor, which shows only the shadows on it so the sweep behind stays seamless. */
const floor = n.shape_3d({
  shape: "plane",
  size: [8, 1, 8],
  material: n.material_3d({ shadow_catcher: true }),
});

/** The model on its floor, lit and rendered over a clear background, standing at `STAGE_X`. */
export function stage(model: Product["model"]): Raster {
  const render = n.render_3d({
    supersample: 2,
    environment: 0.6,
    tone_mapping: "agx",
    exposure: 0.25,
    scene: n.merge_3d({ objects: [camera, ...lights, floor, turningModel(model)] }),
  });
  return n.transform({ translate_x: STAGE_X - W / 2, source: render });
}
