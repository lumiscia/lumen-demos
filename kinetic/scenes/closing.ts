import type { Composition } from "@lumiscia/lumen-shared";
import { palette } from "../../src/shared/design/palette.js";
import { rectangle } from "../../src/shared/graph/scene.js";
import { expression, tween } from "../../src/shared/motion/tween.js";
import { beats, stage } from "../timing.js";

/** Paper opens out of the returning full stop and closes the loop. */
export function closing(composition: Composition) {
  const size = tween(0, 2300, beats.open - 2, 24, "out_quad");
  return rectangle(composition, {
    geometry_kind: "ellipse",
    width: expression(size),
    height: expression(size),
    position: expression(
      `vec2(${stage.center[0]} - ${size} / 2, ${stage.center[1]} - ${size} / 2)`,
    ),
    fill_paint: palette.paper,
    motion_blur: 180,
  });
}
