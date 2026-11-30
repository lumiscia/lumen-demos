import {
  frame,
  key,
  keyframes,
  nodes as n,
  pow,
  vec2,
  type Expr,
  type NodeValue,
} from "@lumiscia/lumen-shared";

import { CLEAR, INK, SHADOW, type Hex } from "./theme.js";

export type Layer = NodeValue<"raster">;
export type Pt = readonly [number, number];

export const stack = (...layers: Layer[]): Layer => n.raster_multimerge({ layers });

export const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
export const mix = (a: Pt, b: Pt, t: number): Pt => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];
export const lerpN = (a: number, b: number, t: number) => a + (b - a) * t;

/** `p` turned `deg` degrees clockwise about `c`. */
export function rot(p: Pt, c: Pt, deg: number): Pt {
  const a = (deg * Math.PI) / 180;
  const [dx, dy] = [p[0] - c[0], p[1] - c[1]];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
}

/** A frame of reference: local points turned by `deg` and moved to `origin`. */
export const frameOf =
  (origin: Pt, deg: number) =>
  (p: Pt): Pt =>
    rot(add(origin, p), origin, deg);

/** The middle joint of a two-bone limb from `from` to `to`, bent to one side. */
export function joint(from: Pt, to: Pt, a: number, b: number, bend: 1 | -1): Pt {
  const d = Math.min(Math.hypot(to[0] - from[0], to[1] - from[1]), (a + b) * 0.999);
  const base = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const cos = (a * a + d * d - b * b) / (2 * a * d);
  const angle = base + bend * Math.acos(Math.max(-1, Math.min(1, cos)));
  return [from[0] + a * Math.cos(angle), from[1] + a * Math.sin(angle)];
}

const num = (v: number) => `${Math.round(v * 10) / 10}`;
/** A point as path data. */
export const pt = ([x, y]: Pt) => `${num(x)} ${num(y)}`;
const xy = pt;

/** A straight-sided outline, closed or open. */
export const poly = (points: readonly Pt[], closed = true): string =>
  `M ${points.map(xy).join(" L ")}${closed ? " Z" : ""}`;

/** A smooth closed loop through `points`. */
export function loop(points: readonly Pt[]): string {
  const count = points.length;
  const at = (i: number) => points[((i % count) + count) % count]!;
  let d = `M ${xy(at(0))}`;
  for (let i = 0; i < count; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += ` C ${xy([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${xy([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${xy(p2)}`;
  }
  return `${d} Z`;
}

/** An ellipse turned `deg` degrees, always four arcs so poses interpolate. */
export function ellipse(c: Pt, rx: number, ry: number, deg = 0): string {
  const k = 0.5523;
  const p = (x: number, y: number) => xy(rot([c[0] + x, c[1] + y], c, deg));
  return [
    `M ${p(rx, 0)}`,
    `C ${p(rx, ry * k)} ${p(rx * k, ry)} ${p(0, ry)}`,
    `C ${p(-rx * k, ry)} ${p(-rx, ry * k)} ${p(-rx, 0)}`,
    `C ${p(-rx, -ry * k)} ${p(-rx * k, -ry)} ${p(0, -ry)}`,
    `C ${p(rx * k, -ry)} ${p(rx, -ry * k)} ${p(rx, 0)} Z`,
  ].join(" ");
}

export const circle = (c: Pt, r: number) => ellipse(c, r, r);

/** A quadratic stroke from `a` to `b` through the pull of `c`. */
export const bend = (a: Pt, c: Pt, b: Pt) => `M ${xy(a)} Q ${xy(c)} ${xy(b)}`;

/** One drawn shape of a figure: filled, outlined, or both. */
export interface Part {
  readonly d: string;
  readonly fill?: Hex;
  /** Outline width in screen pixels. */
  readonly line?: number;
  /** The outline's colour, ink unless set. */
  readonly paint?: Hex;
}

/** Where a figure stands on the canvas and how it is drawn there, at one frame. */
export interface Pose {
  readonly at: Pt;
  readonly scale: number;
  readonly parts: readonly Part[];
}

export interface Actor {
  readonly from: number;
  readonly to: number;
  readonly pose: (f: number) => Pose;
  /** Faces left instead of right. */
  readonly flip?: boolean;
  /** The contact shadow's width and its offset along the ground, in figure units. */
  readonly shadow: { readonly width: number; readonly dx?: number };
}

/** Poses are drawn every other frame and eased between, as hand animation is held on twos. */
const STEP = 2;

function track(times: readonly number[], values: readonly number[]): number | Expr<number> {
  if (values.every((v) => Math.abs(v - values[0]!) < 0.01)) return values[0]!;
  const keys = times.map((t, i) => key(t, values[i]!));
  return keyframes(frame, keys[0]!, ...keys.slice(1));
}

function data(times: readonly number[], values: readonly string[]): string | Expr<string> {
  if (values.every((v) => v === values[0])) return values[0]!;
  const keys = times.map((t, i) => key(t, values[i]!));
  return keyframes(frame, keys[0]!, ...keys.slice(1));
}

const div = (a: number, b: number | Expr<number>) =>
  typeof b === "number" ? a / b : pow(b, -1).mul(a);

/** A figure sampled from its pose function, with a soft contact shadow under it. */
export function actor({ from, to, pose, flip = false, shadow }: Actor): Layer {
  const times: number[] = [];
  for (let f = from; f < to; f += STEP) times.push(f);
  times.push(to);
  const poses = times.map(pose);
  const first = poses[0]!;
  const x = track(
    times,
    poses.map((p) => p.at[0]),
  );
  const y = track(
    times,
    poses.map((p) => p.at[1]),
  );
  const s = track(
    times,
    poses.map((p) => p.scale),
  );
  const position = typeof x === "number" && typeof y === "number" ? ([x, y] as const) : vec2(x, y);
  const scale =
    typeof s === "number" ? ([flip ? -s : s, s] as const) : vec2(flip ? s.mul(-1) : s, s);

  const dx = shadow.dx ?? 0;
  const contact = n.path({
    data: ellipse([dx, 4], shadow.width / 2, shadow.width * 0.1),
    position,
    scale,
    fill_paint: SHADOW,
    feather: shadow.width * 0.14,
    opacity: 0.62,
  });
  const layers = first.parts.map((part, i) =>
    n.path({
      data: data(
        times,
        poses.map((p) => p.parts[i]!.d),
      ),
      position,
      scale,
      fill_enabled: part.fill !== undefined,
      fill_paint: part.fill ?? CLEAR,
      stroke_enabled: part.line !== undefined,
      stroke_paint: part.paint ?? INK,
      stroke_width: part.line === undefined ? 1 : div(part.line, s),
    }),
  );
  return stack(contact, ...layers);
}

/** 0 when open, 1 when shut: a blink takes four frames, centred on each of `at`. */
export function blink(f: number, at: readonly number[]): number {
  return at.reduce((shut, t) => Math.max(shut, 1 - Math.abs(f - t) / 3), 0);
}

/** A smooth 0..1 ease for pose blends. */
const smooth = (t: number) => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
};

/** 0 before `a`, 1 after `a + len`, eased between. */
export const ramp = (f: number, a: number, len: number) => smooth((f - a) / len);
