import { ease, frame, glyph, nodes as n, sin, tween, vec2 } from "@lumiscia/lumen-shared";

import { boil, curve, ink, ring, sketch, stack, type Layer, type Pt } from "./boil.js";
import { ORDER } from "./data.js";
import {
  ACCENT,
  FRAMES,
  INK,
  INK_MID,
  INK_SOFT,
  LINE,
  OUT_AT,
  PROGRESS_AT,
  SANS,
  SKY,
  type Hex,
} from "./theme.js";

const Y = 340;
const LEFT = 1290;
const RIGHT = 1790;
const STOP = 17;
/** Frames the line takes from one stop to the next, and the pause at each. */
const LEG = 14;
const PAUSE = 4;
/** Small drawings stray less. */
const SMALL = { wobble: 1.2, boil: 1.1 };

/** A slightly sagging hand-drawn run from `a` to `b`. */
const run = (a: Pt, b: Pt, seed: number): Pt[] => {
  const mid: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 3 + (seed % 3)];
  return [a, mid, b];
};

/** Shrinks a stop away as the line retracts past it. */
const gone = (i: number, count: number) =>
  tween(1, 0, OUT_AT + 4 + (i / count) * 16, 10, ease.inBack);

/**
 * The order's steps as stops on a dotted line. The accent line runs from stop to stop, each stop
 * popping as it is reached, up to the current one, which gets a ring.
 */
export function progress(): Layer {
  const { steps, step } = ORDER;
  const count = steps.length;
  const reached = Math.max(1, Math.min(step, count));
  const xs = steps.map((_, i) => LEFT + ((RIGHT - LEFT) * i) / Math.max(1, count - 1));
  const at = (i: number): Pt => [xs[i]!, Y];
  const arrive = (i: number) => PROGRESS_AT + 22 + i * (LEG + PAUSE);
  const retract = tween(0, 1, OUT_AT, 22, ease.inOutCubic);
  const spacing = (RIGHT - LEFT) / Math.max(1, count - 1);

  const track = boil((v) =>
    n.path({
      data: sketch([curve(...run(at(0), at(count - 1), 1))], v, 70),
      fill_enabled: false,
      stroke_enabled: true,
      stroke_paint: INK_SOFT,
      stroke_width: LINE,
      stroke_dash: [0, 20],
      trim_end: tween(0, 1, PROGRESS_AT, 24, ease.inOutCubic),
      trim_start: retract,
    }),
  );
  const legs = Array.from({ length: reached - 1 }, (_, i) =>
    boil((v) =>
      ink(sketch([curve(...run(at(i), at(i + 1), i + 2))], v, 80 + i), {
        paint: ACCENT,
        width: LINE + 5,
        trimEnd: tween(0, 1, arrive(i), LEG, ease.inOutSine),
        trimStart: tween(0, 1, OUT_AT + (i / count) * 16, 10, ease.inCubic),
      }),
    ),
  );

  const stops = xs.map((x, i) => {
    const center = vec2(x, Y);
    const done = i < reached;
    const pop = tween(
      0,
      1,
      done ? arrive(i - 1) + (i === 0 ? 0 : LEG) : PROGRESS_AT + 6 + i * 5,
      12,
      ease.outBack,
    ).mul(gone(i, count));
    const dot = (fill: Hex, stroke: Hex, seed: number) =>
      boil((v) =>
        n.path({
          data: sketch([ring([0, 0], STOP, STOP, 10)], v, seed, SMALL),
          fill_paint: fill,
          stroke_enabled: true,
          stroke_paint: stroke,
          stroke_width: LINE - 1,
          position: center,
          scale: vec2(pop, pop),
        }),
      );
    return dot(done ? ACCENT : SKY, done ? INK : INK_SOFT, 90 + i);
  });

  const current = reached - 1;
  const ringAt = arrive(current - 1) + (current === 0 ? 0 : LEG) + 6;
  // The ring breathes eight times a loop, and shrinks away with its stop.
  const breathe = sin(frame.mul((Math.PI * 2 * 8) / FRAMES))
    .mul(0.06)
    .add(1)
    .mul(gone(current, count));
  const halo = boil((v) =>
    ink(sketch([ring([0, 0], STOP + 16, STOP + 15, 12)], v, 99, SMALL), {
      paint: INK,
      width: LINE - 2,
      position: vec2(xs[current]!, Y),
      trimEnd: tween(0, 1, ringAt, 16, ease.outCubic),
      scale: vec2(breathe, breathe),
    }),
  );

  const labels = steps.map((label, i) => {
    const shown = tween(0, 1, PROGRESS_AT + 10 + i * 5, 14, ease.outCubic);
    const hidden = tween(1, 0, OUT_AT + 2 + i * 3, 10, ease.inCubic);
    return n.text({
      content: label,
      font_family: SANS,
      font_size: 32,
      font_weight: i === current ? 650 : 450,
      color: i === current ? INK : i < reached ? INK_MID : INK_SOFT,
      alignment_horizontal: "center",
      max_width: spacing - 16,
      max_lines: 1,
      fit: "shrink",
      position: vec2(xs[i]! - (spacing - 16) / 2, Y + 44),
      glyph_offset: vec2(
        0,
        tween(14, 0, glyph.mul(0.6).add(PROGRESS_AT + 10 + i * 5), 14, ease.outCubic),
      ),
      opacity: shown.mul(hidden),
    });
  });

  return stack(track, ...legs, ...stops, halo, ...labels);
}
