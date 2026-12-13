import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import { RESET_AT } from "../beats.js";
import { group, ink, type Drawing } from "../lib/draw.js";
import { hash } from "../lib/hash.js";
import { Sketch } from "../lib/sketch.js";
import { FINE, GOLD, INK } from "../theme.js";
import { DROPS } from "./coins.js";
import { INSIDE } from "./jar.js";

/** Where the pile's top sits with the jar empty, out of sight below its base. */
const EMPTY = 20;
/** The pile's highest top, which the tree grows from. */
export const PILE_TOP = Math.min(...DROPS.map((drop) => drop.level));

/** The pile's top, in scene units: it steps up as each coin lands and drains away for the loop. */
const level = e.moves(EMPTY, [
  ...DROPS.map((drop, i) => ({
    by: drop.level - (DROPS[i - 1]?.level ?? EMPTY),
    start: drop.land + 1,
    duration: 8,
    ease: "out_back" as const,
  })),
  { by: EMPTY - PILE_TOP, start: RESET_AT + 17, duration: 10, ease: "in_out_cubic" },
]);

/** Coins seen in the pile, loosely packed in staggered rows. */
function marks(): Sketch {
  const marks = new Sketch();
  for (let row = 0; row < 5; row++) {
    for (let column = 0; column < 4; column++) {
      if (hash(row, column, 7) < 0.35) continue;
      const x = -60 + column * 40 + (row % 2 ? 20 : 0) + (hash(row, column, 1) - 0.5) * 6;
      if (Math.abs(x) > 46) continue;
      const y = -26 - row * 32 + (hash(row, column, 2) - 0.5) * 6;
      marks.circle([x, y], 12, hash(row, column, 3) * 360, 366);
    }
  }
  return marks;
}

/** The jar filled to the brim with coins, for the mound to reveal up to its level. */
export const pile = (): Drawing =>
  group(
    n.fill_2d({ geometry: n.path_2d({ data: INSIDE }), paint: GOLD }),
    ink(marks().boiled(23), { width: FINE - 1 }),
  );

/** The pile's top as a gentle mound at its level, filled down past the jar's base. */
export const mound = (): Drawing =>
  n.fill_2d({
    geometry: n.path_2d({
      data: "M -110 8 Q 0 -24 110 8 L 110 400 L -110 400 Z",
      position: e.vec2(0, level),
    }),
    paint: INK,
  });
