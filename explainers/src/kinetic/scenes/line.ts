import { cos, ease, glyph, sin, tween, vec2 } from "@lumiscia/lumen-shared";
import type { Expr } from "@lumiscia/lumen-shared";
import { masked, rect } from "../../components/primitives.js";
import { between } from "../../lib/clock.js";
import { fonts, palette } from "../../theme.js";
import { word } from "../components/word.js";
import type { FlightPose } from "../lib/flight.js";
import { beats, stage } from "../timing.js";
import { wavePhase } from "./wave.js";

/** The ink baseline the falling full stop splashes into. */
export function baseline() {
  const width = tween(48, 1980, beats.splash - 1, 18, ease.outExpo);
  return rect({
    width,
    height: tween(30, 14, beats.splash - 1, 8, ease.outCubic),
    position: vec2(width.div(-2).add(960), stage.line),
    fill_paint: palette.ink,
    opacity: between(beats.splash - 1, beats.surge + 34),
    motion_blur: 180,
  });
}

/** Rises from below the baseline glyph by glyph, overshooting before it settles. */
function rise(start: number, stagger: number, extra?: Expr<number>) {
  const lift = tween(560, 0, glyph.mul(stagger).add(start), 15, ease.outBack);
  return vec2(0, extra ? lift.add(extra) : lift);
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
export function line() {
  const sink = tween(0, 600, glyph.mul(2).add(beats.swap), 12, ease.inBack);
  const phase = wavePhase(glyph.mul(190).add(820));
  const swell = (peak: number) => tween(0, peak, beats.swap + 16, 12, ease.outCubic);
  const sans = { family: fonts.sans, weight: 550, tracking: -5 } as const;
  const words = [
    word({
      ...sans,
      content: "A",
      size: 200,
      poses: [
        [10, 300, 542, 1, 0],
        [beats.swap + 14, 300, 542, 1, 0],
      ],
      glyphs: { glyph_offset: rise(14, 1.5, sink) },
    }),
    word({
      content: "word",
      size: 480,
      tracking: -6,
      poses: [
        [10, 520, 278, 1, 0],
        [beats.swap + 20, 520, 278, 1, 0],
      ],
      glyphs: { glyph_offset: rise(16, 1.5, sink) },
    }),
    word({
      ...sans,
      content: "becomes",
      size: 118,
      poses: pushed(96, 620, beats.swap),
      glyphs: { glyph_offset: rise(beats.swap + 4, 1.2) },
    }),
    word({
      ...sans,
      content: "a",
      size: 118,
      poses: pushed(612, 620, beats.swap + 6),
      glyphs: { glyph_offset: rise(beats.swap + 12, 1) },
    }),
    word({
      content: "wave",
      size: 470,
      tracking: -5,
      color: palette.orange,
      poses: pushed(760, 288, beats.swap + 6),
      glyphs: {
        glyph_offset: rise(beats.swap + 8, 2.5, swell(44).mul(sin(phase))),
        glyph_rotation: swell(7).mul(cos(phase)),
      },
    }),
  ];
  const above = rect({
    width: 1920,
    height: stage.line,
    position: [0, 0],
    fill_paint: "#ffffff",
    motion_blur: 180,
  });
  return masked(words, above);
}
