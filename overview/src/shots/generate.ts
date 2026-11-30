import { frame, nodes as n, random, vec2, type Expr } from "@lumiscia/lumen-shared";

import { headline } from "../components/headline.js";
import { black, masked, pick, show, stack, type Layer } from "../components/layers.js";
import { field, picture } from "../components/picture.js";
import { breakup, screen } from "../components/screen.js";
import { outline, stroke } from "../components/shapes.js";
import { label } from "../components/text.js";
import { form } from "../lib/forms.js";
import { count, flag, pulse, stepped, steps, words } from "../lib/signals.js";
import { H, M, W, WHITE } from "../theme.js";
import { beat, every } from "../timing.js";
import type { Shot } from "./shot.js";

const TILE = 330;
const TILE_GAP = 32;
const TILES_TOP = 380;
const NAME = (seed: number): string => String(seed).padStart(4, "0");

/** Ten variants of the picture in a sheet, each re-rolled on `step`. */
function sheet(step: Expr<number>): Layer {
  // Every roll moves the light on, so each tile shows a different piece of it.
  const { light } = field(190, 23, step.mul(3.7).add(frame.mul(0.03)));
  const masks: Layer[] = [];
  const drawn: Layer[] = [];
  for (let i = 0; i < 10; i += 1) {
    const cx = M + (i % 5) * (TILE + TILE_GAP) + TILE / 2;
    const cy = TILES_TOP + Math.floor(i / 5) * (TILE + 20) + TILE / 2;
    const size = random(i, step).mul(0.16).add(0.36);
    const pose = {
      data: form(i * 3 + 1),
      position: [cx, cy] as const,
      scale: vec2(size, size),
      rotation: random(i + 40, step).mul(360),
      // A tile is filled two frames after it lands.
      opacity: flag(frame.gte(4 + i * 2)),
    };
    const landed = flag(frame.gte(2 + i * 2));
    const corner = [cx - TILE / 2, cy - TILE / 2] as const;
    masks.push(n.path({ ...pose, fill_paint: WHITE }));
    drawn.push(
      show(
        outline({ x: corner[0], y: corner[1], width: TILE, height: TILE, stroke: "#4a4a4a" }),
        landed,
      ),
      stroke({ ...pose, paint: WHITE, width: 4 }),
      show(
        label({
          content: `${NAME(417 + i * 263)}.json`,
          x: corner[0] + 14,
          baseline: corner[1] + 30,
          size: 18,
        }),
        landed,
      ),
    );
  }
  return stack(masked(light, stack(...masks)), ...drawn);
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
      x: M,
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
      stack(black(), sheet(count(rolls)), counter, ...headline("Generate", "Diff")),
      { split: pulse(rolls, 3, 7), seed: stepped(2) },
    );
    const flood = screen(stack(black(), one), {
      ...breakup(t.frames, 4),
      crush: steps(takes, [0, 24, 48, 96]),
      split: 8,
      scan: 0.1,
    });
    return pick(flag(frame.gte(over)), sheeted, flood);
  },
};
