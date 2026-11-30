import {
  floor,
  frame,
  keyframes,
  mod,
  nodes as n,
  type Arg,
  type Expr,
  type Key,
  type KeyValue,
  type NodeValue,
  type Num,
  when,
} from "@lumiscia/lumen-shared";

import { INK, LINE, ORIGIN, type Hex } from "./theme.js";

export type Layer = NodeValue<"raster">;
export type Pt = readonly [number, number];

export const stack = (...layers: Layer[]): Layer => n.raster_multimerge({ layers });

/** How many redrawn versions of each drawing there are, and how long each stays up. */
const VARIANTS = 3;
const HOLD = 4;
/** How far a redrawn point strays from where it was drawn, in pixels. */
const BOIL = 2.2;

/** Which redrawn version is up this frame; 240 frames hold a whole number of cycles. */
const boilIndex = mod(floor(frame.div(HOLD)), VARIANTS);

/** One of the drawing's versions per boil step. */
export const boil = (draw: (variant: number) => Layer): Layer =>
  n.switch({
    selected_layer: boilIndex,
    layers: Array.from({ length: VARIANTS }, (_, v) => draw(v)),
  });

/** Keys built in a loop, played against the frame. */
export function track<T extends KeyValue>(keys: readonly Expr<Key<T>>[]): Expr<T> {
  const [first, ...rest] = keys;
  if (!first) throw new Error("A track needs at least one key.");
  return keyframes(frame, first, ...rest);
}

type Op =
  | { readonly op: "M" | "L" | "Q" | "C"; readonly pts: readonly Pt[] }
  | { readonly op: "Z" };

/** Path data built point by point, so every pose of a drawing keeps the same commands. */
export class Sketch {
  private readonly ops: Op[] = [];
  private last: Pt = [0, 0];

  move(p: Pt): this {
    return this.push({ op: "M", pts: [p] });
  }
  line(p: Pt): this {
    return this.push({ op: "L", pts: [p] });
  }
  quad(c: Pt, p: Pt): this {
    return this.push({ op: "Q", pts: [c, p] });
  }
  cubic(c1: Pt, c2: Pt, p: Pt): this {
    return this.push({ op: "C", pts: [c1, c2, p] });
  }
  close(): this {
    this.ops.push({ op: "Z" });
    return this;
  }

  /** A stroke to `p` that bows `bow` pixels to the left of its direction, as a hand would. */
  bowTo(p: Pt, bow: number): this {
    const [ax, ay] = this.last;
    const len = Math.hypot(p[0] - ax, p[1] - ay) || 1;
    const c: Pt = [
      (ax + p[0]) / 2 + ((p[1] - ay) / len) * bow,
      (ay + p[1]) / 2 - ((p[0] - ax) / len) * bow,
    ];
    return this.quad(c, p);
  }

  /** A circle drawn in one stroke from `from` degrees, running `sweep` degrees round. */
  circle(c: Pt, r: number, from = -90, sweep = 372): this {
    const steps = 4;
    const step = ((sweep / steps) * Math.PI) / 180;
    const k = (4 / 3) * Math.tan(step / 4) * r;
    const at = (a: number): Pt => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
    let a = (from * Math.PI) / 180;
    this.move(at(a));
    for (let i = 0; i < steps; i++) {
      const b = a + step;
      const p0 = at(a);
      const p1 = at(b);
      this.cubic(
        [p0[0] - Math.sin(a) * k, p0[1] + Math.cos(a) * k],
        [p1[0] + Math.sin(b) * k, p1[1] - Math.cos(b) * k],
        p1,
      );
      a = b;
    }
    return this;
  }

  /** A closed, smooth loop through `points`. */
  loop(points: readonly Pt[]): this {
    const count = points.length;
    const at = (i: number) => points[((i % count) + count) % count]!;
    this.move(at(0));
    for (let i = 0; i < count; i++) {
      const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      this.cubic(
        [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6],
        [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6],
        p2,
      );
    }
    return this.close();
  }

  /**
   * The path data as drawn for boil `variant`, each point nudged by seeded noise. The same seed
   * and variant nudge the same point the same way in every pose, so poses still interpolate.
   */
  data(variant: number, seed: number, amount = BOIL): string {
    let index = 0;
    const nudge = ([x, y]: Pt) => {
      index++;
      const dx = (noise(seed, variant, index, 0) * 2 - 1) * amount;
      const dy = (noise(seed, variant, index, 1) * 2 - 1) * amount;
      return `${round(x + dx)} ${round(y + dy)}`;
    };
    return this.ops
      .map((op) => (op.op === "Z" ? "Z" : `${op.op} ${op.pts.map(nudge).join(" ")}`))
      .join(" ");
  }

  private push(op: Op): this {
    this.ops.push(op);
    if (op.op !== "Z") this.last = op.pts[op.pts.length - 1]!;
    return this;
  }
}

const round = (value: number) => Math.round(value * 10) / 10;

/** A uniform number in `0..1` fixed by its inputs. */
export function noise(...inputs: number[]): number {
  let h = 0x9e3779b9;
  for (const value of inputs) {
    h = Math.imul(h ^ Math.round(value * 1000), 0x85ebca6b);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35);
    h ^= h >>> 16;
  }
  return (h >>> 0) / 0x100000000;
}

export interface Stroke {
  readonly data: Arg<string>;
  readonly width?: number;
  readonly paint?: Hex;
  readonly trim?: Num;
  readonly opacity?: Num;
}

/** An ink line in scene units. */
export const stroke = ({ data, width = LINE, paint = INK, trim = 1, opacity = 1 }: Stroke): Layer =>
  n.path({
    data,
    position: ORIGIN,
    fill_enabled: false,
    stroke_enabled: true,
    stroke_paint: paint,
    stroke_width: width,
    trim_end: trim,
    // A fully trimmed stroke would still leave its round cap as a dot.
    opacity: typeof trim === "number" ? opacity : when(trim.gt(0.03), opacity, 0),
  });
