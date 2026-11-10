import type { Composition, NodeInput } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../src/shared/design/palette.js";
import { text } from "../../src/shared/graph/scene.js";
import { flight, visible, type FlightPose } from "./flight.js";

type TextParams = NonNullable<NodeInput<"text">["params"]>;
export type GlyphMotion = Pick<
  TextParams,
  "glyph_offset" | "glyph_scale" | "glyph_rotation" | "glyph_opacity"
>;

export interface FlyingWord {
  readonly content: string;
  readonly size: number;
  readonly poses: readonly FlightPose[];
  readonly family?: string;
  readonly weight?: number;
  readonly tracking?: number;
  readonly color?: TextParams["color"];
  /** Pivot for the pose scale and rotation, relative to the text origin. */
  readonly anchor?: readonly [number, number];
  readonly glyphs?: GlyphMotion;
}

export function word(composition: Composition, options: FlyingWord) {
  const { poses } = options;
  const first = poses[0];
  const last = poses[poses.length - 1];
  if (!first || !last) throw new Error("A flying word needs a trajectory.");
  return text(composition, {
    content: options.content,
    font_family: options.family ?? fonts.serif,
    font_size: options.size,
    font_weight: options.weight ?? 400,
    letter_spacing: options.tracking ?? -3,
    color: options.color ?? palette.ink,
    render_mode: "msdf",
    anchor: options.anchor ?? [0, 0],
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
