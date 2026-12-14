import { expressions as e, nodes as n, type Expr, type Num } from "@lumiscia/lumen-shared";

import { heatLut } from "../lib/heat.js";
import { WHITE } from "../theme.js";
import { draw, filled, path, stroked, type Drawing } from "./draw.js";
import { fill, masked, stack, type Layer } from "./layers.js";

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
  /** Concentric copies of the outline around the form, each larger and fainter. */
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
  /** The form filled solid: what the light is seen through. */
  readonly shape: Layer;
  /** `merge`, masked by the form: the light seen through it. */
  readonly cut: Layer;
  readonly rim: Layer;
  readonly echoes: Layer;
  readonly ticks: Layer;
  /** Everything: the ring of ticks, the echoes, the light and the form's rim. */
  readonly full: Layer;
}

/**
 * The video the film is about: a morphing form that is a window onto flowing light, ringed by
 * its own echoes. It is drawn on transparency.
 */
export function stages(options: PictureOptions): Stages {
  const { cx, cy, form } = options;
  const scale = options.scale ?? 1;
  const outline = (grow: number) =>
    path(form, {
      position: [cx, cy],
      scale: e.vec2(scale, scale).mul(grow),
      rotation: options.rotation ?? 0,
    });

  const clock = e.frame.add(options.phase ?? 0);
  const { noise, levels, light } = field(300, options.seed ?? 11, clock.mul(options.flow ?? 0.012));
  const silhouette = outline(1);
  const shape = draw(filled(silhouette, WHITE));
  const cut = masked(light, shape);

  const rimDrawing = stroked(silhouette, WHITE, 5);
  const echoDrawings: Drawing[] = Array.from({ length: options.echoes ?? 4 }, (_, i) =>
    stroked(i === 0 ? silhouette : outline(1 + 0.16 * i), WHITE, 2, {
      opacity: 0.55 * (1 - 0.13 * i),
    }),
  );
  const ring = `M ${-RING} 0 A ${RING} ${RING} 0 1 1 ${RING} 0 A ${RING} ${RING} 0 1 1 ${-RING} 0 Z`;
  const tickDrawing = stroked(
    path(ring, { position: [cx, cy], rotation: clock.mul(0.35) }),
    "#9aa0c8",
    10,
    { dash: [2, 34], opacity: 0.8 },
  );

  const rim = draw(rimDrawing);
  return {
    noise,
    levels,
    light,
    shape,
    cut,
    rim,
    echoes: draw(...echoDrawings),
    ticks: draw(tickDrawing),
    full: stack(draw(tickDrawing, ...echoDrawings), cut, rim),
  };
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
    source: n.fractal_noise({ scale: 520, octaves: 2, seed, evolution: e.frame.mul(0.01) }),
  });
  return n.merge({ blend_mode: "multiply", base: faint, overlay: fill("#5a6cff") });
}
