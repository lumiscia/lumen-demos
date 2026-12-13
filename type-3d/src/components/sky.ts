import { nodes as n, type Num } from "@lumiscia/lumen-shared";

import type { Raster, Scene } from "../lib/nodes.js";
import type { Point } from "../lib/space.js";
import { contoursShader, dotsShader, raysShader } from "../shaders/sky.js";
import { FOV, type Hex } from "../theme.js";

/** A canvas size in pixels; 0 by 0 is the whole frame. */
export type Size = readonly [number, number];

/** A camera that looks straight ahead and never moves, for a sky drawn as a flat picture. */
export const STILL: Scene = n.camera_3d({ fov: FOV });

export interface Sky {
  /** The camera the sky is seen through, turning with it. */
  readonly camera: Scene;
  /** The pixel size of the canvas, the whole frame unless given. */
  readonly size?: Size;
}

function canvas([width, height]: Size = [0, 0]): Raster {
  return n.background({ paint: "#00000000", width, height });
}

export interface Rays extends Sky {
  readonly ground: Hex;
  readonly deep: Hex;
  /** The direction the rays fan out from. */
  readonly sun: Point;
  /** Turns of the fan, as a share of one ray and the gap after it. */
  readonly spin: Num;
}

export function rays(s: Rays): Raster {
  return {
    ...raysShader.node({
      sun: [s.sun[0], s.sun[1], s.sun[2]],
      count: 30,
      spin: s.spin,
      ground: s.ground,
      deep: s.deep,
    }),
    inputs: { source: canvas(s.size), camera: s.camera },
  };
}

export interface Dots extends Sky {
  readonly ground: Hex;
  readonly dot: Hex;
  /** Seconds the waves have flowed. */
  readonly t: Num;
}

export function dots(s: Dots): Raster {
  return {
    ...dotsShader.node({ cell: 34, angle: -13, t: s.t, ground: s.ground, dot: s.dot }),
    inputs: { source: canvas(s.size), camera: s.camera },
  };
}

export interface Contours extends Sky {
  readonly ground: Hex;
  readonly deep: Hex;
  readonly line: Hex;
  /** Seconds the height field has flowed. */
  readonly t: Num;
}

export function contours(s: Contours): Raster {
  return {
    ...contoursShader.node({
      t: s.t,
      spacing: 9,
      ground: s.ground,
      deep: s.deep,
      line: s.line,
    }),
    inputs: { source: canvas(s.size), camera: s.camera },
  };
}
