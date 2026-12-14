import { defineComposition, expressions as e, nodes as n } from "@lumiscia/lumen-shared";
import { fill, group, outline, render, shadowed, type Raster } from "../components/draw.js";
import { bg, stack } from "../components/raster.js";
import { polar } from "../lib/paths.js";
import { CX, CY, FOREST, ORANGE, PAPER, PINK, YELLOW } from "../theme.js";

const R = 330;

const superellipse = (theta: number, power = 5) =>
  0.95 / (Math.abs(Math.cos(theta)) ** power + Math.abs(Math.sin(theta)) ** power) ** (1 / power);

function star(theta: number, points = 8): number {
  const u = ((theta + Math.PI / 2) * points) / (2 * Math.PI);
  return 0.62 + 0.5 * Math.abs(2 * (u % 1) - 1);
}

const CIRCLE = polar(() => 1, R);
const FLOWER = polar((theta) => 0.84 + 0.24 * Math.cos(5 * (theta + Math.PI / 2)), R);
const SQUIRCLE = polar(superellipse, R);
const STAR = polar(star, R);

/** Each layer's distance out from the shape, back to front. */
const LAYERS = [
  [165, FOREST],
  [110, PAPER],
  [55, PINK],
  [0, ORANGE],
] as const;

function scene(): Raster {
  const data = e.keyframes(
    e.frame,
    "in_out_expo",
    e.key(0, CIRCLE),
    e.key(13, FLOWER),
    e.key(26, SQUIRCLE),
    e.key(39, STAR),
    e.key(52, CIRCLE),
  );
  const layers = LAYERS.map(([distance, color], i) => {
    const shape = outline(data, { position: [CX, CY], rotation: e.frame.mul(0.9).add(i * 4) });
    const breathing = e
      .sin(e.frame.mul(0.21).add(i * 0.9))
      .mul(0.22)
      .add(1)
      .mul(distance);
    return shadowed(fill(n.offset_2d({ geometry: shape, offset: breathing }), color));
  });
  return stack(bg(YELLOW), n.motion_blur({ samples: 8, source: render(group(...layers)) }));
}

/** Stacked cut-paper layers morphing together. */
export const morph = defineComposition({ name: "morph", root: scene() });
