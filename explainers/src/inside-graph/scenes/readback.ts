import { expressions as e } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { rect, type Drawing } from "../../lib/draw.js";
import { canvas, palette } from "../../theme.js";
import { label } from "../components/label.js";
import { beats } from "../timing.js";

/** Host memory rises under the GPU; frames are read back across its edge. */
export function readback(): Drawing[] {
  const top = e
    .tween(0, -320, e.sec(beats.readback), e.sec(0.5), "out_cubic")
    .add(e.tween(0, -760, e.sec(beats.encode - 0.6), e.sec(0.6), "in_out_cubic"))
    .add(canvas.height);
  const visible = between(e.sec(beats.readback), e.sec(beats.encode + 0.1));
  return [
    rect({ position: e.vec2(0, top), ...canvas }, { fill: palette.paper, opacity: visible }),
    rect(
      { position: e.vec2(0, top.add(-2)), width: canvas.width, height: 4 },
      { fill: palette.lime, opacity: visible },
    ),
    label("readback", 1700, top.add(-40), {
      color: palette.lime,
      opacity: between(e.sec(beats.readback + 0.3), e.sec(beats.encode - 0.6)),
    }),
  ];
}
