import { expressions as e, type Vec2 } from "@lumiscia/lumen-shared";

import { grownAt, RESET_AT, YEAR_FIRST } from "../beats.js";
import { group, ink, inked, placed, type Drawing } from "../lib/draw.js";
import { Sketch } from "../lib/sketch.js";
import { FINE, LEAF, TRUNK } from "../theme.js";
import { fruit, leaves } from "./foliage.js";
import { PILE_TOP } from "./pile.js";

/** The trunk rises out of the coins over these frames. */
const GROW_AT = YEAR_FIRST - 2;
const GROW = 46;
const TOP = -548;

const TRUNK_LINE = new Sketch()
  .move([0, PILE_TOP + 2])
  .cubic([-8, -250], [12, -320], [2, -392])
  .cubic([-6, -450], [2, -500], [-2, TOP]);

const grown = e.tween(0, 1, GROW_AT, GROW, "in_out_sine");
/** 0 until the reset, then 1 once the tree has wound back into the jar. */
const unwind = (delay: number, frames: number) =>
  e.tween(0, 1, RESET_AT + delay, frames, "in_out_cubic");

/** The frame the trunk's tip passes height `y`, so a branch starts as the trunk reaches it. */
function reaches(y: number): number {
  const along = (PILE_TOP - y) / (PILE_TOP - TOP);
  return GROW_AT + (GROW * Math.acos(1 - 2 * along)) / Math.PI;
}

/** The trunk, drawn inside the jar so the rim crosses in front of it. */
export const trunk = (): Drawing =>
  ink(TRUNK_LINE.boiled(51), { width: TRUNK, trim: grown.sub(unwind(7, 12)) });

interface Branch {
  readonly from: Vec2;
  readonly bend: Vec2;
  readonly to: Vec2;
  /** Frames after the trunk reaches `from` that the branch starts. */
  readonly delay: number;
}

const BRANCHES: readonly Branch[] = [
  { from: [1, -352], bend: [-50, -380], to: [-114, -430], delay: 0 },
  { from: [3, -392], bend: [56, -410], to: [120, -462], delay: 0 },
  { from: [-1, -446], bend: [-44, -492], to: [-76, -562], delay: 0 },
  { from: [-1, -478], bend: [42, -514], to: [78, -592], delay: 0 },
  { from: [-80, -404], bend: [-94, -438], to: [-88, -466], delay: 10 },
  { from: [86, -436], bend: [108, -432], to: [136, -426], delay: 10 },
];

function branches(): Drawing {
  return group(
    ...BRANCHES.map(({ from, bend, to, delay }, i) => {
      const line = new Sketch().move(from).quad(bend, to);
      const trim = e.tween(0, 1, reaches(from[1]) + delay, 16, "out_cubic").sub(unwind(0, 10));
      return ink(line.boiled(61 + i), { trim });
    }),
  );
}

const SPROUT = new Sketch()
  .move([0, 0])
  .quad([14, -26], [42, -20])
  .quad([30, 2], [0, 0])
  .move([0, 0])
  .quad([-12, -22], [-36, -22])
  .quad([-26, -2], [0, 0]);

/** The two first leaves, riding the trunk's tip up until the crown takes over. */
function sprout(): Drawing {
  const tip = e.path_point(TRUNK_LINE.plain(), grown);
  const size = e
    .tween(0, 1, YEAR_FIRST + 2, 12, "out_back")
    .mul(e.tween(1, 0, grownAt(0.66), 10, "in_back"));
  return placed(tip, size, inked(SPROUT.boiled(101, 1.5), LEAF, FINE));
}

/** Everything of the tree above the rim: the sprout, leaf clumps, branches and coin fruit. */
export const crown = (): Drawing => group(sprout(), leaves(), branches(), fruit());
