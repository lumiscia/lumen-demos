import { fonts, palette } from "../../src/shared/design/palette.js";
import { gate, move, sum, vector } from "../clock.js";
import type { Drawing } from "../graph/drawing.js";
import { times } from "../timeline.js";

/** Host memory rises under the GPU; frames are read back across its edge. */
export function readback(draw: Drawing): void {
  const top = sum(
    1080,
    move(0, -320, times.readback, times.readback + 0.5, "out_cubic"),
    move(0, -760, times.encode - 0.6, times.encode),
  );
  const visible = gate(times.readback, times.encode + 0.1);
  draw.shape({
    position: vector(0, top),
    width: 1920,
    height: 1080,
    fill_paint: palette.paper,
    opacity: visible,
    motion_blur: 180,
  });
  draw.shape({
    position: vector(0, sum(top, -2)),
    width: 1920,
    height: 4,
    fill_paint: palette.lime,
    opacity: visible,
    motion_blur: 180,
  });
  draw.text({
    content: "readback",
    font_family: fonts.mono,
    font_size: 22,
    position: vector(1700, sum(top, -40)),
    color: palette.lime,
    opacity: gate(times.readback + 0.3, times.encode - 0.6),
  });
}
