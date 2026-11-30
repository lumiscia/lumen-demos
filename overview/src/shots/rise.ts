import {
  ease,
  frame,
  hex,
  key,
  keyframes,
  nodes as n,
  vec3,
  type Color,
  type Expr,
  type NodeInput,
} from "@lumiscia/lumen-shared";

import { bed, type Bed } from "../components/bed.js";
import { HELD, KEY, PIVOT, tracked } from "../components/found.js";
import { black, stack } from "../components/layers.js";
import { move, snaps, whipped } from "../components/motion.js";
import { THESIS } from "../components/poster.js";
import { screen } from "../components/screen.js";
import { FOV, LOCK, UNIT, sheet, type Scene } from "../components/stage.js";
import { heat } from "../lib/heat.js";
import { hash } from "../lib/noise.js";
import { pulse, stepped } from "../lib/signals.js";
import { H, MONO, W, WHITE, type Hex } from "../theme.js";
import { beat } from "../timing.js";
import type { Shot } from "./shot.js";

type Type = NonNullable<NodeInput<"text_3d">["params"]>;
type Ink = Hex | Expr<Color>;

const CELL = HELD.size * 0.6;
/** How tall type is while it lies in the page, in world units. */
const FLAT = 0.004;
/** Thickness of the face a letter carries on top of its shaft. */
const FACE = 0.02;
/** Frames type takes to change its height and its colour on a hit. */
const RISE = 7;
/** How far down the film's colours a shaft is from its face, and how much of that colour it gives off. */
const DEEPER = 0.16;
const GLOW = 0.25;

/** The code the claim stands in: wider than the frame, with the claim's string in the middle of it. */
const BED: Bed = {
  columns: 104,
  rows: 38,
  column: 37,
  row: 19,
  full: [26, 9],
  rings: 10,
  levels: 3,
};
const SHAFT = "#6e6e6e";

const SET = {
  font_family: MONO,
  font_size: HELD.size / UNIT,
  line_height: HELD.size / UNIT,
  alignment_horizontal: "left",
  alignment_vertical: "top",
  font_features: { liga: 0, calt: 0 },
} as const satisfies Type;

/** Where a cell of the page's grid is in the scene, counted from the cell the string starts in. */
function place(column: number, row: number): readonly [number, number] {
  return [(HELD.x + column * CELL - W / 2) / UNIT, (H / 2 - HELD.y - row * HELD.size) / UNIT];
}

/** The middle of the claim, which the page turns about. */
const MIDDLE = place(KEY.length + THESIS.length / 2, 0.5);

/** How hot a ring of the code is left alone: the claim is the heat, and the code cools away from it. */
function cool(ring: number): number {
  return 0.27 + 0.53 * (1 - ring / (BED.rings - 1)) ** 3;
}

/** How much of the heat that each hit sends further out through the code is in a ring after that hit. */
function passing(ring: number, hit: number): number {
  return Math.max(0, 1 - Math.abs(ring - (0.5 + 1.15 * hit)) / 1.5);
}

/** How hot a ring is after a hit. */
function warmth(ring: number, hit: number): number {
  return Math.min(0.9, cool(ring) + 0.36 * passing(ring, hit));
}

/** A ring's weight: heavier the hotter it lies, as the film prints a picture in type. */
function weight(ring: number): number {
  const coolest = cool(BED.rings - 1);
  return 400 + 100 * Math.round((2 * (cool(ring) - coolest)) / (cool(0) - coolest));
}

/** A colour that snaps on each of `hits` after the first to the one `ink` gives for that hit. */
function dyed(hits: readonly number[], ink: (hit: number) => Hex): Expr<Color> {
  const keys = hits
    .slice(1)
    .flatMap((at, i) => [
      key(at, hex(ink(i)), ease.outExpo),
      key(at + RISE, hex(ink(i + 1)), "hold"),
    ]);
  return keyframes(frame, key(-1, hex(ink(0)), "hold"), ...keys);
}

/** Type standing `height` tall on the page: a shaft the light shades and, on it, a face that shows its colour as it is. */
function standing(
  type: Type,
  at: readonly [number, number],
  height: Expr<number>,
  face: Ink,
  shaft: Ink,
): Scene[] {
  return [
    n.text_3d({
      ...type,
      depth: 1,
      position: vec3(at[0], at[1], height.mul(0.5)),
      scale: vec3(1, 1, height),
      material: n.material_3d({ color: shaft, roughness: 1, emissive: GLOW }),
    }),
    n.text_3d({
      ...type,
      depth: FACE,
      position: vec3(at[0], at[1], height.add(FACE / 2)),
      material: n.material_3d({ color: face, unlit: true }),
    }),
  ];
}

/** The claim stands up out of the code of the file that holds it, and lies back down into it. */
export const rise: Shot = {
  name: "rise",
  sixteenths: 16,
  build(t, source) {
    const turn = beat(t, 4);
    const swings = [beat(t, 7), beat(t, 9)] as const;
    const wide = beat(t, 12);
    const lock = beat(t, 14);
    const hits = [0, turn, ...swings, wide];

    // The page falls back from the lens and turns under it, as a record on a table would.
    const tilt = snaps(0, [
      [0, 48],
      [turn, 58],
      [wide, 40],
      [lock, 0],
    ]);
    const spin = snaps(0, [
      [0, 12, -0.07],
      [turn, -15, 0.09],
      [swings[0], -7, 0.09],
      [swings[1], -20, 0.09],
      [wide, 26, -0.12],
      [lock, 0],
    ]);
    // The last place before the page lies flat again is far enough back to see where the code ends.
    const back = snaps(LOCK, [
      [0, 8.2],
      [turn, 7.6],
      [wide, 21],
      [lock, LOCK],
    ]);
    // How far the claim has been brought to the middle of the frame.
    const centred = snaps(0, [
      [0, 1],
      [wide, 0],
    ]);
    const bearing = snaps(70, [
      [turn, 118, 0.1],
      [swings[0], 62, -0.1],
      [swings[1], 104, 0.1],
    ]);

    /** A height that changes on each hit, `late` frames after it, and is flat again at the lock. */
    const stands = (tall: (hit: number) => number, late = 0) =>
      snaps(
        FLAT,
        [
          ...hits.map((hit, i) => [hit + (i < 4 ? late : Math.round(late / 2)), tall(i)] as const),
          [lock + Math.round(late / 4), FLAT],
        ],
        0,
        RISE,
      );

    // The code is the film's picture in relief: each ring is as tall as it is hot, give or take, so
    // the heat a hit sends out passes through it as a ridge. All of it stays lower than the claim.
    const code = bed(source, BED).flatMap(({ ring, level, content }) =>
      content.trim() === ""
        ? []
        : standing(
            { ...SET, content, font_weight: weight(ring) },
            place(-BED.column, -BED.row),
            stands(
              (hit) =>
                0.03 +
                0.2 * cool(ring) +
                0.22 * passing(ring, hit) +
                0.1 * hash(ring * BED.levels + level, hit, 5),
            ),
            dyed(hits, (hit) => heat(warmth(ring, hit))),
            dyed(hits, (hit) => heat(warmth(ring, hit) - DEEPER)),
          ),
    );

    const bold = { ...SET, font_weight: 900 } as const;
    let word = 0;
    const claim = [...THESIS].flatMap((glyph, i) => {
      if (glyph === " ") {
        word += 1;
        return [];
      }
      const order = word;
      // Each hit runs along the line as a wave, a letter at a time.
      const height = stands(
        (hit) => (hit === 4 ? 1.2 : 0.6 + 0.5 * hash(order, hit, 7)),
        Math.round(i * 0.6),
      );
      return standing({ ...bold, content: glyph }, place(KEY.length + i, 0), height, WHITE, SHAFT);
    });
    // What holds the claim in the file stays low beside it.
    const key = standing(
      { ...bold, content: `${KEY}${" ".repeat(THESIS.length)}"` },
      place(0, 0),
      stands(() => 0.06),
      WHITE,
      SHAFT,
    );
    const marks = sheet(
      move(tracked(), {
        pivot: PIVOT,
        scale: HELD.scale,
        y: HELD.y + HELD.size / 2 - PIVOT[1],
      }),
    );

    const sun = n.merge_3d({
      rotation: vec3(0, 0, bearing),
      objects: [
        n.light_3d({
          light: "directional",
          rotation: [0, 56, 0],
          intensity: 1,
        }),
      ],
    });
    const world = n.merge_3d({
      rotation: vec3(tilt.mul(-1), 0, spin.mul(-1)),
      objects: [
        n.merge_3d({
          position: vec3(centred.mul(-MIDDLE[0]), centred.mul(-MIDDLE[1]), 0),
          objects: [
            marks,
            ...code,
            ...key,
            ...claim,
            sun,
            n.light_3d({ light: "ambient", intensity: 0.12 }),
          ],
        }),
      ],
    });
    const camera = n.camera_3d({ fov: FOV, position: vec3(0, 0, back), look_at: true });
    const seen = n.render_3d({
      supersample: 2,
      environment: 0,
      scene: n.merge_3d({ objects: [camera, world] }),
    });
    const whole = whipped(stack(black(), seen), [...hits, lock], 4);
    return screen(whole, { split: pulse([turn, ...swings, wide], 3, 7), seed: stepped(2) });
  },
};
