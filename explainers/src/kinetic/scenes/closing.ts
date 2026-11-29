import { ease, tween, vec2 } from "@lumiscia/lumen-shared";
import { rect } from "../../components/primitives.js";
import { palette } from "../../theme.js";
import { beats, stage } from "../timing.js";

/** Paper opens out of the returning full stop and closes the loop. */
export function closing() {
  const size = tween(0, 2300, beats.open - 2, 24, ease.outQuad);
  const corner = size.div(-2);
  return rect({
    geometry_kind: "ellipse",
    width: size,
    height: size,
    position: vec2(corner.add(stage.center[0]), corner.add(stage.center[1])),
    fill_paint: palette.paper,
    motion_blur: 180,
  });
}
