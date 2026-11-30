import { around, cyclic, Mesh, yaw, type UV, type Vec } from "../lib/mesh.js";
import type { Material } from "../theme.js";

/** Vertices round the rim, a third of them to each lobe. */
const RIM = 24;
/** The rim's radius on average, and how far the lobes stand out past it and the notches in. */
const RADIUS = 1.95;
const LOBES = 0.13;
/** Where the land's middle is highest. */
const CROWN = 0.2;
/** Where the underside comes to its point. */
const TIP = -2.75;
/** A notch between two lobes, where the water runs off; the others are a third of a turn on. */
const NOTCH = 60;

/** Jitter by a vertex's place within its lobe, so every lobe is rough in the same way. */
const OUT = [0.06, -0.04, 0.05, -0.06, 0, 0.04, -0.05, 0.03] as const;
const UP = [0.03, -0.01, 0.02, 0.01, 0, 0.02, -0.02, 0.01] as const;

/** The rim's radius `angle` degrees round, before its jitter. */
function rimRadius(angle: number): number {
  return RADIUS * (1 + LOBES * Math.cos((3 * angle * Math.PI) / 180));
}

/** The land's height `r` from its middle, about where its faces are, for setting things on it. */
export function ground(angle: number, r: number): number {
  const u = Math.min(1, r / rimRadius(angle));
  return CROWN * (1 - u * u);
}

const axis = (y: number): Vec => [0, y, 0];

/** A ring of `count` vertices at `share` of the rim's radius and `height`, jittered by `seed`. */
function ring(count: number, share: number, height: number, seed: number, rough = 1): Vec[] {
  const lobe = count / 3;
  return Array.from({ length: count }, (_, i) => {
    const angle = (360 * i) / count;
    const j = (i % lobe) * (8 / lobe) + seed;
    return around(
      angle,
      rimRadius(angle) * share + cyclic(OUT, j) * rough,
      height + cyclic(UP, j + 3 * seed) * rough * 2,
    );
  });
}

/** Names a face of a band by its segment `k` of the inner ring and which of its three faces it is. */
type BandMaterial = (k: number, face: 0 | 1 | 2) => Material;

/**
 * Faces between an outer ring and an inner one of half as many vertices, each inner vertex lined
 * up with every other outer one. `inside` is a point each face looks away from, at the height of
 * the face's inner edge.
 */
function band(
  mesh: Mesh,
  outer: readonly Vec[],
  inner: readonly Vec[],
  material: BandMaterial,
  inside: (y: number) => Vec,
): void {
  for (let k = 0; k < inner.length; k++) {
    const [a, b] = [cyclic(inner, k), cyclic(inner, k + 1)];
    const [o0, o1, o2] = [cyclic(outer, 2 * k), cyclic(outer, 2 * k + 1), cyclic(outer, 2 * k + 2)];
    const o = inside((a[1] + o1[1]) / 2);
    mesh.tri(a, o0, o1, material(k, 0), o);
    mesh.tri(a, o1, b, material(k, 1), o);
    mesh.tri(b, o1, o2, material(k, 2), o);
  }
}

/**
 * The floating island: a low crown of grass with a pool in each notch, a band of turf, and its
 * underside of soil and rock narrowing to a point far below.
 */
export function land(): Mesh {
  const mesh = new Mesh();
  const above = (): Vec => axis(-10);
  const rim = ring(RIM, 1, 0, 0);
  // The middle ring dips at each notch, where the pool lies.
  const middle = ring(RIM / 2, 0.55, 0.13, 1, 0.8).map((v, k): Vec =>
    k % 4 === 2 ? [v[0], 0.03, v[2]] : v,
  );
  mesh.cone([0, CROWN, 0], middle, "grass", above());
  // The pool is the two faces between the notch's middle vertex and its rim vertex.
  const pool: BandMaterial = (k, face) =>
    (face === 2 && k % 4 === 1) || (face === 0 && k % 4 === 2) ? "water" : "grass";
  band(mesh, rim, middle, pool, above);
  const turf = rim.map((v): Vec => [v[0] * 0.97, v[1] - 0.2, v[2] * 0.97]);
  mesh.sides(rim, turf, "turf", axis(-0.1));
  const soil = ring(RIM, 0.8, -0.75, 2, 1.4);
  mesh.sides(turf, soil, "soil", axis(-0.47));
  const rock = ring(RIM / 2, 0.5, -1.5, 3, 1.6);
  band(mesh, soil, rock, () => "rock", axis);
  const deep = ring(RIM / 4, 0.25, -2.15, 5, 1.2);
  band(mesh, rock, deep, () => "deep", axis);
  mesh.cone([0, TIP, 0], deep, "deep", axis(-2.2));
  return mesh;
}

/** How far the water falls from the rim, in world units, top to bottom of the sheet. */
export const FALL = 3.2;

/** Down the fall: height, and how far out past the rim the sheet hangs there. */
const DROP = [
  [0.02, -0.06],
  [-0.1, 0.06],
  [-0.35, 0.12],
  [-0.9, 0.15],
  [-1.7, 0.17],
  [-2.6, 0.18],
  [0.02 - FALL, 0.19],
] as const;
/** Across the fall, from one edge to the other, and how far its middle bows out. */
const ACROSS = [-1, -1 / 3, 1 / 3, 1] as const;
const HALF_WIDTH = 0.24;
const BOW = 0.06;

/**
 * A sheet of water spilling from a notch's pool over the rim and falling past the island's point.
 * Each corner carries how far down the sheet it is and how far across, from 0 to 1.
 */
function fall(): Mesh {
  const sheet = new Mesh();
  const edge = rimRadius(NOTCH);
  const top = DROP[0][0];
  const corner = (row: number, col: number): { v: Vec; uv: UV } => {
    const [y, out] = cyclic(DROP, row);
    const s = cyclic(ACROSS, col);
    return {
      v: [edge + out + BOW * (1 - s * s), y, s * HALF_WIDTH],
      uv: [(top - y) / FALL, (s + 1) / 2],
    };
  };
  for (let row = 0; row + 1 < DROP.length; row++)
    for (let col = 0; col + 1 < ACROSS.length; col++) {
      const [a, b, c, d] = [
        corner(row, col),
        corner(row, col + 1),
        corner(row + 1, col + 1),
        corner(row + 1, col),
      ];
      const inside = axis((a.v[1] + d.v[1]) / 2);
      sheet.tri(a.v, b.v, c.v, "fall", inside, [a.uv, b.uv, c.uv]);
      sheet.tri(a.v, c.v, d.v, "fall", inside, [a.uv, c.uv, d.uv]);
    }
  return new Mesh().put(sheet, (v) => yaw(v, NOTCH));
}

/** A fall from each of the three notches. */
export const falls = (): Mesh => fall().thrice();
