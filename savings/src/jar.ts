import {
  cubicBezier,
  ease,
  frame,
  key,
  moves,
  nodes as n,
  tween,
  vec2,
  when,
  type Expr,
  type Num,
  type Vec2,
} from "@lumiscia/lumen-shared";

import { FIRST_RELEASE, hand, RELEASE_HAND, TOSS_HAND } from "./figure.js";
import { boil, noise, Sketch, stack, stroke, track, type Layer, type Pt } from "./ink.js";
import { CLEAR, FINE, GOLD, INK, ORIGIN, RESET_AT, TOSSES } from "./theme.js";

const COIN = 24;
/** Where a held coin hangs from the hand. */
const GRIP: Pt = [6, 24];
/** Falling with the speed the flick gave it, then gathering more. */
const GRAVITY = cubicBezier([0.33, 0.1], [0.67, 0.43]);
/** The pile's top after each coin lands; the tree grows from the last. */
const LEVELS = [-50, -84, -116, -146, -172] as const;
export const PILE_TOP = LEVELS[4];
/** Where the pile's top sits with the jar empty, out of sight below its base. */
const EMPTY = 20;
/** When the coin comes back to the hand for the loop. */
const RETURN = 228;

const at = ([x, y]: Pt): Vec2 => [x + ORIGIN[0], y + ORIGIN[1]];

const body = (inset: number) =>
  new Sketch()
    .move([-68 + inset, -228])
    .line([-68 + inset, -214])
    .quad([-68 + inset, -198], [-84 + inset, -190])
    .line([-84 + inset, -30])
    .quad([-84 + inset, -2 - inset], [-56, -2 - inset])
    .line([56, -2 - inset])
    .quad([84 - inset, -2 - inset], [84 - inset, -30])
    .line([84 - inset, -190])
    .quad([68 - inset, -198], [68 - inset, -214])
    .line([68 - inset, -228]);

const OUTLINE = body(0);
const INSIDE = body(3).close().data(0, 0, 0);
const RIM = new Sketch()
  .move([-74, -250])
  .line([74, -250])
  .quad([81, -250], [81, -243])
  .line([81, -235])
  .quad([81, -228], [74, -228])
  .line([-74, -228])
  .quad([-81, -228], [-81, -235])
  .line([-81, -243])
  .quad([-81, -250], [-74, -250]);
const GLINT = new Sketch().move([60, -178]).line([60, -136]);

/** Coins seen in the pile, loosely packed in staggered rows. */
function pileMarks(): Sketch {
  const marks = new Sketch();
  for (let row = 0; row < 5; row++) {
    for (let column = 0; column < 4; column++) {
      if (noise(row, column, 7) < 0.35) continue;
      const x = -60 + column * 40 + (row % 2 ? 20 : 0) + (noise(row, column, 1) - 0.5) * 6;
      if (Math.abs(x) > 46) continue;
      const y = -26 - row * 32 + (noise(row, column, 2) - 0.5) * 6;
      marks.circle([x, y], 12, noise(row, column, 3) * 360, 366);
    }
  }
  return marks;
}

interface Drop {
  readonly release: number;
  readonly from: Pt;
  readonly land: number;
  readonly to: Pt;
}

/** The first coin from the flick, then the tossed ones, each landing on the pile so far. */
const DROPS: readonly Drop[] = [FIRST_RELEASE, ...TOSSES].map((release, i) => {
  const hold = i === 0 ? RELEASE_HAND : TOSS_HAND;
  const from: Pt = [hold[0] + GRIP[0], hold[1] + GRIP[1]];
  const to: Pt = [[-8, 14, -18, 6, -4][i]!, i === 0 ? -30 : LEVELS[i - 1]! - 12];
  const land = release + Math.max(5, Math.round(Math.sqrt(to[1] - from[1]) * 0.62));
  return { release, from, land, to };
});

/** The pile's top, in scene units: it steps up as each coin lands and drains away for the loop. */
const level: Expr<number> = moves(EMPTY, [
  ...DROPS.map((drop, i) => ({
    by: LEVELS[i]! - (i === 0 ? EMPTY : LEVELS[i - 1]!),
    start: drop.land + 1,
    duration: 8,
    ease: ease.outBack,
  })),
  { by: EMPTY - PILE_TOP, start: RESET_AT + 17, duration: 10, ease: ease.inOutCubic },
]);

/** The pile's top as a gentle mound, filled down past the jar's base. */
const MOUND = "M -110 8 Q 0 -24 110 8 L 110 400 L -110 400 Z";

function pile(): Layer {
  const marks = pileMarks();
  const coins = stack(
    n.shape({ position: at([-100, -320]), width: 200, height: 320, fill_paint: GOLD }),
    boil((variant) => stroke({ data: marks.data(variant, 23), width: FINE - 1 })),
  );
  const clear = n.background({ paint: CLEAR });
  const heaped = n.merge({
    mask_mode: "alpha",
    base: clear,
    overlay: coins,
    mask: n.path({ data: MOUND, position: vec2(ORIGIN[0], level.add(ORIGIN[1])), fill_paint: INK }),
  });
  return n.merge({
    mask_mode: "alpha",
    base: clear,
    overlay: heaped,
    mask: n.path({ data: INSIDE, position: ORIGIN, fill_paint: INK }),
  });
}

const COIN_FACE = new Sketch()
  .circle([0, 0], COIN, -80, 370)
  .move([-10, 8])
  .quad([-12, -6], [-2, -12]);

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

function coin(drop: Drop, first: boolean): Layer {
  const { release, from, land, to } = drop;
  const fall = vec2(
    tween(from[0], to[0], release, land - release, ease.inOutSine).add(ORIGIN[0]),
    tween(from[1], to[1], release, land - release, GRAVITY).add(ORIGIN[1]),
  );
  const held = hand.add(GRIP);
  const { x, y } = squash(land);
  const hidden = land + 10;
  let position: Expr<Vec2> = when(frame.lt(release), held, fall);
  let size: Num = tween(0, 1, release - 5, 5, ease.outBack);
  let shown = frame.gte(release - 5).and(frame.lt(hidden));
  let spin: Num = 1;
  if (first) {
    position = when(frame.gte(RETURN - 20), held, position);
    size = when(frame.gte(RETURN - 20), tween(0, 1, RETURN, 10, ease.outBack), 1);
    shown = frame.lt(hidden).or(frame.gte(RETURN));
    spin = track([
      key(release, 1, ease.inOutSine),
      key(release + 4, 0.2, ease.inOutSine),
      key(release + 8, 1),
    ]);
  }
  return boil((variant) =>
    n.path({
      data: COIN_FACE.data(variant, first ? 31 : 37 + release),
      position,
      anchor: [0, COIN],
      scale: vec2(x.mul(spin).mul(size), y.mul(size)),
      fill_paint: GOLD,
      stroke_enabled: true,
      stroke_paint: INK,
      stroke_width: FINE + 0.5,
      opacity: when(shown, 1, 0),
    }),
  );
}

/** The jar rocking on its base when the first coin hits the bottom. */
const wobble = (land: number) =>
  track([
    key(land, 0, ease.outCubic),
    key(land + 4, -1.6, ease.inOutSine),
    key(land + 9, 1, ease.inOutSine),
    key(land + 14, -0.4, ease.inOutSine),
    key(land + 19, 0),
  ]);

/** The coins going in, the pile and the jar. `inside` draws between the pile and the glass. */
export function jar(inside: Layer): Layer {
  const glass = boil((variant) =>
    stack(
      stroke({ data: OUTLINE.data(variant, 41) }),
      stroke({ data: RIM.data(variant, 43) }),
      stroke({ data: GLINT.data(variant, 47), width: FINE }),
    ),
  );
  return n.transform({
    custom_pivot: true,
    pivot_x: ORIGIN[0],
    pivot_y: ORIGIN[1],
    rotate: wobble(DROPS[0]!.land),
    source: stack(...DROPS.map((drop, i) => coin(drop, i === 0)), pile(), inside, glass),
  });
}
