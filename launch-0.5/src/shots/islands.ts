import { defineComposition, frame, nodes as n } from "@lumiscia/lumen-shared";
import {
  FOREST,
  GREEN,
  H,
  hexRgb,
  INK,
  MINT,
  ORANGE,
  PAPER,
  RED,
  W,
  YELLOW,
  type Hex,
} from "../theme.js";

/** A 1D LUT of flat colour bands, each up to its upper edge in 0..1. */
function lut(bands: readonly (readonly [edge: number, color: Hex])[]): string {
  const rows = Array.from({ length: 256 }, (_, i) => {
    const v = i / 255;
    const [, color] = bands.find(([edge]) => v <= edge)!;
    return hexRgb(color)
      .map((x) => (x / 255).toFixed(3))
      .join(",");
  });
  return `rgb1d:${rows.join("; ")}`;
}

const BANDS = lut([
  [0.3, FOREST],
  [0.315, INK],
  [0.41, GREEN],
  [0.425, INK],
  [0.51, MINT],
  [0.525, INK],
  [0.63, PAPER],
  [0.645, INK],
  [0.72, YELLOW],
  [0.735, INK],
  [0.8, ORANGE],
  [0.815, INK],
  [1, RED],
]);

/** Fractal noise cut into flat bands, drifting like a map. */
export const islands = defineComposition({
  name: "islands",
  build: () => {
    const noise = n.fractal_noise({
      width: W,
      height: H,
      scale: 700,
      octaves: 4,
      seed: 21,
      contrast: 1.5,
      evolution: frame.mul(0.0035),
      offset_x: frame.mul(2.2),
    });
    return n.color_grade({ lut: BANDS, source: noise });
  },
});
