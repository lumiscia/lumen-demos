import type { CompositionDefinition } from "@lumiscia/lumen-shared";
import { RUN } from "./lib/marble/run.js";
import { bounce } from "./shots/bounce.js";
import { burst } from "./shots/burst.js";
import { cloth } from "./shots/cloth.js";
import { contours } from "./shots/contours.js";
import { dashes } from "./shots/dashes.js";
import { end } from "./shots/end.js";
import { islands } from "./shots/islands.js";
import { marble } from "./shots/marble/index.js";
import { morph } from "./shots/morph.js";
import { open } from "./shots/open.js";
import { orbits } from "./shots/orbits.js";
import { overprint } from "./shots/overprint.js";
import { pile } from "./shots/pile.js";
import { rosette } from "./shots/rosette.js";
import { smear } from "./shots/smear.js";
import { snake } from "./shots/snake.js";
import { spin } from "./shots/spin.js";
import { truchet } from "./shots/truchet.js";
import { twist } from "./shots/twist.js";
import { wave } from "./shots/wave.js";

export type Shot = CompositionDefinition;

/** A cut: the shot, the film frame it starts on, its length, and the shot frame it opens on. */
export interface Cut {
  readonly shot: Shot;
  readonly start: number;
  readonly length: number;
  readonly from: number;
}

/** The shots that aren't cut paper, and so don't get its fibre. */
export const CLEAN: ReadonlySet<Shot> = new Set([snake, rosette, wave, spin, end]);

const CUTS: readonly (readonly [shot: Shot, length: number, from?: number])[] = [
  [open, 98],
  // First burst.
  [dashes, 40],
  [orbits, 36],
  [bounce, 54],
  [morph, 42, 4],
  [snake, 40],
  [truchet, 36],
  [twist, 34],
  [pile, 100],
  // Second burst.
  [rosette, 34, 96],
  [cloth, 42],
  [contours, 40],
  [islands, 36],
  [overprint, 44, 5],
  [wave, 34],
  [smear, 36],
  [burst, 32],
  [spin, 44],
  [marble, RUN.length],
  // Recap: flashes, getting shorter.
  [morph, 20, 22],
  [truchet, 18, 50],
  [contours, 16, 60],
  [overprint, 15, 30],
  [dashes, 13, 30],
  [cloth, 12, 30],
  [pile, 11, 70],
  [orbits, 10, 60],
  [wave, 9, 50],
  [twist, 8, 60],
  [islands, 7, 80],
  [smear, 6, 34],
  [spin, 6, 30],
  [end, 400],
];

let start = 0;
/** Every cut of the film, in order. */
export const EDIT: readonly Cut[] = CUTS.map(([shot, length, from = 0]) => {
  const cut = { shot, start, length, from };
  start += length;
  return cut;
});

export const FRAMES = start;

/** Each shot the film cuts to, once. */
export const SHOTS: readonly Shot[] = [...new Set(EDIT.map(({ shot }) => shot))];
