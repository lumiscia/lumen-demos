import { clamp, ease, frame, glyph, nodes as n, vec2 } from "@lumiscia/lumen-sdk";
import type { NodeInput, Num } from "@lumiscia/lumen-sdk";

import { lift } from "../lib/motion.js";
import type { Spot } from "../lib/spot.js";
import { BLOOM, type Face, type Hex } from "../theme.js";
import { SHUTTER, type Layer } from "./layers.js";
import type { Lens } from "./lens.js";

type TextParams = NonNullable<NodeInput<"text">["params"]>;

/** A run of text in its own face or colour. */
export interface Span {
  readonly text: string;
  readonly face?: Face;
  readonly colour?: Hex;
}

/** Everything that decides how text lays out, shared by the drawing and its measure. */
export interface Setting {
  readonly content: string | readonly Span[];
  readonly face: Face;
  readonly size: Num;
  /** Which end of the line sits on its point: the left if not given. */
  readonly align?: "left" | "center" | "right";
  /** The widest a line runs: longer text wraps, or shrinks to fit on one line when `fit` is set. */
  readonly width?: Num;
  readonly fit?: boolean;
}

const faceParams = (face: Face) => ({
  font_family: face.family,
  font_weight: face.weight,
  font_style: face.style,
  ...(face.features === undefined ? {} : { font_features: { ...face.features } }),
});

/** Text node params for `setting`, its position on the first line's baseline. */
export function textParams({ content, face, size, align, width, fit }: Setting): TextParams {
  return {
    content:
      typeof content === "string"
        ? content
        : content.map((span) => ({
            text: span.text,
            ...(span.face === undefined ? {} : faceParams(span.face)),
            ...(span.colour === undefined ? {} : { color: span.colour }),
          })),
    ...faceParams(face),
    font_size: size,
    alignment_horizontal: align ?? "left",
    alignment_vertical: "baseline",
    ...(width === undefined ? {} : { max_width: width }),
    ...(fit ? { fit: "shrink" as const, max_lines: 1 } : {}),
  };
}

export interface TextOptions extends Setting {
  readonly lens: Lens;
  readonly colour: Hex;
  /** The world point the line's baseline sits on, at the end `align` names. */
  readonly at: Spot;
  /** Puts `at` on the middle of the capitals instead of the baseline. */
  readonly middle?: boolean;
  readonly rotation?: Num;
  /** The frame the line is halfway in, its glyphs rising one after another around it. */
  readonly arrive: number;
  /** Frames between one glyph and the next; long lines take about 18 frames in all. */
  readonly stagger?: number;
  /** Keeps the glyphs sharp when the camera pushes far in. */
  readonly sharp?: boolean;
}

const glyphCount = (content: Setting["content"]): number =>
  typeof content === "string"
    ? content.length
    : content.reduce((sum, span) => sum + span.text.length, 0);

/** Text set in the world, its glyphs rising in one after another around `arrive`. */
export function text(options: TextOptions): Layer {
  const { lens, colour, at, rotation = 0, arrive, size, face } = options;
  const glyphs = glyphCount(options.content);
  const stagger = options.stagger ?? Math.min(1.6, 18 / Math.max(glyphs, 1));
  const lead = arrive - 13 - (glyphs * stagger) / 2;
  const grown = ease(BLOOM, clamp(frame.sub(lead).sub(glyph.mul(stagger)).div(26), 0, 1));
  const pivot: Spot = [0, options.middle ? lift(size).mul(-face.cap / 2) : 0];
  return n.text({
    ...textParams(options),
    color: colour,
    ...lens.pose({ at, pivot, rotation }),
    glyph_opacity: grown,
    glyph_offset: vec2(0, grown.oneMinus().mul(lift(size).mul(0.3))),
    glyph_rotation: grown.oneMinus().mul(9),
    motion_blur: SHUTTER,
    ...(options.sharp ? { render_mode: "msdf" as const } : {}),
  });
}
