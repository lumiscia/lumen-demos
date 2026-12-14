import type { Expr, Vec2 } from "@lumiscia/lumen-shared";

import { boil, BOIL } from "./boil.js";
import { hash } from "./hash.js";

type Op =
  | { readonly op: "M" | "L" | "Q" | "C"; readonly pts: readonly Vec2[] }
  | { readonly op: "Z" };

const round = (value: number) => Math.round(value * 10) / 10;

/** Path data built point by point, so every pose of a drawing keeps the same commands. */
export class Sketch {
  private readonly ops: Op[] = [];
  private last: Vec2 = [0, 0];

  move(p: Vec2): this {
    return this.push({ op: "M", pts: [p] });
  }
  line(p: Vec2): this {
    return this.push({ op: "L", pts: [p] });
  }
  quad(c: Vec2, p: Vec2): this {
    return this.push({ op: "Q", pts: [c, p] });
  }
  cubic(c1: Vec2, c2: Vec2, p: Vec2): this {
    return this.push({ op: "C", pts: [c1, c2, p] });
  }
  close(): this {
    this.ops.push({ op: "Z" });
    return this;
  }

  /** A stroke to `p` that bows `bow` pixels to the left of its direction, as a hand would. */
  bowTo(p: Vec2, bow: number): this {
    const [ax, ay] = this.last;
    const len = Math.hypot(p[0] - ax, p[1] - ay) || 1;
    const c: Vec2 = [
      (ax + p[0]) / 2 + ((p[1] - ay) / len) * bow,
      (ay + p[1]) / 2 - ((p[0] - ax) / len) * bow,
    ];
    return this.quad(c, p);
  }

  /** A circle drawn in one stroke from `from` degrees, running `sweep` degrees round. */
  circle(c: Vec2, r: number, from = -90, sweep = 372): this {
    const steps = 4;
    const step = ((sweep / steps) * Math.PI) / 180;
    const k = (4 / 3) * Math.tan(step / 4) * r;
    const at = (a: number): Vec2 => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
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
  loop(points: readonly Vec2[]): this {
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
   * The path data as redrawn for boil `variant`, each point nudged up to `amount` pixels by
   * seeded noise. The same seed and variant nudge the same point the same way in every pose, so
   * poses still interpolate.
   */
  data(variant: number, seed: number, amount = BOIL): string {
    let index = 0;
    const nudge = ([x, y]: Vec2) => {
      index++;
      const dx = (hash(seed, variant, index, 0) * 2 - 1) * amount;
      const dy = (hash(seed, variant, index, 1) * 2 - 1) * amount;
      return `${round(x + dx)} ${round(y + dy)}`;
    };
    return this.ops
      .map((op) => (op.op === "Z" ? "Z" : `${op.op} ${op.pts.map(nudge).join(" ")}`))
      .join(" ");
  }

  /** The path data exactly as drawn. */
  plain(): string {
    return this.data(0, 0, 0);
  }

  /** The path data boiling through its redrawn versions. */
  boiled(seed: number, amount = BOIL): Expr<string> {
    return boil((variant) => this.data(variant, seed, amount));
  }

  private push(op: Op): this {
    this.ops.push(op);
    if (op.op !== "Z") this.last = op.pts[op.pts.length - 1]!;
    return this;
  }
}
