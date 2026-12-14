import { nodes as n, expressions as e } from "@lumiscia/lumen-shared";
import type { Color, NodeProps } from "@lumiscia/lumen-shared";
import type { Raster } from "../../lib/draw.js";
import { fonts, palette } from "../../theme.js";
import { flight, type Pose } from "../lib/pose.js";

export type GlyphMotion = Pick<
  NodeProps<"text">,
  "glyph_offset" | "glyph_scale" | "glyph_rotation" | "glyph_opacity"
>;

export interface FlyingWord {
  readonly content: string;
  readonly size: number;
  readonly poses: readonly Pose[];
  readonly family?: NodeProps<"text">["font_family"];
  readonly weight?: number;
  readonly tracking?: number;
  readonly color?: Color;
  /** Pivot for the pose scale and rotation, relative to the text origin. */
  readonly anchor?: readonly [number, number];
  readonly glyphs?: GlyphMotion;
}

/** Fades in over `fade` frames from `start` and out over the last `fade` before `end`. */
function visible(start: number, end: number, fade = 2) {
  return e.tween(0, 1, start, fade).mul(e.tween(1, 0, end - fade, fade));
}

/** A word that flies through its poses, shown from the first to the last. */
export function word(options: FlyingWord): Raster {
  const { poses } = options;
  const first = poses[0];
  const last = poses[poses.length - 1];
  if (!first || !last) throw new Error("A flying word needs poses.");
  return n.text({
    content: options.content,
    font_family: options.family ?? fonts.serif,
    font_size: options.size,
    font_weight: options.weight ?? 400,
    letter_spacing: options.tracking ?? -3,
    color: options.color ?? palette.ink,
    render_mode: "msdf",
    anchor: [...(options.anchor ?? [0, 0])],
    ...flight(poses),
    ...options.glyphs,
    opacity: visible(first[0], last[0]),
    motion_blur: 180,
  });
}

/** Anchor that turns pose rotation and scale into an orbit around `pivot`. */
export function orbit(
  rest: readonly [number, number],
  pivot: readonly [number, number],
): [number, number] {
  return [pivot[0] - rest[0], pivot[1] - rest[1]];
}
