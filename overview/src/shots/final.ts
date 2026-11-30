import { ease, frame, hex, nodes as n, tween, vec2, when } from "@lumiscia/lumen-shared";

import { stack, white } from "../components/layers.js";
import { zoom } from "../components/motion.js";
import { B2, lead, reel } from "../components/poster.js";
import { screen } from "../components/screen.js";
import { rect } from "../components/shapes.js";
import { text } from "../components/text.js";
import { fit } from "../lib/measure.js";
import { between, flag, pulse, stepped } from "../lib/signals.js";
import { BLACK, FULL, H, HEAVY, M, MONO, W, WHITE } from "../theme.js";
import { beat, every } from "../timing.js";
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
    const picked = frame.gte(click);

    const name = reel({
      names: FINALS,
      frames: [...every(t, 1, 0, 5), beat(t, 11)],
      color: when(picked, hex(WHITE), hex(BLACK)),
      box: when(picked, hex(BLACK), hex(WHITE)),
    });
    const size = fit("final_v7.mp4", FULL, HEAVY, MONO);
    const target = [M + FULL * 0.62, B2 - size * 0.3] as const;
    const press = pulse([click, again], 5, 0.2).oneMinus().mul(3.4);
    const pointer = n.path({
      data: POINTER,
      fill_paint: BLACK,
      stroke_enabled: true,
      stroke_paint: WHITE,
      stroke_width: 3,
      scale: vec2(press, press),
      position: vec2(
        tween(W + 200, target[0], landed, 12, ease.outExpo),
        tween(40, target[1], landed, 12, ease.outExpo),
      ),
      motion_blur: 180,
      opacity: flag(between(landed, buried)),
    });
    const rings = [click, again].map((at) => {
      const wide = tween(80, 700, at, 14, ease.outCubic);
      return n.shape({
        geometry_kind: "ellipse",
        position: vec2(wide.mul(-0.5).add(target[0]), wide.mul(-0.5).add(target[1])),
        width: wide,
        height: wide,
        fill_enabled: false,
        stroke_enabled: true,
        stroke_paint: BLACK,
        stroke_width: 8,
        opacity: when(frame.gte(at), tween(1, 0, at, 14), 0),
      });
    });

    const pitch = H / WALL.length;
    const wall = WALL.flatMap((copy, i) => {
      const shown = flag(frame.gte(buried + i * 3));
      return [
        rect({ x: 0, y: i * pitch, width: W, height: pitch + 1, fill: BLACK, opacity: shown }),
        text({
          content: copy,
          x: M - 30,
          baseline: i * pitch + pitch * 0.79,
          size: 150,
          family: MONO,
          weight: HEAVY,
          opacity: shown,
        }),
      ];
    });

    const jolts = [click, again, beat(t, 11)];
    const whole = screen(stack(white(), lead(BLACK), name, ...rings, pointer, ...wall), {
      block: [240, 77],
      mosh: when(frame.gte(buried + 3), 0.12, 0),
      melt: tween(0, 0.3, buried + 4, 14),
      tear: pulse(jolts, 3, 0.3),
      band: 16,
      slide: 240,
      split: pulse(jolts, 4, 9).add(when(frame.gte(buried), 8, 0)),
      seed: stepped(4),
    });
    return zoom(whole, tween(0.25, 0, 0, 6, ease.outCubic));
  },
};
