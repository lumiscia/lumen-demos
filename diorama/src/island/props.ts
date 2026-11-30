import { Mesh, polygon, random, yaw, type Vec } from "../lib/mesh.js";
import type { Material } from "../theme.js";

/** An upright prism `turn` degrees round, or a frustum when `top` differs from `radius`, with both caps. */
function prism(
  mesh: Mesh,
  sides: number,
  radius: number,
  [from, to]: readonly [number, number],
  material: Material,
  { top = radius, turn = 0 }: { readonly top?: number; readonly turn?: number } = {},
): void {
  const low = polygon(sides, radius, from, turn);
  const high = polygon(sides, top, to, turn);
  const inside: Vec = [0, (from + to) / 2, 0];
  mesh.sides(low, high, material, inside).fan(high, material, inside).fan(low, material, inside);
}

/** A pyramid on a regular base at `from`, `turn` degrees round, its point at `apex` above it. */
function pyramid(
  mesh: Mesh,
  sides: number,
  radius: number,
  [from, apex]: readonly [number, number],
  material: Material,
  turn = 0,
): void {
  const base = polygon(sides, radius, from, turn);
  const inside: Vec = [0, from + (apex - from) / 4, 0];
  mesh.cone([0, apex, 0], base, material, inside).fan(base, material, inside);
}

/** A flat pane on the outside of a wall, `distance` out along `angle`, spanning `from` to `to` up. */
function pane(
  mesh: Mesh,
  angle: number,
  distance: number,
  width: number,
  [from, to]: readonly [number, number],
  material: Material,
): void {
  const corner = (height: number, side: number): Vec =>
    yaw([distance, height, (side * width) / 2], angle);
  const inside: Vec = [0, (from + to) / 2, 0];
  mesh.quad(corner(from, -1), corner(from, 1), corner(to, 1), corner(to, -1), material, inside);
}

/**
 * The tower at the island's middle: a six-sided keep of pale stone under a red roof with a brass
 * point. A window looks out every other side, and a door with a small window over it on the rest.
 */
export function tower(): Mesh {
  const mesh = new Mesh();
  const sides = 6;
  const radius = 0.36;
  prism(mesh, sides, radius, [-0.05, 1.3], "stone");
  prism(mesh, sides, 0.43, [1.3, 1.42], "stone");
  pyramid(mesh, sides, 0.52, [1.42, 2.2], "roof");
  pyramid(mesh, sides, 0.07, [2.16, 2.36], "brass");
  const face = radius * Math.cos(Math.PI / sides) + 0.008;
  for (let i = 0; i < sides; i++) {
    const angle = 30 + 60 * i;
    if (i % 2 === 0) {
      pane(mesh, angle, face, 0.17, [0.72, 0.98], "window");
    } else {
      pane(mesh, angle, face, 0.2, [0.15, 0.5], "door");
      pane(mesh, angle, face, 0.12, [0.88, 1.06], "window");
    }
  }
  return mesh;
}

/** A pine of two tiers on a short trunk, `scale` high, with its base at the origin. */
export function pine(scale: number, seed: number): Mesh {
  const mesh = new Mesh();
  const turn = random(seed) * 72;
  prism(mesh, 4, 0.06, [-0.15, 0.3], "trunk", { turn });
  pyramid(mesh, 5, 0.34, [0.2, 0.8], "pine", turn);
  pyramid(mesh, 5, 0.25, [0.52, 1.06], "pine", turn + 36);
  return new Mesh().put(mesh, (v) => [v[0] * scale, v[1] * scale, v[2] * scale]);
}

/** A rough boulder about `size` across, sat a little into the ground. */
export function boulder(size: number, seed: number): Mesh {
  const mesh = new Mesh();
  const r = size / 2;
  const jitter = (i: number) => 0.8 + 0.4 * random(seed * 7 + i);
  const low = polygon(5, r, -0.08).map((v, i): Vec => [v[0] * jitter(i), v[1], v[2] * jitter(i)]);
  const high = polygon(5, r * 0.78, r * 0.85, 36).map((v, i): Vec => [
    v[0] * jitter(i + 5),
    v[1] * jitter(i + 10),
    v[2] * jitter(i + 5),
  ]);
  const inside: Vec = [0, r * 0.5, 0];
  return mesh
    .sides(high, low, "boulder", inside)
    .cone([r * 0.12, r * 1.25, -r * 0.08], high, "boulder", inside)
    .fan(low, "boulder", inside);
}

/** A little islet of grass and turf over a shard of rock, which drifts beside the island. */
export function islet(): Mesh {
  const rim = polygon(5, 0.34, 0, 10).map((v, i): Vec => [v[0], v[1] + 0.03 * random(i), v[2]]);
  const skirt = rim.map((v): Vec => [v[0] * 0.95, -0.08, v[2] * 0.95]);
  const belly = polygon(5, 0.2, -0.3, 46);
  return new Mesh()
    .cone([0, 0.06, 0], rim, "grass", [0, -5, 0])
    .sides(rim, skirt, "turf", [0, -0.04, 0])
    .sides(belly, skirt, "rock", [0, -0.2, 0])
    .cone([0.03, -0.62, -0.02], belly, "deep", [0, -0.4, 0]);
}
