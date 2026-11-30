import { defineComposition, frame, nodes as n, type HexColor } from "@lumiscia/lumen-sdk";
import { FOREST, GREEN, H, INK, MINT, ORANGE, PAPER, RED, W, YELLOW } from "../theme.js";

/** An inline 1D LUT of flat colour bands, each up to its upper edge in `0..1`. */
function bandsLut(bands: readonly (readonly [edge: number, color: HexColor])[]): string {
  const rows = Array.from({ length: 256 }, (_, i) => {
    const [, color] = bands.find(([edge]) => i / 255 <= edge)!;
    return [1, 3, 5]
      .map((at) => (parseInt(color.slice(at, at + 2), 16) / 255).toFixed(3))
      .join(",");
  });
  return `rgb1d:${rows.join("; ")}`;
}

/** Height bands, each land colour edged by a thin ink coastline. */
const BANDS = bandsLut([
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
    const height = n.fractal_noise({
      width: W,
      height: H,
      scale: 700,
      octaves: 4,
      seed: 21,
      contrast: 1.5,
      evolution: frame.mul(0.0035),
      offset_x: frame.mul(2.2),
    });
    return n.color_grade({ lut: BANDS, source: height });
  },
});
