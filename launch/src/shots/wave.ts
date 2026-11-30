import {
  abs,
  defineComposition,
  frame,
  min,
  nodes as n,
  noise,
  pow,
  vec2,
} from "@lumiscia/lumen-sdk";
import { fill, render } from "../components/draw.js";
import { bg, stack } from "../components/raster.js";
import { CX, CY, INK, ORANGE, PINK, RED, YELLOW } from "../theme.js";

/** Bar colours from the middle out. */
const RAMP = [YELLOW, ORANGE, RED, PINK];
const [BARS, PITCH, BAR_W] = [44, 42, 24];
const MAX_H = 940;

/** A waveform driven by seeded noise. */
export const wave = defineComposition({
  name: "wave",
  build: () => {
    const half = (BARS - 1) / 2;
    const bars = Array.from({ length: BARS }, (_, i) => {
      const fromMiddle = Math.abs(i - half) / half;
      const envelope = 0.25 + 0.75 * Math.sin((Math.PI * i) / (BARS - 1)) ** 1.5;
      const level = abs(noise(5, frame.mul(0.055).add(i * 0.13)));
      const height = min(
        MAX_H,
        pow(level, 1.2)
          .mul(1700 * envelope)
          .add(30),
      );
      const bar = n.shape_2d({
        position: vec2(CX + (i - half) * PITCH - BAR_W / 2, height.div(-2).add(CY)),
        width: BAR_W,
        height,
        border_radius: BAR_W / 2,
      });
      return fill(bar, RAMP[Math.min(RAMP.length - 1, Math.trunc(fromMiddle * RAMP.length))]!);
    });
    return stack(bg(INK), render(...bars));
  },
});
