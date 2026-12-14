import { expressions as e, nodes as n, type Vec2 } from "@lumiscia/lumen-shared";

import { grownAt, RESET_AT, YEAR_LAST } from "../beats.js";
import { group, ink, inked, placed, type Drawing } from "../lib/draw.js";
import { hash } from "../lib/hash.js";
import { Sketch } from "../lib/sketch.js";
import { track } from "../lib/tracks.js";
import { FINE, GOLD, INK, LEAF } from "../theme.js";

interface Clump {
  readonly centre: Vec2;
  readonly radius: number;
  /** When it pops in. */
  readonly at: number;
}

/** Leaf clumps, back to front, each popping in as a year ticks over. */
const CLUMPS: readonly Clump[] = [
  { centre: [-118, -450], radius: 84, at: grownAt(0.4) },
  { centre: [124, -476], radius: 88, at: grownAt(0.48) },
  { centre: [-74, -576], radius: 92, at: grownAt(0.56) },
  { centre: [80, -600], radius: 94, at: grownAt(0.64) },
  { centre: [6, -664], radius: 76, at: grownAt(0.82) },
  { centre: [0, -516], radius: 108, at: grownAt(0.73) },
];

/** Where the leaf fill sits from its outline, like a print slightly off register. */
const MISREGISTER: Vec2 = [-9, -7];

/** A little swell of the whole crown as the last year lands. */
const swell = track(
  [e.key(YEAR_LAST, 0), e.key(YEAR_LAST + 4, 1), e.key(YEAR_LAST + 14, 0)],
  "smooth",
);

/** Clumps shrink away last-grown first when the film winds back. */
const shrinkOrder = [...CLUMPS].sort((a, b) => b.at - a.at);

/** A lumpy round of leaves: a flat fill, a stretch of outline and three leaf ticks. */
function clump(spec: Clump, i: number): Drawing {
  const { centre, radius, at } = spec;
  const points: Vec2[] = Array.from({ length: 9 }, (_, k) => {
    const angle = (k / 9) * Math.PI * 2 + hash(i, 5) * 0.6;
    const r = radius * (0.92 + hash(i, k) * 0.16);
    return [Math.cos(angle) * r, Math.sin(angle) * r];
  });
  const ticks = new Sketch();
  for (let k = 0; k < 3; k++) {
    const a = hash(i, k, 9) * Math.PI * 2;
    const d = radius * (0.25 + hash(i, k, 8) * 0.35);
    const [x, y] = [Math.cos(a) * d, Math.sin(a) * d];
    ticks.move([x - 8, y]).quad([x, y + 8], [x + 8, y]);
  }
  const size = e
    .tween(0, 1, at, 14, "out_back")
    .mul(e.tween(1, 0, RESET_AT - 2 + shrinkOrder.indexOf(spec), 8, "in_back"))
    .mul(swell.mul(0.04).add(1));
  const outline = n.path_2d({ data: new Sketch().loop(points).boiled(71 + i, 3) });
  const from = 0.05 + hash(i, 3) * 0.1;
  return placed(
    centre,
    size,
    n.merge_2d({
      position: MISREGISTER,
      drawings: [n.fill_2d({ geometry: outline, paint: LEAF })],
    }),
    n.stroke_2d({
      geometry: outline,
      paint: INK,
      width: FINE,
      trim_start: from,
      trim_end: from + 0.3,
    }),
    ink(ticks.boiled(81 + i), { width: FINE - 1 }),
  );
}

export const leaves = (): Drawing => group(...CLUMPS.map(clump));

/** Coins hanging in the crown in the last years. */
const FRUIT: readonly { readonly centre: Vec2; readonly at: number }[] = [
  { centre: [-128, -424], at: grownAt(0.84) },
  { centre: [104, -448], at: grownAt(0.9) },
  { centre: [-50, -604], at: grownAt(0.96) },
  { centre: [62, -540], at: grownAt(1) },
];

export const fruit = (): Drawing =>
  group(
    ...FRUIT.map(({ centre, at }, i) => {
      const face = new Sketch().circle([0, 0], 16, hash(i, 4) * 360, 368);
      const size = e
        .tween(0, 1, at, 10, "out_back")
        .mul(e.tween(1, 0, RESET_AT - 4 + i, 6, "in_back"));
      return placed(centre, size, inked(face.boiled(91 + i), GOLD, FINE));
    }),
  );
