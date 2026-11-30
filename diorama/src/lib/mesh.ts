import { id, type Material } from "../theme.js";

/** A point in the island's space, in world units, Y up. */
export type Vec = readonly [number, number, number];

/**
 * A triangle, its material, and two numbers at each corner that a material may read: for a
 * waterfall, how far down it and how far across it the corner is.
 */
export interface Face {
  readonly v: readonly [Vec, Vec, Vec];
  readonly material: number;
  readonly uv: readonly [UV, UV, UV];
}
export type UV = readonly [number, number];

const ZERO: readonly [UV, UV, UV] = [
  [0, 0],
  [0, 0],
  [0, 0],
];

export const add = (a: Vec, b: Vec, k = 1): Vec => [
  a[0] + k * b[0],
  a[1] + k * b[1],
  a[2] + k * b[2],
];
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

/** A seeded random number from 0 to 1, the same for the same seed. */
export function random(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Flat-shaded triangles, each wound so its front faces away from a point inside the solid. */
export class Mesh {
  readonly faces: Face[] = [];

  tri(a: Vec, b: Vec, c: Vec, material: Material, inside: Vec, uv = ZERO): this {
    const centre: Vec = [
      (a[0] + b[0] + c[0]) / 3,
      (a[1] + b[1] + c[1]) / 3,
      (a[2] + b[2] + c[2]) / 3,
    ];
    const facing = dot(cross(sub(b, a), sub(c, a)), sub(centre, inside)) >= 0;
    this.faces.push({
      v: facing ? [a, b, c] : [a, c, b],
      material: id(material),
      uv: facing ? uv : [uv[0], uv[2], uv[1]],
    });
    return this;
  }

  /** Two triangles through `a`, `b`, `c` and `d` in order round the quad. */
  quad(a: Vec, b: Vec, c: Vec, d: Vec, material: Material, inside: Vec): this {
    return this.tri(a, b, c, material, inside).tri(a, c, d, material, inside);
  }

  /** A fan of triangles over a convex outline. */
  fan(outline: readonly Vec[], material: Material, inside: Vec): this {
    const [first, ...rest] = outline;
    if (!first) return this;
    for (let i = 1; i < rest.length; i++) {
      const [b, c] = [rest[i - 1], rest[i]];
      if (b && c) this.tri(first, b, c, material, inside);
    }
    return this;
  }

  /** Another mesh's faces, each corner moved by `place`. */
  put(other: Mesh, place: (v: Vec) => Vec = (v) => v): this {
    for (const f of other.faces)
      this.faces.push({ ...f, v: [place(f.v[0]), place(f.v[1]), place(f.v[2])] });
    return this;
  }

  /** This mesh three times, a third of a turn apart, as the island's every piece is. */
  thrice(): Mesh {
    const all = new Mesh();
    for (const turn of [0, 120, 240]) all.put(this, (v) => yaw(v, turn));
    return all;
  }
}
