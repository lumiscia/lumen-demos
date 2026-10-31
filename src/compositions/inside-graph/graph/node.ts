import type { HexColor } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../../shared/design/palette.js";
import { product } from "../clock.js";
import type { Scalar } from "../clock.js";
import { at, zoom } from "./drawing.js";
import type { Drawing, Pose } from "./drawing.js";

export function graphNode(
  draw: Drawing,
  pose: Pose,
  title: string,
  accent: HexColor,
  opacity: Scalar = 1,
): void {
  draw.shape({
    position: at(pose, 0, 0),
    width: product(320, pose.scale),
    height: product(106, pose.scale),
    fill_paint: palette.paper,
    stroke_enabled: true,
    stroke_paint: palette.ink,
    stroke_width: 2,
    opacity,
  });
  draw.shape({
    position: at(pose, 0, 0),
    width: product(9, pose.scale),
    height: product(106, pose.scale),
    fill_paint: accent,
    opacity,
  });
  draw.text({
    content: title,
    font_family: fonts.mono,
    font_size: 25,
    position: at(pose, 27, 37),
    scale: zoom(pose),
    opacity,
  });
}
