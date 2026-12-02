import { nodes as n, type HexColor } from "@lumiscia/lumen-sdk";

import { group, leafy, type Scene } from "../lib/nodes.js";
import { LAP, spread, trackAt, PITCH, type Point } from "../layout.js";
import { BLOOMS, GREENS, WHITE } from "../theme.js";

type Species = keyof typeof GREENS;

interface Plant {
  readonly species: Species;
  readonly position: Point;
  readonly rotation: Point;
  readonly scale: Point;
  readonly tint: HexColor;
  readonly seed: number;
}

/** The laps of the fields laid end to end: the loop's own, and those the camera sees past it. */
export const LAPS = [-1, 0, 1, 2];
/** Each species grows in this many shapes. */
const SHAPES = 3;

const pick = <T>(items: readonly [T, ...T[]], at: number): T =>
  items[Math.floor(at * items.length)] ?? items[0];

/** Where patches of each species are centred on a lap; a plant takes the nearest one's. */
const PATCHES = Array.from({ length: 17 }, (_, i) => ({
  x: spread(i, 31) * LAP,
  z: -2.5 - spread(i, 32) * 15,
  species: pick(["sprout", "cabbage", "flower", "corn", "grass"] as const, ((i * 7) % 17) / 17),
}));

/** The species of the patch at a point, whose edges are ragged. */
function speciesAt(x: number, z: number, seed: number): Species {
  const [px, pz] = [x + (spread(seed, 33) - 0.5) * 1.6, z + (spread(seed, 34) - 0.5) * 1.2];
  let [best, species]: [number, Species] = [Infinity, "sprout"];
  for (const patch of PATCHES) {
    const gap = Math.abs(px - patch.x) % LAP;
    const distance = Math.hypot(Math.min(gap, LAP - gap), (pz - patch.z) * 1.5);
    if (distance < best) [best, species] = [distance, patch.species];
  }
  // Corn near the track would hide the fields behind it.
  return species === "corn" && z > -7 ? "cabbage" : species;
}

/** How big a species grows, and how much room it takes along its row. */
const HABIT: Readonly<Record<Species, { readonly size: number; readonly room: number }>> = {
  sprout: { size: 1, room: 0.62 },
  cabbage: { size: 0.9, room: 0.8 },
  flower: { size: 1, room: 0.42 },
  corn: { size: 0.8, room: 0.46 },
  grass: { size: 0.95, room: 0.5 },
};

function plant(species: Species, x: number, z: number, seed: number, scale = 1): Plant {
  // Most plants are middling, with a few runts and a few giants.
  const grown = 0.7 + (spread(seed, 1) + spread(seed, 2) + spread(seed, 3) ** 3) * 0.32;
  const size = HABIT[species].size * grown * scale;
  return {
    species,
    position: [x, 0.1, z],
    rotation: [(spread(seed, 5) - 0.5) * 22, spread(seed, 4) * 360, (spread(seed, 6) - 0.5) * 22],
    scale: [size, size * (0.8 + spread(seed, 7) * 0.45), size],
    tint: pick(GREENS[species], spread(seed, 8)),
    seed,
  };
}

/** One lap of the rows, sown by hand: uneven steps, a wandering line and bare gaps. */
function sown(rows: readonly number[]): Plant[] {
  const plants: Plant[] = [];
  rows.forEach((row, r) => {
    let x = spread(r, 41) * 0.8;
    for (let i = 0; x < LAP - 0.2; i++) {
      const seed = r * 211 + i;
      const z = row + (spread(seed, 42) - 0.5) * 0.5;
      const species = speciesAt(x, row, seed);
      if (spread(seed, 43) > 0.12) plants.push(plant(species, x, z, seed));
      x += HABIT[species].room * (0.65 + spread(seed, 44) ** 2 * 1.5);
    }
  });
  return plants;
}

/** Tufts and wild flowers in loose clumps along the far edge of the track. */
function wild(): Plant[] {
  return Array.from({ length: 24 }, (_, c) => c).flatMap((c) => {
    const at = spread(c, 51) * LAP;
    return Array.from({ length: 2 + Math.floor(spread(c, 53) * 4) }, (_, i) => {
      const seed = 9000 + c * 13 + i;
      const x = (at + (spread(seed, 54) - 0.5) * 1.1 + LAP) % LAP;
      const out = 1.15 + spread(seed, 55) * 0.45;
      const z = trackAt(x / PITCH)[1] - out;
      return plant(spread(seed, 56) < 0.6 ? "grass" : "flower", x, z, seed, 0.62);
    });
  });
}

/** A pointed leaf `length` long standing on the origin, flat to +Z. */
function leaf(length: number, width: number, color: HexColor): Scene {
  const [l, w] = [length * 100, width * 50];
  return n.extrude_3d({
    geometry: n.path_2d({
      data: `M 0 0 C ${-w * 1.3} ${-l * 0.3} ${-w} ${-l * 0.75} ${w * 0.3} ${-l} C ${w * 1.1} ${-l * 0.7} ${w * 1.2} ${-l * 0.3} 0 0 Z`,
    }),
    depth: 0.025,
    material: leafy(color),
  });
}

/** `count` leaves round a stem, no two at quite the same turn, lean or length. */
function whorl(
  count: number,
  shape: number,
  { length, width, lean, up = 0 }: { length: number; width: number; lean: number; up?: number },
): Scene {
  return group(
    ...Array.from({ length: count }, (_, i) => {
      const seed = shape * 40 + i;
      const size = 0.75 + spread(seed, 61) * 0.5;
      return n.merge_3d({
        position: [0, up, 0],
        rotation: [0, ((i + spread(seed, 62) * 0.6) * 360) / count, 0],
        scale: [size, size, size],
        objects: [
          n.merge_3d({
            rotation: [lean * (0.6 + spread(seed, 63) * 0.7), 0, 0],
            objects: [leaf(length, width, i % 2 === 0 ? WHITE : "#CFDCC8")],
          }),
        ],
      });
    }),
  );
}

/** Each species' foliage, white so that each plant's tint is its colour. */
const FOLIAGE: Readonly<Record<Species, (shape: number) => Scene>> = {
  sprout: (shape) =>
    group(
      whorl(4 + shape, shape, { length: 0.62, width: 0.24, lean: 48 }),
      whorl(2, shape + 5, { length: 0.6, width: 0.18, lean: 14 }),
    ),
  cabbage: (shape) =>
    group(
      n.shape_3d({
        shape: "sphere",
        size: [0.36, 0.33, 0.36],
        position: [0, 0.16, 0],
        material: leafy(WHITE),
      }),
      whorl(5 + shape, shape + 10, { length: 0.4, width: 0.4, lean: 44 }),
    ),
  flower: (shape) =>
    group(
      n.shape_3d({
        shape: "cylinder",
        size: [0.045, 0.5 + shape * 0.06, 0.045],
        position: [0, 0.25 + shape * 0.03, 0],
        material: leafy(WHITE),
      }),
      whorl(2 + (shape % 2), shape + 20, { length: 0.36, width: 0.14, lean: 34 }),
    ),
  corn: (shape) =>
    group(
      n.shape_3d({
        shape: "cylinder",
        size: [0.07, 1.25, 0.07],
        position: [0, 0.62, 0],
        material: leafy(WHITE),
      }),
      whorl(3, shape + 30, { length: 0.72, width: 0.16, lean: 62, up: 0.2 }),
      whorl(3, shape + 34, { length: 0.66, width: 0.15, lean: 46, up: 0.62 }),
      whorl(2, shape + 37, { length: 0.46, width: 0.12, lean: 20, up: 1.05 }),
    ),
  grass: (shape) => whorl(6 + shape, shape + 50, { length: 0.5, width: 0.09, lean: 30 }),
};

/** A flower's head, over its stem. */
const head = (shape: number): Scene =>
  group(
    n.shape_3d({
      shape: "sphere",
      size: [0.23, 0.2, 0.23],
      position: [0, 0.52 + shape * 0.06, 0],
      material: leafy(WHITE),
    }),
    n.shape_3d({
      shape: "cone",
      size: [0.2, 0.14, 0.2],
      position: [0, 0.64 + shape * 0.06, 0],
      material: leafy("#E8E8E8"),
    }),
  );

/** Everything growing along `rows` and beside the track, repeated every lap. */
export function plants(rows: readonly number[]): Scene {
  const lap = [...sown(rows), ...wild()];
  const copies = (growing: readonly Plant[], tint: (p: Plant) => HexColor) =>
    LAPS.flatMap((k) =>
      growing.map((p) => ({
        position: [p.position[0] + k * LAP, p.position[1], p.position[2]] as const,
        rotation: p.rotation,
        scale: p.scale,
        tint: tint(p),
      })),
    );
  return group(
    ...Object.entries(FOLIAGE).flatMap(([species, foliage]) =>
      Array.from({ length: SHAPES }, (_, shape) => {
        const growing = lap.filter((p) => p.species === species && p.seed % SHAPES === shape);
        const stems = n.instance_3d({
          copies: copies(growing, (p) => p.tint),
          scene: foliage(shape),
        });
        if (species !== "flower") return stems;
        // Flowers come in drifts of one colour, with the odd stray.
        const bloom = (p: Plant) =>
          pick(
            BLOOMS,
            spread(p.seed, 71) < 0.15
              ? spread(p.seed, 72)
              : spread(Math.floor(p.position[0] / 3.2) + Math.floor(p.position[2] / 2) * 17, 73),
          );
        return group(stems, n.instance_3d({ copies: copies(growing, bloom), scene: head(shape) }));
      }),
    ),
  );
}
