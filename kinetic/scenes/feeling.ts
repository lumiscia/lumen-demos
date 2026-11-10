import type { Composition } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../src/shared/design/palette.js";
import { expression, spring, tween } from "../../src/shared/motion/tween.js";
import { beats } from "../timing.js";
import type { FlightPose } from "../type/flight.js";
import { orbit, word, type GlyphMotion } from "../type/word.js";

export const feelingStop = [1430, 794] as const;

/** Glyphs spring up out of the blue columns, then strain toward the full stop before it pulls them in. */
function lift(start: number): GlyphMotion {
  const settle = spring(`${start} + glyph * 2`, 240, 15);
  const strain = tween(0, 60, beats.gather - 18, 18, "in_quad");
  return {
    glyph_offset: expression(`vec2(${strain} * glyph / glyph_count, (1 - ${settle}) * 380)`),
    glyph_rotation: expression(`(1 - ${settle}) * -28`),
    glyph_opacity: expression(`clamp((frame - ${start} - glyph * 2) / 3, 0, 1)`),
  };
}

/** Slides in, then is swallowed by the full stop. */
function gathered(x: number, y: number, start: number): FlightPose[] {
  return [
    [start, x + 140, y, 1, 0],
    [start + 18, x, y, 1, 0],
    [beats.gather, x, y, 1, 0],
    [beats.gather + 6, x, y, 1.05, 0],
    [beats.gather + 20, x, y, 0.02, 0],
  ];
}

export function feeling(composition: Composition) {
  const words = [
    { content: "Follow", size: 420, rest: [150, 92], start: beats.follow, color: palette.paper },
    {
      content: "the",
      size: 130,
      rest: [168, 640],
      start: beats.follow + 8,
      color: palette.lime,
      family: fonts.sans,
      weight: 500,
    },
    {
      content: "feeling",
      size: 420,
      rest: [480, 420],
      start: beats.follow + 10,
      color: palette.paper,
    },
  ] as const;
  return words.map(({ rest, start, ...type }) =>
    word(composition, {
      ...type,
      tracking: -5,
      poses: gathered(rest[0], rest[1], start),
      anchor: orbit(rest, feelingStop),
      glyphs: lift(start),
    }),
  );
}
