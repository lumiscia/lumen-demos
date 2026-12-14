import { expressions as e } from "@lumiscia/lumen-shared";
import { ellipse, type Drawing } from "../../lib/draw.js";
import { palette } from "../../theme.js";
import { beats, stage } from "../timing.js";

/** Paper opens out of the returning full stop and closes the loop. */
export function closing(): Drawing {
  const size = e.tween(0, 2300, beats.open - 2, 24, "out_quad");
  const corner = size.div(-2);
  return ellipse(
    {
      width: size,
      height: size,
      position: e.vec2(corner.add(stage.center[0]), corner.add(stage.center[1])),
    },
    { fill: palette.paper },
  );
}
