import type { Part } from "../components/actor.js";
import { circle, ellipse, loop, polygon, polyline } from "../lib/path.js";
import { add, type Pt } from "../lib/vec.js";
import { FINE, HAIRLINE, INK, LINE, STEEL, STEEL_SHADE, WOOD, WOOD_SHADE } from "../theme.js";

/** The tripod head, and the bore of the gun above it, in figure units (feet on y = 0). */
const TRIPOD_HEAD: Pt = [0, -278];
const BORE: Pt = [0, -300];

/** Where a gunner's hand goes: the pistol grip. */
export const GRIP: Pt = add(BORE, [-46, 34]);

const TRIPOD_FEET: readonly Pt[] = [
  [120, 0],
  [-96, 0],
  [-14, 18],
];

/** Points about the bore. */
const STOCK: readonly Pt[] = [
  [-40, -12],
  [-150, -8],
  [-158, 32],
  [-138, 36],
  [-40, 12],
];
const STOCK_SHADE: readonly Pt[] = [
  [-150, 18],
  [-158, 32],
  [-138, 36],
  [-60, 16],
];
const PISTOL_GRIP: readonly Pt[] = [
  [-52, 10],
  [-32, 10],
  [-40, 52],
  [-60, 50],
];
/** The fat cooling shroud round the barrel. */
const SHROUD: readonly Pt[] = [
  [30, -22],
  [188, -17],
  [188, 17],
  [30, 22],
];
const SHROUD_SHADE: readonly Pt[] = [
  [30, 8],
  [188, 6],
  [188, 17],
  [30, 22],
];
const MUZZLE: readonly Pt[] = [
  [188, -7],
  [234, -6],
  [234, 6],
  [188, 7],
];
const FORESIGHT: readonly Pt[] = [
  [222, -6],
  [226, -17],
  [231, -6],
];
const RECEIVER: readonly Pt[] = [
  [-44, -16],
  [34, -16],
  [34, 14],
  [-44, 14],
];
/** The pan magazine on top, seen edge on. */
const PAN: readonly Pt[] = [
  [-52, -17],
  [-54, -29],
  [-40, -37],
  [36, -37],
  [50, -29],
  [48, -17],
];

const bore = (x: number, y: number): Pt => add(BORE, [x, y]);
const onBore = (points: readonly Pt[]) => points.map(([x, y]) => bore(x, y));

/** A Lewis gun on a tripod, pointing right: a fat cooling shroud, a pan magazine, a wooden butt. */
export function lewisGun(): Part[] {
  const stock = polygon(onBore(STOCK));
  const shroud = polygon(onBore(SHROUD));
  const tripodHead = polygon([
    add(TRIPOD_HEAD, [-16, -12]),
    add(TRIPOD_HEAD, [16, -12]),
    add(TRIPOD_HEAD, [12, 10]),
    add(TRIPOD_HEAD, [-12, 10]),
  ]);
  return [
    { d: TRIPOD_FEET.map((foot) => polyline([TRIPOD_HEAD, foot])).join(" "), line: LINE + 2 },
    { d: tripodHead, fill: STEEL, line: FINE },
    { d: stock, fill: WOOD },
    { d: polygon(onBore(STOCK_SHADE)), fill: WOOD_SHADE },
    { d: stock, line: LINE },
    { d: polygon(onBore(PISTOL_GRIP)), fill: WOOD, line: LINE },
    { d: shroud, fill: STEEL },
    { d: polygon(onBore(SHROUD_SHADE)), fill: STEEL_SHADE },
    { d: shroud, line: LINE },
    {
      d: [polyline([bore(42, -8), bore(180, -6)]), polyline([bore(42, 2), bore(180, 2)])].join(" "),
      line: HAIRLINE,
    },
    { d: polygon(onBore(MUZZLE)), fill: STEEL, line: FINE },
    { d: polygon(onBore(FORESIGHT)), fill: INK },
    { d: polygon(onBore(RECEIVER)), fill: STEEL, line: LINE },
    { d: loop(onBore(PAN)), fill: STEEL_SHADE, line: LINE },
    {
      d: [-34, -18, 18, 34].map((x) => polyline([bore(x, -33), bore(x, -20)])).join(" "),
      line: HAIRLINE,
    },
    { d: ellipse(bore(-2, -40), 10, 4), fill: STEEL, line: FINE },
    { d: circle(bore(8, 20), 5), fill: STEEL, line: FINE },
  ];
}
