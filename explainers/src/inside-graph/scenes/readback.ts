import { ease, sec, tween, vec2 } from "@lumiscia/lumen-sdk";
import { between } from "../../lib/clock.js";
import { rect, type Drawing } from "../../lib/draw.js";
import { canvas, palette } from "../../theme.js";
import { label } from "../components/label.js";
import { beats } from "../timing.js";

/** Host memory rises under the GPU; frames are read back across its edge. */
export function readback(): Drawing[] {
  const top = tween(0, -320, sec(beats.readback), sec(0.5), ease.outCubic)
    .add(tween(0, -760, sec(beats.encode - 0.6), sec(0.6), ease.inOutCubic))
    .add(canvas.height);
  const visible = between(sec(beats.readback), sec(beats.encode + 0.1));
  return [
    rect({ position: vec2(0, top), ...canvas }, { fill: palette.paper, opacity: visible }),
    rect(
      { position: vec2(0, top.add(-2)), width: canvas.width, height: 4 },
      { fill: palette.lime, opacity: visible },
    ),
    label("readback", 1700, top.add(-40), {
      color: palette.lime,
      opacity: between(sec(beats.readback + 0.3), sec(beats.encode - 0.6)),
    }),
  ];
}
