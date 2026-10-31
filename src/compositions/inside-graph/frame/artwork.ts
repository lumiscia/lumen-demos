import { fonts, palette } from "../../../shared/design/palette.js";
import { expression, product, sum, vector } from "../clock.js";
import type { Scalar } from "../clock.js";
import { at, zoom } from "../graph/drawing.js";
import type { Drawing, Pose } from "../graph/drawing.js";

export interface ArtworkOptions {
  readonly paper?: boolean;
  readonly square?: boolean;
  readonly words?: boolean;
  readonly imprint?: boolean;
  readonly opacity?: Scalar;
  readonly squareOffset?: Scalar;
  readonly wordOffset?: Scalar;
}

/** The same 960 × 540 artwork is carried through every stage of the film. */
export function artwork(draw: Drawing, pose: Pose, options: ArtworkOptions = {}): void {
  const opacity = options.opacity ?? 1;
  const paper = options.paper ?? true;
  if (paper)
    draw.shape({
      position: at(pose, 0, 0),
      width: product(960, pose.scale),
      height: product(540, pose.scale),
      fill_paint: palette.paper,
      opacity,
    });
  if (options.square ?? true)
    draw.shape({
      position: at(pose, sum(640, options.squareOffset ?? 0), 160),
      width: product(232, pose.scale),
      height: product(232, pose.scale),
      fill_paint: palette.orange,
      rotation: expression("-8 + 7 * sin(time * 0.8)"),
      anchor: vector(product(116, pose.scale), product(116, pose.scale)),
      motion_blur: 180,
      opacity,
    });
  if (options.words ?? true) {
    draw.text({
      content: "make",
      font_family: fonts.serif,
      font_size: 150,
      position: at(pose, sum(74, options.wordOffset ?? 0), 62),
      scale: zoom(pose),
      color: palette.ink,
      opacity,
    });
    draw.text({
      content: "it move.",
      font_size: 126,
      font_weight: 600,
      letter_spacing: -5,
      position: at(pose, sum(74, options.wordOffset ?? 0), 267),
      scale: zoom(pose),
      color: palette.ink,
      opacity,
    });
  }
  if (options.imprint ?? true) {
    draw.shape({
      position: at(pose, 78, 468),
      width: product(800, pose.scale),
      height: product(1, pose.scale),
      fill_paint: palette.ink,
      opacity,
    });
    draw.text({
      content: "LUMEN   /   INSIDE THE GRAPH",
      font_family: fonts.mono,
      font_size: 13,
      position: at(pose, 78, 487),
      scale: zoom(pose),
      color: palette.ink,
      opacity,
    });
  }
}
