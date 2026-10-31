import type { HexColor } from "@lumiscia/lumen-shared";
import { palette } from "../../../shared/design/palette.js";
import { product, vector } from "../clock.js";
import type { Scalar } from "../clock.js";
import { at, zoom } from "../graph/drawing.js";
import type { Drawing, Pose } from "../graph/drawing.js";
import { artwork } from "./artwork.js";

export function texture(
  draw: Drawing,
  pose: Pose,
  channel: "shape" | "text" | "output",
  opacity: Scalar = 1,
): void {
  draw.shape({
    position: at(pose, 0, 0),
    width: product(960, pose.scale),
    height: product(540, pose.scale),
    fill_paint: channel === "output" ? palette.paper : "#dedbd3",
    opacity,
    stroke_enabled: true,
    stroke_paint: palette.ink,
    stroke_width: 2,
  });
  artwork(draw, pose, {
    paper: false,
    square: channel !== "text",
    words: channel !== "shape",
    imprint: channel === "output",
    opacity,
  });
  if (channel !== "output") {
    draw.text({
      content: channel === "shape" ? "SHAPE" : "TEXT",
      font_size: 23,
      position: at(pose, 40, 480),
      scale: zoom(pose),
      opacity,
    });
  }
}

export function tickStrip(
  draw: Drawing,
  y: number,
  x: Scalar,
  color: HexColor = palette.ink,
): void {
  for (let index = 0; index < 12; index++) {
    draw.shape({
      width: 28,
      height: 12,
      position: vector(product(index, 150), y),
      fill_paint: color,
      opacity: 0.22,
    });
  }
  draw.shape({
    width: 100,
    height: 12,
    position: vector(x, y),
    fill_paint: palette.orange,
    motion_blur: 180,
  });
}
