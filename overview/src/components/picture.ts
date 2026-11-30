import { frame, nodes as n, type Expr, type Num } from "@lumiscia/lumen-shared";

import { heatLut } from "../lib/heat.js";
import { point } from "../lib/signals.js";
import { WHITE } from "../theme.js";
import { fill, masked, stack, type Layer } from "./layers.js";
import { stroke } from "./shapes.js";

/** Radius of the ring of ticks around the picture. */
const RING = 450;

/** The light the picture is a window onto: noise, its contrast stretched, and that in colour. */
export function field(
  scale: number,
  seed: number,
  evolution: Num,
): Pick<Stages, "noise" | "levels" | "light"> {
  const noise = n.fractal_noise({ scale, octaves: 3, seed, evolution });
  const levels = n.levels({ black_point: 0.24, white_point: 0.8, gamma: 0.9, source: noise });
  return { noise, levels, light: n.color_grade({ lut: heatLut(), source: levels }) };
}

export interface PictureOptions {
  readonly cx: number;
  readonly cy: number;
  /** Path data of the outline, usually keyframed between `FORMS`. */
  readonly form: Expr<string> | string;
  readonly scale?: Num;
  readonly rotation?: Num;
  /** How fast the light inside flows, in noise evolution per frame. */
  readonly flow?: number;
  readonly seed?: number;
  /** Shutter angle of the outline's own motion blur. */
  readonly shutter?: number;
  /** Concentric copies of the outline around the form. */
  readonly echoes?: number;
  /** Frames its light and its ring of ticks are already into their motion on frame 0. */
  readonly phase?: number;
}

/** The picture after each node of its graph, in the order the graph is wired. */
export interface Stages {
  /** `fractal_noise`: the raw field. */
  readonly noise: Layer;
  /** `levels`: the field with its contrast stretched. */
  readonly levels: Layer;
  /** `color_grade`: the field as light. */
  readonly light: Layer;
  /** The `path` filled solid: what the light is seen through. */
  readonly shape: Layer;
  /** `merge`, masked by the `path`: the light seen through the form. */
  readonly cut: Layer;
  readonly rim: Layer;
  readonly echoes: Layer;
  readonly ticks: Layer;
  /** Everything: the form's rim, its echoes and the ring of ticks. */
  readonly full: Layer;
}

/**
 * The video the film is about: a morphing form that is a window onto flowing light, ringed by
 * its own echoes. It is drawn on transparency.
 */
export function stages(options: PictureOptions): Stages {
  const { cx, cy, form } = options;
  const scale = options.scale ?? 1;
  const pose = {
    position: [cx, cy] as const,
    scale: point(scale, scale),
    rotation: options.rotation ?? 0,
    motion_blur: options.shutter ?? 0,
  };

  const clock = frame.add(options.phase ?? 0);
  const { noise, levels, light } = field(300, options.seed ?? 11, clock.mul(options.flow ?? 0.012));
  const shape = n.path({ data: form, fill_paint: WHITE, ...pose });
  const cut = masked(light, shape);

  const rim = stroke({ data: form, paint: WHITE, width: 5, ...pose });
  const echoes = stroke({
    data: form,
    paint: WHITE,
    ...pose,
    opacity: 0.55,
    repeat: { count: options.echoes ?? 4, scale_offset: [0.16, 0.16], opacity_offset: -0.13 },
  });
  const ticks = stroke({
    data: `M ${-RING} 0 A ${RING} ${RING} 0 1 1 ${RING} 0 A ${RING} ${RING} 0 1 1 ${-RING} 0 Z`,
    paint: "#9aa0c8",
    width: 10,
    position: [cx, cy],
    rotation: clock.mul(0.35),
    stroke_dash: [2, 34],
    opacity: 0.8,
  });
  const full = stack(ticks, echoes, cut, rim);
  return { noise, levels, light, shape, cut, rim, echoes, ticks, full };
}

export function picture(options: PictureOptions): Layer {
  return stages(options).full;
}

/** Dim blue light drifting over the frame, for `cells` to print as a page of the film's source. */
export function lamp(seed: number, level: number): Layer {
  const faint = n.levels({
    black_point: 0.42,
    white_point: 1.5,
    output_white: level,
    source: n.fractal_noise({ scale: 520, octaves: 2, seed, evolution: frame.mul(0.01) }),
  });
  return n.merge({ blend_mode: "multiply", base: faint, overlay: fill("#5a6cff") });
}
