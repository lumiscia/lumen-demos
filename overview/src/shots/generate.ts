import { expressions as e, type Expr } from "@lumiscia/lumen-shared";

import { draw, filled, path, rect, stroked, type Drawing } from "../components/draw.js";
import { headline } from "../components/headline.js";
import { black, masked, pick, stack, type Layer } from "../components/layers.js";
import { field, picture } from "../components/picture.js";
import { breakup, screen } from "../components/screen.js";
import { label } from "../components/text.js";
import { form } from "../lib/forms.js";
import { count, flag, pulse, stepped, steps, words } from "../lib/signals.js";
import { H, MARGIN, W, WHITE } from "../theme.js";
import { beat, every } from "../track.js";
import type { Shot } from "./shot.js";

const TILE = 330;
const TILE_GAP = 32;
const TILES_TOP = 380;
const NAME = (seed: number): string => String(seed).padStart(4, "0");

/** Ten variants of the picture in a sheet, each re-rolled on `step`. */
function sheet(step: Expr<number>): Layer {
  // Every roll moves the light on, so each tile shows a different piece of it.
  const { light } = field(190, 23, step.mul(3.7).add(e.frame.mul(0.03)));
  const forms: Drawing[] = [];
  const lines: Drawing[] = [];
  const names: Layer[] = [];
  for (let i = 0; i < 10; i += 1) {
    const cx = MARGIN + (i % 5) * (TILE + TILE_GAP) + TILE / 2;
    const cy = TILES_TOP + Math.floor(i / 5) * (TILE + 20) + TILE / 2;
    const size = e.random(i, step).mul(0.16).add(0.36);
    const outline = path(form(i * 3 + 1), {
      position: [cx, cy],
      scale: e.vec2(size, size),
      rotation: e.random(i + 40, step).mul(360),
    });
    // A tile is boxed and named when it lands, and filled two frames later.
    const landed = flag(e.frame.gte(2 + i * 2));
    const filledIn = flag(e.frame.gte(4 + i * 2));
    const corner = [cx - TILE / 2, cy - TILE / 2] as const;
    forms.push(filled(outline, WHITE, { opacity: filledIn }));
    lines.push(
      stroked(rect({ x: corner[0], y: corner[1], width: TILE, height: TILE }), "#4a4a4a", 2, {
        opacity: landed,
      }),
      stroked(outline, WHITE, 4, { opacity: filledIn }),
    );
    names.push(
      label({
        content: `${NAME(417 + i * 263)}.json`,
        x: corner[0] + 14,
        baseline: corner[1] + 30,
        size: 18,
        opacity: landed,
      }),
    );
  }
  return stack(masked(light, draw(...forms)), draw(...lines), ...names);
}

/** A program writes the file, and writes it again: a sheet of variants, and then nothing else. */
export const generate: Shot = {
  name: "generate",
  sixteenths: 16,
  build(t) {
    const over = beat(t, 12);
    const rolls = every(t, 1, 2, 12);
    const counter = label({
      content: words(
        [0, ...rolls],
        ["", ...rolls.map((_, i) => `for (const seed of seeds)   // ${NAME(417 + i * 1009)}`)],
      ),
      x: MARGIN,
      baseline: 352,
      size: 26,
    });

    // On the last beat one of them takes the whole frame, nearer and in bigger pixels on each sixteenth.
    const takes = [over, ...every(t, 1, 13, 16)];
    const one = picture({
      cx: W / 2,
      cy: H / 2,
      form: form(3),
      scale: steps(takes, [1.6, 2.2, 3, 4.2]),
      rotation: steps(takes, [0, 30, 60, 90]),
      seed: 23,
      flow: 0.05,
      echoes: 8,
    });
    const sheeted = screen(
      stack(black(), sheet(count(rolls)), counter, headline("Generate", "Diff")),
      { split: pulse(rolls, 3, 7), seed: stepped(2) },
    );
    const flood = screen(stack(black(), one), {
      ...breakup(t.frames, 4),
      crush: steps(takes, [0, 24, 48, 96]),
      split: 8,
      scan: 0.1,
    });
    return pick(flag(e.frame.gte(over)), sheeted, flood);
  },
};
