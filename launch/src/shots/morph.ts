import { defineComposition, ease, frame, key, keyframes, sin } from "@lumiscia/lumen-shared";
import { shadow } from "../components/effects.js";
import { bg, path, stack } from "../components/layers.js";
import { fixed, polarD } from "../lib/geometry.js";
import { CX, CY, FOREST, ORANGE, PAPER, PINK, YELLOW } from "../theme.js";

const superellipse = (th: number, n = 5) =>
  0.95 / (Math.abs(Math.cos(th)) ** n + Math.abs(Math.sin(th)) ** n) ** (1 / n);

function star(th: number, points = 8): number {
  const u = ((th + Math.PI / 2) * points) / (2 * Math.PI);
  return 0.62 + 0.5 * Math.abs(2 * (u % 1) - 1);
}

const CIRCLE = polarD(() => 1, 330);
const FLOWER = polarD((th) => 0.84 + 0.24 * Math.cos(5 * (th + Math.PI / 2)), 330);
const SQUIRCLE = polarD(superellipse, 330);
const STAR = polarD(star, 330);

/** Each layer's offset outward from the shape, back to front. */
const LAYERS = [
  [165, FOREST],
  [110, PAPER],
  [55, PINK],
  [0, ORANGE],
] as const;

/** Stacked cut-paper layers morphing together. */
export const morph = defineComposition({
  name: "morph",
  build: () => {
    const data = keyframes(
      frame,
      ease.inOutExpo,
      key(0, CIRCLE),
      key(13, FLOWER),
      key(26, SQUIRCLE),
      key(39, STAR),
      key(52, CIRCLE),
    );
    const layers = LAYERS.map(([off, fill], i) =>
      shadow(
        path(data, {
          fill,
          position: [CX, CY],
          rotation: frame.mul(0.9).add(i * 4),
          offset: sin(frame.mul(0.21).add(fixed(i * 0.9, 1)))
            .mul(0.22)
            .add(1)
            .mul(off),
          motion_blur: 180,
        }),
      ),
    );
    return stack(bg(YELLOW), ...layers);
  },
});
