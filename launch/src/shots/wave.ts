import {
  abs,
  defineComposition,
  frame,
  min,
  nodes as n,
  noise,
  pow,
  vec2,
} from "@lumiscia/lumen-shared";
import { bg, stack } from "../components/layers.js";
import { fixed } from "../lib/geometry.js";
import { CX, CY, INK, ORANGE, PINK, RED, YELLOW } from "../theme.js";

const RAMP = [YELLOW, ORANGE, RED, PINK];
const [BARS, PITCH, BW] = [44, 42, 24];

/** A waveform driven by seeded noise. */
export const wave = defineComposition({
  name: "wave",
  build: () => {
    const x0 = CX - ((BARS - 1) * PITCH) / 2;
    const bars = Array.from({ length: BARS }, (_, i) => {
      const centre = Math.abs(i - (BARS - 1) / 2) / ((BARS - 1) / 2);
      const env = 0.25 + 0.75 * Math.sin((Math.PI * i) / (BARS - 1)) ** 1.5;
      const level = abs(noise(5, frame.mul(0.055).add(fixed(i * 0.13, 2))));
      const height = min(
        940,
        pow(level, 1.2)
          .mul(fixed(1700 * env))
          .add(30),
      );
      return n.shape({
        geometry_kind: "rectangle",
        position: vec2(fixed(x0 + i * PITCH - BW / 2, 1), height.div(-2).add(CY)),
        width: BW,
        height,
        border_radius: BW / 2,
        fill_paint: RAMP[Math.min(3, Math.trunc(centre * 4))]!,
      });
    });
    return stack(bg(INK), ...bars);
  },
});
