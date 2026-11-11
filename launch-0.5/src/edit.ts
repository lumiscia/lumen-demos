import type { Shot } from "./graph.js";
import { bounce } from "./shots/bounce.js";
import { burst } from "./shots/burst.js";
import { cloth } from "./shots/cloth.js";
import { contours } from "./shots/contours.js";
import { dashes } from "./shots/dashes.js";
import { end } from "./shots/end.js";
import { islands } from "./shots/islands.js";
import { marble, MARBLE_LENGTH } from "./shots/marble/index.js";
import { morph } from "./shots/morph.js";
import { open } from "./shots/open.js";
import { orbits } from "./shots/orbits.js";
import { overprint } from "./shots/overprint.js";
import { rosette } from "./shots/rosette.js";
import { smear } from "./shots/smear.js";
import { snake } from "./shots/snake.js";
import { spin } from "./shots/spin.js";
import { stack } from "./shots/stack.js";
import { truchet } from "./shots/truchet.js";
import { twist } from "./shots/twist.js";
import { wave } from "./shots/wave.js";

/** A cut: the shot, its length in frames, and the shot's local frame the cut opens on. */
export interface Cut {
  readonly name: string;
  readonly shot: Shot;
  readonly length: number;
  readonly local: number;
  /** Cut paper, which gets the paper fibre finish. */
  readonly paper: boolean;
}

type Entry = readonly [name: string, shot: Shot, length: number, local: number, paper?: false];

const ENTRIES: readonly Entry[] = [
  ["open", open, 98, 0],
  // First burst.
  ["dashes", dashes, 40, 0],
  ["orbits", orbits, 36, 0],
  ["bounce", bounce, 54, 0],
  ["morph", morph, 42, 4],
  ["snake", snake, 40, 0, false],
  ["truchet", truchet, 36, 0],
  ["twist", twist, 34, 0],
  ["stack", stack, 100, 0],
  // Second burst.
  ["rosette", rosette, 34, 96, false],
  ["cloth", cloth, 42, 0],
  ["contours", contours, 40, 0],
  ["islands", islands, 36, 0],
  ["overprint", overprint, 44, 5],
  ["wave", wave, 34, 0, false],
  ["smear", smear, 36, 0],
  ["burst", burst, 32, 0],
  ["spin", spin, 44, 0, false],
  ["marble", marble, MARBLE_LENGTH, 0],
  // Recap: flashes, getting shorter.
  ["r-morph", morph, 20, 22],
  ["r-truchet", truchet, 18, 50],
  ["r-contours", contours, 16, 60],
  ["r-overprint", overprint, 15, 30],
  ["r-dashes", dashes, 13, 30],
  ["r-cloth", cloth, 12, 30],
  ["r-stack", stack, 11, 70],
  ["r-orbits", orbits, 10, 60],
  ["r-wave", wave, 9, 50, false],
  ["r-twist", twist, 8, 60],
  ["r-islands", islands, 7, 80],
  ["r-smear", smear, 6, 34],
  ["r-spin", spin, 6, 30, false],
  ["end", end, 400, 0, false],
];

export const EDIT: readonly Cut[] = ENTRIES.map(([name, shot, length, local, paper]) => ({
  name,
  shot,
  length,
  local,
  paper: paper ?? true,
}));
