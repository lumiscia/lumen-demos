import { clamp, ease, frame, glyph, nodes as n, vec2 } from "@lumiscia/lumen-shared";
import type { NodeInput, NodeValue, Num } from "@lumiscia/lumen-shared";

import { times, type Spot } from "../lib/num.js";
import type { Face, Hex } from "../theme.js";
import { BLOOM } from "../timing.js";
import type { Lens } from "./lens.js";

export type Layer = NodeValue<"raster">;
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
  /** The widest a line runs; text that is wider shrinks to fit when `fit` is set. */
  readonly width?: Num;
  readonly align?: "left" | "center" | "right";
  readonly fit?: boolean;
  readonly spacing?: Num;
}

const faceParams = (face: Face) => ({
  font_family: face.family,
  font_weight: face.weight,
  font_style: face.style,
  ...(face.features === undefined ? {} : { font_features: { ...face.features } }),
});

export function layout(setting: Setting): TextParams {
  const { content, face, size, width, align, fit, spacing } = setting;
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
    ...(width === undefined ? {} : { max_width: width }),
    ...(align === undefined ? {} : { alignment_horizontal: align }),
    ...(fit ? { fit: "shrink" as const, max_lines: 1 } : {}),
    ...(spacing === undefined ? {} : { letter_spacing: spacing }),
  };
}

export interface TypeOptions extends Setting {
  readonly lens: Lens;
  readonly colour: Hex;
  readonly at: Spot;
  /** The point of the text box that sits on `at`: the left end of the first baseline if not given. */
  readonly pivot?: Spot;
  readonly rotation?: Num;
  /** The frame the line is halfway in, its glyphs rising one after another around it. */
  readonly arrive: number;
  /** Frames between one glyph and the next; long lines take about 18 frames in all. */
  readonly stagger?: number;
  /** Keeps the glyphs sharp when the camera pushes far in. */
  readonly sharp?: boolean;
}

/** Text set in the world, its glyphs rising in one after another around `arrive`. */
export function type(options: TypeOptions): Layer {
  const { lens, colour, at, rotation, arrive, size, face, sharp } = options;
  const glyphs =
    typeof options.content === "string"
      ? options.content.length
      : options.content.reduce((sum, span) => sum + span.text.length, 0);
  const stagger = options.stagger ?? Math.min(1.6, 18 / Math.max(glyphs, 1));
  const pivot = options.pivot ?? [0, times(size, face.baseline)];
  const grown = ease(
    BLOOM,
    clamp(
      frame
        .sub(arrive - 13 - (glyphs * stagger) / 2)
        .sub(glyph.mul(stagger))
        .div(26),
      0,
      1,
    ),
  );
  return n.text({
    ...layout(options),
    color: colour,
    ...lens.pose({ at, pivot, ...(rotation === undefined ? {} : { rotation }) }),
    glyph_opacity: grown,
    glyph_offset: vec2(0, grown.oneMinus().mul(times(size, 0.3))),
    glyph_rotation: grown.oneMinus().mul(9),
    motion_blur: 160,
    ...(sharp ? { render_mode: "msdf" as const } : {}),
  });
}
