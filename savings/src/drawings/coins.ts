import {
  cubicBezier,
  ease,
  frame,
  key,
  nodes as n,
  tween,
  vec2,
  when,
  type Vec2,
} from "@lumiscia/lumen-sdk";

import { COIN_BACK, FIRST_RELEASE, TOSSES } from "../beats.js";
import { group, inked, type Drawing } from "../lib/draw.js";
import { Sketch } from "../lib/sketch.js";
import { track } from "../lib/tracks.js";
import { FINE, GOLD } from "../theme.js";
import { hand } from "./figure.js";
import { RELEASE, TOSS } from "./poses.js";

const COIN = 24;
/** Where a held coin's bottom hangs from the hand. */
const GRIP: Vec2 = [6, 24];
/** Falling with the speed the flick gave it, then gathering more. */
const GRAVITY = cubicBezier([0.33, 0.1], [0.67, 0.43]);
/** The first coin's landing, on the jar's floor. */
const FLOOR = -30;
/** How far a coin sinks into the pile it lands on. */
const SINK = 12;

/**
 * Each coin: when it leaves the hand, the hand's pose then, where across the jar it lands, and
 * the pile's top once it has.
 */
const THROWS = [
  { release: FIRST_RELEASE, pose: RELEASE, x: -8, level: -50 },
  { release: TOSSES[0], pose: TOSS, x: 14, level: -84 },
  { release: TOSSES[1], pose: TOSS, x: -18, level: -116 },
  { release: TOSSES[2], pose: TOSS, x: 6, level: -146 },
  { release: TOSSES[3], pose: TOSS, x: -4, level: -172 },
] as const;

export interface Drop {
  readonly release: number;
  readonly from: Vec2;
  readonly land: number;
  readonly to: Vec2;
  /** The pile's top once this coin is in. */
  readonly level: number;
}

/** The coins in throwing order, each landing on the pile so far. */
export const DROPS: readonly Drop[] = THROWS.map(({ release, pose, x, level }, i) => {
  const from: Vec2 = [pose.nearHand[0] + GRIP[0], pose.nearHand[1] + GRIP[1]];
  const below = THROWS[i - 1]?.level;
  const to: Vec2 = [x, below === undefined ? FLOOR : below - SINK];
  // A longer drop takes longer, as a fall from rest does.
  const land = release + Math.max(5, Math.round(Math.sqrt(to[1] - from[1]) * 0.62));
  return { release, from, land, to, level };
});

/** When the flicked coin hits the bottom of the jar. */
export const FIRST_LANDING = Math.min(...DROPS.map((drop) => drop.land));

/** The face, its bottom at the origin so it squashes against what it lands on. */
const FACE = new Sketch()
  .circle([0, -COIN], COIN, -80, 370)
  .move([-10, 8 - COIN])
  .quad([-12, -6 - COIN], [-2, -12 - COIN]);

/** Squash as it hits, a little stretch the frame before, and a bounce back. */
function squash(land: number) {
  const x = track([
    key(land - 2, 1, ease.inQuad),
    key(land, 1.38, ease.outCubic),
    key(land + 3, 0.9, ease.inOutSine),
    key(land + 6, 1),
  ]);
  const y = track([
    key(land - 3, 1, ease.inQuad),
    key(land - 1, 1.14, ease.inQuad),
    key(land, 0.62, ease.outCubic),
    key(land + 3, 1.08, ease.inOutSine),
    key(land + 6, 1),
  ]);
  return { x, y };
}

/**
 * A coin from the hand into the jar, gone once the pile has risen over it. The first is in the
 * hand from the first frame, spins as it is flicked, and appears in the hand again for the loop;
 * the others appear in the hand just before they are tossed.
 */
function coin({ release, from, land, to }: Drop, i: number): Drawing {
  const first = i === 0;
  const buried = land + 10;
  const fall = vec2(
    tween(from[0], to[0], release, land - release, ease.inOutSine),
    tween(from[1], to[1], release, land - release, GRAVITY),
  );
  const position = when(frame.lt(release).or(frame.gte(buried)), hand.add(GRIP), fall);
  const size = first
    ? when(frame.lt(buried), 1, tween(0, 1, COIN_BACK, 10, ease.outBack))
    : when(frame.lt(buried), tween(0, 1, release - 5, 5, ease.outBack), 0);
  const spin = first
    ? track([key(release, 1), key(release + 4, 0.2), key(release + 8, 1)], ease.smooth)
    : 1;
  const { x, y } = squash(land);
  return n.merge_2d({
    position,
    scale: vec2(x.mul(spin).mul(size), y.mul(size)),
    drawings: [inked(FACE.boiled(31 + i * 6), GOLD, FINE + 0.5)],
  });
}

export const coins = (): Drawing => group(...DROPS.map(coin));
