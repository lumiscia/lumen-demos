import { clamp, ease, frame, glyph, glyphCount, tween, vec2 } from "@lumiscia/lumen-shared";
import { springFrom } from "../../lib/clock.js";
import { fonts, palette } from "../../theme.js";
import { orbit, word, type GlyphMotion } from "../components/word.js";
import type { FlightPose } from "../lib/flight.js";
import { beats } from "../timing.js";

export const feelingStop = [1430, 794] as const;

/** Glyphs spring up out of the blue columns, then strain toward the full stop before it pulls them in. */
function lift(start: number): GlyphMotion {
  const settle = springFrom(glyph.mul(2).add(start), 240, 15).oneMinus();
  const strain = tween(0, 60, beats.gather - 18, 18, ease.inQuad);
  return {
    glyph_offset: vec2(strain.mul(glyph).div(glyphCount), settle.mul(380)),
    glyph_rotation: settle.mul(-28),
    glyph_opacity: clamp(frame.sub(start).sub(glyph.mul(2)).div(3), 0, 1),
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

export function feeling() {
  return words.map(({ rest, start, ...type }) =>
    word({
      ...type,
      tracking: -5,
      poses: gathered(rest[0], rest[1], start),
      anchor: orbit(rest, feelingStop),
      glyphs: lift(start),
    }),
  );
}
