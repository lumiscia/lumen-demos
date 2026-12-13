import { expressions as e } from "@lumiscia/lumen-shared";

import { circle, draw, filled, path, rect, stroked } from "../components/draw.js";
import { show, stack, white } from "../components/layers.js";
import { zoom } from "../components/motion.js";
import { B2, lead, reel } from "../components/poster.js";
import { screen } from "../components/screen.js";
import { text } from "../components/text.js";
import { fitSize } from "../lib/fonts.js";
import { between, flag, pulse, stepped } from "../lib/signals.js";
import { BLACK, H, HEAVY, LINE, MARGIN, MONO, W, WHITE } from "../theme.js";
import { beat, every } from "../track.js";
import type { Shot } from "./shot.js";

const FINALS = [
  "final.mp4",
  "final_v2.mp4",
  "final_FINAL.mp4",
  "final_v6_fix.mp4",
  "final_v7.mp4",
  "final_v7_REAL.mp4",
] as const;
const WALL = [
  "final_v7_REAL.mp4",
  "final_v7_REAL (1).mp4",
  "final_v8.mp4",
  "FINAL_final_v9.mp4",
  "final_v9_USE_THIS.mp4",
  "final_v10.mp4",
  "final_final_FINAL.mp4",
] as const;
const POINTER = "M 0 0 L 0 62 L 16 47 L 28 74 L 40 68 L 28 43 L 50 43 Z";

/** The ending spins through exports, a pointer picks one, and the copies bury the frame. */
export const final: Shot = {
  name: "final",
  sixteenths: 16,
  build(t) {
    const landed = beat(t, 4);
    const click = beat(t, 7);
    const again = beat(t, 9);
    const buried = beat(t, 12);
    const picked = e.frame.gte(click);

    const name = reel({
      names: FINALS,
      frames: [...every(t, 1, 0, 5), beat(t, 11)],
      color: e.when(picked, e.hex(WHITE), e.hex(BLACK)),
      box: e.when(picked, e.hex(BLACK), e.hex(WHITE)),
    });
    const size = fitSize("final_v7.mp4", LINE, HEAVY, MONO);
    const target = [MARGIN + LINE * 0.62, B2 - size * 0.3] as const;
    const press = pulse([click, again], 5, 0.2).oneMinus().mul(3.4);
    const arrow = path(POINTER, {
      scale: e.vec2(press, press),
      position: e.vec2(
        e.tween(W + 200, target[0], landed, 12, "out_expo"),
        e.tween(40, target[1], landed, 12, "out_expo"),
      ),
    });
    const pointer = show(
      draw(filled(arrow, BLACK), stroked(arrow, WHITE, 3)),
      flag(between(landed, buried)),
    );
    const rings = draw(
      ...[click, again].map((at) =>
        stroked(circle(target[0], target[1], e.tween(80, 700, at, 14, "out_cubic")), BLACK, 8, {
          opacity: e.when(e.frame.gte(at), e.tween(1, 0, at, 14), 0),
        }),
      ),
    );

    // The copies stack down the frame from the top, one every three frames.
    const pitch = H / WALL.length;
    const shown = (i: number) => flag(e.frame.gte(buried + i * 3));
    const bands = draw(
      ...WALL.map((_, i) =>
        filled(rect({ x: 0, y: i * pitch, width: W, height: pitch + 1 }), BLACK, {
          opacity: shown(i),
        }),
      ),
    );
    const copies = WALL.map((copy, i) =>
      text({
        content: copy,
        x: MARGIN - 30,
        baseline: i * pitch + pitch * 0.79,
        size: 150,
        family: MONO,
        weight: HEAVY,
        opacity: shown(i),
      }),
    );

    const jolts = [click, again, beat(t, 11)];
    const whole = screen(stack(white(), lead(BLACK), name, rings, pointer, bands, ...copies), {
      block: [240, 77],
      mosh: e.when(e.frame.gte(buried + 3), 0.12, 0),
      melt: e.tween(0, 0.3, buried + 4, 14),
      tear: pulse(jolts, 3, 0.3),
      band: 16,
      slide: 240,
      split: pulse(jolts, 4, 9).add(e.when(e.frame.gte(buried), 8, 0)),
      seed: stepped(4),
    });
    return zoom(whole, e.tween(0.25, 0, 0, 6, "out_cubic"));
  },
};
