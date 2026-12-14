import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import { FRAMES, OUT_AT, PROGRESS_AT } from "../beats.js";
import { fill, group, ink, outline, stack, type Drawing, type Raster } from "../components/draw.js";
import { ORDER, reached } from "../data.js";
import { sketch, SMALL_HAND } from "../lib/sketch.js";
import { curve, ring, type Pt } from "../lib/strokes.js";
import { ACCENT, INK, INK_MID, INK_SOFT, LINE, SANS, SKY } from "../theme.js";

const Y = 340;
const LEFT = 1290;
const RIGHT = 1790;
const STOP = 17;
/** Frames the line takes from one stop to the next, and the pause at each. */
const LEG = 14;
const PAUSE = 4;

const STEPS = ORDER.steps;
const COUNT = STEPS.length;
const REACHED = reached(ORDER);
const CURRENT = REACHED - 1;
const SPACING = (RIGHT - LEFT) / Math.max(1, COUNT - 1);
const XS = STEPS.map((_, i) => LEFT + SPACING * i);
const at = (i: number): Pt => [XS[i] ?? LEFT, Y];

/** When the line sets off from stop `i` toward the next. */
const legAt = (i: number) => PROGRESS_AT + 22 + i * (LEG + PAUSE);
/** When the line reaches stop `i`; the first is reached as the line starts. */
const reachedAt = (i: number) => (i === 0 ? PROGRESS_AT + 4 : legAt(i - 1) + LEG);
/** Shrinks stop `i` away as the line retracts past it. */
const gone = (i: number) => e.tween(1, 0, OUT_AT + 4 + (i / COUNT) * 16, 10, "in_back");

/** A slightly sagging hand-drawn run from `a` to `b`. */
const sagging = (a: Pt, b: Pt, seed: number) =>
  curve(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 3 + (seed % 3)], b);

/**
 * The order's steps as stops on a dotted line. The accent line runs from stop to stop, each stop
 * popping as it is reached, up to the current one, which gets a breathing ring.
 */
export function progressLine(variant: number): Drawing {
  const track = ink(
    outline(sketch([sagging(at(0), at(COUNT - 1), 1)], variant, 70)),
    INK_SOFT,
    LINE,
    {
      dash: [0, 20],
      trim_end: e.tween(0, 1, PROGRESS_AT, 24, "in_out_cubic"),
      trim_start: e.tween(0, 1, OUT_AT, 22, "in_out_cubic"),
    },
  );
  const legs = Array.from({ length: REACHED - 1 }, (_, i) =>
    ink(outline(sketch([sagging(at(i), at(i + 1), i + 2)], variant, 80 + i)), ACCENT, LINE + 5, {
      trim_end: e.tween(0, 1, legAt(i), LEG, "in_out_sine"),
      trim_start: e.tween(0, 1, OUT_AT + (i / COUNT) * 16, 10, "in_cubic"),
    }),
  );
  const stops = XS.map((x, i) => {
    const done = i < REACHED;
    const pop = e
      .tween(0, 1, done ? reachedAt(i) : PROGRESS_AT + 6 + i * 5, 12, "out_back")
      .mul(gone(i));
    const disc = outline(
      sketch([ring([0, 0], { rx: STOP, points: 10 })], variant, 90 + i, SMALL_HAND),
      { position: [x, Y], scale: e.vec2(pop, pop) },
    );
    return group([fill(disc, done ? ACCENT : SKY), ink(disc, done ? INK : INK_SOFT, LINE - 1)]);
  });
  // Eight breaths a loop, shrinking away with its stop.
  const breathe = e
    .sin(e.frame.mul((Math.PI * 2 * 8) / FRAMES))
    .mul(0.06)
    .add(1)
    .mul(gone(CURRENT));
  const halo = ink(
    outline(
      sketch([ring([0, 0], { rx: STOP + 16, ry: STOP + 15, points: 12 })], variant, 99, SMALL_HAND),
      { position: at(CURRENT), scale: e.vec2(breathe, breathe) },
    ),
    INK,
    LINE - 2,
    { trim_end: e.tween(0, 1, reachedAt(CURRENT) + 6, 16, "out_cubic") },
  );
  return group([track, ...legs, ...stops, halo]);
}

/** Each step's name under its stop, the current one heaviest. */
export function progressLabels(): Raster {
  return stack(
    ...STEPS.map((label, i) => {
      const start = PROGRESS_AT + 10 + i * 5;
      return n.text({
        content: label,
        font_family: SANS,
        font_size: 32,
        font_weight: i === CURRENT ? 650 : 450,
        color: i === CURRENT ? INK : i < REACHED ? INK_MID : INK_SOFT,
        alignment_horizontal: "center",
        max_width: SPACING - 16,
        max_lines: 1,
        fit: "shrink",
        position: [XS[i] ?? LEFT, Y + 44],
        glyph_offset: e.vec2(0, e.tween(14, 0, e.glyph.mul(0.6).add(start), 14, "out_cubic")),
        opacity: e
          .tween(0, 1, start, 14, "out_cubic")
          .mul(e.tween(1, 0, OUT_AT + 2 + i * 3, 10, "in_cubic")),
      });
    }),
  );
}
