import { when } from "@lumiscia/lumen-shared";
import type { Expr } from "@lumiscia/lumen-shared";

import { lens, type Rig } from "../components/lens.js";
import type { Point } from "../lib/geometry.js";
import { at, CLICK, drift, GATHER, logZooms } from "../timing.js";

/** Where each idea is laid out in the world: the year, the tally, the top list. */
export const YEAR: Point = [540, 960];
export const TALLY: Point = [700, 2420];
export const TOP: Point = [540, 6600];

/** The middle of the big number, which the camera dives into on the way to the list. */
export const NUMBER: Point = [TALLY[0] - 10, TALLY[1] - 120];

/** The frame the dive cuts from the tally to the list, at the height of its speed. */
export const CUT = at(7);
const DIVE = 18;

/** The count: the big number runs up through these frames. */
export const COUNT = { from: at(3), frames: 54 } as const;

/** The sweep from the year down the film strip, landing on the tally as its count begins. */
const SWEEP = { from: at(1.5), frames: 60 } as const;

/** The year and the tally share one world: a slow drift over the year, then one sweep down to the tally. */
function tally(t: Expr<number>): Rig {
  const rest: Point = [TALLY[0], TALLY[1] + 40];
  return {
    x: drift(t, YEAR[0], [
      { ...SWEEP, by: rest[0] - YEAR[0] },
      { from: CUT - DIVE, frames: DIVE, by: NUMBER[0] - rest[0], ease: GATHER },
    ]),
    y: drift(t, YEAR[1], [
      { from: 0, frames: 50, by: 30 },
      { ...SWEEP, by: rest[1] - 40 - YEAR[1] - 30 },
      { from: at(4.6), frames: 58, by: 40 },
      { from: CUT - DIVE, frames: DIVE, by: NUMBER[1] - rest[1], ease: GATHER },
    ]),
    turn: drift(t, -2.5, [
      { from: 0, frames: 44, by: 1 },
      { ...SWEEP, by: 5 },
      { from: at(3.5), frames: 84, by: 1.5 },
    ]),
    logZoom: logZooms(t, 1, [
      { from: at(4.6), frames: 56, by: 1.05 },
      { from: CUT - DIVE, frames: DIVE, by: 2, ease: GATHER },
    ]),
  };
}

/** After the cut the dive carries on into the list, slowing, then drifts down it as rows arrive, still moving at the end. */
function list(t: Expr<number>): Rig {
  return {
    x: drift(t, TOP[0] - 30, [
      { from: CUT, frames: 52, by: 30, ease: CLICK },
      { from: at(8.5), frames: 124, by: -24 },
    ]),
    y: drift(t, TOP[1] - 300, [
      { from: CUT, frames: 52, by: 60, ease: CLICK },
      { from: at(8.2), frames: 136, by: 186 },
    ]),
    turn: drift(t, -7, [
      { from: CUT, frames: 52, by: 4.5, ease: CLICK },
      { from: at(8.7), frames: 116, by: 4 },
    ]),
    logZoom: logZooms(t, 0.55, [
      { from: CUT, frames: 52, by: 1 / 0.55, ease: CLICK },
      { from: at(9.2), frames: 112, by: 1.06 },
    ]),
  };
}

export const LENS = lens((t) => {
  const [before, after] = [tally(t), list(t)];
  const pick = (a: Expr<number>, b: Expr<number>) => when(t.lt(CUT), a, b);
  return {
    x: pick(before.x, after.x),
    y: pick(before.y, after.y),
    turn: pick(before.turn, after.turn),
    logZoom: pick(before.logZoom, after.logZoom),
  };
});
