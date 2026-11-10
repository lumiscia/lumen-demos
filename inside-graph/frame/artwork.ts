import type { HexColor } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../src/shared/design/palette.js";
import { expression, product, source, sum, vector } from "../clock.js";
import type { Scalar } from "../clock.js";
import { at, zoom } from "../graph/drawing.js";
import type { Drawing, Pose, TextParams } from "../graph/drawing.js";

/** The artwork's own animation: the square rocks as the film plays. */
const rocking = expression("-8 + 7 * sin(time * 0.8)");

/** The square's angle on a given film second, for frames frozen at that moment. */
export function angleAt(seconds: number): number {
  return Math.round((-8 + 7 * Math.sin(seconds * 0.8)) * 100) / 100;
}

export const SQUARE = { x: 640, y: 160, size: 232 } as const;

/** A centred square; the hero shape in every stage. */
export function block(
  draw: Drawing,
  x: Scalar,
  y: Scalar,
  size: Scalar,
  options: { angle?: Scalar; opacity?: Scalar; color?: HexColor } = {},
): void {
  const side = typeof size === "number" ? Math.round(size) : size;
  const half = product(side, 0.5);
  draw.shape({
    position: vector(sum(x, product(half, -1)), sum(y, product(half, -1))),
    width: side,
    height: side,
    anchor: vector(half, half),
    rotation: options.angle ?? rocking,
    fill_paint: options.color ?? palette.orange,
    opacity: options.opacity ?? 1,
    motion_blur: 180,
  });
}

export function paper(draw: Drawing, pose: Pose, opacity: Scalar = 1, shadow = true): void {
  if (shadow)
    draw.shape({
      position: at(pose, 14, 14),
      width: product(960, pose.scale),
      height: product(540, pose.scale),
      fill_paint: palette.ink,
      opacity,
      motion_blur: 180,
    });
  draw.shape({
    position: at(pose, 0, 0),
    width: product(960, pose.scale),
    height: product(540, pose.scale),
    fill_paint: palette.paper,
    stroke_enabled: true,
    stroke_paint: palette.ink,
    stroke_width: 2,
    opacity,
    motion_blur: 180,
  });
}

export function square(
  draw: Drawing,
  pose: Pose,
  options: { angle?: Scalar; opacity?: Scalar; grow?: Scalar } = {},
): void {
  const centre = SQUARE.size / 2;
  block(
    draw,
    sum(pose.x, product(SQUARE.x + centre, pose.scale)),
    sum(pose.y, product(SQUARE.y + centre, pose.scale)),
    product(SQUARE.size, pose.scale, options.grow ?? 1),
    options,
  );
}

export function words(
  draw: Drawing,
  pose: Pose,
  options: {
    opacity?: Scalar;
    shift?: Scalar;
    glyphs?: Pick<TextParams, "glyph_offset" | "glyph_opacity">;
  } = {},
): void {
  const shift = options.shift ?? 0;
  const shared = {
    scale: zoom(pose),
    color: palette.ink,
    opacity: options.opacity ?? 1,
    render_mode: "msdf",
    ...options.glyphs,
  } as const;
  draw.text({
    ...shared,
    content: "make",
    font_family: fonts.serif,
    font_size: 150,
    position: at(pose, sum(74, shift), 62),
  });
  draw.text({
    ...shared,
    content: "it move.",
    font_size: 126,
    font_weight: 600,
    letter_spacing: -5,
    position: at(pose, sum(74, shift), 267),
  });
}

export function imprint(
  draw: Drawing,
  pose: Pose,
  options: { opacity?: Scalar; reveal?: Scalar } = {},
): void {
  const opacity = options.opacity ?? 1;
  draw.shape({
    position: at(pose, 78, 468),
    width: product(800, pose.scale, options.reveal ?? 1),
    height: expression(`max(1, ${source(pose.scale)})`),
    fill_paint: palette.ink,
    opacity,
  });
  draw.text({
    content: "LUMEN   /   INSIDE THE GRAPH",
    font_family: fonts.mono,
    font_size: 13,
    position: at(pose, 78, 487),
    scale: zoom(pose),
    opacity: product(opacity, options.reveal ?? 1),
  });
}

/** The complete 960 × 540 composition the film follows. */
export function artwork(
  draw: Drawing,
  pose: Pose,
  options: { opacity?: Scalar; angle?: Scalar; shadow?: boolean } = {},
): void {
  const opacity = options.opacity ?? 1;
  paper(draw, pose, opacity, options.shadow ?? true);
  words(draw, pose, { opacity });
  square(draw, pose, { opacity, ...(options.angle === undefined ? {} : { angle: options.angle }) });
  imprint(draw, pose, { opacity });
}
