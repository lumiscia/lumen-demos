import { expressions as e } from "@lumiscia/lumen-shared";
import type { Expr } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { clipped, rect, type Drawing, type Raster } from "../../lib/draw.js";
import { canvas, fonts, palette } from "../../theme.js";
import { word } from "../components/word.js";
import type { Pose } from "../lib/pose.js";
import { beats, stage, surgeAt } from "../timing.js";
import { wavePhase } from "./wave.js";

/** The ink baseline the falling full stop splashes into. */
export function baseline(): Drawing {
  const width = e.tween(48, 1980, beats.splash - 1, 18, "out_expo");
  return rect(
    {
      width,
      height: e.tween(30, 14, beats.splash - 1, 8, "out_cubic"),
      position: e.vec2(width.div(-2).add(canvas.width / 2), stage.line),
    },
    { fill: palette.ink, opacity: between(beats.splash - 1, beats.surge + 34) },
  );
}

/** Rises from below the baseline glyph by glyph, overshooting before it settles. */
function rise(start: number, stagger: number, extra?: Expr<number>) {
  const lift = e.tween(560, 0, e.glyph.mul(stagger).add(start), 15, "out_back");
  return e.vec2(0, extra ? lift.add(extra) : lift);
}

/** Pushed up and out by the column that surges beneath it. */
function pushed(x: number, y: number, entry: number): Pose[] {
  const hit = Math.round(surgeAt(x) + 3);
  return [
    [entry, x, y, 1, 0],
    [hit, x, y, 1, 0],
    [hit + 12, x, y - 1000, 1, -5],
  ];
}

/** "A word" stands on the line, sinks through it, and "becomes a wave." rises in its place. */
export function line(): Raster {
  const sink = e.tween(0, 600, e.glyph.mul(2).add(beats.swap), 12, "in_back");
  const phase = wavePhase(e.glyph.mul(190).add(820));
  const swell = (peak: number) => e.tween(0, peak, beats.swap + 16, 12, "out_cubic");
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
        glyph_offset: rise(beats.swap + 8, 2.5, swell(44).mul(e.sin(phase))),
        glyph_rotation: swell(7).mul(e.cos(phase)),
      },
    }),
  ];
  const above = rect({ width: canvas.width, height: stage.line }, { fill: palette.ink });
  return clipped(words, above);
}
