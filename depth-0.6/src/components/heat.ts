import { nodes as n } from "@lumiscia/lumen-shared";
import type { Num, NodeValue } from "@lumiscia/lumen-shared";
import { heatLut } from "../lib/lut.js";

const HEAT_LUT = heatLut();
const DEPTH_LUT = heatLut(true);

export interface HeatOptions {
  readonly seed: number;
  readonly scale?: number;
  readonly evolution: Num;
  readonly offset?: readonly [Num, Num];
}

/** Flowing light: noise with its contrast stretched, coloured by the heat ramp. */
export const heat = ({ seed, scale = 300, evolution, offset = [0, 0] }: HeatOptions) =>
  n.color_grade({
    lut: HEAT_LUT,
    source: n.levels({
      black_point: 0.24,
      white_point: 0.8,
      gamma: 0.9,
      source: n.fractal_noise({
        scale,
        octaves: 3,
        seed,
        evolution,
        offset_x: offset[0],
        offset_y: offset[1],
      }),
    }),
  });

/** Any grey raster seen through the heat ramp, near-white for 0 and deep blue for 1. */
export const heatOfDepth = (source: NodeValue<"raster">) =>
  n.color_grade({ lut: DEPTH_LUT, source });
