import { colors } from "../../palette.js";
import { defineSection } from "../../section.js";
import { add, cos, div, floor, modulo, mul, sin, time, variable } from "../../term.js";
import type { Term } from "../../term.js";
export { compile, expression } from "../../term.js";
export type { Bindings, Term } from "../../term.js";

export const spec = defineSection({
  id: "scale",
  title: "Scale",
  summary:
    "Thirty seconds of two thousand independently animated flat shapes (rectangles, rounded rectangles, ellipses), each with its own position, rotation, scale, opacity and palette colour every frame.",
  seconds: 30,
  stills: [0, 150, 299, 600, 899],
});

export const paper = colors.paper;
/** Shapes cycle through these by `colorIndex`. */
export const palette = [colors.ink, colors.orange, colors.blue, colors.lime] as const;

export const kinds = ["rectangle", "rounded", "ellipse"] as const;
export type Kind = (typeof kinds)[number];
/** Every shape is a `size` square centred on its origin, stretched per shape by `scaleX`/`scaleY`. */
export const size = 40;
export const roundedRadius = 10;

/** The per-shape constants every motion term reads. */
export const fields = [
  "x",
  "y",
  "orbit",
  "speed",
  "phase",
  "spin",
  "width",
  "height",
  "hue",
] as const;
export type Field = (typeof fields)[number];
export interface Shape {
  readonly kind: Kind;
  readonly data: Readonly<Record<Field, number>>;
}

/** Mulberry32, so every tool reads the same shapes. */
function random(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}
const round = (value: number) => Math.round(value * 1000) / 1000;

const count = 2000;
const next = random(20261130);
const between = (low: number, high: number) => round(low + (high - low) * next());

/** Grouped by kind in draw order, so each kind is one contiguous run from bottom to top. */
export const shapes: readonly Shape[] = Array.from({ length: count }, (_, index) => {
  const kind = kinds[Math.floor((index * kinds.length) / count)]!;
  return {
    kind,
    data: {
      x: between(-40, 1960),
      y: between(-40, 1120),
      orbit: between(20, 110),
      speed: between(0.3, 1.1) * (next() < 0.5 ? -1 : 1),
      phase: between(0, 6.283),
      spin: between(-90, 90),
      width: between(12, 56),
      height: between(12, 56),
      hue: between(0, 4),
    },
  };
});

const { x, y, orbit, speed, phase, spin, width, height, hue } = Object.fromEntries(
  fields.map((name) => [name, variable(name)]),
) as Record<Field, Term>;
const angle = add(phase, mul(speed, time));
const pulse = add(0.8, mul(0.3, sin(add(mul(2.1, time), mul(2, phase), mul(-0.004, x)))));

/** Where each shape's centre is, how it turns and grows, and which palette entry it shows. */
export const motion = {
  x: add(x, mul(orbit, cos(angle)), mul(36, sin(add(mul(0.8, time), mul(0.005, y))))),
  y: add(y, mul(0.7, orbit, sin(mul(1.4, angle)))),
  rotation: add(mul(57.29578, phase), mul(spin, time)),
  scaleX: mul(pulse, div(width, size)),
  scaleY: mul(pulse, div(height, size)),
  opacity: add(0.725, mul(0.275, sin(add(mul(1.5, time), mul(3, phase))))),
  colorIndex: modulo(floor(add(hue, mul(0.4, time))), palette.length),
} as const satisfies Record<string, Term>;
export type Channel = keyof typeof motion;
