import {
  nodes as n,
  vec2,
  type Expr,
  type NodeValue,
  type Num,
  type Vec2,
} from "@lumiscia/lumen-shared";
import { luminance, mix } from "../lib/colour.js";
import { BEND, TONES, type Paper, type Tone } from "../lib/paper.js";
import { LIGHT, type Hex } from "../theme.js";

export type Layer = NodeValue<"raster">;

/** Where a sheet's origin lands on screen, its turn in degrees and its scale. */
export interface Pose {
  readonly position: Expr<Vec2>;
  readonly rotation: Num;
  readonly scale: Num;
}

/** The colours a sheet of `fill` paper shows as it catches the light and falls into shade. */
export interface Inks {
  readonly fill: Hex;
  readonly lit: Hex;
  readonly shaded: Hex;
}

/** At their strongest, facets go this far toward the lit or the shaded colour. */
const LIT = 0.33;
const SHADED = 0.22;

/** Inks for `fill` paper: very dark paper shades toward a deeper version of itself, not `shade`. */
export function inks(fill: Hex, shade: Hex): Inks {
  const dark = luminance(fill) < 0.08;
  return {
    fill,
    lit: mix(fill, LIGHT, dark ? 0.55 : 0.6),
    shaded: dark ? mix(fill, "#000000", 0.7) : mix(fill, shade, 0.85),
  };
}

const facet = (inks: Inks, tone: Tone): Hex =>
  tone > 0
    ? mix(inks.fill, inks.lit, (tone / 3) * LIT)
    : mix(inks.fill, inks.shaded, (-tone / 3) * SHADED);

/** A creased sheet of paper: its fill, each facet a touch lighter or darker, soft bends and a fine line on each fold. */
export function sheet(paper: Paper, inks: Inks, pose: Pose): Layer[] {
  const placed = {
    position: pose.position,
    rotation: pose.rotation,
    scale: vec2(pose.scale, pose.scale),
  };
  const fill = (data: string, paint: Hex, extra = {}) =>
    data === "" ? [] : [n.path({ data, fill_paint: paint, ...placed, ...extra })];
  const line = (data: string, paint: Hex, width: number) =>
    data === ""
      ? []
      : [
          n.path({
            data,
            fill_enabled: false,
            stroke_enabled: true,
            stroke_paint: paint,
            stroke_width: width,
            ...placed,
          }),
        ];
  const soft = { feather: BEND * 0.9, offset: -BEND * 0.45, opacity: 0.32 };
  return [
    ...fill(paper.outline, inks.fill),
    ...TONES.flatMap((tone) => fill(paper.facets.get(tone) ?? "", facet(inks, tone))),
    ...fill(paper.bends.lit, inks.lit, soft),
    ...fill(paper.bends.shaded, inks.shaded, soft),
    ...line(paper.ridges, mix(inks.fill, inks.lit, 0.75), 1.4),
    ...line(paper.valleys, mix(inks.fill, inks.shaded, 0.6), 1.1),
  ];
}
