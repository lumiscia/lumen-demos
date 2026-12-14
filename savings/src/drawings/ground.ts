import type { Vec2 } from "@lumiscia/lumen-shared";

import { group, ink, type Drawing } from "../lib/draw.js";
import { hash } from "../lib/hash.js";
import { Sketch } from "../lib/sketch.js";
import { FINE } from "../theme.js";

const TUFTS: readonly Vec2[] = [
  [-470, -2],
  [250, -2],
];

/** Three blades of grass rooted at `[x, y]`. */
const tuft = ([x, y]: Vec2) =>
  new Sketch()
    .move([x - 10, y])
    .quad([x - 12, y - 8], [x - 16, y - 14])
    .move([x, y])
    .quad([x, y - 12], [x + 2, y - 22])
    .move([x + 10, y])
    .quad([x + 12, y - 8], [x + 16, y - 12]);

/** A ground line with a slight wander, and two tufts of grass. */
export function ground(): Drawing {
  const line = new Sketch().move([-600, 0]);
  for (let x = -480; x <= 360; x += 120) {
    line.bowTo([x, (hash(x, 1) - 0.5) * 3], (hash(x, 2) - 0.5) * 3);
  }
  return group(
    ink(line.boiled(3)),
    ...TUFTS.map((root, i) => ink(tuft(root).boiled(5 + i), { width: FINE })),
  );
}
