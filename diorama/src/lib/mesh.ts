import type { Material } from "../theme.js";

/** A point in the island's space, in world units, Y up. */
export type Vec = readonly [number, number, number];
/** Two numbers a corner carries for its material to read. */
export type UV = readonly [number, number];
type Corners<T> = readonly [T, T, T];

/**
 * A triangle, its material, and two numbers at each corner that a material may read: for a
 * waterfall, how far down it and how far across it the corner is.
 */
export interface Face {
  readonly corners: Corners<Vec>;
  readonly material: Material;
  readonly uv: Corners<UV>;
}

const NO_UV: Corners<UV> = [
  [0, 0],
  [0, 0],
  [0, 0],
];

const add = (a: Vec, b: Vec, k = 1): Vec => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
const sub = (a: Vec, b: Vec): Vec => add(a, b, -1);
const dot = (a: Vec, b: Vec): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

const RAD = Math.PI / 180;

/** `v` turned `degrees` about +Y, as a node's yaw turns it. */
export function yaw(v: Vec, degrees: number): Vec {
  const [c, s] = [Math.cos(degrees * RAD), Math.sin(degrees * RAD)];
  return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
}

/** The point `radius` out from the Y axis at `degrees` round it, and `height` up. */
export const around = (degrees: number, radius: number, height = 0): Vec =>
  yaw([radius, height, 0], degrees);

/** `sides` points round the Y axis at `radius` and `height`, the first `turn` degrees round. */
export const polygon = (sides: number, radius: number, height: number, turn = 0): Vec[] =>
  Array.from({ length: sides }, (_, i) => around(turn + (360 * i) / sides, radius, height));

/** A seeded random number from 0 to 1, the same for the same seed. */
export function random(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** The item at `i` round a closed loop of `items`, wrapping past either end. */
export function cyclic<T>(items: readonly T[], i: number): T {
  const item = items[((i % items.length) + items.length) % items.length];
  if (item === undefined) throw new Error("A closed loop needs at least one item.");
  return item;
}

/** Flat-shaded triangles, each wound so its front faces away from a point inside the solid. */
export class Mesh {
  readonly faces: Face[] = [];

  tri(a: Vec, b: Vec, c: Vec, material: Material, inside: Vec, uv = NO_UV): this {
    const centre: Vec = [
      (a[0] + b[0] + c[0]) / 3,
      (a[1] + b[1] + c[1]) / 3,
      (a[2] + b[2] + c[2]) / 3,
    ];
    const outward = dot(cross(sub(b, a), sub(c, a)), sub(centre, inside)) >= 0;
    this.faces.push({
      corners: outward ? [a, b, c] : [a, c, b],
      material,
      uv: outward ? uv : [uv[0], uv[2], uv[1]],
    });
    return this;
  }

  /** Two triangles through `a`, `b`, `c` and `d` in order round the quad, split from `a` to `c`. */
  quad(a: Vec, b: Vec, c: Vec, d: Vec, material: Material, inside: Vec): this {
    return this.tri(a, b, c, material, inside).tri(a, c, d, material, inside);
  }

  /** A fan of triangles over a flat convex outline, from its first vertex. */
  fan(outline: readonly Vec[], material: Material, inside: Vec): this {
    const [first, ...rest] = outline;
    if (first === undefined) return this;
    for (let i = 1; i < rest.length; i++)
      this.tri(first, cyclic(rest, i - 1), cyclic(rest, i), material, inside);
    return this;
  }

  /** Triangles from `apex` to each edge of a closed ring. */
  cone(apex: Vec, ring: readonly Vec[], material: Material, inside: Vec): this {
    for (let i = 0; i < ring.length; i++)
      this.tri(apex, cyclic(ring, i), cyclic(ring, i + 1), material, inside);
    return this;
  }

  /**
   * Quads between two closed rings of as many vertices, each split from a vertex of `from` to
   * the next vertex of `to`.
   */
  sides(from: readonly Vec[], to: readonly Vec[], material: Material, inside: Vec): this {
    for (let i = 0; i < from.length; i++) {
      const [a, b] = [cyclic(from, i), cyclic(from, i + 1)];
      this.quad(a, b, cyclic(to, i + 1), cyclic(to, i), material, inside);
    }
    return this;
  }

  /** Another mesh's faces, each corner moved by `place`. */
  put(other: Mesh, place: (v: Vec) => Vec = (v) => v): this {
    for (const face of other.faces) {
      const [a, b, c] = face.corners;
      this.faces.push({ ...face, corners: [place(a), place(b), place(c)] });
    }
    return this;
  }

  /** This mesh three times, a third of a turn apart, as the island's every piece is. */
  thrice(): Mesh {
    const all = new Mesh();
    for (const turn of [0, 120, 240]) all.put(this, (v) => yaw(v, turn));
    return all;
  }
}
