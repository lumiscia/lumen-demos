import { max, sin, time } from "@lumiscia/lumen-shared";
import type { HexColor, Num, NodeProps } from "@lumiscia/lumen-shared";
import { plus, point, times } from "../../lib/num.js";
import { fonts, palette } from "../../theme.js";
import { at, zoom, type Pose } from "../lib/pose.js";
import { shape, text } from "./ink.js";

/** The artwork's own animation: the square rocks as the film plays. */
const rocking = sin(time.mul(0.8)).mul(7).add(-8);

/** The square's angle on a given film second, for frames frozen at that moment. */
export function angleAt(seconds: number): number {
  return Math.round((-8 + 7 * Math.sin(seconds * 0.8)) * 100) / 100;
}

export const SQUARE = { x: 640, y: 160, size: 232 } as const;

/** A centred square; the hero shape in every stage. */
export function block(
  x: Num,
  y: Num,
  size: Num,
  options: { angle?: Num; opacity?: Num; color?: HexColor } = {},
) {
  const side = typeof size === "number" ? Math.round(size) : size;
  const half = times(side, 0.5);
  return shape({
    position: point(plus(x, times(half, -1)), plus(y, times(half, -1))),
    width: side,
    height: side,
    anchor: point(half, half),
    rotation: options.angle ?? rocking,
    fill_paint: options.color ?? palette.orange,
    opacity: options.opacity ?? 1,
    motion_blur: 180,
  });
}

export function paper(pose: Pose, opacity: Num = 1, shadow = true) {
  const sheet = {
    width: times(960, pose.scale),
    height: times(540, pose.scale),
    opacity,
    motion_blur: 180,
  };
  return [
    ...(shadow ? [shape({ ...sheet, position: at(pose, 14, 14), fill_paint: palette.ink })] : []),
    shape({
      ...sheet,
      position: at(pose, 0, 0),
      fill_paint: palette.paper,
      stroke_enabled: true,
      stroke_paint: palette.ink,
      stroke_width: 2,
    }),
  ];
}

export function square(pose: Pose, options: { angle?: Num; opacity?: Num; grow?: Num } = {}) {
  const centre = SQUARE.size / 2;
  return block(
    plus(pose.x, times(SQUARE.x + centre, pose.scale)),
    plus(pose.y, times(SQUARE.y + centre, pose.scale)),
    times(SQUARE.size, pose.scale, options.grow ?? 1),
    options,
  );
}

export function words(
  pose: Pose,
  options: {
    opacity?: Num;
    shift?: Num;
    glyphs?: Pick<NodeProps<"text">, "glyph_offset" | "glyph_opacity">;
  } = {},
) {
  const left = plus(74, options.shift ?? 0);
  const shared = {
    scale: zoom(pose),
    color: palette.ink,
    opacity: options.opacity ?? 1,
    render_mode: "msdf",
    ...options.glyphs,
  } as const;
  return [
    text({
      ...shared,
      content: "make",
      font_family: fonts.serif,
      font_size: 150,
      position: at(pose, left, 62),
    }),
    text({
      ...shared,
      content: "it move.",
      font_size: 126,
      font_weight: 600,
      letter_spacing: -5,
      position: at(pose, left, 267),
    }),
  ];
}

export function imprint(pose: Pose, options: { opacity?: Num; reveal?: Num } = {}) {
  const opacity = options.opacity ?? 1;
  const reveal = options.reveal ?? 1;
  return [
    shape({
      position: at(pose, 78, 468),
      width: times(800, pose.scale, reveal),
      height: max(1, pose.scale),
      fill_paint: palette.ink,
      opacity,
    }),
    text({
      content: "LUMEN   /   INSIDE THE GRAPH",
      font_family: fonts.mono,
      font_size: 13,
      position: at(pose, 78, 487),
      scale: zoom(pose),
      opacity: times(opacity, reveal),
    }),
  ];
}
