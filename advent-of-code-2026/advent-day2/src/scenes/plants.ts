import { nodes as n, type HexColor } from "@lumiscia/lumen-shared";

import { group, leafy, type Scene } from "../lib/nodes.js";
import { pick, spread } from "../lib/random.js";
import { blob, post } from "../lib/solids.js";
import { LAP, PITCH, everyLap, trackAt, type Point } from "../layout.js";
import { BLOOMS, GREENS, WHITE } from "../theme.js";

type Species = keyof typeof GREENS;
const SPECIES = ["sprout", "cabbage", "flower", "corn", "grass"] as const satisfies Species[];

interface Plant {
  readonly species: Species;
  readonly position: Point;
  readonly rotation: Point;
  readonly scale: Point;
  readonly tint: HexColor;
  readonly seed: number;
}

/** Each species grows in this many shapes. */
const SHAPES = 3;

/** Where patches of each species are centred on a lap; a plant takes the nearest one's. */
const PATCHES = Array.from({ length: 17 }, (_, i) => ({
  x: spread(i, 31) * LAP,
  z: -2.5 - spread(i, 32) * 15,
  species: pick(SPECIES, ((i * 7) % 17) / 17),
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
  return Array.from({ length: 24 }, (_, c) => {
    const at = spread(c, 51) * LAP;
    return Array.from({ length: 2 + Math.floor(spread(c, 53) * 4) }, (_, i) => {
      const seed = 9000 + c * 13 + i;
      const x = (at + (spread(seed, 54) - 0.5) * 1.1 + LAP) % LAP;
      const out = 1.15 + spread(seed, 55) * 0.45;
      const z = trackAt(x / PITCH)[1] - out;
      return plant(spread(seed, 56) < 0.6 ? "grass" : "flower", x, z, seed, 0.62);
    });
  }).flat();
}

/** A pointed leaf standing on the origin, flat to +Z. Few corners keep a field quick to draw. */
function leafPath(length: number, width: number): string {
  const [l, w] = [length * 100, width * 50];
  return `M 0 0 L ${-w * 0.75} ${-l * 0.32} L ${-w * 0.6} ${-l * 0.68} L ${w * 0.3} ${-l} L ${w * 0.85} ${-l * 0.62} L ${w * 0.8} ${-l * 0.28} Z`;
}

interface Whorl {
  readonly length: number;
  readonly width: number;
  /** Degrees the leaves lean out. */
  readonly lean: number;
  /** How high up the stem they grow. */
  readonly up?: number;
}

/** `count` leaves round a stem, no two at quite the same turn, lean or length. */
function whorl(count: number, shape: number, { length, width, lean, up = 0 }: Whorl): Scene {
  const geometry = n.path_2d({ data: leafPath(length, width) });
  return group(
    ...Array.from({ length: count }, (_, i) => {
      const seed = shape * 40 + i;
      const size = 0.75 + spread(seed, 61) * 0.5;
      return n.extrude_3d({
        geometry,
        depth: 0.025,
        position: [0, up, 0],
        rotation: [
          lean * (0.6 + spread(seed, 63) * 0.7),
          ((i + spread(seed, 62) * 0.6) * 360) / count,
          0,
        ],
        scale: [size, size, size],
        material: leafy(i % 2 === 0 ? WHITE : "#CFDCC8"),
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
      blob([0.36, 0.33, 0.36], [0, 0.16, 0], leafy(WHITE), 10),
      whorl(5 + shape, shape + 10, { length: 0.4, width: 0.4, lean: 44 }),
    ),
  flower: (shape) =>
    group(
      post(0.045, 0.5 + shape * 0.06, leafy(WHITE)),
      whorl(2 + (shape % 2), shape + 20, { length: 0.36, width: 0.14, lean: 34 }),
    ),
  corn: (shape) =>
    group(
      post(0.07, 1.25, leafy(WHITE)),
      whorl(3, shape + 30, { length: 0.72, width: 0.16, lean: 62, up: 0.2 }),
      whorl(3, shape + 34, { length: 0.66, width: 0.15, lean: 46, up: 0.62 }),
      whorl(2, shape + 37, { length: 0.46, width: 0.12, lean: 20, up: 1.05 }),
    ),
  grass: (shape) => whorl(6 + shape, shape + 50, { length: 0.5, width: 0.09, lean: 30 }),
};

/** A flower's head over its stem: a bud drawn up to a point. */
const head = (shape: number): Scene =>
  n.lathe_3d({
    geometry: n.path_2d({
      data: "M 0 0 C 46 0 78 -22 78 -52 C 78 -88 30 -108 0 -150 Z",
    }),
    segments: 10,
    position: [0, 0.42 + shape * 0.06, 0],
    scale: [0.15, 0.2, 0.15],
    material: leafy(WHITE),
  });

/** A flower's colour: drifts of one colour, with the odd stray. */
function bloom({ seed, position: [x, , z] }: Plant): HexColor {
  const drift = spread(Math.floor(x / 3.2) + Math.floor(z / 2) * 17, 73);
  return pick(BLOOMS, spread(seed, 71) < 0.15 ? spread(seed, 72) : drift);
}

/** Everything growing along `rows` and beside the track, repeated every lap. */
export function plants(rows: readonly number[]): Scene {
  const lap = [...sown(rows), ...wild()];
  const grown = (
    species: Species,
    scene: (shape: number) => Scene,
    tint: (plant: Plant) => HexColor,
  ): Scene[] =>
    Array.from({ length: SHAPES }, (_, shape) =>
      n.instance_3d({
        copies: lap
          .filter((p) => p.species === species && p.seed % SHAPES === shape)
          .flatMap((p) => {
            const [x, y, z] = p.position;
            return everyLap(x, z).map((at) => ({
              position: [at, y, z] as const,
              rotation: p.rotation,
              scale: p.scale,
              tint: tint(p),
            }));
          }),
        scene: scene(shape),
      }),
    );
  return group(
    ...SPECIES.flatMap((species) => grown(species, FOLIAGE[species], (p) => p.tint)),
    ...grown("flower", head, bloom),
  );
}
