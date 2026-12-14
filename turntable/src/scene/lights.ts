import { nodes as n } from "@lumiscia/lumen-shared";

import type { Scene } from "../lib/nodes.js";

/** How far from the camera the shadows reach: just past the floor under the model. */
const SHADOW_DISTANCE = 4.5;
const POOL_LIGHTS = 6;

/** A warm key from high front-left, casting no shadow. */
const key = n.light_3d({ rotation: [-58, -30, 0], intensity: 1.5, color: "#FFF8EE" });

/** Dim lights from almost overhead, evenly around the model, whose shadows overlap into one soft pool. */
const pool = Array.from({ length: POOL_LIGHTS }, (_, i) =>
  n.light_3d({
    rotation: [-70, (360 / POOL_LIGHTS) * i, 0],
    intensity: 0.3,
    cast_shadows: true,
    shadow_distance: SHADOW_DISTANCE,
    shadow_softness: 0.12,
  }),
);

/** A light from straight above, for crisp contact shadows where the legs meet the floor. */
const contact = n.light_3d({
  rotation: [-89, 0, 0],
  intensity: 0.3,
  cast_shadows: true,
  shadow_distance: SHADOW_DISTANCE,
  shadow_softness: 0.03,
});

/** A cool rim from behind that lifts the model off the sweep. */
const rim = n.light_3d({ rotation: [-25, 160, 0], intensity: 1.0, color: "#F2F5FF" });

export const lights: readonly Scene[] = [key, ...pool, contact, rim];
