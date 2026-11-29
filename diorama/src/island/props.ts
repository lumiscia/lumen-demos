import { add, around, Mesh, random, yaw, type Vec } from "../lib/mesh.js";
import type { Material } from "../theme.js";

/** `sides` points round the Y axis at `radius` and `height`, the first `turn` degrees round. */
const polygon = (sides: number, radius: number, height: number, turn = 0): Vec[] =>
  Array.from({ length: sides }, (_, i) => around(turn + (360 * i) / sides, radius, height));

/** An upright prism, or a frustum when `top` differs from `radius`, with both caps. */
export function prism(
  mesh: Mesh,
  sides: number,
  radius: number,
  from: number,
  to: number,
  material: Material,
  { top = radius, turn = 0, at = [0, 0, 0] as Vec } = {},
): Mesh {
  const low = polygon(sides, radius, from, turn).map((v) => add(v, at));
  const high = polygon(sides, top, to, turn).map((v) => add(v, at));
  const inside = add(at, [0, (from + to) / 2, 0]);
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    const [a, b, c, d] = [low[i], low[j], high[j], high[i]];
    if (a && b && c && d) mesh.quad(a, b, c, d, material, inside);
  }
  mesh.fan(high, material, inside).fan(low, material, inside);
  return mesh;
}

/** A pyramid on a regular base, its point at `apex` above it. */
export function pyramid(
  mesh: Mesh,
  sides: number,
  radius: number,
  from: number,
  apex: number,
  material: Material,
  { turn = 0, at = [0, 0, 0] as Vec } = {},
): Mesh {
  const base = polygon(sides, radius, from, turn).map((v) => add(v, at));
  const point = add(at, [0, apex, 0]);
  const inside = add(at, [0, from + (apex - from) / 4, 0]);
  for (let i = 0; i < sides; i++) {
    const [a, b] = [base[i], base[(i + 1) % sides]];
    if (a && b) mesh.tri(point, a, b, material, inside);
  }
  return mesh.fan(base, material, inside);
}

/** A small square pane on the outside of a wall, facing out along `angle`. */
function pane(
  mesh: Mesh,
  angle: number,
  distance: number,
  width: number,
  from: number,
  to: number,
  material: Material,
): void {
  const corner = (height: number, side: number): Vec =>
    yaw([distance, height, (side * width) / 2], angle);
  mesh.quad(corner(from, -1), corner(from, 1), corner(to, 1), corner(to, -1), material, [
    0,
    (from + to) / 2,
    0,
  ]);
}

/**
 * The tower at the island's middle: a six-sided keep of pale stone under a red roof with a brass
 * point. A window looks out every other side, and a door with a small window over it on the rest.
 */
export function tower(): Mesh {
  const mesh = new Mesh();
  const sides = 6;
  const radius = 0.36;
  prism(mesh, sides, radius, -0.05, 1.3, "stone");
  prism(mesh, sides, 0.43, 1.3, 1.42, "stone");
  pyramid(mesh, sides, 0.52, 1.42, 2.2, "roof");
  pyramid(mesh, 6, 0.07, 2.16, 2.36, "brass");
  const face = radius * Math.cos(Math.PI / sides) + 0.008;
  for (let i = 0; i < sides; i++) {
    const angle = 30 + 60 * i;
    if (i % 2 === 0) pane(mesh, angle, face, 0.17, 0.72, 0.98, "window");
    else {
      pane(mesh, angle, face, 0.2, 0.15, 0.5, "door");
      pane(mesh, angle, face, 0.12, 0.88, 1.06, "window");
    }
  }
  return mesh;
}

/** A pine of two tiers on a short trunk, `scale` high, with its base at the origin. */
export function pine(scale: number, seed: number): Mesh {
  const mesh = new Mesh();
  const turn = random(seed) * 72;
  prism(mesh, 4, 0.06, -0.15, 0.3, "trunk", { turn });
  pyramid(mesh, 5, 0.34, 0.2, 0.8, "pine", { turn });
  pyramid(mesh, 5, 0.25, 0.52, 1.06, "pine", { turn: turn + 36 });
  return new Mesh().put(mesh, (v) => [v[0] * scale, v[1] * scale, v[2] * scale]);
}

/** A rough boulder about `size` across, sat a little into the ground. */
export function boulder(size: number, seed: number): Mesh {
  const mesh = new Mesh();
  const r = size / 2;
  const jitter = (i: number) => 0.8 + 0.4 * random(seed * 7 + i);
  const low = polygon(5, r, -0.08).map((v, i) => [v[0] * jitter(i), v[1], v[2] * jitter(i)] as Vec);
  const high = polygon(5, r * 0.78, r * 0.85, 36).map(
    (v, i) => [v[0] * jitter(i + 5), v[1] * jitter(i + 10), v[2] * jitter(i + 5)] as Vec,
  );
  const top: Vec = [r * 0.12, r * 1.25, -r * 0.08];
  const inside: Vec = [0, r * 0.5, 0];
  for (let i = 0; i < 5; i++) {
    const j = (i + 1) % 5;
    const [a, b, c, d] = [low[i], low[j], high[j], high[i]];
    if (a && b && c && d) mesh.tri(a, b, d, "boulder", inside).tri(b, c, d, "boulder", inside);
    if (c && d) mesh.tri(top, d, c, "boulder", inside);
  }
  return mesh.fan(low, "boulder", inside);
}

/** A little islet of turf over a shard of rock, which drifts beside the island. */
export function islet(): Mesh {
  const mesh = new Mesh();
  const rim = polygon(5, 0.34, 0, 10).map((v, i) => [v[0], v[1] + 0.03 * random(i), v[2]] as Vec);
  const skirt = rim.map((v) => [v[0] * 0.95, -0.08, v[2] * 0.95] as Vec);
  const belly = polygon(5, 0.2, -0.3, 46);
  const tip: Vec = [0.03, -0.62, -0.02];
  mesh.fan([[0, 0.06, 0], ...rim, rim[0] ?? [0, 0, 0]], "grass", [0, -5, 0]);
  for (let i = 0; i < 5; i++) {
    const j = (i + 1) % 5;
    const [a, b, c, d] = [rim[i], rim[j], skirt[j], skirt[i]];
    if (a && b && c && d) mesh.quad(a, b, c, d, "turf", [0, -0.04, 0]);
    const [e, f] = [belly[i], belly[j]];
    if (c && d && e && f)
      mesh.tri(d, c, e, "rock", [0, -0.2, 0]).tri(c, f, e, "rock", [0, -0.2, 0]);
    if (e && f) mesh.tri(e, f, tip, "deep", [0, -0.4, 0]);
  }
  return mesh;
}
