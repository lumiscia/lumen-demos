import { ease, frame, key, keyframes, type Expr } from "@lumiscia/lumen-shared";

import { CLEAR, WHITE, vec, type Num, type Ref, type Stage } from "./kit.js";

/** Dark blue through magenta and orange to white: the only colour in the film. */
const HEAT: readonly (readonly [number, string])[] = [
  [0.0, "#05061a"],
  [0.16, "#1b2a96"],
  [0.34, "#3f5bd6"],
  [0.5, "#7a4cd8"],
  [0.63, "#cf3fb4"],
  [0.76, "#f6456a"],
  [0.88, "#ff8a3c"],
  [0.96, "#ffe0a0"],
  [1.0, "#ffffff"],
];

function heatLut(samples = 48): string {
  const rows: string[] = [];
  for (let i = 0; i < samples; i += 1) {
    const t = i / (samples - 1);
    let hi = HEAT.findIndex(([at]) => at >= t);
    if (hi <= 0) {
      hi = 1;
    }
    const [a, from] = HEAT[hi - 1] as readonly [number, string];
    const [b, to] = HEAT[hi] as readonly [number, string];
    const k = (t - a) / (b - a);
    const channel = (at: number): string =>
      (
        (parseInt(from.slice(at, at + 2), 16) * (1 - k) + parseInt(to.slice(at, at + 2), 16) * k) /
        255
      ).toFixed(3);
    rows.push(`${channel(1)},${channel(3)},${channel(5)}`);
  }
  return `rgb1d:${rows.join("; ")}`;
}

/** A closed outline of `radius * shape(angle)` about the origin, always with the same commands so that outlines morph. */
function outline(shape: (angle: number) => number, radius: number, points = 144): string {
  const parts: string[] = [];
  for (let i = 0; i < points; i += 1) {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / points;
    const r = radius * shape(angle);
    parts.push(`${(r * Math.cos(angle)).toFixed(1)} ${(r * Math.sin(angle)).toFixed(1)}`);
  }
  return `M ${parts.join(" L ")} Z`;
}

const superellipse =
  (power: number) =>
  (angle: number): number =>
    (Math.abs(Math.cos(angle)) ** power + Math.abs(Math.sin(angle)) ** power) ** (-1 / power);
const star =
  (points: number, depth: number) =>
  (angle: number): number =>
    1 - depth + depth * Math.abs(Math.cos((points * (angle + Math.PI / 2)) / 2)) ** 0.7;
const flower =
  (petals: number, depth: number) =>
  (angle: number): number =>
    1 - depth * 0.5 + depth * 0.5 * Math.cos(petals * (angle + Math.PI / 2));

/** Radius of the ring of ticks around the picture. */
export const RING = 450;

/** The outlines the picture moves through, by index. */
export const FORMS: readonly string[] = [
  outline(() => 1, 250),
  outline(superellipse(5), 235),
  outline(star(5, 0.46), 300),
  outline(flower(6, 0.5), 285),
  outline(star(8, 0.34), 290),
  outline(superellipse(0.62), 300),
  outline(flower(3, 0.62), 300),
  outline(star(12, 0.2), 275),
];

/** The light the picture is a window onto: noise, its contrast stretched, and that in colour. */
export function field(
  s: Stage,
  scale: number,
  seed: number,
  evolution: Num,
): Pick<Stages, "noise" | "levels" | "light"> {
  const noise = s.add({ type: "fractal_noise", params: { scale, octaves: 3, seed, evolution } });
  const levels = s.add({
    type: "levels",
    params: { black_point: 0.24, white_point: 0.8, gamma: 0.9 },
    inputs: { source: noise },
  });
  return {
    noise,
    levels,
    light: s.add({
      type: "color_grade",
      params: { lut_source: heatLut() },
      inputs: { source: levels },
    }),
  };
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
  readonly noise: Ref;
  /** `levels`: the field with its contrast stretched. */
  readonly levels: Ref;
  /** `color_grade`: the field as light. */
  readonly light: Ref;
  /** `merge`, masked by the `path`: the light seen through the form. */
  readonly cut: Ref;
  /** Everything: the form's rim, its echoes and the ring of ticks. */
  readonly full: Ref;
}

/**
 * The video the film is about: a morphing form that is a window onto flowing light, ringed by
 * its own echoes. It is drawn on transparency.
 */
export function stages(s: Stage, options: PictureOptions): Stages {
  const { cx, cy, form } = options;
  const scale = options.scale ?? 1;
  const pose = {
    position: [cx, cy] as const,
    scale: vec(scale, scale),
    rotation: options.rotation ?? 0,
    motion_blur: options.shutter ?? 0,
  };

  const clock = frame.add(options.phase ?? 0);
  const { noise, levels, light } = field(
    s,
    300,
    options.seed ?? 11,
    clock.mul(options.flow ?? 0.012),
  );
  const window = s.add({ type: "path", params: { data: form, fill_paint: WHITE, ...pose } });
  const cut = s.masked(s.bg(CLEAR), light, window);

  const rim = s.line(form, WHITE, 5, pose);
  const echoes = s.line(form, WHITE, 2, {
    ...pose,
    opacity: 0.55,
    repeat: { count: options.echoes ?? 4, scale_offset: [0.16, 0.16], opacity_offset: -0.13 },
  });
  const r = RING;
  const ticks = s.line(
    `M ${-r} 0 A ${r} ${r} 0 1 1 ${r} 0 A ${r} ${r} 0 1 1 ${-r} 0 Z`,
    "#9aa0c8",
    10,
    {
      position: [cx, cy],
      rotation: clock.mul(0.35),
      stroke_dash: [2, 34],
      opacity: 0.8,
    },
  );
  return { noise, levels, light, cut, full: s.stack(ticks, echoes, cut, rim) };
}

/** Dim blue light drifting over the frame, for `cells` to print as a page of the film's source. */
export function lamp(s: Stage, seed: number, level = 0.42): Ref {
  const field = s.add({
    type: "fractal_noise",
    params: { scale: 520, octaves: 2, seed, evolution: frame.mul(0.01) },
  });
  const faint = s.add({
    type: "levels",
    params: { black_point: 0.42, white_point: 1.5, output_white: level },
    inputs: { source: field },
  });
  return s.add({
    type: "merge",
    params: { blend_mode: "multiply" },
    inputs: { base: faint, overlay: s.bg("#5a6cff") },
  });
}

export function picture(s: Stage, options: PictureOptions): Ref {
  return stages(s, options).full;
}

/** Path data that holds each form for `hold` frames and morphs to the next over `move`. */
export function morph(
  order: readonly number[],
  hold: number,
  move: number,
  start = 0,
): Expr<string> {
  const keys = order.flatMap((index, i) => {
    const at = start + i * (hold + move);
    const data = FORMS[index % FORMS.length] as string;
    return [key(at, data, ease.hold), key(at + hold, data, ease.inOutExpo)];
  });
  const [first, ...rest] = keys;
  if (first === undefined) {
    throw new Error("`morph` needs at least one form.");
  }
  return keyframes(frame, first, ...rest);
}

/** A form that jumps to another every `every` frames, with no in-betweens. */
export function hop(order: readonly number[], every: number, start = 0): Expr<string> {
  const keys = order.map((index, i) =>
    key(start + i * every, FORMS[index % FORMS.length] as string),
  );
  const [first, ...rest] = keys;
  if (first === undefined) {
    throw new Error("`hop` needs at least one form.");
  }
  return keyframes(frame, ease.hold, first, ...rest);
}
