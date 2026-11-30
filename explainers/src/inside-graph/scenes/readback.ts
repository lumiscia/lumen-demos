import { ease, sec, tween, vec2 } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { fonts, palette } from "../../theme.js";
import { shape, text } from "../components/ink.js";
import { beats } from "../timing.js";

/** Host memory rises under the GPU; frames are read back across its edge. */
export function readback() {
  const top = tween(0, -320, sec(beats.readback), sec(0.5), ease.outCubic)
    .add(tween(0, -760, sec(beats.encode - 0.6), sec(0.6), ease.inOutCubic))
    .add(1080);
  const visible = between(sec(beats.readback), sec(beats.encode + 0.1));
  return [
    shape({
      position: vec2(0, top),
      width: 1920,
      height: 1080,
      fill_paint: palette.paper,
      opacity: visible,
      motion_blur: 180,
    }),
    shape({
      position: vec2(0, top.add(-2)),
      width: 1920,
      height: 4,
      fill_paint: palette.lime,
      opacity: visible,
      motion_blur: 180,
    }),
    text({
      content: "readback",
      font_family: fonts.mono,
      font_size: 22,
      position: vec2(1700, top.add(-40)),
      color: palette.lime,
      opacity: between(sec(beats.readback + 0.3), sec(beats.encode - 0.6)),
    }),
  ];
}
