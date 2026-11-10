import type { Composition } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../src/shared/design/palette.js";
import { rectangle } from "../../src/shared/graph/scene.js";
import { between, expression, tween } from "../../src/shared/motion/tween.js";
import { wavePhase } from "../motifs/stripes.js";
import { beats, stage } from "../timing.js";
import type { FlightPose } from "../type/flight.js";
import { reveal } from "../type/reveal.js";
import { word } from "../type/word.js";

/** The ink baseline the falling full stop splashes into. */
export function baseline(composition: Composition) {
  const width = tween(48, 1980, beats.splash - 1, 18, "out_expo");
  return rectangle(composition, {
    width: expression(width),
    height: expression(tween(30, 14, beats.splash - 1, 8)),
    position: expression(`vec2(960 - ${width} / 2, ${stage.line})`),
    fill_paint: palette.ink,
    opacity: expression(between(beats.splash - 1, beats.surge + 34)),
    motion_blur: 180,
  });
}

/** Rises from below the baseline glyph by glyph, overshooting before it settles. */
function rise(start: number, stagger: number, extra = ""): `=${string}` {
  return expression(
    `vec2(0, ${tween(560, 0, `${start} + glyph * ${stagger}`, 15, "out_back")}${extra})`,
  );
}

/** Pushed up and out by the column that surges beneath it. */
function pushed(x: number, y: number, entry: number): FlightPose[] {
  const hit = Math.round(beats.surge + (x / 80) * 0.75 + 3);
  return [
    [entry, x, y, 1, 0],
    [hit, x, y, 1, 0],
    [hit + 12, x, y - 1000, 1, -5],
  ];
}

/** "A word" stands on the line, sinks through it, and "becomes a wave." rises in its place. */
export function line(composition: Composition) {
  const sink = `${tween(0, 600, `${beats.swap} + glyph * 2`, 12, "in_back")}`;
  const wave = `${tween(0, 44, beats.swap + 16, 12)} * sin(${wavePhase("820 + glyph * 190")})`;
  const sans = { family: fonts.sans, weight: 550, tracking: -5 } as const;
  const words = [
    word(composition, {
      ...sans,
      content: "A",
      size: 200,
      poses: [
        [10, 300, 542, 1, 0],
        [beats.swap + 14, 300, 542, 1, 0],
      ],
      glyphs: { glyph_offset: rise(14, 1.5, ` + ${sink}`) },
    }),
    word(composition, {
      content: "word",
      size: 480,
      tracking: -6,
      poses: [
        [10, 520, 278, 1, 0],
        [beats.swap + 20, 520, 278, 1, 0],
      ],
      glyphs: { glyph_offset: rise(16, 1.5, ` + ${sink}`) },
    }),
    word(composition, {
      ...sans,
      content: "becomes",
      size: 118,
      poses: pushed(96, 620, beats.swap),
      glyphs: { glyph_offset: rise(beats.swap + 4, 1.2) },
    }),
    word(composition, {
      ...sans,
      content: "a",
      size: 118,
      poses: pushed(612, 620, beats.swap + 6),
      glyphs: { glyph_offset: rise(beats.swap + 12, 1) },
    }),
    word(composition, {
      content: "wave",
      size: 470,
      tracking: -5,
      color: palette.orange,
      poses: pushed(760, 288, beats.swap + 6),
      glyphs: {
        glyph_offset: rise(beats.swap + 8, 2.5, ` + ${wave}`),
        glyph_rotation: expression(
          `${tween(0, 7, beats.swap + 16, 12)} * cos(${wavePhase("820 + glyph * 190")})`,
        ),
      },
    }),
  ];
  return reveal(composition, words, { width: 1920, height: stage.line, position: [0, 0] });
}
