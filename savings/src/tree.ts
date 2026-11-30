import {
  ease,
  key,
  nodes as n,
  pathPoint,
  tween,
  vec2,
  when,
  type Expr,
} from "@lumiscia/lumen-shared";

import { boil, noise, Sketch, stack, stroke, track, type Layer, type Pt } from "./ink.js";
import { PILE_TOP } from "./jar.js";
import {
  FINE,
  GOLD,
  grownAt,
  INK,
  LEAF,
  ORIGIN,
  RESET_AT,
  TRUNK,
  YEAR_FIRST,
  YEAR_LAST,
} from "./theme.js";

/** The trunk rises out of the coins over these frames. */
const GROW_AT = YEAR_FIRST - 2;
const GROW = 46;
const TOP = -548;

const TRUNK_LINE = new Sketch()
  .move([0, PILE_TOP + 2])
  .cubic([-8, -250], [12, -320], [2, -392])
  .cubic([-6, -450], [2, -500], [-2, TOP]);

const grown = tween(0, 1, GROW_AT, GROW, ease.inOutSine);
/** 0 until the reset, then 1 once the tree has wound back into the jar. */
const unwind = (delay: number, frames: number) =>
  tween(0, 1, RESET_AT + delay, frames, ease.inOutCubic);

/** The frame the trunk's tip passes height `y`, so a branch starts as the trunk reaches it. */
function reaches(y: number): number {
  const along = (PILE_TOP - y) / (PILE_TOP - TOP);
  return GROW_AT + (GROW * Math.acos(1 - 2 * along)) / Math.PI;
}

/** The trunk, drawn inside the jar so the rim crosses in front of it. */
export const trunk = (): Layer =>
  boil((variant) =>
    stroke({ data: TRUNK_LINE.data(variant, 51), width: TRUNK, trim: grown.sub(unwind(7, 12)) }),
  );

interface Branch {
  readonly from: Pt;
  readonly bend: Pt;
  readonly to: Pt;
}

const BRANCHES: readonly Branch[] = [
  { from: [1, -352], bend: [-50, -380], to: [-114, -430] },
  { from: [3, -392], bend: [56, -410], to: [120, -462] },
  { from: [-1, -446], bend: [-44, -492], to: [-76, -562] },
  { from: [-1, -478], bend: [42, -514], to: [78, -592] },
  { from: [-80, -404], bend: [-94, -438], to: [-88, -466] },
  { from: [86, -436], bend: [108, -432], to: [136, -426] },
];

function branches(): Layer {
  return stack(
    ...BRANCHES.map((branch, i) => {
      const line = new Sketch().move(branch.from).quad(branch.bend, branch.to);
      const start = reaches(branch.from[1]) + (i >= 4 ? 10 : 0);
      const trim = tween(0, 1, start, 16, ease.outCubic).sub(unwind(0, 10));
      return boil((variant) => stroke({ data: line.data(variant, 61 + i), trim }));
    }),
  );
}

interface Clump {
  readonly centre: Pt;
  readonly radius: number;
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

/** A little swell of the whole crown as the last year lands. */
const swell = track([
  key(YEAR_LAST, 0, ease.outCubic),
  key(YEAR_LAST + 4, 1, ease.inOutSine),
  key(YEAR_LAST + 14, 0),
]);

/** Hidden while shrunk to nothing, where round caps would still leave dots. */
const visible = (size: Expr<number>) => when(size.gt(0.04), 1, 0);

const place = ([x, y]: Pt) => vec2(x + ORIGIN[0], y + ORIGIN[1]);

/** Clumps shrink away last-grown first when the film winds back. */
const shrinkOrder = [...CLUMPS].sort((a, b) => b.at - a.at);

function clump(spec: Clump, i: number): Layer {
  const { centre, radius, at } = spec;
  const points: Pt[] = Array.from({ length: 9 }, (_, k) => {
    const angle = (k / 9) * Math.PI * 2 + noise(i, 5) * 0.6;
    const r = radius * (0.92 + noise(i, k) * 0.16);
    return [Math.cos(angle) * r, Math.sin(angle) * r];
  });
  const outline = new Sketch().loop(points);
  const ticks = new Sketch();
  for (let k = 0; k < 3; k++) {
    const a = noise(i, k, 9) * Math.PI * 2;
    const d = radius * (0.25 + noise(i, k, 8) * 0.35);
    const [x, y] = [Math.cos(a) * d, Math.sin(a) * d];
    ticks.move([x - 8, y]).quad([x, y + 8], [x + 8, y]);
  }
  const size = tween(0, 1, at, 14, ease.outBack)
    .mul(tween(1, 0, RESET_AT - 2 + shrinkOrder.indexOf(spec), 8, ease.inBack))
    .mul(swell.mul(0.04).add(1));
  const look = { scale: vec2(size, size), opacity: visible(size) };
  const position = place(centre);
  const from = 0.05 + noise(i, 3) * 0.1;
  return boil((variant) => {
    const data = outline.data(variant, 71 + i, 3);
    return stack(
      n.path({ data, position: position.add([-9, -7]), ...look, fill_paint: LEAF }),
      n.path({
        data,
        position,
        ...look,
        fill_enabled: false,
        stroke_enabled: true,
        stroke_paint: INK,
        stroke_width: FINE,
        trim_start: from,
        trim_end: from + 0.3,
      }),
      n.path({
        data: ticks.data(variant, 81 + i),
        position,
        ...look,
        fill_enabled: false,
        stroke_enabled: true,
        stroke_paint: INK,
        stroke_width: FINE - 1,
      }),
    );
  });
}

/** Coins hanging in the crown in the last years. */
const FRUIT: readonly Clump[] = [
  { centre: [-128, -424], radius: 16, at: grownAt(0.84) },
  { centre: [104, -448], radius: 16, at: grownAt(0.9) },
  { centre: [-50, -604], radius: 16, at: grownAt(0.96) },
  { centre: [62, -540], radius: 16, at: grownAt(1) },
];

function fruit({ centre, radius, at }: Clump, i: number): Layer {
  const face = new Sketch().circle([0, 0], radius, noise(i, 4) * 360, 368);
  const size = tween(0, 1, at, 10, ease.outBack).mul(tween(1, 0, RESET_AT - 4 + i, 6, ease.inBack));
  return boil((variant) =>
    n.path({
      data: face.data(variant, 91 + i),
      position: place(centre),
      scale: vec2(size, size),
      opacity: visible(size),
      fill_paint: GOLD,
      stroke_enabled: true,
      stroke_paint: INK,
      stroke_width: FINE,
    }),
  );
}

/** The two first leaves, riding the trunk's tip up until the crown takes over. */
function sprout(): Layer {
  const leaves = new Sketch()
    .move([0, 0])
    .quad([14, -26], [42, -20])
    .quad([30, 2], [0, 0])
    .move([0, 0])
    .quad([-12, -22], [-36, -22])
    .quad([-26, -2], [0, 0]);
  const tip = pathPoint(TRUNK_LINE.data(0, 0, 0), grown);
  const size = tween(0, 1, YEAR_FIRST + 2, 12, ease.outBack).mul(
    tween(1, 0, grownAt(0.66), 10, ease.inBack),
  );
  return boil((variant) =>
    n.path({
      data: leaves.data(variant, 101, 1.5),
      position: tip.add(ORIGIN),
      scale: vec2(size, size),
      opacity: visible(size),
      fill_paint: LEAF,
      stroke_enabled: true,
      stroke_paint: INK,
      stroke_width: FINE,
    }),
  );
}

/** Everything of the tree above the rim: branches, leaf clumps and coins. */
export const crown = (): Layer =>
  stack(sprout(), ...CLUMPS.map(clump), branches(), ...FRUIT.map(fruit));
